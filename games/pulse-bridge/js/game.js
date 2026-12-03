(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var livesEl=document.getElementById('lives');
var levelEl=document.getElementById('level');
var scoreEl=document.getElementById('score');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score=0,lives=3,state='menu',bestKey='best-pulse-bridge';
var char={x:50,y:0,w:20,h:30,vx:2};
var platforms=[],bridges=[];
var pulseX=0,pulseActive=false,pulsePhase=0;
var cameraX=0,levelDist=0;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;lives=3;
  char={x:50,y:H-120,w:20,h:30,vx:version===1?2:3};
  platforms=[];bridges=[];cameraX=0;levelDist=0;
  pulseX=-100;pulsePhase=0;pulseActive=false;
  var py=H-80;
  platforms.push({x:0,y:py,w:200,h:20});
  // generate initial platforms
  for(var i=0;i<8;i++)addPlatform();
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function addPlatform(){
  var last=platforms[platforms.length-1];
  var gap=60+Math.random()*80;
  var nx=last.x+last.w+gap;
  var nw=80+Math.random()*100;
  var ny=Math.max(100,Math.min(H-80,last.y+(Math.random()-0.5)*100));
  platforms.push({x:nx,y:ny,w:nw,h:18});
}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  levelEl.textContent='距离 '+Math.floor(levelDist)+'m';
  scoreEl.textContent=score;
}

function update(){
  if(state!=='playing')return;

  char.x+=char.vx;
  levelDist=Math.floor(char.x/50);
  if(version===1)score=levelDist;

  // pulse wave
  pulsePhase++;
  var pulseSpeed=version===1?3:4.5;
  if(pulsePhase%Math.floor(version===1?60:40)===0){
    pulseX=char.x-50;
    pulseActive=true;
  }
  if(pulseActive)pulseX+=pulseSpeed;
  if(pulseX>char.x+300)pulseActive=false;

  // camera follow
  cameraX=Math.max(0,char.x-W/3);

  // fall detection
  var onPlatform=false;
  for(var i=0;i<platforms.length;i++){
    var p=platforms[i];
    if(char.x+char.w>p.x&&char.x<p.x+p.w&&Math.abs((char.y+char.h)-p.y)<8){
      char.y=p.y-char.h;
      onPlatform=true;
      break;
    }
    // bridge support
    for(var j=0;j<bridges.length;j++){
      var b=bridges[j];
      if(char.x+char.w>b.x&&char.x<b.x+b.w&&Math.abs((char.y+char.h)-b.y)<8){
        char.y=b.y-char.h;onPlatform=true;break;
      }
    }
  }

  if(!onPlatform){
    char.y+=4;
    if(char.y>H){lives--;updateUI();if(lives<=0){gameOver();return;}char.x=50;char.y=H-120;cameraX=0;pulseX=0;pulseActive=false;bridges=[];}
  }

  // generate more platforms
  while(platforms[platforms.length-1].x<cameraX+W+400)addPlatform();

  // remove old
  while(platforms.length>0&&platforms[0].x<cameraX-200){platforms.shift();}
  while(bridges.length>0&&bridges[0].x<cameraX-200){bridges.shift();}

  updateUI();
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a0a0a';ctx.fillRect(0,0,W,H);
  if(state==='menu')return;

  ctx.save();
  ctx.translate(-cameraX,0);

  // grid lines
  ctx.strokeStyle='rgba(0,255,204,0.05)';ctx.lineWidth=1;
  for(var gx=cameraX-cameraX%50;gx<cameraX+W+50;gx+=50){
    ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();
  }
  for(var gy=0;gy<H;gy+=50){
    ctx.beginPath();ctx.moveTo(cameraX,gy);ctx.lineTo(cameraX+W,gy);ctx.stroke();
  }

  // platforms
  platforms.forEach(function(p){
    ctx.fillStyle='#1a3a2a';
    ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle='#00ffcc';
    ctx.fillRect(p.x,p.y,p.w,3);
  });

  // bridges
  bridges.forEach(function(b){
    ctx.fillStyle='rgba(0,255,204,0.6)';
    ctx.fillRect(b.x,b.y,p.w||b.w||60,b.h||6);
    ctx.strokeStyle='#00ffcc';ctx.lineWidth=1;
    ctx.strokeRect(b.x,b.y,b.w||60,b.h||6);
  });

  // pulse wave
  if(pulseActive){
    ctx.fillStyle='rgba(0,255,204,0.15)';
    ctx.fillRect(pulseX-30,0,60,H);
    ctx.strokeStyle='rgba(0,255,204,0.5)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(pulseX,0);ctx.lineTo(pulseX,H);ctx.stroke();
  }

  // character
  var c=char;
  ctx.fillStyle='#ff4488';
  ctx.fillRect(c.x,c.y,c.w,c.h);
  ctx.fillStyle='#ff88aa';
  ctx.fillRect(c.x+2,c.y+2,c.w-4,c.h/3);
  // eyes
  ctx.fillStyle='#fff';
  ctx.fillRect(c.x+4,c.y+6,5,5);
  ctx.fillRect(c.x+11,c.y+6,5,5);

  ctx.restore();

  // hint
  ctx.fillStyle='rgba(0,255,204,0.5)';
  ctx.font='12px Microsoft YaHei';ctx.textAlign='center';
  ctx.fillText('点击屏幕搭桥',W/2,H-20);
  ctx.textAlign='left';
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>best)localStorage.setItem(bestKey,score);
  scoreDisp.textContent=score;
  bestDisp.textContent='最高分: '+(score>best?score:best);
  goEl.style.display='flex';
}

canvas.addEventListener('click',function(e){
  if(state!=='playing')return;
  var r=canvas.getBoundingClientRect();
  var clickX=(e.clientX-r.left)*(W/r.width)+cameraX;
  var clickY=(e.clientY-r.top)*(H/r.height);
  // place bridge at click height near character
  if(clickX>char.x&&clickX<char.x+200){
    bridges.push({x:clickX,y:clickY,w:60,h:6});
  }
});
canvas.addEventListener('touchstart',function(e){
  e.preventDefault();
  if(state!=='playing')return;
  var r=canvas.getBoundingClientRect();
  var t=e.touches[0];
  var clickX=(t.clientX-r.left)*(W/r.width)+cameraX;
  var clickY=(t.clientY-r.top)*(H/r.height);
  if(clickX>char.x&&clickX<char.x+200){
    bridges.push({x:clickX,y:clickY,w:60,h:6});
  }
},{passive:false});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
