/**
 * Hangman V2 - Chinese Idioms
 */
(function createHangmanV2(global) {
  const IDIOMS=['一马当先','画蛇添足','守株待兔','亡羊补牢','对牛弹琴','狐假虎威','鹤立鸡群','井底之蛙','刻舟求剑','掩耳盗铃','叶公好龙','杯弓蛇影','画龙点睛','盲人摸象','鹏程万里','破釜沉舟','三顾茅庐','水落石出','望梅止渴','卧薪尝胆'];
  const CHARS='一二三四五六七八九十马牛羊龙蛇鼠兔虎猴鸡狗猪当先画添足守株待亡补牢对弹琴狐假威鹤立群井底蛙刻舟求剑掩耳盗铃叶公好杯弓影点睛盲人摸象鹏程里破釜沉顾茅庐水落石出望梅止卧薪尝胆';
  const C={bg:'#2a1a2a',wrong:'#e53935',right:'#4caf50',text:'#f0e0f0',muted:'#b090b0',key:'#3a2a3a',keyB:'#6a4a6a'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,idiom,guessed,wrongCnt,score,level,isRun,keyLayout;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;reset();draw();setStatus('猜中文成语 - 点击汉字！');canvas.addEventListener('click',onClick);}
    function reset(){newIdiom();guessed=new Set();wrongCnt=0;score=0;level=1;isRun=false;hud();}
    function newIdiom(){idiom=IDIOMS[Math.floor(Math.random()*IDIOMS.length)];guessed=new Set();wrongCnt=0;buildKeys();}
    function buildKeys(){
      const iChars=[...new Set(idiom.split(''))];
      const pool=[...new Set(CHARS.split(''))].filter(c=>!iChars.includes(c));
      const dist=[];for(let i=0;i<8;i++){if(pool.length){const idx=Math.floor(Math.random()*pool.length);dist.push(pool.splice(idx,1)[0]);}}
      keyLayout=[...iChars,...dist].sort(()=>Math.random()-0.5);
    }
    function hud(){setHud({score,lives:6-wrongCnt,level,state:isRun?(wrongCnt>=6?'失败':'猜测中'):'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      ctx.font='bold 24px Chakra Petch';ctx.fillStyle=C.wrong;ctx.textAlign='left';ctx.fillText('错误: '+wrongCnt+'/6',20,40);
      ctx.font='bold 48px Chakra Petch';ctx.textAlign='center';const cW=80,stX=w/2-2*cW;
      for(let i=0;i<4;i++){const cx=stX+i*cW+cW/2,cy=180;ctx.strokeStyle=C.muted;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-25,cy+30);ctx.lineTo(cx+25,cy+30);ctx.stroke();if(guessed.has(idiom[i])){ctx.fillStyle=wrongCnt>=6?C.wrong:C.text;ctx.fillText(idiom[i],cx,cy);}else if(wrongCnt>=6){ctx.fillStyle=C.wrong;ctx.globalAlpha=0.6;ctx.fillText(idiom[i],cx,cy);ctx.globalAlpha=1;}}
      const ks=48,cols=6,stX2=w/2-(Math.min(keyLayout.length,cols)*(ks+6))/2;
      keyLayout.forEach((ch,i)=>{const row=Math.floor(i/cols),col=i%cols,kx=stX2+col*(ks+6),ky=300+row*(ks+6);const ig=guessed.has(ch),ic=ig&&idiom.includes(ch),iw=ig&&!idiom.includes(ch);ctx.fillStyle=iw?C.wrong:(ic?C.right:C.key);ctx.strokeStyle=C.keyB;ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(kx,ky,ks,ks,8);ctx.fill();ctx.stroke();ctx.fillStyle=ig?'#ffffff88':C.text;ctx.font='bold 22px Chakra Petch';ctx.textAlign='center';ctx.fillText(ch,kx+ks/2,ky+ks/2+8);ch._ky=ky;ch._kx=kx;});
      canvas._kl=keyLayout;canvas._stX2=stX2;
    }
    function onClick(e){
      if(!isRun||wrongCnt>=6)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      const ks=48,cols=6,kl=canvas._kl||[],stX2=canvas._stX2||0;
      kl.forEach((ch,i)=>{const row=Math.floor(i/cols),col=i%cols,kx=stX2+col*(ks+6),ky=300+row*(ks+6);if(x>=kx&&x<=kx+ks&&y>=ky&&y<=ky+ks&&!guessed.has(ch)){guessed.add(ch);if(!idiom.includes(ch))wrongCnt++;if(idiom.split('').every(c=>guessed.has(c))){score+=40+(6-wrongCnt)*5;level++;const b=parseInt(localStorage.getItem('best-hangman-v2')||0);if(score>b)localStorage.setItem('best-hangman-v2',score);setTimeout(()=>{newIdiom();hud();draw();},1500);}if(wrongCnt>=6){const b=parseInt(localStorage.getItem('best-hangman-v2')||0);if(score>b)localStorage.setItem('best-hangman-v2',score);}hud();draw();}});
    }
    function start(){reset();isRun=true;hud();draw();setStatus('猜成语开始！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('点击开始！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.HangmanArcade=global.HangmanArcade||{};global.HangmanArcade.createV2=createGame;
})(window);