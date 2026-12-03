/**
 * Battleship V2 - vs AI
 */
(function createBattleshipV2(global) {
  const C = { bg:'#0a1929', grid:'#1a3a5a', ship:'#4a8ab5', hit:'#ff4444', miss:'#555', water:'#0d2137', text:'#c0d8f0' };
  const SHIPS = [5,4,3,3,2];
  function createGame() {
    let canvas, ctx, w, h, cs, p1ox, p1oy, p2ox, p2oy, setHud, setStatus, setInstruction;
    let boards, phase, selShip, orient, hits, gameOver, aiQueue, aiLastHit;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      cs = Math.min((w/2 - 60) / 10, (h - 80) / 10);
      p1ox = 20; p1oy = 50; p2ox = w/2 + 20; p2oy = 50;
      reset(); draw(); setStatus('人机对战 - 部署你的舰队'); setInstruction('点击放置船只，R键旋转');
      canvas.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
    }
    function reset() {
      boards = [Array(100).fill(0), Array(100).fill(0)];
      phase = 'place'; selShip = 0; orient = 'h'; hits = [0,0]; gameOver = false; aiQueue = []; aiLastHit = null;
      aiPlaceShips(); hud();
    }
    function aiPlaceShips() {
      for (const len of SHIPS) {
        let placed = false;
        while (!placed) {
          const dir = Math.random() < 0.5 ? 'h' : 'v';
          const r = Math.floor(Math.random() * 10), c = Math.floor(Math.random() * 10);
          if (canPlace(boards[1], r, c, len, dir)) { placeShip(boards[1], r, c, len, dir); placed = true; }
        }
      }
    }
    function canPlace(board, r, c, len, dir) {
      for (let i=0;i<len;i++) { const nr=dir==='h'?r:r+i, nc=dir==='h'?c+i:c; if(nr>=10||nc>=10||board[nr*10+nc]!==0)return false; }
      return true;
    }
    function placeShip(board, r, c, len, dir) {
      for (let i=0;i<len;i++) { const nr=dir==='h'?r:r+i, nc=dir==='h'?c+i:c; board[nr*10+nc]=1; }
    }
    function hud() { setHud({ score: hits[0], lives: 17-hits[1], level: selShip+1, state: gameOver?(hits[0]>=17?'胜利':'失败'):phase==='place'?'部署':'攻击' }); }
    function draw() {
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      drawBoard(0, p1ox, p1oy, false);
      drawBoard(1, p2ox, p2oy, true);
      ctx.font='bold 16px Chakra Petch'; ctx.fillStyle=C.text; ctx.textAlign='center';
      ctx.fillText(phase==='place'?'部署你的舰队':'你的棋盘 / AI棋盘', w/2, 30);
    }
    function drawBoard(bi, ox, oy, hideShips) {
      const b = boards[bi];
      for (let r=0;r<10;r++) for (let c=0;c<10;c++) {
        const v=b[r*10+c], x=ox+c*cs, y=oy+r*cs;
        if (v===1) ctx.fillStyle=hideShips?C.water:C.ship;
        else if (v===2) ctx.fillStyle=C.hit;
        else if (v===3) ctx.fillStyle=C.miss;
        else ctx.fillStyle=C.water;
        ctx.fillRect(x+1,y+1,cs-2,cs-2);
        ctx.strokeStyle=C.grid; ctx.lineWidth=1; ctx.strokeRect(x,y,cs,cs);
        if (v===2) { ctx.fillStyle='#fff'; ctx.font='bold '+Math.floor(cs*0.5)+'px Chakra Petch'; ctx.textAlign='center'; ctx.fillText('✕',x+cs/2,y+cs/2+cs*0.15); }
        if (v===3) { ctx.fillStyle='#aaa'; ctx.font=Math.floor(cs*0.3)+'px Chakra Petch'; ctx.textAlign='center'; ctx.fillText('·',x+cs/2,y+cs/2+cs*0.1); }
      }
    }
    function onClick(e) {
      if (gameOver) return;
      const rect=canvas.getBoundingClientRect(), sx=canvas.width/rect.width, sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx, my=(e.clientY-rect.top)*sy;
      if (phase==='place') {
        const c=Math.floor((mx-p1ox)/cs), r=Math.floor((my-p1oy)/cs);
        if (r<0||r>=10||c<0||c>=10) return;
        const len=SHIPS[selShip];
        if (!canPlace(boards[0],r,c,len,orient)) return;
        placeShip(boards[0],r,c,len,orient);
        selShip++;
        if (selShip>=SHIPS.length) { phase='attack'; setStatus('攻击AI棋盘！'); }
        hud(); draw();
      } else if (phase==='attack') {
        const c=Math.floor((mx-p2ox)/cs), r=Math.floor((my-p2oy)/cs);
        if (r<0||r>=10||c<0||c>=10) return;
        const idx=r*10+c;
        if (boards[1][idx]===2||boards[1][idx]===3) return;
        if (boards[1][idx]===1) { boards[1][idx]=2; hits[0]++; }
        else boards[1][idx]=3;
        if (hits[0]>=17) { gameOver=true; const b=parseInt(localStorage.getItem('best-battleship-v2')||0); if(hits[0]>b)localStorage.setItem('best-battleship-v2',hits[0]); setStatus('你赢了！'); hud(); draw(); return; }
        aiTurn(); hud(); draw();
      }
    }
    function aiTurn() {
      let r, c;
      if (aiQueue.length > 0) {
        const pos = aiQueue.shift();
        r = pos[0]; c = pos[1];
      } else {
        do { r = Math.floor(Math.random()*10); c = Math.floor(Math.random()*10); } while (boards[0][r*10+c]===2||boards[0][r*10+c]===3);
      }
      const idx = r*10+c;
      if (boards[0][idx]===1) {
        boards[0][idx]=2; hits[1]++;
        aiLastHit = [r,c];
        const dirs = [[r-1,c],[r+1,c],[r,c-1],[r,c+1]];
        for (const [nr,nc] of dirs) { if(nr>=0&&nr<10&&nc>=0&&nc<10&&(boards[0][nr*10+nc]===0||boards[0][nr*10+nc]===1)) aiQueue.push([nr,nc]); }
        if (hits[1]>=17) { gameOver=true; setStatus('AI赢了！'); }
      } else { boards[0][idx]=3; }
    }
    function onKey(e) { if (e.key==='r'||e.key==='R') { orient=orient==='h'?'v':'h'; draw(); } }
    function start() { reset(); draw(); setStatus('人机对战 - 部署你的舰队'); }
    function togglePause() {}
    function restart() { reset(); draw(); setStatus('重新部署！'); }
    function destroy() { canvas.removeEventListener('click',onClick); document.removeEventListener('keydown',onKey); }
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createBattleshipV2=createGame;
})(window);
