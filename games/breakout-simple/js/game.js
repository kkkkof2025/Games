(function(){
var cv=document.getElementById('gc');
var x=cv.getContext('2d');
cv.width=400;cv.height=480;
var W=cv.width,H=cv.height;
var score=0,lives=3,run=true;
var pd={x:W/2-30,y:H-25,w:60,h:10};
var bl={x:W/2,y:H-40,vx:3,vy:-3,r:5};
var KC={};
var bks=[];
var C=['#e74c3c','#e67e22','#f1c40f','#2ecc71','#3498db'];

function mkB(){bks=[];var bw=Math.floor((W-20)/8)-2;
  for(var r=0;r<5;r++)for(var c=0;c<8;c++)
    bks.push({x:10+c*(bw+2),y:50+r*22,w:bw,h:18,col:C[r],hits:1});
}
function st(){
  score=0;lives=3;pd={x:W/2-30,y:H-25,w:60,h:10};
  bl={x:pd.x+pd.w/2,y:pd.y-10,vx:(Math.random()-0.5)*2+3,vy:-3,r:5};
  mkB();run=true;lp();
}
function lp(){if(!run)return;up();dr();requestAnimationFrame(lp);}
function up(){
  if(KC['ArrowLeft']||KC['a'])pd.x=Math.max(0,pd.x-5);
  if(KC['ArrowRight']||KC['d'])pd.x=Math.min(W-pd.w,pd.x+5);
  bl.x+=bl.vx;bl.y+=bl.vy;
  if(bl.x<=bl.r||bl.x>=W-bl.r)bl.vx*=-1;
  if(bl.y<=bl.r)bl.vy*=-1;
  if(bl.y+bl.r>=pd.y&&bl.y-bl.r<=pd.y+pd.h&&bl.x>=pd.x&&bl.x<=pd.x+pd.w){
    var hp=(bl.x-pd.x)/pd.w;bl.vx=(hp-0.5)*6;bl.vy=-Math.abs(bl.vy);
  }
  if(bl.y>H+10){lives--;if(lives<=0){run=false;}else{bl={x:pd.x+pd.w/2,y:pd.y-10,vx:(Math.random()-0.5)*2+3,vy:-3,r:5};}}
  for(var b of bks){
    if(b.hits<=0)continue;
    if(bl.x+b.r>b.x&&bl.x-b.r<b.x+b.w&&bl.y+b.r>b.y&&bl.y-b.r<b.y+b.h){
      b.hits--;
      bl.vy*=-1;
      if(b.hits<=0){score+=10;
        if(bks.every(function(y){return y.hits<=0;})){score+=100;run=false;}
      }
      break;
    }
  }
}
function dr(){
  x.fillStyle='#0a0a2a';x.fillRect(0,0,W,H);
  for(var b of bks){if(b.hits<=0)continue;x.fillStyle=b.col;x.fillRect(b.x,b.y,b.w,b.h);}
  x.fillStyle='#fff';x.fillRect(pd.x,pd.y,pd.w,pd.h);
  x.beginPath();x.arc(bl.x,bl.y,bl.r,0,Math.PI*2);x.fillStyle='#fff';x.fill();
  x.fillStyle='#ffd700';x.font='12px sans-serif';x.textAlign='left';
  x.fillText('分数:'+score+' 生命:'+lives,5,15);
  if(!run){x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 20px sans-serif';x.textAlign='center';
    x.fillText(bks.every(function(y){return y.hits<=0;})?'通关!':'游戏结束',W/2,H/2-15);
    x.font='14px sans-serif';x.fillText('分数:'+score+' 按空格重新开始',W/2,H/2+15);}
}
document.addEventListener('keydown',function(e){KC[e.key]=true;if(e.key===' ')st();});
document.addEventListener('keyup',function(e){delete KC[e.key];});
st();
})();