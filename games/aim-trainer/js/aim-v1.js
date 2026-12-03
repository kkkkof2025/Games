/**
 * Aim Trainer V1 - Target Practice
 * 靶心训练：点击随机出现的目标
 */
(function(g){
  const C={bg:'#0a1628',target:'#ff4444',targetInner:'#ff8888',ring:'#ffffff',hit:'#22c55e',text:'#e6f5ff'};
  function create(){
    let cv,ctx,w,h,setHud,setStatus;
    let score=0,hits=0,misses=0,shots=0;
    let targets=[],running=false,spawnTimer;
    const DUR=30,timeLeft={v:30},timer={v:null};

    function mount(o){
      cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      w=cv.width;h=cv.height;
      reset();draw();setStatus('点击目标得分！30秒计时');
      cv.addEventListener('click',onClick);
    }
    function reset(){
      score=0;hits=0;misses=0;shots=0;targets=[];running=false;timeLeft.v=30;
      update();
    }
    function update(){setHud({score,hits,level:shots>0?Math.round(hits/shots*100)+'%':'0%',state:running?timeLeft.v+'秒':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      targets.forEach(t=>{ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fillStyle=C.target;ctx.fill();
        ctx.beginPath();ctx.arc(t.x,t.y,t.r*0.6,0,Math.PI*2);ctx.fillStyle=C.targetInner;ctx.fill();
        ctx.beginPath();ctx.arc(t.x,t.y,t.r*0.3,0,Math.PI*2);ctx.fillStyle=C.ring;ctx.fill();});
      ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='right';ctx.fillText('时间: '+timeLeft.v,w-20,40);
    }
    function spawn(){
      const r=25+Math.random()*20;
      targets.push({x:r+Math.random()*(w-2*r),y:r+Math.random()*(h-2*r),r,life:2000,created:Date.now()});
    }
    function onClick(e){
      if(!running)return;
      const rect=cv.getBoundingClientRect(),sx=cv.width/rect.width,sy=cv.height/rect.height;
      const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      shots++;
      let hitIdx=-1;
      for(let i=targets.length-1;i>=0;i--){
        const t=targets[i];
        if(Math.hypot(x-t.x,y-t.y)<t.r){hitIdx=i;break;}
      }
      if(hitIdx>=0){
        const t=targets[hitIdx];
        score+=Math.round(100*(1-(Math.hypot(x-t.x,y-t.y)/t.r)));
        hits++;
        targets.splice(hitIdx,1);
        ctx.beginPath();ctx.arc(x,y,30,0,Math.PI*2);ctx.strokeStyle=C.hit;ctx.lineWidth=3;ctx.stroke();
      }
      update();
    }
    function loop(){
      const now=Date.now();
      targets=targets.filter(t=>now-t.created<t.life);
      draw();
    }
    function start(){
      if(running)return;reset();running=true;update();setStatus('开始！');
      const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop()},16);
      timer.v=setInterval(()=>{timeLeft.v--;update();if(timeLeft.v<=0)gameOver()},1000);
      spawnTimer=setInterval(()=>{if(running)spawn()},800);
      spawn();
    }
    function gameOver(){
      running=false;clearInterval(timer.v);clearInterval(spawnTimer);
      setStatus('结束！得分:'+score+' 精度:'+Math.round(hits/shots*100)+'%');
      const best=+localStorage.getItem('best-aim-v1')||0;
      if(score>best)localStorage.setItem('best-aim-v1',score);
    }
    function togglePause(){if(!running)return;setStatus('暂停');}
    function restart(){clearInterval(timer.v);clearInterval(spawnTimer);reset();draw();setStatus('准备就绪');}
    function destroy(){cv.removeEventListener('click',onClick);clearInterval(timer.v);clearInterval(spawnTimer);}
    return{mount,start,togglePause,restart,destroy};
  }
  g.AimArcade=g.AimArcade||{};g.AimArcade.createAimV1=create;
})(window);
