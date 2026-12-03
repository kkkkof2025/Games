/**
 * Reaction V1 - Simple Reaction
 * 简单反应：等待绿色出现后立即点击
 */
(function(g){const C={wait:'#1a0a28',ready:'#ff3366',go:'#00ff88',text:'#f0e6ff'};
function create(){let cv,ctx,w,h,setHud,setStatus;let state='idle',startTime=0,times=[],rounds=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('等待绿色出现后点击！');cv.addEventListener('click',onClick);}
function reset(){state='idle';times=[];rounds=0;update();}
function update(){const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):'-';const best=times.length?Math.min(...times):'-';setHud({score:rounds,lives:avg,level:best,state:state==='idle'?'空闲':(state==='wait'?'等待...':'点击!')});}
function draw(){ctx.fillStyle=state==='wait'?C.wait:(state==='go'?C.go:C.ready);ctx.fillRect(0,0,w,h);ctx.font='bold 48px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';
if(state==='idle'){ctx.fillText('点击开始',w/2,h/2);}else if(state==='wait'){ctx.fillText('等待绿色...',w/2,h/2);}else if(state==='go'){ctx.fillText('点击!',w/2,h/2-40);ctx.font='bold 32px Chakra Petch';ctx.fillText('反应时间: '+(Date.now()-startTime)+'ms',w/2,h/2+40);}else if(state==='result'){ctx.fillText(times[times.length-1]+'ms',w/2,h/2-40);ctx.font='24px Chakra Petch';ctx.fillText('点击继续',w/2,h/2+40);}}
function onClick(){if(state==='idle'||state==='result'){state='wait';draw();const delay=1500+Math.random()*3000;setTimeout(()=>{state='go';startTime=Date.now();draw();},delay);}else if(state==='go'){const rt=Date.now()-startTime;times.push(rt);rounds++;state='result';update();draw();}else if(state==='wait'){state='result';setStatus('太早了！点击重试');draw();}}
function start(){if(state==='idle')onClick();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.ReactionArcade=g.ReactionArcade||{};g.ReactionArcade.createReactionV1=create;})(window);
