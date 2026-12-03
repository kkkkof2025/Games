/**
 * Wave Rider V1 - Classic
 * 经典滑行：在波浪上滑行，控制高度躲避
 */
(function(g){const C={bg:'#0a1520',wave:'#0066aa',waveLight:'#00aaff',rider:'#ffcc00',text:'#e0f0ff'};
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,speed=3,playerY,playerX,velocity=0,wavePoints=[],time=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;playerX=100;reset();draw();setStatus('上/下键控制高度，在波浪上滑行！');document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKeyUp);}
function reset(){running=false;score=0;speed=3;playerY=h/2;velocity=0;wavePoints=[];time=0;for(let i=0;i<w+100;i+=10)wavePoints.push(i);update();}
function update(){setHud({score,level:Math.round(speed*10),level:+localStorage.getItem('best-wave-v1')||0,state:running?'滑行':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
ctx.beginPath();ctx.moveTo(0,h);for(let i=0;i<wavePoints.length;i++){const x=wavePoints[i]-time;const y=h/2+Math.sin((x+time)*0.02)*80+Math.sin((x+time)*0.01)*40;ctx.lineTo(x,y);}ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=C.wave;ctx.fill();
ctx.beginPath();for(let i=0;i<wavePoints.length;i++){const x=wavePoints[i]-time;const y=h/2+Math.sin((x+time)*0.02)*80+Math.sin((x+time)*0.01)*40;ctx.lineTo(x,y);}ctx.strokeStyle=C.waveLight;ctx.lineWidth=3;ctx.stroke();
ctx.beginPath();ctx.arc(playerX,playerY,15,0,Math.PI*2);ctx.fillStyle=C.rider;ctx.shadowColor=C.rider;ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;
ctx.font='bold 20px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='right';ctx.fillText('得分: '+score,w-20,30);}
let keys={};function onKey(e){if(e.code==='ArrowUp'||e.code==='KeyW')keys.up=true;if(e.code==='ArrowDown'||e.code==='KeyS')keys.down=true;}
function onKeyUp(e){if(e.code==='ArrowUp'||e.code==='KeyW')keys.up=false;if(e.code==='ArrowDown'||e.code==='KeyS')keys.down=false;}
function getWaveY(x){return h/2+Math.sin((x+time)*0.02)*80+Math.sin((x+time)*0.01)*40;}
function loop(){if(!running)return;time+=speed;
if(keys.up)velocity-=1;if(keys.down)velocity+=1;velocity*=0.95;playerY+=velocity;
const waveY=getWaveY(playerX);if(playerY>waveY-10&&playerY<waveY+10){score++;if(score%100===0)speed+=0.5;}
if(playerY<20||playerY>h-20)gameOver();update();draw();}
function start(){if(running)return;reset();running=true;update();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function gameOver(){running=false;setStatus('游戏结束！得分:'+score);const best=+localStorage.getItem('best-wave-v1')||0;if(score>best)localStorage.setItem('best-wave-v1',score);update();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKeyUp);}
return{mount,start,togglePause,restart,destroy};}
g.WaveArcade=g.WaveArcade||{};g.WaveArcade.createWaveV1=create;})(window);
