// Galaga 蜜蜂飞行射击 - 游戏引擎
(function(){
'use strict';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const scoreDisplay = document.getElementById('score-display');
const waveDisplay = document.getElementById('wave-display');
const bestDisplay = document.getElementById('best-display');
const btnV1 = document.getElementById('btn-v1');
const btnV2 = document.getElementById('btn-v2');

// 响应式画布
function resizeCanvas(){
  const maxW = Math.min(window.innerWidth - 10, 600);
  const maxH = Math.min(window.innerHeight - 100, 700);
  const ratio = 3/4;
  if(maxW / maxH > ratio){
    canvas.height = maxH;
    canvas.width = Math.floor(maxH * ratio);
  } else {
    canvas.width = maxW;
    canvas.height = Math.floor(maxW / ratio);
  }
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); if(!gameRunning) renderMenu(); });

// 颜色
const C = {
  bg:'#08082a', star:'#ffffff88',
  player:'#00ffcc', playerGlow:'#00ffcc44',
  enemy1:'#ffdd00', enemy2:'#ff6600', enemy3:'#ff2222',
  bullet:'#00ffcc', bulletE:'#ff4444',
  shield:'#44aaff', shieldBorder:'#88ddff',
  explode:'#ff8800'
};

// 状态
let mode = 'v1';
let score = 0, wave = 1, lives = 3, gameRunning = false, gameOver = false;
let player = {};
let bullets = [], eBullets = [];
let enemies = [], enemyBullets = [], particles = [], stars = [];
let shieldHits = 0;
let waveDelay = 0, spawnQueue = [], spawnTimer = 0;
let enemyDir = 1, enemyDrop = 0;
let lastShot = 0, autoFire = false;

// 键盘
const keys = {};
let lastDir = 0;
document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if(['Space','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if(e.code === 'Space' && !gameRunning && !gameOver) startGame();
  if(e.code === 'Enter' && (gameOver || !gameRunning)) startGame();
  if(e.code === 'KeyP') { if(gameRunning) { gameRunning = false; showOverlay('暂停\n按 Enter 继续'); } else { gameRunning = true; overlay.style.display='none'; } }
});
document.addEventListener('keyup', e => { keys[e.code] = false; });

// 星星背景
function createStars(){
  stars = [];
  for(let i=0;i<80;i++) stars.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*1.5+0.5,s:Math.random()*0.5+0.2});
}
function drawStars(){
  ctx.fillStyle = C.bg; ctx.fillRect(0,0,canvas.width,canvas.height);
  stars.forEach(s => {
    ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
    ctx.fillStyle = `rgba(255,255,255,${0.3+s.s})`; ctx.fill();
  });
}

// 玩家
function createPlayer(){
  player = { x: canvas.width/2, y: canvas.height - 50, w:36, h:36, speed: canvas.width < 400 ? 3.5 : 5, shield: mode==='v1'?3:0 };
}
function drawPlayer(){
  const {x,y,w,h} = player;
  // 光晕
  ctx.shadowBlur = 12; ctx.shadowColor = C.playerGlow;
  ctx.fillStyle = C.player;
  ctx.beginPath();
  ctx.moveTo(x, y - h/2);
  ctx.lineTo(x + w/2, y + h/2);
  ctx.lineTo(x + w/4, y + h/4);
  ctx.lineTo(x - w/4, y + h/4);
  ctx.lineTo(x - w/2, y + h/2);
  ctx.closePath();
  ctx.fill();
  // 引擎火焰
  if(Math.random()>0.3){
    ctx.fillStyle = '#ff8800';
    ctx.beginPath();
    ctx.moveTo(x-8,y+h/4);
    ctx.lineTo(x,y+h/2+6+Math.random()*6);
    ctx.lineTo(x+8,y+h/4);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  // 护盾
  if(player.shield>0){
    const colors = ['#44aaff','#ffdd44','#ff4444'];
    const col = colors[Math.min(player.shield-1,2)];
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 8; ctx.shadowColor = col;
    ctx.beginPath(); ctx.arc(x,y,28,0,Math.PI*2); ctx.stroke();
    ctx.shadowBlur = 0;
  }
}
function updatePlayer(){
  const spd = player.speed * (canvas.width/400);
  if(keys['ArrowLeft']||keys['KeyA']) player.x -= spd;
  if(keys['ArrowRight']||keys['KeyD']) player.x += spd;
  player.x = Math.max(player.w/2, Math.min(canvas.width - player.w/2, player.x));
  if(keys['Space']&&Date.now()-lastShot>250) shoot();
}

// 子弹
function shoot(){
  lastShot = Date.now();
  bullets.push({x:player.x, y:player.y - player.h/2, w:4, h:14, spd:8});
  if(mode==='v2'&&Math.random()<0.4) bullets.push({x:player.x-10,y:player.y-player.h/2,w:3,h:10,spd:7,ang:-0.15});
  if(mode==='v2'&&Math.random()<0.4) bullets.push({x:player.x+10,y:player.y-player.h/2,w:3,h:10,spd:7,ang:0.15});
}
function drawBullets(){
  ctx.fillStyle = C.bullet;
  bullets.forEach(b => {
    if(b.ang){
      ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.ang);
      ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h); ctx.restore();
    } else {
      ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);
    }
  });
  ctx.fillStyle = C.bulletE;
  eBullets.forEach(b => {
    ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);
  });
}
function updateBullets(){
  bullets.forEach(b => { b.y -= b.spd; if(b.ang) b.x += b.ang*5; });
  eBullets.forEach(b => { b.y += b.spd; });
  bullets = bullets.filter(b => b.y > -20);
  eBullets = eBullets.filter(b => b.y < canvas.height + 20);
}

// 敌机
function createFormation(){
  enemies = []; spawnQueue = [];
  const rows = 5, cols = 8;
  const gapX = canvas.width/(cols+1);
  const gapY = 38;
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      spawnQueue.push({
        x: gapX*(c+1), y: -50 - r*gapY,
        tx: gapX*(c+1), ty: 60 + r*gapY,
        w:30, h:28, alive:true,
        color: r===0?C.enemy3:r===1?C.enemy2:C.enemy1,
        pts: r===0?300:r===1?200:100,
        state:'flyin', flyTimer:30+r*10+c*5,
        atkTimer: 80+Math.random()*120,
        anim:0, shootChance: mode==='v2'?0.012:0.004
      });
    }
  }
  enemyDir = 1; enemyDrop = 0; spawnTimer = 0; shieldHits = 0;
}
function drawEnemy(e){
  const {x,y,w,h,color,anim} = e;
  ctx.save(); ctx.translate(x,y);
  ctx.shadowBlur = 6; ctx.shadowColor = color;
  ctx.fillStyle = color;
  if(e.state==='diving'){
    // 俯冲形态
    ctx.beginPath();
    ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2); ctx.fill();
    ctx.fillRect(-w/4,-h/2-10,w/2,12);
  } else {
    // 编队形态
    const flap = Math.sin(anim*0.2)*4;
    ctx.beginPath();
    ctx.ellipse(0,0,w/2,h/2.5,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-w/2,0); ctx.lineTo(-w/2-8,flap); ctx.lineTo(-w/2,4); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w/2,0); ctx.lineTo(w/2+8,flap); ctx.lineTo(w/2,4); ctx.fill();
    // 眼睛
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.arc(-5,-2,3,0,Math.PI*2); ctx.arc(5,-2,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(-4,-3,1.5,0,Math.PI*2); ctx.arc(6,-3,1.5,0,Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur = 0; ctx.restore();
}
function drawEnemies(){
  enemies.forEach(e => { if(e.alive) drawEnemy(e); });
}

// 粒子爆炸
function explode(x,y,col){
  for(let i=0;i<12;i++){
    const ang = Math.random()*Math.PI*2, spd = Math.random()*4+2;
    particles.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:Math.random()*4+2,col,life:40});
  }
}
function updateParticles(){
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life--;p.r*=0.95;});
  particles = particles.filter(p=>p.life>0);
}
function drawParticles(){
  particles.forEach(p=>{
    ctx.globalAlpha = p.life/40;
    ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// 碰撞检测
function rects(a,b){
  return a.x-a.w/2 < b.x+b.w/2 && a.x+a.w/2 > b.x-b.w/2 &&
         a.y-a.h/2 < b.y+b.h/2 && a.y+a.h/2 > b.y-b.h/2;
}
function checkCollisions(){
  // 子弹 vs 敌机
  bullets.forEach((b,bi)=>{
    enemies.forEach(e=>{
      if(e.alive && rects(b,e)){
        e.alive = false;
        bullets.splice(bi,1);
        const mul = mode==='v2'?2:1;
        score += e.pts * mul;
        updateScore();
        explode(e.x,e.y,e.color);
      }
    });
  });
  // 敌机子弹 vs 玩家
  eBullets.forEach((b,bi)=>{
    if(rects(b,player)){
      eBullets.splice(bi,1);
      hitPlayer();
    }
  });
  // 敌机 vs 玩家
  enemies.forEach(e=>{
    if(e.alive && rects(e,player)){
      e.alive = false;
      explode(e.x,e.y,e.color);
      hitPlayer();
    }
  });
}
function hitPlayer(){
  if(player.shield > 0){
    player.shield--;
    shieldHits++;
    explode(player.x,player.y,'#44aaff');
  } else {
    lives--;
    explode(player.x,player.y,C.player);
    if(lives <= 0) endGame();
    else createPlayer();
  }
}

// 敌机AI
function updateEnemies(){
  if(spawnQueue.length > 0){
    spawnTimer++;
    if(spawnTimer >= 3){
      spawnTimer = 0;
      const e = spawnQueue.shift();
      enemies.push(e);
    }
  }

  let alive = enemies.filter(e=>e.alive);
  if(alive.length===0 && spawnQueue.length===0){
    waveDelay++;
    if(waveDelay > 90){ wave++; waveDisplay.textContent = wave; waveDelay=0; createFormation(); }
    return;
  }

  // 移动
  const spd = mode==='v2' ? 2 : 1;
  const leftmost = Math.min(...alive.map(e=>e.x));
  const rightmost = Math.max(...alive.map(e=>e.x));

  if(leftmost < 20) { enemyDir = spd; enemyDrop = 1; }
  if(rightmost > canvas.width-20) { enemyDir = -spd; enemyDrop = 1; }

  alive.forEach(e=>{
    if(e.state==='flyin'){
      e.flyTimer--;
      if(e.flyTimer<=0) e.state='formation';
      e.x += (e.tx - e.x)*0.05;
      e.y += (e.ty - e.y)*0.05;
    } else if(e.state==='diving'){
      e.x += e.vx; e.y += e.vy;
      if(e.y > canvas.height+30){ e.alive=false; }
    } else {
      // 随机俯冲
      e.atkTimer--;
      if(e.atkTimer<=0){
        e.state='diving';
        e.vx = (Math.random()-0.5)*3;
        e.vy = (mode==='v2'?3:2);
        e.atkTimer = 100+Math.random()*150;
      } else {
        e.x += enemyDir * 0.5;
        if(enemyDrop) e.y += 8;
        // 射击
        if(Math.random() < e.shootChance){
          eBullets.push({x:e.x,y:e.y+e.h/2,w:3,h:10,spd:mode==='v2'?5:3});
        }
      }
      e.anim++;
    }
  });

  if(enemyDrop){
    enemyDrop = 0;
    alive.forEach(e=>{ if(e.state==='formation') e.ty += 15; });
  }
}

// 波次指示
function drawHUD(){
  // 生命
  for(let i=0;i<lives;i++){
    ctx.fillStyle = C.player;
    ctx.save();
    ctx.translate(canvas.width-30*(lives-i), canvas.height-20);
    ctx.beginPath();
    ctx.moveTo(0,-10); ctx.lineTo(10,10); ctx.lineTo(-10,10);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 护盾指示
  if(mode==='v1'){
    ctx.fillStyle = '#aaa'; ctx.font = '12px Microsoft YaHei';
    ctx.fillText(`护盾: ${player.shield}`, 10, canvas.height-10);
  }
}

// 主循环
let frame = 0;
function loop(){
  frame++;
  if(!gameRunning){ renderMenu(); return; }
  drawStars();
  updatePlayer();
  updateBullets();
  updateEnemies();
  checkCollisions();
  updateParticles();

  drawEnemies();
  drawBullets();
  drawPlayer();
  drawParticles();
  drawHUD();

  requestAnimationFrame(loop);
}

function renderMenu(){
  drawStars();
  // 静态敌机
  ctx.globalAlpha = 0.4;
  [C.enemy3,C.enemy2,C.enemy1].forEach((col,i)=>{
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(canvas.width/2+(i-1)*80, canvas.height/2-80, 15, 12, 0, 0, Math.PI*2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// 开始/结束
function startGame(){
  score = 0; wave = 1; lives = 3; gameOver = false; waveDelay = 0;
  bullets=[]; eBullets=[]; particles=[];
  createPlayer(); createStars();
  createFormation();
  updateScore(); gameRunning = true;
  overlay.style.display = 'none';
}
function endGame(){
  gameRunning = false; gameOver = true;
  const key = `best-galaga-${mode}`;
  const best = parseInt(localStorage.getItem(key)||'0');
  if(score > best){ localStorage.setItem(key,score); updateBest(); }
  showOverlay(`游戏结束\n得分: ${score}\n波次: ${wave}\n\n最高分: ${Math.max(score,best)}`);
}
function showOverlay(msg){
  overlay.style.display = 'flex';
  overlay.innerHTML = `<pre style="font-family:inherit;font-size:18px;color:#ffd700;text-align:center;line-height:1.8">${msg}</pre><p style="margin-top:14px;color:#aaa">按 Enter 重新开始</p>`;
}
function updateScore(){
  scoreDisplay.textContent = score;
  const key = `best-galaga-${mode}`;
  const best = parseInt(localStorage.getItem(key)||'0');
  if(score > best) localStorage.setItem(key, score);
  updateBest();
}
function updateBest(){
  const key = `best-galaga-${mode}`;
  bestDisplay.textContent = parseInt(localStorage.getItem(key)||'0');
}

// 模式切换
function setMode(m){
  mode = m;
  if(m==='v1'){ btnV1.classList.add('active'); btnV2.classList.remove('active'); }
  else{ btnV2.classList.add('active'); btnV1.classList.remove('active'); }
  updateBest();
}
btnV1.addEventListener('click', ()=>setMode('v1'));
btnV2.addEventListener('click', ()=>setMode('v2'));

// 初始化
updateBest();
createStars();
createPlayer();
createFormation();
loop();

// 监听Enter重新开始
document.addEventListener('keydown', function reStart(e){
  if(e.code==='Enter' && (gameOver||!gameRunning)){ startGame(); }
});
})();
