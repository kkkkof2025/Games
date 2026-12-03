/**
 * Echo Locate V2 - Multiple Targets
 */
(function createEchoV2(global) {
  const COLORS = { bg:'#0f172a', pulse:'rgba(139,92,246,', text:'#e2e8f0' };

  function createGame() {
    let canvas, ctx, w, h;
    let targets, pulses, score, foundCount, maxPulses, pulsesUsed;
    let isRunning, isPaused, level, found;
    let setHud, setStatus;

    function mount(o){
      canvas=o.canvas;ctx=canvas.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;
      canvas.width=960;canvas.height=540;w=960;h=540;
      setup();canvas.addEventListener('click',onClick);
      setStatus('用有限脉冲定位所有目标');
    }

    function setup(){
      found=[];pulses=[];score=0;foundCount=0;level=1;
      targets=[];
      for(let i=0;i<3+level;i++)targets.push({x:50+Math.random()*860,y:60+Math.random()*420,found:false});
      maxPulses=8; pulsesUsed=0; isRunning=false; isPaused=false;
      updateHud();
    }

    function updateHud(){setHud({score,level,state:isRunning?(isPaused?'暂停':foundCount+'/'+targets.length):'空闲'});}

    function draw(){
      ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,w,h);
      
      for(let i=pulses.length-1;i>=0;i--){
        const p=pulses[i];p.radius+=3;p.alpha-=0.008;
        if(p.alpha<=0){pulses.splice(i,1);continue;}
        
        for(const t of targets){
          if(t.found) continue;
          const dist=Math.hypot(p.x-t.x,p.y-t.y);
          if(Math.abs(p.radius-dist)<5){
            p.hits=p.hits||[]; if(!p.hits.includes(t)){p.hits.push(t);t.found=true;foundCount++;score+=200-10*pulsesUsed;if(pulsesUsed>maxPulses)score-=50;const b=parseInt(localStorage.getItem('best-echo-locate-v2')||'0');if(score>b)localStorage.setItem('best-echo-locate-v2',score);setStatus('找到！剩余'+(targets.length-foundCount)+'个目标');updateHud();}
          }
        }
        
        ctx.fillStyle=COLORS.pulse+(p.alpha*0.6)+')';
        ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle=`rgba(139,92,246,${p.alpha*0.3})`;ctx.lineWidth=1;
        ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.stroke();
      }

      for(const t of targets){
        if(t.found){
          ctx.fillStyle='#22c55e';ctx.shadowColor='#22c55e';ctx.shadowBlur=8;
          ctx.beginPath();ctx.arc(t.x,t.y,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
        }
      }

      ctx.fillStyle='#94a3b8';ctx.font='14px "Barlow",sans-serif';ctx.textAlign='center';
      ctx.fillText('脉冲: '+(maxPulses-pulsesUsed)+'  已定位: '+foundCount+'/'+targets.length, w/2, h-20);

      if((foundCount>=targets.length||pulsesUsed>=maxPulses)&&isRunning){
        isRunning=false;
        setStatus(foundCount>=targets.length?'全部定位！得分:'+score:'脉冲用完！得分:'+score);
      }
    }

    function onClick(e){
      if(!isRunning||isPaused||pulsesUsed>=maxPulses||foundCount>=targets.length)return;
      const rect=canvas.getBoundingClientRect();
      const scaleX=w/rect.width,scaleY=h/rect.height;
      const mx=(e.clientX-rect.left)*scaleX,my=(e.clientY-rect.top)*scaleY;
      pulses.push({x:mx,y:my,radius:0,alpha:1}); pulsesUsed++;
    }

    let animId;
    function loop(){draw();animId=requestAnimationFrame(loop);}

    function start(){if(isRunning)return;setup();isRunning=true;animId=requestAnimationFrame(loop);setStatus('点击发送脉冲定位目标');}
    function togglePause(){if(!isRunning)return;isPaused=!isPaused;}
    function restart(){isRunning=false;if(animId)cancelAnimationFrame(animId);setup();setStatus('按"开始"');}
    function destroy(){canvas.removeEventListener('click',onClick);if(animId)cancelAnimationFrame(animId);}

    return{mount,start,togglePause,restart,destroy};
  }
  global.GameArcade=global.GameArcade||{};global.GameArcade.createEchoV2=createGame;
})(window);
