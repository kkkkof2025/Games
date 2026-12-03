/**
 * Aim Trainer V2 - Moving Targets
 * 移动目标：目标会移动，更考验预判
 */
(function(g){
  const C={bg:'#0a1820',target:'#ff6b35',targetGlow:'#ff9500',hit:'#00ff88',text:'#e6f5ff'};
  function create(){
    let cv,ctx,w,h,setHud,setStatus;
    let score=0,hits=0,shots=0,running=false,timer,targets=[];
    const DUR=30,timeLeft={v:30};

    function mount(o){
      cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      w=cv.width;h=cv.height;reset();draw();
      setStatus('移动目标！预判点击！');
      cv.addEventListener('click',onClick);
    }
    function reset(){score=0;hits=0;shots=0;targets=[];running=false;timeLeft.v=30;update();}
    function update(){setHud({score,hits,level:shots>0?Math.round(hits/shots*100)+'%':'0%',state:running?timeLeft.v+'秒':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      targets.forEach(t=>{
        ctx.shadowColor=C.targetGlow;ctx.shadowBlur=10;
        ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fillStyle=C.target;ctx.fill();
        ctx.shadowBlur=0;
        ctx.beginPath();ctx.arc(t.x,t.y,t.r*0.4,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
      });
      ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='right';ctx.fillText('时间: '+timeLeft.v,w-20,40);
    }
    function spawn(){
      const r=20+Math.random()*15;
      const angle=Math.random()*Math.PI*2;
      const speed=1.5+Math.random()*2;
      targets.push({
        x:Math.random()*w,y:Math.random()*h,r,
        vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:3000,created:Date.now()
      });
    }
    function onClick(e){
      if(!running)return;
      const rect=cv.getBoundingClientRect(),sx=cv.width/rect.width,sy=cv.height/rect.height;
      const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      shots++;
      for(let i=targets.length-1;i>=0;i--){
        const t=targets[i];
        if(Math.hypot(x-t.x,y-t.y)<t.r){
          score+=150;hits++;targets.splice(i,1);
          ctx.beginPath();ctx.arc(x,y,35,0,Math.PI*2);ctx.strokeStyle=C.hit;ctx.lineWidth=3;ctx.stroke();
          break;
        }
      }
      update();
    }
    function loop(){
      const now=Date.now();
      targets=targets.filter(t=>now-t.created<t.life);
      targets.forEach(t=>{
        t.x+=t.vx;t.y+=t.vy;
        if(t.x<t.r||t.x>w-t.r)t.vx*=-1;
        if(t.y<t.r||t.y>h-t.r)t.vy*=-1;
        t.x=Math.max(t.r,Math.min(w-t.r,t.x));
        t.y=Math.max(t.r,Math.min(h-t.r,t.y));
      });
      draw();
    }
    function start(){
      if(running)return;reset();running=true;update();setStatus('开始！');
      const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop()},16);
      timer=setInterval(()=>{timeLeft.v--;update();if(timeLeft.v<=0)gameOver()},1000);
      const sp=setInterval(()=>{if(!running){clearInterval(sp);return}spawn()},600);
      spawn();
    }
    function gameOver(){
      running=false;clearInterval(timer);
      setStatus('结束！得分:'+score);
      const best=+localStorage.getItem('best-aim-v2')||0;
      if(score>best)localStorage.setItem('best-aim-v2',score);
    }
    function togglePause(){if(!running)return;}
    function restart(){clearInterval(timer);reset();draw();setStatus('准备就绪');}
    function destroy(){cv.removeEventListener('click',onClick);clearInterval(timer);}
    return{mount,start,togglePause,restart,destroy};
  }
  g.AimArcade=g.AimArcade||{};g.AimArcade.createAimV2=create;
})(window);
