/**
 * Reaction V2 - Choice Reaction
 * 选择反应：根据颜色点击对应方向
 */
(function(g){const C={bg:'#1a0a28',colors:['#ff3366','#00ff88','#3366ff','#ffcc00'],dirs:['上','右','下','左'],text:'#f0e6ff'};
function create(){let cv,ctx,w,h,setHud,setStatus;let state='idle',targetColor=0,startTime=0,times=[],rounds=0,errors=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('按颜色对应的箭头键！');document.addEventListener('keydown',onKey);}
function reset(){state='idle';times=[];rounds=0;errors=0;update();}
function update(){const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):'-';const best=times.length?Math.min(...times):'-';setHud({score:rounds,lives:avg,level:best,state:state==='idle'?'空闲':(state==='wait'?'准备...':'反应!')});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
if(state==='idle'){ctx.font='bold 36px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('按空格开始',w/2,h/2);
C.colors.forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(w/2+(i-1.5)*120,h/2+100,40,0,Math.PI*2);ctx.fill();ctx.fillStyle=C.text;ctx.font='20px Barlow';ctx.fillText(C.dirs[i],w/2+(i-1.5)*120,h/2+160);});
}else if(state==='wait'||state==='go'){
ctx.fillStyle=C.colors[targetColor];ctx.beginPath();ctx.arc(w/2,h/2-50,80,0,Math.PI*2);ctx.fill();
ctx.font='bold 32px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('按 '+C.dirs[targetColor]+' 键',w/2,h/2+80);
if(state==='go'){ctx.font='24px Barlow';ctx.fillText((Date.now()-startTime)+'ms',w/2,h/2+130);}}else if(state==='result'){
ctx.font='bold 48px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText(times[times.length-1]+'ms',w/2,h/2);ctx.font='24px Barlow';ctx.fillText('空格继续',w/2,h/2+60);}}
function onKey(e){if(e.code==='Space'&&(state==='idle'||state==='result')){state='wait';targetColor=Math.floor(Math.random()*4);draw();setTimeout(()=>{state='go';startTime=Date.now();draw();},1000+Math.random()*1500);}
else if(state==='go'){const keyMap={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3};if(keyMap[e.code]===targetColor){times.push(Date.now()-startTime);rounds++;state='result';update();draw();}else{errors++;setStatus('错误！方向:'+C.dirs[targetColor]);}}}
function start(){if(state==='idle')state='wait';draw();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);}
return{mount,start,togglePause,restart,destroy};}
g.ReactionArcade=g.ReactionArcade||{};g.ReactionArcade.createReactionV2=create;})(window);
