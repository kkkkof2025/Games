/**
 * Pulse Catch V1 - Single Pulse
 * 单脉冲：点击扩散中的脉冲捕捉得分
 */
(function(g){const C={bg:'#0a1020',pulse:'#ff00aa',pulseLight:'#ff66cc',target:'#00ffaa',text:'#e0e8ff'};
function create(){let cv,ctx,w,h,cx,cy,setHud,setStatus;let running=false,score=0,level=1,pulseRadius=0,targetRadius=0,maxRadius=0,speed=2;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;cx=w/2;cy=h/2;maxRadius=Math.min(w,h)/2-50;reset();draw();setStatus('当脉冲接近目标圈时点击捕捉！');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;pulseRadius=0;targetRadius=0;speed=2;update();}
function update(){setHud({score,level,level:+localStorage.getItem('best-pulse-v1')||0,state:running?'捕捉!':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
if(targetRadius>0){ctx.beginPath();ctx.arc(cx,cy,targetRadius,0,Math.PI*2);ctx.strokeStyle=C.target;ctx.lineWidth=3;ctx.stroke();ctx.font='16px Barlow';ctx.fillStyle=C.target;ctx.textAlign='center';ctx.fillText('目标',cx,cy-targetRadius-10);}
if(pulseRadius>0){const alpha=1-pulseRadius/maxRadius;ctx.beginPath();ctx.arc(cx,cy,pulseRadius,0,Math.PI*2);ctx.strokeStyle=`rgba(255,0,170,${alpha})`;ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,pulseRadius,0,Math.PI*2);ctx.fillStyle=`rgba(255,0,170,${alpha*0.2})`;ctx.fill();}
ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('关卡 '+level,cx,40);}
function newRound(){pulseRadius=0;targetRadius=50+Math.random()*(maxRadius-100);speed=1.5+level*0.3;}
function onClick(){if(!running)return;const diff=Math.abs(pulseRadius-targetRadius);if(diff<15){const points=Math.round(100-diff*5);score+=Math.max(10,points);level++;setStatus('完美! +'+points+'分');newRound();}else if(diff<40){score+=10;setStatus('一般 +10分');newRound();}else{setStatus('失误!');}update();draw();}
function loop(){if(!running)return;pulseRadius+=speed;if(pulseRadius>maxRadius){pulseRadius=0;speed*=1.02;score-=5;update();}draw();}
function start(){if(running)return;reset();running=true;newRound();update();const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.PulseArcade=g.PulseArcade||{};g.PulseArcade.createPulseV1=create;})(window);
