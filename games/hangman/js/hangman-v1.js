/**
 * Hangman V1 - English Words
 */
(function createHangmanV1(global) {
  const WORDS=['APPLE','BRAVE','CLOUD','DANCE','EAGLE','FLAME','GRAPE','HOUSE','IMAGE','JUICE','KNIFE','LEMON','MANGO','NIGHT','OCEAN','PIANO','QUEEN','RIVER','STONE','TIGER','UNITY','VOICE','WATER','YOUTH','ZEBRA','BRIDGE','CASTLE','DESERT','FOREST','GARDEN','HARBOR','ISLAND','JUNGLE','KNIGHT','LEGEND','MARKET','NATURE','ORANGE','PLANET','ROCKET'];
  const C={bg:'#2a1a2a',rope:'#8a6a5a',body:'#e0d0c0',wrong:'#e53935',right:'#4caf50',text:'#f0e0f0',muted:'#b090b0',key:'#3a2a3a',keyB:'#6a4a6a'};
  function createGame(){
    let canvas,ctx,w,h,setHud,setStatus,word,guessed,wrongCnt,score,level,isRun;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;reset();draw();setStatus('猜英文单词 - 点击字母！');canvas.addEventListener('click',onClick);}
    function reset(){word=WORDS[Math.floor(Math.random()*WORDS.length)];guessed=new Set();wrongCnt=0;score=0;level=1;isRun=false;hud();}
    function newWord(){word=WORDS[Math.floor(Math.random()*WORDS.length)];guessed=new Set();wrongCnt=0;}
    function hud(){setHud({score,lives:6-wrongCnt,level,state:isRun?(wrongCnt>=6?'失败':'猜测中'):'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      const gx=120,gy=80;ctx.strokeStyle=C.rope;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(gx,gy+200);ctx.lineTo(gx+120,gy+200);ctx.stroke();
      ctx.beginPath();ctx.moveTo(gx+60,gy+200);ctx.lineTo(gx+60,gy);ctx.stroke();
      ctx.beginPath();ctx.moveTo(gx+60,gy);ctx.lineTo(gx+160,gy);ctx.stroke();
      ctx.beginPath();ctx.moveTo(gx+160,gy);ctx.lineTo(gx+160,gy+30);ctx.stroke();
      if(wrongCnt>=1){ctx.beginPath();ctx.arc(gx+160,gy+50,20,0,Math.PI*2);ctx.stroke();}
      if(wrongCnt>=2){ctx.beginPath();ctx.moveTo(gx+160,gy+70);ctx.lineTo(gx+160,gy+140);ctx.stroke();}
      if(wrongCnt>=3){ctx.beginPath();ctx.moveTo(gx+160,gy+90);ctx.lineTo(gx+130,gy+120);ctx.stroke();}
      if(wrongCnt>=4){ctx.beginPath();ctx.moveTo(gx+160,gy+90);ctx.lineTo(gx+190,gy+120);ctx.stroke();}
      if(wrongCnt>=5){ctx.beginPath();ctx.moveTo(gx+160,gy+140);ctx.lineTo(gx+135,gy+180);ctx.stroke();}
      if(wrongCnt>=6){ctx.beginPath();ctx.moveTo(gx+160,gy+140);ctx.lineTo(gx+185,gy+180);ctx.stroke();}
      ctx.font='bold 32px Chakra Petch';ctx.textAlign='center';const wordY=340,sp=36,stX=w/2-(word.length*sp)/2;
      for(let i=0;i<word.length;i++){const cx=stX+i*sp+sp/2;ctx.strokeStyle=C.muted;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-12,wordY+10);ctx.lineTo(cx+12,wordY+10);ctx.stroke();if(guessed.has(word[i])){ctx.fillStyle=wrongCnt>=6?C.wrong:C.text;ctx.fillText(word[i],cx,wordY);}}
      const rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],ks=32,kg=4;let ky=420;
      rows.forEach(row=>{const kx=w/2-(row.length*(ks+kg))/2;for(let i=0;i<row.length;i++){const ch=row[i],kcx=kx+i*(ks+kg),ig=guessed.has(ch),ic=ig&&word.includes(ch),iw=ig&&!word.includes(ch);ctx.fillStyle=iw?C.wrong:(ic?C.right:C.key);ctx.strokeStyle=C.keyB;ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(kcx,ky,ks,ks,6);ctx.fill();ctx.stroke();ctx.fillStyle=ig?'#ffffff88':C.text;ctx.font='bold 16px Chakra Petch';ctx.textAlign='center';ctx.fillText(ch,kcx+ks/2,ky+ks/2+6);}ky+=ks+kg;});
    }
    function onClick(e){
      if(!isRun||wrongCnt>=6)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;
      const rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],ks=32,kg=4;let ky=420;
      for(const row of rows){const kx=w/2-(row.length*(ks+kg))/2;for(let i=0;i<row.length;i++){const kcx=kx+i*(ks+kg);if(x>=kcx&&x<=kcx+ks&&y>=ky&&y<=ky+ks){const ch=row[i];if(!guessed.has(ch)){guessed.add(ch);if(!word.includes(ch))wrongCnt++;if(word.split('').every(c=>guessed.has(c))){score+=word.length*10+(6-wrongCnt)*5;level++;const b=parseInt(localStorage.getItem('best-hangman-v1')||0);if(score>b)localStorage.setItem('best-hangman-v1',score);setTimeout(()=>{newWord();hud();draw();},1500);}if(wrongCnt>=6){const b=parseInt(localStorage.getItem('best-hangman-v1')||0);if(score>b)localStorage.setItem('best-hangman-v1',score);}hud();draw();}return;}}ky+=ks+kg;}
    }
    function start(){reset();isRun=true;hud();draw();setStatus('猜字开始！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('点击开始！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.HangmanArcade=global.HangmanArcade||{};global.HangmanArcade.createV1=createGame;
})(window);