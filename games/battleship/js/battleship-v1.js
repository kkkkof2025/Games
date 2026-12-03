/**
 * Battleship V1 - Two Player
 */
(function createBattleshipV1(global) {
  const C = { bg:'#0a1929', grid:'#1a3a5a', ship:'#4a8ab5', hit:'#ff4444', miss:'#555', water:'#0d2137', text:'#c0d8f0', highlight:'#2196f3' };
  const SHIPS = [5,4,3,3,2];
  function createGame() {
    let canvas, ctx, w, h, cs, p1ox, p1oy, p2ox, p2oy, setHud, setStatus, setInstruction;
    let boards, cur, phase, ships, placedCount, selShip, orient, hits, gameOver, winner;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      cs = Math.min((w/2 - 60) / 10, (h - 80) / 10);
      p1ox = 20; p1oy = 50; p2ox = w/2 + 20; p2oy = 50;
      reset(); draw(); setStatus('双人海战 - 部署阶段'); setInstruction('点击放置船只，R键旋转');
      canvas.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
    }
    function reset() {
      boards = [Array(100).fill(0), Array(100).fill(0)]; // 0=water,1=ship,2=hit,3=miss
      cur = 0; phase = 'place'; ships = [[...SHIPS],[...SHIPS]]; placedCount = [0,0]; selShip = 0; orient = 'h'; hits = [0,0]; gameOver = false; winner = null;
      hud();
    }
    function hud() {
      setHud({ score: hits[0], lives: hits[1], level: placedCount[0]+1, state: gameOver ? (winner===0?'P1胜':'P2胜') : phase==='place'?'部署':'攻击' });
    }
    function canPlace(board, r, c, len, dir) {
      for (let i=0;i<len;i++) { const nr=dir==='h'?r:r+i, nc=dir==='h'?c+i:c; if(nr>=10||nc>=10||board[nr*10+nc]!==0)return false; }
      return true;
    }
    function placeShip(board, r, c, len, dir) {
      for (let i=0;i<len;i++) { const nr=dir==='h'?r:r+i, nc=dir==='h'?c+i:c; board[nr*10+nc]=1; }
    }
    function draw() {
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      drawBoard(0, p1ox, p1oy, phase==='attack'&&cur===1);
      drawBoard(1, p2ox, p2oy, phase==='attack'&&cur===0);
      ctx.font='bold 16px Chakra Petch'; ctx.fillStyle=C.text; ctx.textAlign='center';
      ctx.fillText(phase==='place'?'玩家'+(cur+1)+' 部署船只':'玩家'+(cur+1)+' 攻击', w/2, 30);
      ctx.font='14px Barlow'; ctx.fillText('P1棋盘', p1ox+5*cs, p1oy-8); ctx.fillText('P2棋盘', p2ox+5*cs, p2oy-8);
    }
    function drawBoard(bi, ox, oy, hideShips) {
      const b = boards[bi];
      for (let r=0;r<10;r++) for (let c=0;c<10;c++) {
        const v=b[r*10+c], x=ox+c*cs, y=oy+r*cs;
        if (v===1) { ctx.fillStyle=hideShips?C.water:C.ship; }
        else if (v===2) ctx.fillStyle=C.hit;
        else if (v===3) ctx.fillStyle=C.miss;
        else ctx.fillStyle=C.water;
        ctx.fillRect(x+1,y+1,cs-2,cs-2);
        ctx.strokeStyle=C.grid; ctx.lineWidth=1; ctx.strokeRect(x,y,cs,cs);
        if (v===2) { ctx.fillStyle='#fff'; ctx.font='bold '+Math.floor(cs*0.5)+'px Chakra Petch'; ctx.textAlign='center'; ctx.fillText('✕',x+cs/2,y+cs/2+cs*0.15); }
        if (v===3) { ctx.fillStyle='#aaa'; ctx.font=Math.floor(cs*0.3)+'px Chakra Petch'; ctx.textAlign='center'; ctx.fillText('·',x+cs/2,y+cs/2+cs*0.1); }
      }
      if (phase==='place'&&bi===cur) {
        const len=ships[cur][selShip]; let mr=-1,mc=-1;
        // highlight preview handled on click
      }
    }
    function onClick(e) {
      if (gameOver) return;
      const rect=canvas.getBoundingClientRect(), sx=canvas.width/rect.width, sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx, my=(e.clientY-rect.top)*sy;
      if (phase==='place') {
        const ox=cur===0?p1ox:p2ox, oy=cur===0?p1oy:p2oy;
        const c=Math.floor((mx-ox)/cs), r=Math.floor((my-oy)/cs);
        if (r<0||r>=10||c<0||c>=10) return;
        const len=ships[cur][selShip];
        if (!canPlace(boards[cur],r,c,len,orient)) return;
        placeShip(boards[cur],r,c,len,orient);
        selShip++;
        if (selShip>=ships[cur].length) { placedCount[cur]=ships[cur].length; selShip=0; if(cur===0){cur=1;setStatus('玩家2 部署船只');}else{phase='attack';cur=0;setStatus('玩家1 攻击！点击P2棋盘');} }
        hud(); draw();
      } else if (phase==='attack') {
        const ox=cur===0?p2ox:p1ox, oy=cur===0?p2oy:p1oy;
        const c=Math.floor((mx-ox)/cs), r=Math.floor((my-oy)/cs);
        if (r<0||r>=10||c<0||c>=10) return;
        const idx=r*10+c, target=cur===0?1:0;
        if (boards[target][idx]===2||boards[target][idx]===3) return;
        if (boards[target][idx]===1) { boards[target][idx]=2; hits[cur]++; setStatus('命中！'); }
        else { boards[target][idx]=3; setStatus('未中...'); }
        if (hits[cur]>=17) { gameOver=true; winner=cur; const bk='best-battleship-v1'; const b=parseInt(localStorage.getItem(bk)||0); if(hits[cur]>b)localStorage.setItem(bk,hits[cur]); setStatus((cur===0?'P1':'P2')+'获胜！'); }
        else cur=cur===0?1:0;
        hud(); draw();
      }
    }
    function onKey(e) { if (e.key==='r'||e.key==='R') { orient=orient==='h'?'v':'h'; draw(); } }
    function start() { reset(); phase='place'; cur=0; selShip=0; draw(); setStatus('玩家1 部署船只'); }
    function togglePause() {}
    function restart() { reset(); draw(); setStatus('双人海战 - 部署阶段'); }
    function destroy() { canvas.removeEventListener('click',onClick); document.removeEventListener('keydown',onKey); }
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createBattleshipV1=createGame;
})(window);
