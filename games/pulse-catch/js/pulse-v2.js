/**
 * Pulse Catch V2 - Multi Pulse
 * 多脉冲：同时追踪多个脉冲
 */
(function(g){const C={bg:'#0a1020',colors:['#ff00aa','#00aaff','#aaff00','#ffaa00']};
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,level=1,pulses=[],targets=[];
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('点击对应的脉冲捕捉！');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;pulses=[];targets=[];update();}
function update(){setHud({score,level,level:+localStorage.getItem('best-pulse-v2')||0,state:running?pulses.length+'脉冲':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);targets.forEach(t=>{ctx.beginPath();ctx.arc(t.x,t.y,t.radius,0,Math.PI*2);ctx.strokeStyle=t.color;ctx.lineWidth=3;ctx.stroke();});
pulses.forEach(p=>{const alpha=1-p.radius/p.maxRadius;ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.strokeStyle=p.color.replace(')',`,${alpha})`).replace('rgb','rgba');ctx.lineWidth=3;ctx.stroke();});
ctx.font='bold 24px Chakra Petch';ctx.fillStyle='#e0e8ff';ctx.textAlign='right';ctx.fillText('关卡 '+level,w-20,30);}
function spawnPulse(){const count=Math.min(4,1+Math.floor(level/3));pulses=[];targets=[];for(let i=0;i<count;i++){const x=100+Math.random()*(w-200);const y=100+Math.random()*(h-200);const color=C.colors[i%C.colors.length];const radius=30+Math.random()*60;pulses.push({x,y,radius:0,maxRadius:150,speed:1+level*0.2,color});targets.push({x,y,radius,color});}}
function onClick(e){if(!running)return;const rect=cv.getBoundingClientRect();const mx=(e.clientX-rect.left)*cv.width/rect.width;const my=(e.clientY-rect.top)*cv.height/rect.height;
for(let i=pulses.length-1;i>=0;i--){const p=pulses[i];const t=targets[i];if(Math.hypot(mx-p.x,my-p.y)<p.radius+20){const diff=Math.abs(p.radius-t.radius);if(diff<20){score+=Math.round(50-diff*2);pulses.splice(i,1);targets.splice(i,1);}else{score-=5;}break;}}if(pulses.length===0){level++;spawnPulse();}update();draw();}
function loop(){if(!running)return;pulses.forEach(p=>{p.radius+=p.speed;if(p.radius>p.maxRadius){score-=10;p.radius=0;p.speed*=1.05;}});draw();}
function start(){if(running)return;reset();running=true;spawnPulse();update();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.PulseArcade=g.PulseArcade||{};g.PulseArcade.createPulseV2=create;})(window);
