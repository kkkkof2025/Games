/**
 * Orbit Dodge V2 - Multi Orbit
 * 多轨道：在多个同心圆轨道上切换躲避
 */
(function(g){const C={bg:'#0a0a1a',orbit:['#302050','#401060','#500870'],player:'#00ffaa',obstacle:'#ff3366',text:'#e0e0ff'};
function create(){let cv,ctx,w,h,cx,cy,radii,setHud,setStatus;let running=false,score=0,level=1,playerOrbit=1,playerAngle=0,angle=0,obstacles=[];
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;cx=w/2;cy=h/2;radii=[Math.min(w,h)*0.2,Math.min(w,h)*0.3,Math.min(w,h)*0.4];reset();draw();setStatus('上/下键切换轨道，躲避障碍！');document.addEventListener('keydown',onKey);}
function reset(){running=false;score=0;level=1;playerOrbit=1;playerAngle=0;angle=0;obstacles=[];update();}
function update(){setHud({score,level,level:+localStorage.getItem('best-orbit-v2')||0,state:running?'轨道'+(playerOrbit+1):'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
radii.forEach((r,i)=>{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle=C.orbit[i];ctx.lineWidth=3;ctx.stroke();});
const px=cx+Math.cos(playerAngle)*radii[playerOrbit];const py=cy+Math.sin(playerAngle)*radii[playerOrbit];
ctx.beginPath();ctx.arc(px,py,12,0,Math.PI*2);ctx.fillStyle=C.player;ctx.shadowColor=C.player;ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;
obstacles.forEach(ob=>{const ox=cx+Math.cos(ob.angle)*radii[ob.orbit];const oy=cy+Math.sin(ob.angle)*radii[ob.orbit];ctx.beginPath();ctx.arc(ox,oy,10,0,Math.PI*2);ctx.fillStyle=C.obstacle;ctx.fill();});
ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('得分: '+score,cx,40);}
function onKey(e){if(!running)return;if(e.code==='ArrowUp'||e.code==='KeyW')playerOrbit=Math.max(0,playerOrbit-1);if(e.code==='ArrowDown'||e.code==='KeyS')playerOrbit=Math.min(2,playerOrbit+1);update();}
function spawnObstacle(){const orbit=Math.floor(Math.random()*3);const a=angle+Math.PI;obstacles.push({angle:a,orbit,speed:0.012+level*0.001});}
function loop(){if(!running)return;angle+=0.02;playerAngle+=0.02;obstacles.forEach(ob=>ob.angle+=ob.speed);
obstacles=obstacles.filter(ob=>{if(ob.orbit===playerOrbit){const diff=Math.abs(ob.angle-playerAngle)%(Math.PI*2);if(Math.min(diff,Math.PI*2-diff)<0.12){gameOver();return false;}}return ob.angle<angle+Math.PI*2;});
score++;if(score%150===0){level++;spawnObstacle();}draw();}
function start(){if(running)return;reset();running=true;update();spawnObstacle();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function gameOver(){running=false;setStatus('游戏结束！得分:'+score);const best=+localStorage.getItem('best-orbit-v2')||0;if(score>best)localStorage.setItem('best-orbit-v2',score);update();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);}
return{mount,start,togglePause,restart,destroy};}
g.OrbitArcade=g.OrbitArcade||{};g.OrbitArcade.createOrbitV2=create;})(window);
