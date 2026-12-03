/**
 * Echo Radar V1 - Single Target
 */
(function createEchoV1(global) {
  const C={bg:'#0a0a1a',pulse:'#00e5ff',hit:'#4caf50',text:'#00e5ff'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,tX,tY,pulses,score,level,pLeft,isRun,gLoop,found;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;reset();draw();setStatus('点击发射声波，找到隐藏目标！');canvas.addEventListener('click',onClick);}
    function reset(){tX=100+Math.random()*(w-200);tY=100+Math.random()*(h-200);pulses=[];score=0;level=1;pLeft=5;isRun=false;found=false;hud();}
    function hud(){setHud({score,lives:pLeft,level,state:isRun?(found?'找到!':'搜索中'):'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#0a2a3a';ctx.lineWidth=0.5;for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      pulses.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.strokeStyle='rgba(0,229,255,'+(1-p.r/p.mr)+')';ctx.lineWidth=2;ctx.stroke();p.r+=3;});
      pulses=pulses.filter(p=>p.r<p.mr);
      if(found){ctx.fillStyle=C.hit;ctx.beginPath();ctx.arc(tX,tY,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
      ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('脉冲剩余: '+pLeft,10,24);
      if(!found&&isRun&&pulses.length){const lp=pulses[pulses.length-1];const d=Math.round(Math.hypot(tX-lp.x,tY-lp.y));ctx.fillText('回声距离: '+d,10,48);}
    }
    function onClick(e){
      if(!isRun||found||pLeft<=0)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      pulses.push({x,y,r:0,mr:500});pLeft--;
      if(Math.hypot(tX-x,tY-y)<30){found=true;score+=pLeft*20+10;level++;const b=parseInt(localStorage.getItem('best-echo-v1')||0);if(score>b)localStorage.setItem('best-echo-v1',score);setStatus('找到目标！');setTimeout(()=>{tX=100+Math.random()*(w-200);tY=100+Math.random()*(h-200);pLeft=5;found=false;hud();draw();},1500);}
      hud();draw();
    }
    function step(){if(isRun)draw();}
    function start(){reset();isRun=true;gLoop=setInterval(step,30);hud();draw();setStatus('搜索开始！');}
    function togglePause(){}
    function restart(){clearInterval(gLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.EchoArcade=global.EchoArcade||{};global.EchoArcade.createV1=createGame;
})(window);