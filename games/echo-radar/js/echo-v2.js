/**
 * Echo Radar V2 - Multi Target
 */
(function createEchoV2(global) {
  const C={bg:'#0a0a1a',pulse:'#00e5ff',hit:'#4caf50',text:'#00e5ff'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,targets,pulses,score,level,pLeft,isRun,gLoop,fCnt;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;reset();draw();setStatus('找到所有3个隐藏目标！');canvas.addEventListener('click',onClick);}
    function reset(){targets=[];for(let i=0;i<3;i++)targets.push({x:100+Math.random()*(w-200),y:100+Math.random()*(h-200),found:false});pulses=[];score=0;level=1;pLeft=8;isRun=false;fCnt=0;hud();}
    function hud(){setHud({score,lives:pLeft,level,state:isRun?fCnt+'/3':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#0a2a3a';ctx.lineWidth=0.5;for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      pulses.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.strokeStyle='rgba(0,229,255,'+(1-p.r/p.mr)+')';ctx.lineWidth=2;ctx.stroke();targets.forEach(t=>{if(!t.found&&Math.hypot(t.x-p.x,t.y-p.y)<p.r+5&&Math.hypot(t.x-p.x,t.y-p.y)>p.r-5){ctx.beginPath();ctx.arc(t.x,t.y,10,0,Math.PI*2);ctx.strokeStyle='rgba(255,87,34,'+(1-p.r/p.mr)+')';ctx.lineWidth=2;ctx.stroke();}});p.r+=4;});
      pulses=pulses.filter(p=>p.r<p.mr);
      targets.forEach(t=>{if(t.found){ctx.fillStyle=C.hit;ctx.beginPath();ctx.arc(t.x,t.y,12,0,Math.PI*2);ctx.fill();}});
      ctx.font='bold 16px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('脉冲: '+pLeft+'  找到: '+fCnt+'/3',10,24);
    }
    function onClick(e){
      if(!isRun||pLeft<=0)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      pulses.push({x,y,r:0,mr:600});pLeft--;
      targets.forEach(t=>{if(!t.found&&Math.hypot(t.x-x,t.y-y)<25){t.found=true;fCnt++;score+=30;if(fCnt>=3){score+=pLeft*15;level++;const b=parseInt(localStorage.getItem('best-echo-v2')||0);if(score>b)localStorage.setItem('best-echo-v2',score);setStatus('全部找到！');setTimeout(()=>{targets=[];for(let i=0;i<3+Math.floor(level/3);i++)targets.push({x:100+Math.random()*(w-200),y:100+Math.random()*(h-200),found:false});pLeft=8;fCnt=0;hud();},1500);}}});
      hud();draw();
    }
    function step(){if(isRun)draw();}
    function start(){reset();isRun=true;gLoop=setInterval(step,30);hud();draw();setStatus('多目标搜索开始！');}
    function togglePause(){}
    function restart(){clearInterval(gLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.EchoArcade=global.EchoArcade||{};global.EchoArcade.createV2=createGame;
})(window);