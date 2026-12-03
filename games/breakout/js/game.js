(function(){
var c=document.getElementById('gc')||document.querySelector('canvas');
var x=c.getContext('2d');
c.width=480;c.height=560;
var W=c.width,H=c.height;
var sc=document.getElementById('score');
var lv=document.getElementById('lives');
var bs=document.getElementById('best');
var mo=1,score=0,lives=3,gs='idle',run=false;
var pd={x:W/2-40,y:H-30,w:80,h:12};
var bl={x:W/2,y:H-50,vx:3,vy:-3,r:6};
var bks=[],rows=5,cols=8;
var KC={};
var BC=['#e74c3c','#e67e22','#f1c40f','#2ecc71','#3498db'];
function mkB(){bks=[];var bw=Math.floor((W-20)/cols)-2;var bh=20;for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var tp=mo===2&&r===0&&c%3===0?'stone':mo===2&&r===0&&c%3===1?'ice':'normal';var hit=tp==='ice'?2:1;var pts=tp==='stone'?0:tp==='ice'?5:tp==='gold'?50:10;bks.push({x:10+c*(bw+2),y:60+r*(bh+2),w:bw,h:bh,type:tp,hits:hit,maxHits:hit,pts:pts,color:BC[r]||'#aaa'});}}}
function rsBl(){bl={x:pd.x+pd.w/2,y:pd.y-10,vx:(Math.random()-0.5)*4,v:-3,r:6};}
function dr(){x.fillStyle='#0a0a2a';x.fillRect(0,0,W,H);for(var b of bks){if(b.hits<=0)continue;x.globalAlpha=b.type==='ice'?0.7:1;x.fillStyle=b.color;if(b.type==='stone')x.fillStyle='#555';x.fillRect(b.x,b.y,b.w,b.h);x.globalAlpha=1;}x.fillStyle='#fff';x.fillRect(pd.x,pd.y,pd.w,pd.h);x.beginPath();x.arc(bl.x,bl.y,bl.r,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.fillStyle='#ffd700';x.font='16px sans-serif';x.textAlign='left';x.textBaseline='top';x.fillText('分数:'+score+' 生命:'+lives+' 最高:'+bs.textContent,10,10);if(gs==='idle'){x.fillStyle='rgba(0,0,0,0.5)';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 24px sans-serif';x.textAlign='center';x.fillText('按空格发球',W/2,H/2);}if(gs==='over'){x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#e74c3c';x.font='bold 28px sans-serif';x.textAlign='center';x.fillText('游戏结束',W/2,H/2-20);x.fillStyle='#fff';x.font='18px sans-serif';x.fillText('分数:'+score,W/2,H/2+20);x.fillText('按空格重新开始',W/2,H/2+50);}if(gs==='win'){x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);x.fillStyle='#2ecc71';x.font='bold 28px sans-serif';x.textAlign='center';x.fillText('通关!',W/2,H/2-20);x.fillStyle='#fff';x.font='18px sans-serif';x.fillText('分数:'+score,W/2,H/2+20);}}
function up(){if(gs!=='running')return;if(KC['ArrowLeft']||KC['a'])pd.x=Math.max(0,pd.x-6);if(KC['ArrowRight']||KC['d'])pd.x=Math.min(W-pd.w,pd.x+6);bl.x+=bl.vx;bl.y+=bl.vy;if(bl.x<=bl.r||bl.x>=W-bl.r)bl.vx*=-1;if(bl.y<=bl.r)bl.vy*=-1;if(bl.y+bl.r>=pd.y&&bl.y-bl.r<=pd.y+pd.h&&bl.x>=pd.x&&bl.x<=pd.x+pd.w){var hp=(bl.x-pd.x)/pd.w;bl.vx=(hp-0.5)*8;bl.vy=-Math.abs(bl.vy);if(Math.abs(bl.vy)<2)bl.vy=-2;}if(bl.y>H+20){lives--;lv.textContent=lives;if(lives<=0){gs='over';sv();}else{rsBl();gs='idle';}}for(var b of bks){if(b.hits<=0)continue;if(bl.x+bl.r>b.x&&bl.x-bl.r<b.x+b.w&&bl.y+bl.r>b.y&&bl.y-bl.r<b.y+b.h){if(b.type==='stone'){bl.vy*=-1;continue;}b.hits--;if(b.hits<=0){score+=b.pts;sc.textContent=score;var rem=bks.filter(function(y){return y.hits>0;}).length;if(rem===0){gs='win';sv();}}bl.vy*=-1;break;}}}
function sv(){var k='best-breakout-v'+mo;var b=parseInt(localStorage.getItem(k)||'0');if(score>b)localStorage.setItem(k,score);bs.textContent=score;}
function st(){score=0;lives=3;gs='idle';pd={x:W/2-40,y:H-30,w:80,h:12};rsBl();mkB();sc.textContent=0;lv.textContent=3;bs.textContent=localStorage.getItem('best-breakout-v'+mo)||'0';run=true;lp();}
function lp(){if(!run)return;up();dr();requestAnimationFrame(lp);}
document.addEventListener('keydown',function(e){KC[e.key]=true;if(e.key===' '){e.preventDefault();if(gs==='idle')gs='running';else if(gs==='over'||gs==='win')st();}});
document.addEventListener('keyup',function(e){delete KC[e.key];});
var bv1=document.getElementById('btn-v1');
var bv2=document.getElementById('btn-v2');
if(bv1)bv1.addEventListener('click',function(){mo=1;st();});
if(bv2)bv2.addEventListener('click',function(){mo=2;st();});
st();
})();