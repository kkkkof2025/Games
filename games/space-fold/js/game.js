(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=520;cv.height=520;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var mode=1,score=0,run=false,player={x:W/2,y:H/2},obstacles=[],gridSize=2,portals=[];
var KC={};
function switchV(v){mode=v;gridSize=v===1?2:3;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;run=true;player={x:W/2,y:H/2};obstacles=[];portals=[];
  for(var i=0;i<3;i++)obstacles.push({x:Math.random()*W,y:Math.random()*H,w:40,h:40});
  portals=[{x1:50,y1:50,x2:W-80,y2:H-80}];
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-space-fold-v'+mode)||'0';
  loop();
}
function loop(){if(!run)return;up();dr();requestAnimationFrame(loop);}
function checkPortal(){
  for(var p of portals){
    if(player.x>p.x1&&player.x<p.x1+40&&player.y>p.y1&&player.y<p.y1+40){
      player.x=p.x2+20;player.y=p.y2+20;score+=50;scoreEl.textContent=score;
    }
    if(player.x>p.x2&&player.x<p.x2+40&&player.y>p.y2&&player.y<p.y2+40){
      player.x=p.x1+20;player.y=p.y1+20;score+=50;scoreEl.textContent=score;
    }
  }
}
function up(){
  if(KC['ArrowLeft']||KC['a'])player.x-=3;
  if(KC['ArrowRight']||KC['d'])player.x+=3;
  if(KC['ArrowUp']||KC['w'])player.y-=3;
  if(KC['ArrowDown']||KC['s'])player.y+=3;
  if(KC[' '])checkPortal();
  player.x=Math.max(5,Math.min(W-5,player.x));
  player.y=Math.max(5,Math.min(H-5,player.y));
  for(var o of obstacles){
    if(player.x+5>o.x&&player.x-5<o.x+o.w&&player.y+5>o.y&&player.y-5<o.y+o.h){
      score-=20;scoreEl.textContent=score;player.x=W/2;player.y=H/2;
    }
  }
  score+=1;scoreEl.textContent=score;
}
function dr(){
  x.fillStyle='#050510';x.fillRect(0,0,W,H);
  // grid
  x.strokeStyle='rgba(136,85,255,0.1)';x.lineWidth=1;
  var gs=mode===1?W/2:W/3;
  for(var xi=0;xi<=W;xi+=gs){x.beginPath();x.moveTo(xi,0);x.lineTo(xi,H);x.stroke();}
  for(var yi=0;yi<=H;yi+=gs){x.beginPath();x.moveTo(0,yi);x.lineTo(W,yi);x.stroke();}
  // portals
  x.strokeStyle='#a855f7';x.lineWidth=3;
  for(var p of portals){
    x.strokeRect(p.x1,p.y1,40,40);x.strokeRect(p.x2,p.y2,40,40);
    x.fillStyle='rgba(168,85,247,0.2)';x.fillRect(p.x1,p.y1,40,40);x.fillRect(p.x2,p.y2,40,40);
    x.fillStyle='#a855f7';x.font='10px sans-serif';x.textAlign='center';x.fillText('A',p.x1+20,p.y1+25);x.fillText('B',p.x2+20,p.y2+25);
  }
  // obstacles
  x.fillStyle='#e74c3c';
  for(var o of obstacles)x.fillRect(o.x,o.y,o.w,o.h);
  x.fillStyle='#3498db';x.fillRect(player.x-5,player.y-5,10,10);
  x.fillStyle='rgba(0,0,0,0.5)';x.fillRect(0,0,W,25);
  x.fillStyle='#fff';x.font='12px sans-serif';x.textAlign='left';x.fillText('分数:'+score+' [空格]传送',10,16);
}
document.addEventListener('keydown',function(e){KC[e.key]=true;});
document.addEventListener('keyup',function(e){delete KC[e.key];});
startGame();
})();