(function(){
var cv=document.getElementById('gc');
var x=cv.getContext('2d');
cv.width=600;cv.height=600;
var W=cv.width,H=cv.height;
var cx=W/2,cy=H/2;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var countEl=document.getElementById('ballCount');
var maxEl=document.getElementById('maxMass');
var overlay=document.getElementById('overlay');
var mode=1,balls=[],score=0,running=false,key='',merges=0;
function rnd(mx){return Math.random()*mx;}
function spawn(x,y,mass){
  var angle=rnd(Math.PI*2);
  var baseR=10;
  var r=baseR+Math.log2(mass)*5;
  var orbitR=40+rnd(80)+mass*3;
  var hue=Math.floor(360*mass/64);
  var ball={x:cx,y:cy,angle:angle,orbitR:orbitR,speed:(0.01+rnd(0.01))/Math.sqrt(mass),mass:mass,color:'hsl('+hue+',70%,60%)',r:r,alive:true,vx:0,vy:0};
  balls.push(ball);
  if(mode===2){ball.vx=(rnd(2)-1)*2;ball.vy=(rnd(2)-1)*2;}
}
function startGame(){
  balls=[];score=0;merges=0;
  for(var i=0;i<5;i++) spawn(cx,cy,1);
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-orbit-v'+mode)||'0';
  overlay.classList.add('hidden');running=true;
  loop();
}
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function loop(){if(!running)return;update();draw();requestAnimationFrame(loop);}
function update(){
  for(var i=0;i<balls.length;i++){
    var b=balls[i];
    if(mode===1){
      b.angle+=b.speed;
      b.x=cx+Math.cos(b.angle)*b.orbitR;
      b.y=cy+Math.sin(b.angle)*b.orbitR;
    } else {
      var dx=cx-b.x,dy=cy-b.y,dist=Math.sqrt(dx*dx+dy*dy);
      var force=3000/(dist*dist+1);
      b.vx+=dx/dist*force;b.vy+=dy/dist*force;
      b.vx*=0.99;b.vy*=0.99;
      b.x+=b.vx;b.y+=b.vy;
      var m=20;
      if(b.x<b.r){b.x=b.r;b.vx*=-0.8;}
      if(b.x>W-b.r){b.x=W-b.r;b.vx*=-0.8;}
      if(b.y<b.r){b.y=b.r;b.vy*=-0.8;}
      if(b.y>H-b.r){b.y=H-b.r;b.vy*=-0.8;}
    }
  }
  // merge
  for(var i=0;i<balls.length;i++){
    for(var j=i+1;j<balls.length;j++){
      var a=balls[i],b=balls[j];
      if(!a.alive||!b.alive)continue;
      var dx=a.x-b.x,dy=a.y-b.y,dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<a.r+b.r){
        a.alive=false;b.alive=false;
        var nm=Math.min(a.mass+b.mass,64);
        spawn((a.x+b.x)/2,(a.y+b.y)/2,nm);
        merges++;score+=nm*2;
        scoreEl.textContent=score;
        countEl.textContent=balls.filter(function(bb){return bb.alive;}).length;
        var mm=balls.reduce(function(m,bb){return Math.max(m,bb.mass);},1);
        maxEl.textContent=mm;
        var bs=parseInt(localStorage.getItem('best-orbit-v'+mode)||'0');
        if(score>bs){localStorage.setItem('best-orbit-v'+mode,score);bestEl.textContent=score;}
      }
    }
  }
  balls=balls.filter(function(bb){return bb.alive;});
  countEl.textContent=balls.length;
}
function draw(){
  x.fillStyle='#050510';x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,0.03)';
  for(var xi=0;xi<W;xi+=40){x.beginPath();x.moveTo(xi,0);x.lineTo(xi,H);x.stroke();}
  for(var yi=0;yi<H;yi+=40){x.beginPath();x.moveTo(0,yi);x.lineTo(W,yi);x.stroke();}
  var grad=x.createRadialGradient(cx,cy,0,cx,cy,60);
  grad.addColorStop(0,'rgba(136,85,255,0.4)');
  grad.addColorStop(1,'rgba(136,85,255,0)');
  x.fillStyle=grad;x.beginPath();x.arc(cx,cy,60,0,Math.PI*2);x.fill();
  x.fillStyle='#8855ff';x.beginPath();x.arc(cx,cy,8,0,Math.PI*2);x.fill();
  for(var bb of balls){
    x.save();
    x.shadowColor=bb.color;x.shadowBlur=15;
    x.fillStyle=bb.color;x.beginPath();x.arc(bb.x,bb.y,bb.r,0,Math.PI*2);x.fill();
    x.restore();
    x.fillStyle='#fff';x.font='bold '+(bb.r*0.7)+'px sans-serif';
    x.textAlign='center';x.textBaseline='middle';
    x.fillText(bb.mass,bb.x,bb.y);
  }
}
cv.addEventListener('click',function(e){
  if(!running)return;
  var r=cv.getBoundingClientRect();
  spawn(e.clientX-r.left,e.clientY-r.top,1);
});
document.addEventListener('keydown',function(e){if(e.key==='r'||e.key==='R')startGame();});
document.getElementById('startBtn').addEventListener('click',startGame);
overlay.classList.remove('hidden');
bestEl.textContent=localStorage.getItem('best-orbit-v1')||'0';
})();