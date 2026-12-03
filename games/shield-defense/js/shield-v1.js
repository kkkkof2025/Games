/**
 * Shield Defense V1 - Single Shield (Mouse)
 */
(function createShieldV1(global) {
  const C={bg:'#1a0a2e',core:'#7c4dff',shield:'#00e5ff',bullet:'#ff5722',hit:'#4caf50',text:'#e0c0f0'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,cX,cY,cR,sAngle,sLen,bullets,score,level,lives,isRun,isPaused,gLoop,sLoop;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cX=w/2;cY=h/2;cR=20;sLen=60;reset();draw();setStatus('移动鼠标控制护盾方向！');canvas.addEventListener('mousemove',onMM);}
    function reset(){sAngle=0;bullets=[];score=0;level=1;lives=3;isRun=false;isPaused=false;hud();}
    function hud(){setHud({score,lives,level,state:isRun?(isPaused?'暂停':'防御中'):'空闲'});}
    function onMM(e){if(!isRun)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;sAngle=Math.atan2((e.clientY-rect.top)*sy-cY,(e.clientX-rect.left)*sx-cX);}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      ctx.fillStyle=C.core;ctx.beginPath();ctx.arc(cX,cY,cR,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9c6fff';ctx.lineWidth=2;ctx.stroke();
      ctx.strokeStyle=C.shield;ctx.lineWidth=6;ctx.beginPath();ctx.arc(cX,cY,cR+30,sAngle-0.5,sAngle+0.5);ctx.stroke();
      bullets.forEach(b=>{ctx.fillStyle=b.hit?C.hit:C.bullet;ctx.beginPath();ctx.arc(b.x,b.y,5,0,Math.PI*2);ctx.fill();b.x+=b.vx;b.y+=b.vy;
        const dist=Math.hypot(b.x-cX,b.y-cY),ang=Math.atan2(b.y-cY,b.x-cX);
        if(dist<cR+35&&dist>cR+25){let d=ang-sAngle;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)<0.5&&!b.hit){b.hit=true;score+=10;}}
        if(dist<cR&&!b.hit){lives--;b.hit=true;if(lives<=0){isRun=false;clearInterval(sLoop);const b2=parseInt(localStorage.getItem('best-shield-v1')||0);if(score>b2)localStorage.setItem('best-shield-v1',score);setStatus('核心被摧毁！得分: '+score);}}
      });
      bullets=bullets.filter(b=>!b.hit&&b.x>-10&&b.x<w+10&&b.y>-10&&b.y<h+10);
      ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('生命: '+lives,10,24);hud();
    }
    function spawn(){if(!isRun||isPaused)return;const a=Math.random()*Math.PI*2;bullets.push({x:cX+Math.cos(a)*350,y:cY+Math.sin(a)*350,vx:-Math.cos(a)*(1.5+level*0.3),vy:-Math.sin(a)*(1.5+level*0.3),hit:false});if(score>0&&score%100===0)level++;}
    function start(){reset();isRun=true;gLoop=setInterval(()=>{if(isRun&&!isPaused)draw();},30);sLoop=setInterval(spawn,Math.max(300,1000-level*80));hud();draw();setStatus('防御开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);clearInterval(sLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);clearInterval(sLoop);canvas.removeEventListener('mousemove',onMM);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.ShieldArcade=global.ShieldArcade||{};global.ShieldArcade.createV1=createGame;
})(window);