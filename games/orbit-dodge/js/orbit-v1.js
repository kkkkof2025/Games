/**
 * Orbit Dodge V1 - Single Orbit
 * 单轨道：在一个圆形轨道上移动躲避障碍
 */
(function(g){const C={bg:'#0a0a1a',orbit:'#302050',player:'#ff00aa',obstacle:'#ff3366',trail:'#ff00aa44',text:'#e0e0ff'};
function create(){let cv,ctx,w,h,cx,cy,radius,setHud,setStatus;let running=false,score=0,level=1,angle=0,speed=0.03,obstacles=[],playerAngle=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;cx=w/2;cy=h/2;radius=Math.min(w,h)*0.35;reset();draw();setStatus('空格键跳跃，躲避红色障碍！');document.addEventListener('keydown',onKey);}
function reset(){running=false;score=0;level=1;angle=0;playerAngle=0;obstacles=[];update();}
function update(){setHud({score,level,level:+localStorage.getItem('best-orbit-v1')||0,state:running?'游戏中':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.strokeStyle=C.orbit;ctx.lineWidth=4;ctx.stroke();
const px=cx+Math.cos(playerAngle)*radius;const py=cy+Math.sin(playerAngle)*radius;
ctx.beginPath();ctx.arc(px,py,15,0,Math.PI*2);ctx.fillStyle=C.player;ctx.shadowColor=C.player;ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;
obstacles.forEach(ob=>{const ox=cx+Math.cos(ob.angle)*radius;const oy=cy+Math.sin(ob.angle)*radius;ctx.beginPath();ctx.arc(ox,oy,12,0,Math.PI*2);ctx.fillStyle=C.obstacle;ctx.fill();});
ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('得分: '+score,cx,40);}
function onKey(e){if(e.code==='Space'&&running){playerAngle+=Math.PI*0.5;}}
function spawnObstacle(){const a=angle+Math.PI;obstacles.push({angle:a,speed:0.015+level*0.002});}
function loop(){if(!running)return;angle+=speed;playerAngle+=speed;obstacles.forEach(ob=>ob.angle+=ob.speed);
obstacles=obstacles.filter(ob=>{const diff=Math.abs(ob.angle-playerAngle)%(Math.PI*2);const d=Math.min(diff,Math.PI*2-diff);if(d<0.15){gameOver();return false;}return ob.angle<angle+Math.PI*2;});
score++;if(score%200===0){level++;spawnObstacle();}draw();}
function start(){if(running)return;reset();running=true;update();spawnObstacle();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function gameOver(){running=false;setStatus('游戏结束！得分:'+score);const best=+localStorage.getItem('best-orbit-v1')||0;if(score>best)localStorage.setItem('best-orbit-v1',score);update();}
function togglePause(){if(!running)return;setStatus('暂停');}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);}
return{mount,start,togglePause,restart,destroy};}
g.OrbitArcade=g.OrbitArcade||{};g.OrbitArcade.createOrbitV1=create;})(window);
