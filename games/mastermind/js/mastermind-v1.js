/**
 * Mastermind V1 - Classic 4-pin
 */
(function createMastermindV1(global) {
  const COLORS = ['#e53935','#43a047','#1e88e5','#fdd835','#8e24aa','#ff6d00'];
  const PIN_R = 18, SLOT_R = 16, FEED_R = 6;
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let secret, guesses, curGuess, curRow, maxRows, pins, gameOver, won, score;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('猜颜色 V1 - 选4个颜色猜密码');
      canvas.addEventListener('click', onClick);
    }
    function reset() {
      pins = 4; maxRows = 10; secret = []; guesses = []; curGuess = []; curRow = 0; gameOver = false; won = false; score = 0;
      for (let i=0;i<pins;i++) secret.push(Math.floor(Math.random()*6));
      hud();
    }
    function hud() { setHud({ score: score, lives: maxRows-curRow, level: curRow+1, state: gameOver?(won?'胜利':'失败'):'猜测' }); }
    function evaluate(g) {
      let black=0, white=0; const sc=[...secret], gc=[...g], used=[];
      for (let i=0;i<pins;i++) if(gc[i]===sc[i]){black++;sc[i]=-1;gc[i]=-2;}
      for (let i=0;i<pins;i++) { if(gc[i]===-2)continue; const j=sc.indexOf(gc[i]); if(j>=0){white++;sc[j]=-1;} }
      return {black,white};
    }
    function draw() {
      ctx.fillStyle='#1a1a2e'; ctx.fillRect(0,0,w,h);
      const ox=(w-pins*52-60)/2, rowH=44;
      const paletteY = h - 60;
      // Draw palette
      for (let i=0;i<6;i++) {
        const px = ox + i*52;
        ctx.beginPath(); ctx.arc(px+20, paletteY, PIN_R, 0, Math.PI*2); ctx.fillStyle=COLORS[i]; ctx.fill();
        ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
      }
      // Draw secret (hidden or revealed)
      const secY = 20;
      ctx.font='bold 14px Chakra Petch'; ctx.fillStyle='#c0d0e0'; ctx.textAlign='left'; ctx.fillText('密码:', ox, secY+5);
      for (let i=0;i<pins;i++) {
        const sx = ox+60+i*52;
        ctx.beginPath(); ctx.arc(sx, secY, SLOT_R, 0, Math.PI*2);
        if (gameOver) { ctx.fillStyle=COLORS[secret[i]]; ctx.fill(); }
        else { ctx.fillStyle='#333'; ctx.fill(); ctx.strokeStyle='#555'; ctx.lineWidth=1; ctx.stroke(); }
      }
      // Draw rows
      for (let r=0;r<guesses.length;r++) {
        const ry = secY+30+r*rowH;
        for (let p=0;p<pins;p++) {
          ctx.beginPath(); ctx.arc(ox+60+p*52, ry, SLOT_R, 0, Math.PI*2); ctx.fillStyle=COLORS[guesses[r].guess[p]]; ctx.fill();
        }
        const fb = guesses[r].feedback;
        const fx = ox+60+pins*52+15;
        let fi=0;
        for (let k=0;k<fb.black;k++) { ctx.beginPath(); ctx.arc(fx+fi*14, ry-4, FEED_R, 0, Math.PI*2); ctx.fillStyle='#000'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.stroke(); fi++; }
        for (let k=0;k<fb.white;k++) { ctx.beginPath(); ctx.arc(fx+fi*14, ry-4, FEED_R, 0, Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle='#aaa'; ctx.lineWidth=1; ctx.stroke(); fi++; }
      }
      // Draw current guess
      if (!gameOver) {
        const cy = secY+30+curRow*rowH;
        for (let i=0;i<pins;i++) {
          ctx.beginPath(); ctx.arc(ox+60+i*52, cy, SLOT_R, 0, Math.PI*2);
          if (i<curGuess.length) { ctx.fillStyle=COLORS[curGuess[i]]; ctx.fill(); }
          else { ctx.fillStyle='#222'; ctx.fill(); ctx.strokeStyle='#555'; ctx.lineWidth=1; ctx.stroke(); }
        }
        // Submit button
        if (curGuess.length===pins) {
          const bx=ox+60+pins*52+10, by=cy-12;
          ctx.fillStyle='#4caf50'; ctx.fillRect(bx,by,50,24);
          ctx.fillStyle='#fff'; ctx.font='bold 12px Chakra Petch'; ctx.textAlign='center'; ctx.fillText('确认',bx+25,by+16);
        }
      }
    }
    function onClick(e) {
      if (gameOver) return;
      const rect=canvas.getBoundingClientRect(), sx=canvas.width/rect.width, sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx, my=(e.clientY-rect.top)*sy;
      const ox=(w-pins*52-60)/2, paletteY=h-60;
      // Palette click
      for (let i=0;i<6;i++) {
        const px=ox+i*52+20;
        if (Math.hypot(mx-px,my-paletteY)<PIN_R+4) { if(curGuess.length<pins) curGuess.push(i); draw(); return; }
      }
      // Submit click
      if (curGuess.length===pins) {
        const secY=20, rowH=44, cy=secY+30+curRow*rowH;
        const bx=ox+60+pins*52+10, by=cy-12;
        if (mx>=bx&&mx<=bx+50&&my>=by&&my<=by+24) {
          const fb=evaluate(curGuess);
          guesses.push({guess:[...curGuess],feedback:fb});
          if (fb.black===pins) { won=true; gameOver=true; score=Math.max(0,100-curRow*10); const b=parseInt(localStorage.getItem('best-mastermind-v1')||0); if(score>b)localStorage.setItem('best-mastermind-v1',score); setStatus('猜对了！得分:'+score); }
          else if (curRow>=maxRows-1) { gameOver=true; setStatus('失败！正确答案已显示'); }
          else { curRow++; curGuess=[]; setStatus('第'+(curRow+1)+'行 - 继续猜测'); }
          hud(); draw();
        }
      }
    }
    function start() { reset(); draw(); setStatus('开始猜测！'); }
    function togglePause() {}
    function restart() { reset(); draw(); setStatus('新密码已生成！'); }
    function destroy() { canvas.removeEventListener('click',onClick); }
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createMastermindV1=createGame;
})(window);
