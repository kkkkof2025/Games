/**
 * Echo Locate V1 - Single Target
 */
(function createEchoV1(global) {
  const COLORS = { bg:'#0a1628', pulse:'rgba(0,229,255,', target:'#ef4444', text:'#e2e8f0' };

  function createGame() {
    let canvas, ctx, w, h;
    let targetX, targetY, pulses, score, found;
    let isRunning, isPaused, level;
    let setHud, setStatus;

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('点击发送声波定位目标');
    }

    function setup(){targetX=100+Math.random()*760;targetY=80+Math.random()*360;pulses=[];found=false;score=0;level=1;isRunning=false;isPaused=false;updateHud();}

    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':found?'已定位':'搜索中'):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      
      // Draw pulses
      for(let i=pulses.length-1;i>=0;i--){
        const p=pulses[i];
        p.radius+=2;
        p.alpha-=0.01;
        if(p.alpha<=0){pulses.splice(i,1);continue;}
        const dist=Math.hypot(p.x-targetX,p.y-targetY);
        const echoIntensity=Math.max(0,1-dist/400);
        ctx.fillStyle=COLORS.pulse+(echoIntensity*0.8+0.2*p.alpha)+')';
        ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fill();
        
        if(p.radius>dist-5&&p.radius<dist+5){
          ctx.strokeStyle='#22c55e';ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.stroke();
        }
      }

      // Draw target (hidden unless found)
      if(found){
        ctx.fillStyle=COLORS.target;ctx.shadowColor=COLORS.target;ctx.shadowBlur=15;
        ctx.beginPath();ctx.arc(targetX,targetY,10,0,Math.PI*2);ctx.fill();
        ctx.shadowBlur=0;
      }

      ctx.fillStyle='#94a3b8';ctx.font='14px "Barlow",sans-serif';ctx.textAlign='center';
      ctx.fillText('点击发送声波·靠近目标回声变绿',w/2,h-20);
    }

    function onClick(e){
      if(!isRunning||isPaused||found)return;
      const rect=canvas.getBoundingClientRect();
      const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      pulses.push({x:mx,y:my,radius:0,alpha:1});
      
      const dist=Math.hypot(mx-targetX,my-targetY);
      if(dist<20){
        found=true;score+=100*level;
        const b=parseInt(localStorage.getItem('best-echo-locate-v1')||'0');
        if(score>b)localStorage.setItem('best-echo-locate-v1',score);
        setStatus('找到目标！');
        updateHud();
      } else if(dist<100) setStatus('很近了！');
      else if(dist<200) setStatus('比较接近');
      else if(dist<300) setStatus('还在远处');
      else setStatus('很远...');
    }

    function start(){if(isRunning)return;setup();isRunning=true;setStatus('点击屏幕发送声波');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;}
    function restart(){isRunning=false;setup();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);}

    // Animation loop
    let animId;
    function loop(){draw();animId=requestAnimationFrame(loop);}
    animId=requestAnimationFrame(loop);

    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createEchoV1=createGame;
})(window);
