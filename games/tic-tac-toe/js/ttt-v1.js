/**
 * Tic-Tac-Toe V1 - Two Player
 */
(function createTTTV1(global) {
  const C = { bg:'#1a2a1a', grid:'#4a6a4a', x:'#ff5722', o:'#4caf50', win:'#ffeb3b', text:'#e0f0e0' };
  function createGame() {
    let canvas, ctx, w, h, cs, ox, oy, board, cur, score, winner, wl, isRun, setHud, setStatus;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus;
      w = canvas.width; h = canvas.height; cs = Math.min(w, h) * 0.28; ox = (w - cs * 3) / 2; oy = (h - cs * 3) / 2;
      reset(); draw(); setStatus('双人对战 - 点击空格下棋！'); canvas.addEventListener('click', onClick);
    }
    function reset() { board = Array(9).fill(null); cur = 'X'; score = {X:0,O:0}; winner = null; wl = null; isRun = false; hud(); }
    function hud() { setHud({ score: score.X, lives: score.O, level: 1, state: winner ? (winner==='draw'?'平局':winner+'胜') : (isRun ? cur+'回合' : '空闲') }); }
    function draw() {
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 3;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(ox+i*cs, oy); ctx.lineTo(ox+i*cs, oy+3*cs); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox, oy+i*cs); ctx.lineTo(ox+3*cs, oy+i*cs); ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const r = Math.floor(i/3), c = i%3, cx = ox+c*cs+cs/2, cy = oy+r*cs+cs/2;
        if (board[i]==='X') { const s=cs*0.3; ctx.strokeStyle=C.x; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx-s,cy-s); ctx.lineTo(cx+s,cy+s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx+s,cy-s); ctx.lineTo(cx-s,cy+s); ctx.stroke(); }
        else if (board[i]==='O') { ctx.strokeStyle=C.o; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(cx,cy,cs*0.3,0,Math.PI*2); ctx.stroke(); }
      }
      if (wl) { ctx.strokeStyle=C.win; ctx.lineWidth=5; const a=wl[0],b=wl[2]; ctx.beginPath(); ctx.moveTo(ox+(a%3)*cs+cs/2,oy+Math.floor(a/3)*cs+cs/2); ctx.lineTo(ox+(b%3)*cs+cs/2,oy+Math.floor(b/3)*cs+cs/2); ctx.stroke(); }
      ctx.font='bold 22px Chakra Petch'; ctx.fillStyle=C.text; ctx.textAlign='center';
      ctx.fillText(winner?(winner==='draw'?'平局！':winner+' 获胜！'):'当前: '+cur, w/2, 36);
    }
    function check() {
      const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      for(const l of L) if(board[l[0]]&&board[l[0]]===board[l[1]]&&board[l[1]]===board[l[2]]) return {w:board[l[0]],line:l};
      return board.every(c=>c!==null)?{w:'draw',line:null}:null;
    }
    function onClick(e) {
      if(!isRun||winner)return;
      const rect=canvas.getBoundingClientRect(), sx=canvas.width/rect.width, sy=canvas.height/rect.height;
      const x=(e.clientX-rect.left)*sx, y=(e.clientY-rect.top)*sy;
      const col=Math.floor((x-ox)/cs), row=Math.floor((y-oy)/cs);
      if(col<0||col>2||row<0||row>2)return;
      const idx=row*3+col; if(board[idx])return;
      board[idx]=cur;
      const res=check();
      if(res){winner=res.w;wl=res.line;if(winner!=='draw')score[winner]++;const b=parseInt(localStorage.getItem('best-ttt-v1')||0);if(score.X>b)localStorage.setItem('best-ttt-v1',score.X);}
      else cur=cur==='X'?'O':'X';
      hud(); draw();
    }
    function start(){board=Array(9).fill(null);cur='X';winner=null;wl=null;isRun=true;hud();draw();setStatus('游戏中 - X先手');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('双人对战 - 点击开始！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createV1=createGame;
})(window);