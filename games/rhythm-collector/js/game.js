(function(){
var cv=document.getElementById('gc');
var x=cv.getContext('2d');
var sc=document.getElementById('scoreVal');
var cm=document.getElementById('comboVal');
var bs=document.getElementById('bestVal');
var tm=document.getElementById('timer');
var cd=document.getElementById('comboDisplay');
var ov=document.getElementById('overlay');
var mode=1,balls=[],score=0,combo=0,bestCombo=0,timeLeft=60,run=false,lastTime=0;
var comboTimer=null;
var COLORS=['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c56cf0'];
function startGame(){
  balls=[];score=0;combo=0;bestCombo=0;timeLeft=60;run=true;
  sc.textContent=0;cm.textContent=0;bs.textContent=localStorage.getItem('best-rhythm-v'+mode)||'0';
  tm.textContent='60s';ov.classList.add('hidden');
  lastTime=performance.now();loop();
}
function switchVersion(v){mode=v;}
window.switchVersion=switchVersion;
function loop(){if(!run)return;var now=performance.now();var dt=(now-lastTime)/1000;lastTime=now;timeLeft-=dt;
  if(timeLeft<=0){timeLeft=0;run=false;var b=parseInt(localStorage.getItem('best-rhythm-v'+mode)||'0');if(score>b)localStorage.setItem('best-rhythm-v'+mode,score);bs.textContent=score;tm.textContent='结束!';return;}
  tm.textContent=Math.ceil(timeLeft)+'s';
  update(dt);draw();requestAnimationFrame(loop);
}
function spawnBall(){
  var xpos=40+Math.random()*(cv.width-80);
  var ypos=40+Math.random()*(cv.height-80);
  balls.push({x:xpos,y:ypos,r:22+Math.random()*10,color:COLORS[Math.floor(Math.random()*COLORS.length)],vx:(Math.random()-0.5)*40,vy:(Math.random()-0.5)*40,age:0,pulse:0});
}
function update(dt){
  var rate=mode===1?1.0:0.7;
  if(Math.random()<rate*dt)spawnBall();
  var sm=1+(60-timeLeft)*0.005;
  for(var i=0;i<balls.length;i++){
    var b=balls[i];b.age+=dt;b.pulse=Math.sin(b.age*8)*3;
    if(mode===1){b.x+=b.vx*dt*sm;b.y+=b.vy*dt*sm;if(b.x<b.r||b.x>cv.width-b.r)b.vx*=-1;if(b.y<b.r||b.y>cv.height-b.r)b.vy*=-1;}
    else{b.vx+=(Math.random()-0.5)*20*dt;b.vy+=(Math.random()-0.5)*20*dt;b.vx*=0.98;b.vy*=0.98;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<b.r){b.x=b.r;b.vx*=-1;}if(b.x>cv.width-b.r){b.x=cv.width-b.r;b.vx*=-1;}if(b.y<b.r){b.y=b.r;b.vy*=-1;}if(b.y>cv.height-b.r){b.y=cv.height-b.r;b.vy*=-1;}}
  }
  balls=balls.filter(function(b){return b.age<8;});
}
function draw(){
  x.fillStyle=mode===1?'#0a0f0a':'#0f0a1a';x.fillRect(0,0,cv.width,cv.height);
  for(var b of balls){x.save();x.shadowColor=b.color;x.shadowBlur=20;x.strokeStyle=b.color;x.lineWidth=3;x.beginPath();x.arc(b.x,b.y,b.r+b.pulse,0,Math.PI*2);x.stroke();x.fillStyle=b.color+'44';x.fill();x.restore();}
}
cv.addEventListener('click',function(e){
  if(!run)return;
  var r=cv.getBoundingClientRect();var mx=e.clientX-r.left,my=e.clientY-r.top;
  var hit=false;
  for(var i=balls.length-1;i>=0;i--){
    var b=balls[i];var dx=b.x-mx,dy=b.y-my;
    if(Math.sqrt(dx*dx+dy*dy)<b.r+10){balls.splice(i,1);hit=true;combo++;var pts=10*(1+Math.floor(combo/5)*0.5);score+=Math.floor(pts);sc.textContent=score;cm.textContent=combo;
      var bs2=parseInt(localStorage.getItem('best-rhythm-v'+mode)||'0');if(score>bs2){localStorage.setItem('best-rhythm-v'+mode,score);bs.textContent=score;}
      if(combo>=3){cd.textContent='×'+combo;cd.style.opacity='1';}
      if(comboTimer)clearTimeout(comboTimer);comboTimer=setTimeout(function(){cd.style.opacity='0';},600);break;
    }
  }
  if(!hit){combo=0;cm.textContent=0;cd.style.opacity='0';}
});
document.getElementById('overlayBtn').addEventListener('click',startGame);
bs.textContent=localStorage.getItem('best-rhythm-v1')||'0';
})();