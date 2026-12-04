(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=480;cv.height=640;
var W=cv.width,H=cv.height;
var mode=1,score=0,run=false,points=[],lines=[],sel=null;
var scoreEl=document.getElementById('score')||{textContent:''};
var bestEl=document.getElementById('best')||{textContent:''};
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;run=true;points=[];lines=[];sel=null;
  // generate random constellation points
  for(var i=0;i<8+Math.floor(Math.random()*5);i++){
    points.push({x:40+Math.random()*(W-80),y:40+Math.random()*(H-80),r:4,id:i});
  }
  scoreEl.textContent=0;
  bestEl.textContent=localStorage.getItem('best-pixel-v'+mode)||'0';
  draw();
}
function draw(){
  x.fillStyle='#0a0a1a';x.fillRect(0,0,W,H);
  // grid
  x.strokeStyle='rgba(255,255,255,0.05)';x.lineWidth=1;
  for(var xi=0;xi<W;xi+=40){x.beginPath();x.moveTo(xi,0);x.lineTo(xi,H);x.stroke();}
  for(var yi=0;yi<H;yi+=40){x.beginPath();x.moveTo(0,yi);x.lineTo(W,yi);x.stroke();}
  // lines
  x.strokeStyle='rgba(168,85,247,0.6)';x.lineWidth=2;
  for(var l of lines){x.beginPath();x.moveTo(l[0].x,l[0].y);x.lineTo(l[1].x,l[1].y);x.stroke();}
  // points
  for(var p of points){
    var near=sel&&Math.sqrt((p.x-sel.x)*(p.x-sel.x)+(p.y-sel.y)*(p.y-sel.y))<20;
    x.fillStyle=near?'#ffd700':'#a855f7';
    x.shadowColor='#a855f7';x.shadowBlur=near?20:10;
    x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fill();
    x.shadowBlur=0;
    x.fillStyle='#fff';x.font='10px sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(p.id,p.x,p.y);
  }
  // HUD
  x.fillStyle='rgba(0,0,0,0.6)';x.fillRect(0,0,W,30);
  x.fillStyle='#fff';x.font='13px sans-serif';x.textAlign='left';
  x.fillText('连线:'+lines.length+' 分数:'+score,W/2-60,15);
}
cv.addEventListener('mousedown',function(e){
  if(!run)return;
  var r=cv.getBoundingClientRect();
  var mx=e.clientX-r.left,my=e.clientY-r.top;
  var hit=null;
  for(var p of points){
    if(Math.sqrt((p.x-mx)*(p.x-mx)+(p.y-my)*(p.y-my))<20){hit=p;break;}
  }
  if(!hit)return;
  if(sel&&sel!==hit){
    // check if line already exists
    var exists=lines.some(function(l){return(l[0]===sel&&l[1]===hit)||(l[0]===hit&&l[1]===sel);});
    if(!exists){
      lines.push([sel,hit]);
      score+=10;scoreEl.textContent=score;
      var bs=parseInt(localStorage.getItem('best-pixel-v'+mode)||'0');
      if(score>bs){localStorage.setItem('best-pixel-v'+mode,score);bestEl.textContent=score;}
    }
    sel=null;
  } else {
    sel=hit;
  }
  draw();
});
document.addEventListener('keydown',function(e){if(e.key==='r'||e.key==='R')startGame();});
startGame();
})();