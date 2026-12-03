/**
 * Mastermind V2 - Hard 6-pin
 */
(function createMastermindV2(global) {
  const COLORS = ['#e53935','#43a047','#1e88e5','#fdd835','#8e24aa','#ff6d00','#00bcd4','#795548'];
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let secret, guesses, curGuess, curRow, maxRows, pins, gameOver, won, score;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('猜颜色 V2 - 6位8色困难模式');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      pins = 6; maxRows = 12; secret = []; guesses = []; curGuess = []; curRow = 0; gameOver = false; won = false; score = 0;
      for (let i=0;i<pins;i++) secret.push(Math.floor(Math.random()*8));
      hud();
    }
    function hud() { setHud({ score: score, lives: maxRows-curRow, level: curRow+1, state: gameOver?(won?'胜利':'失败'):'猜测' }); }
    function evaluate(g) {
      let black=0, white=0; const sc=[...secret], gc=[...g];
      for (let i=0;i<pins;i++) if(gc[i]===sc[i]){black++;sc[i]=-1;gc[i]=-2;}
      for (let i=0;i<pins;i++) { if(gc[i]===-2)continue; const j=sc.indexOf(gc[i]); if(j>=0){white++;sc[j]=-1;} }
      return {black,white};
    }
    function draw() {
      ctx.fillStyle='#1a1a2e'; ctx.fillRect(0,0,w,h);
      const slotR=14, feedR=5, gap=40, rowH=38;
      const ox=(w-pins*gap-80)/2;
      const paletteY=h-55;
      // Palette
      for (let i=0;i<8;i++) {
        const px=ox+i*44;
        ctx.beginPath(); ctx.arc(px+16,paletteY,15,0,Math.PI*2); ctx.fillStyle=COLORS[i]; ctx.fill();
        ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
      }
      // Secret
      const secY=18;
      ctx.font='bold 12px Chakra Petch'; ctx.fillStyle='#c0d0e0'; ctx.textAlign='left'; ctx.fillText('密码:',ox,secY+4);
      for (let i=0;i<pins;i++) {
        ctx.beginPath(); ctx.arc(ox+48+i*gap,secY,slotR,0,Math.PI*2);
        if(gameOver){ctx.fillStyle=COLORS[secret[i]];ctx.fill();}else{ctx.fillStyle='#333';ctx.fill();ctx.strokeStyle='#555';ctx.lineWidth=1;ctx.stroke();}
      }
      // Rows
      for (let r=0;r<guesses.length;r++) {
        const ry=secY+28+r*rowH;
        for (let p=0;p<pins;p++) { ctx.beginPath(); ctx.arc(ox+48+p*gap,ry,slotR,0,Math.PI*2); ctx.fillStyle=COLORS[guesses[r].guess[p]]; ctx.fill(); }
        const fb=guesses[r].feedback; const fx=ox+48+pins*gap+12; let fi=0;
        for (let k=0;k<fb.black;k++){ctx.beginPath();ctx.arc(fx+fi*12,ry-3,feedR,0,Math.PI*2);ctx.fillStyle='#000';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();fi++;}
        for (let k=0;k<fb.white;k++){ctx.beginPath();ctx.arc(fx+fi*12,ry-3,feedR,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#aaa';ctx.lineWidth=1;ctx.stroke();fi++;}
      }
      if (!gameOver) {
        const cy=secY+28+curRow*rowH;
        for (let i=0;i<pins;i++) {
          ctx.beginPath(); ctx.arc(ox+48+i*gap,cy,slotR,0,Math.PI*2);
          if(i<curGuess.length){ctx.fillStyle=COLORS[curGuess[i]];ctx.fill();}else{ctx.fillStyle='#222';ctx.fill();ctx.strokeStyle='#555';ctx.lineWidth=1;ctx.stroke();}
        }
        if(curGuess.length===pins){const bx=ox+48+pins*gap+8,by=cy-10;ctx.fillStyle='#4caf50';ctx.fillRect(bx,by,44,20);ctx.fillStyle='#fff';ctx.font='bold 11px Chakra Petch';ctx.textAlign='center';ctx.fillText('确认',bx+22,by+14);}
      }
    }
    function onClick(e) {
      if(gameOver)return;
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      const ox=(w-pins*40-80)/2, paletteY=h-55;
      for (let i=0;i<8;i++){const px=ox+i*44+16;if(Math.hypot(mx-px,my-paletteY)<17){if(curGuess.length<pins)curGuess.push(i);draw();return;}}
      if(curGuess.length===pins){
        const secY=18,rowH=38,cy=secY+28+curRow*rowH;
        const bx=ox+48+pins*40+8,by=cy-10;
        if(mx>=bx&&mx<=bx+44&&my>=by&&my<=by+20){
          const fb=evaluate(curGuess); guesses.push({guess:[...curGuess],feedback:fb});
          if(fb.black===pins){won=true;gameOver=true;score=Math.max(0,200-curRow*15);const b=parseInt(localStorage.getItem('best-mastermind-v2')||0);if(score>b)localStorage.setItem('best-mastermind-v2',score);setStatus('猜对了！得分:'+score);}
          else if(curRow>=maxRows-1){gameOver=true;setStatus('失败！');}
          else{curRow++;curGuess=[];setStatus('第'+(curRow+1)+'行');}
          hud();draw();
        }
      }
    }
    function start(){reset();draw();setStatus('困难模式开始！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('新密码已生成！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createMastermindV2=createGame;
})(window);
