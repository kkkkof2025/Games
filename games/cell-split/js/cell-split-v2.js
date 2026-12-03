(function(){
var cv=document.getElementById('game-canvas');
var x=cv.getContext('2d');
cv.width=960;cv.height=540;
var W=cv.width,H=cv.height;
var player={x:W/2,y:H/2,r:15,vx:0,vy:0};
var cells=[];
var score=0,run=false;
var KC={};
function spawnFood(){for(var i=0;i<20;i++)cells.push({x:Math.random()*W,y:Math.random()*H,r:5,color:'#2ecc71',type:'food'});}
function start(){player={x:W/2,y:H/2,r:15,vx:0,vy:0};cells=[];score=0;spawnFood();run=true;loop();}
function loop(){if(!run)return;up();dr();requestAnimationFrame(loop);}
function up(){
  if(KC['ArrowLeft']||KC['a'])player.vx-=0.4;
  if(KC['ArrowRight']||KC['d'])player.vx+=0.4;
  if(KC['ArrowUp']||KC['w'])player.vy-=0.4;
  if(KC['ArrowDown']||KC['s'])player.vy+=0.4;
  player.vx*=0.93;player.vy*=0.93;
  var spd=Math.sqrt(player.vx*player.vx+player.vy*player.vy);
  if(spd>5)spd=5;
  var ang=Math.atan2(player.vy,player.vx);
  player.vx=Math.cos(ang)*spd;player.vy=Math.sin(ang)*spd;
  player.x+=player.vx;player.y+=player.vy;
  if(player.x<player.r)player.x=player.r;if(player.x>W-player.r)player.x=W-player.r;
  if(player.y<player.r)player.y=player.r;if(player.y>H-player.r)player.y=H-player.r;
  for(var i=cells.length-1;i>=0;i--){
    var c=cells[i];
    var dx=c.x-player.x,dy=c.y-player.y;
    if(Math.sqrt(dx*dx+dy*dy)<player.r+c.r){
      if(c.type==='food'){player.r+=1;score+=20;cells.splice(i,1);}
      else if(c.type==='enemy'){player.r-=5;score-=30;cells.splice(i,1);if(player.r<10){run=false;}}
    }
  }
  if(Math.random()<0.03)spawnFood();
  if(Math.random()<0.008&&cells.filter(function(f){return f.type==='enemy';}).length<8)cells.push({x:Math.random()*W,y:Math.random()*H,r:12+Math.random()*15,color:'#9b59b6',type:'enemy'});
  document.getElementById('score-value').textContent=score;
}
function dr(){
  x.fillStyle='#0a0a2a';x.fillRect(0,0,W,H);
  for(var c of cells){x.fillStyle=c.color;x.beginPath();x.arc(c.x,c.y,c.r,0,Math.PI*2);x.fill();}
  x.fillStyle='#e67e22';x.beginPath();x.arc(player.x,player.y,player.r,0,Math.PI*2);x.fill();
  x.fillStyle='#fff';x.font='14px sans-serif';x.textAlign='left';x.fillText('分数:'+score+' 质量:'+Math.floor(player.r),10,20);
}
document.addEventListener('keydown',function(e){KC[e.key]=true;});
document.addEventListener('keyup',function(e){delete KC[e.key];});
document.getElementById('start-btn').addEventListener('click',function(){start();});
start();
})();