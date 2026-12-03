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

var version=1,score=0,lives=3,level=1,state='menu',bestKey='best-phase-chain';
var nodes=[],chain=[],chainCount=0;
var turnTimer=0,phaseTimer=0;
var lastV=1;

var COLORS=['#ff4466','#44ff88','#4488ff','#ffdd44'];

function startGame(v){
  lastV=v;version=v;score=0;lives=3;level=1;chain=[];chainCount=0;
  turnTimer=0;phaseTimer=0;
  nodes=[];
  generateNodes();
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function generateNodes(){
  nodes=[];
  var count=6+level*2;
  for(var i=0;i<count;i++){
    var col=COLORS[Math.floor(Math.random()*COLORS.length)];
    nodes.push({
      x:50+Math.random()*(W-100),
      y:80+Math.random()*(H-160),
      r:22+Math.random()*10,
      color:col,
      targetColor:col,
      phase:0,
      active:false,
      glow:0
    });
  }
}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  levelEl.textContent='回合 '+level;
  scoreEl.textContent=score;
}

function update(){
  if(state!=='playing')return;
  phaseTimer++;
  var changeRate=version===1?0.008:0.015;
  nodes.forEach(function(n){
    if(!n.active){
      n.phase+=changeRate;
      if(Math.random()<changeRate&&version===2){
        n.color=COLORS[Math.floor(Math.random()*COLORS.length)];
      }
    }
    n.glow*=0.95;
  });

  // V2: auto-advance turn after time
  if(version===2&&phaseTimer>180){
    phaseTimer=0;
    if(chain.length===0){lives--;updateUI();if(lives<=0){gameOver();return;}}
    nextTurn();
  }
}

function nextTurn(){
  chain=[];
  if(version===1){
    level++;
    if(level%5===0&&nodes.length<20)nodes.push({x:50+Math.random()*(W-100),y:80+Math.random()*(H-160),r:25,color:COLORS[Math.floor(Math.random()*COLORS.length)],targetColor:null,phase:0,active:false,glow:0});
    generateNodes();
  }else{
    generateNodes();
  }
}

function getNodeAt(x,y){
  for(var i=0;i<nodes.length;i++){
    var n=nodes[i];
    var dx=x-n.x,dy=y-n.y;
    if(dx*dx+dy*dy<n.r*n.r)return i;
  }
  return -1;
}

function triggerChain(idx){
  var node=nodes[idx];
  if(node.active)return;
  node.active=true;
  node.glow=1;
  chain.push(idx);
  var pts=10;
  // chain to same color
  for(var i=0;i<nodes.length;i++){
    if(i!==idx&&!nodes[i].active&&nodes[i].color===node.color){
      var dx=nodes[i].x-node.x,dy=nodes[i].y-node.y,dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<150){
        setTimeout(function(){triggerChain(i);},200+dist*0.5);
      }
    }
  }
  score+=pts*chain.length;
  updateUI();
  // check turn complete
  var allActive=nodes.every(function(n){return n.active;});
  if(allActive||(version===1&&chain.length>0&&phaseTimer>120)){
    if(chain.length<2){lives--;updateUI();if(lives<=0){gameOver();return;}}
    nextTurn();
    phaseTimer=0;
  }
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a0a20';ctx.fillRect(0,0,W,H);
  if(state==='menu')return;

  // connections
  ctx.strokeStyle='rgba(68,136,255,0.15)';ctx.lineWidth=1;
  for(var i=0;i<nodes.length;i++){
    for(var j=i+1;j<nodes.length;j++){
      var dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<150){
        ctx.beginPath();ctx.moveTo(nodes[i].x,nodes[i].y);ctx.lineTo(nodes[j].x,nodes[j].y);ctx.stroke();
      }
    }
  }

  // nodes
  nodes.forEach(function(n){
    var glow=n.glow*30;
    if(glow>0){
      ctx.shadowColor=n.color;ctx.shadowBlur=glow;
    }
    ctx.fillStyle=n.active?'rgba(255,255,255,0.3)':n.color;
    ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=n.color;ctx.lineWidth=2;
    ctx.stroke();
    ctx.shadowBlur=0;
    // phase ring
    if(!n.active){
      ctx.strokeStyle='rgba(255,255,255,0.4)';
      ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(n.x,n.y,n.r+4,-Math.PI/2,-Math.PI/2+n.phase*Math.PI*2);ctx.stroke();
    }
  });

  // chain indicator
  ctx.fillStyle='#fff';ctx.font='16px Microsoft YaHei';ctx.textAlign='center';
  ctx.fillText('连锁: '+chain.length+' ×'+Math.max(1,chain.length-1)+'倍',W/2,30);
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

function getPos(e){
  var r=canvas.getBoundingClientRect();
  var t=e.touches?e.touches[0]:e;
  return {x:(t.clientX-r.left)*(W/r.width),y:(t.clientY-r.top)*(H/r.height)};
}

canvas.addEventListener('click',function(e){
  if(state!=='playing')return;
  var p=getPos(e);
  var idx=getNodeAt(p.x,p.y);
  if(idx>=0)triggerChain(idx);
});
canvas.addEventListener('touchstart',function(e){
  e.preventDefault();
  if(state!=='playing')return;
  var p=getPos(e);
  var idx=getNodeAt(p.x,p.y);
  if(idx>=0)triggerChain(idx);
},{passive:false});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
