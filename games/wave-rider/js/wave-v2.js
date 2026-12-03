/**
 * Wave Rider V2 - Obstacle Mode
 * 障碍模式：躲避波浪中的障碍物
 */
(function(g){const C={bg:'#0a1520',wave:'#0066aa',rider:'#ffcc00',obstacle:'#ff4444',text:'#e0f0ff'};
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,speed=4,playerY,playerX,velocity=0,time=0,obstacles=[];
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;playerX=120;reset();draw();setStatus('躲避红色障碍物！上/下控制');document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKeyUp);}
function reset(){running=false;score=0;speed=4;playerY=h/2;velocity=0;time=0;obstacles=[];update();}
function update(){setHud({score,level:Math.round(speed*10),level:+localStorage.getItem('best-wave-v2')||0,state:running?'滑行':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
ctx.beginPath();for(let i=0;i<=w+50;i+=10){const y=h/2+Math.sin((i+time)*0.02)*60;ctx.lineTo(i,y);}ctx.strokeStyle=C.wave;ctx.lineWidth=2;ctx.stroke();
ctx.beginPath();ctx.arc(playerX,playerY,12,0,Math.PI*2);ctx.fillStyle=C.rider;ctx.shadowColor=C.rider;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
obstacles.forEach(ob=>{ctx.beginPath();ctx.arc(ob.x,ob.y,20,0,Math.PI*2);ctx.fillStyle=C.obstacle;ctx.fill();});
ctx.font='bold 20px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='right';ctx.fillText('得分: '+score,w-20,30);}
let keys={};function onKey(e){if(e.code==='ArrowUp'||e.code==='KeyW')keys.up=true;if(e.code==='ArrowDown'||e.code==='KeyS')keys.down=true;}
function onKeyUp(e){if(e.code==='ArrowUp'||e.code==='KeyW')keys.up=false;if(e.code==='ArrowDown'||e.code==='KeyS')keys.down=false;}
function spawnObstacle(){const y=100+Math.random()*(h-200);obstacles.push({x:w+50,y});}
function loop(){if(!running)return;time+=speed;
if(keys.up)velocity-=1.5;if(keys.down)velocity+=1.5;velocity*=0.92;playerY+=velocity;playerY=Math.max(30,Math.min(h-30,playerY));
obstacles.forEach(ob=>ob.x-=speed);obstacles=obstacles.filter(ob=>{if(Math.hypot(ob.x-playerX,ob.y-playerY)<30){gameOver();return false;}return ob.x>-50;});
score++;if(score%150===0){speed+=0.3;spawnObstacle();}update();draw();}
function start(){if(running)return;reset();running=true;spawnObstacle();update();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function gameOver(){running=false;setStatus('撞到障碍！得分:'+score);const best=+localStorage.getItem('best-wave-v2')||0;if(score>best)localStorage.setItem('best-wave-v2',score);update();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKeyUp);}
return{mount,start,togglePause,restart,destroy};}
g.WaveArcade=g.WaveArcade||{};g.WaveArcade.createWaveV2=create;})(window);
