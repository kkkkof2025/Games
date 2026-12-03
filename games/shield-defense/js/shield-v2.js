/**
 * Shield Defense V2 - Rotating Shield
 */
(function createShieldV2(global) {
  const C={bg:'#1a0a2e',core:'#7c4dff',s1:'#00e5ff',s2:'#ff4081',bullet:'#ff5722',hit:'#4caf50',text:'#e0c0f0'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,cX,cY,cR,rAngle,rSpeed,bullets,score,level,lives,isRun,isPaused,gLoop,sLoop;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cX=w/2;cY=h/2;cR=20;reset();draw();setStatus('点击切换护盾旋转方向！');canvas.addEventListener('click',onClick);}
    function reset(){rAngle=0;rSpeed=0.03;bullets=[];score=0;level=1;lives=5;isRun=false;isPaused=false;hud();}
    function hud(){setHud({score,lives,level,state:isRun?(isPaused?'暂停':'防御中'):'空闲'});}
    function onClick(e){if(!isRun)return;rSpeed=-rSpeed;}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);rAngle+=rSpeed;
      ctx.fillStyle=C.core;ctx.beginPath();ctx.arc(cX,cY,cR,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=C.s1;ctx.lineWidth=6;ctx.beginPath();ctx.arc(cX,cY,cR+30,rAngle-0.4,rAngle+0.4);ctx.stroke();
      ctx.strokeStyle=C.s2;ctx.lineWidth=6;ctx.beginPath();ctx.arc(cX,cY,cR+30,rAngle+Math.PI-0.4,rAngle+Math.PI+0.4);ctx.stroke();
      bullets.forEach(b=>{
        const dist=Math.hypot(b.x-cX,b.y-cY),ang=Math.atan2(b.y-cY,b.x-cX);
        let d1=ang-rAngle;while(d1>Math.PI)d1-=2*Math.PI;while(d1<-Math.PI)d1+=2*Math.PI;
        let d2=ang-(rAngle+Math.PI);while(d2>Math.PI)d2-=2*Math.PI;while(d2<-Math.PI)d2+=2*Math.PI;
        if(dist<cR+35&&dist>cR+25&&!b.hit){if(Math.abs(d1)<0.4||Math.abs(d2)<0.4){b.hit=true;score+=10;}}
        if(dist<cR&&!b.hit){lives--;b.hit=true;if(lives<=0){isRun=false;clearInterval(sLoop);const b2=parseInt(localStorage.getItem('best-shield-v2')||0);if(score>b2)localStorage.setItem('best-shield-v2',score);setStatus('核心被摧毁！得分: '+score);}}
        ctx.fillStyle=b.hit?C.hit:C.bullet;ctx.beginPath();ctx.arc(b.x,b.y,5,0,Math.PI*2);ctx.fill();b.x+=b.vx;b.y+=b.vy;
      });
      bullets=bullets.filter(b=>!b.hit&&b.x>-10&&b.x<w+10&&b.y>-10&&b.y<h+10);
      ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('生命: '+lives+'  点击切换方向',10,24);hud();
    }
    function spawn(){if(!isRun||isPaused)return;const a=Math.random()*Math.PI*2;bullets.push({x:cX+Math.cos(a)*350,y:cY+Math.sin(a)*350,vx:-Math.cos(a)*(1.8+level*0.3),vy:-Math.sin(a)*(1.8+level*0.3),hit:false});if(score>0&&score%80===0)level++;}
    function start(){reset();isRun=true;gLoop=setInterval(()=>{if(isRun&&!isPaused)draw();},30);sLoop=setInterval(spawn,Math.max(250,900-level*70));hud();draw();setStatus('旋转防御开始！');}
    function togglePause(){isPaused=!isPaused;hud();}
    function restart(){clearInterval(gLoop);clearInterval(sLoop);reset();draw();setStatus('点击开始！');}
    function destroy(){clearInterval(gLoop);clearInterval(sLoop);canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.ShieldArcade=global.ShieldArcade||{};global.ShieldArcade.createV2=createGame;
})(window);