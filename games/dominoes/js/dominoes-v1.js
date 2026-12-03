/**
 * Dominoes V1 - Two Player (Block Game)
 */
(function createDominoesV1(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let hands, chain, leftEnd, rightEnd, cur, isRun, gameOver, selected, passed;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('多米诺骨牌 - 点击手牌出牌');
      canvas.addEventListener('click', onClick);
    }
    function generateSet() {
      const set = [];
      for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) set.push([a, b]);
      return shuffle(set);
    }
    function shuffle(a) { for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
    function reset() {
      const set = generateSet();
      hands = [set.splice(0, 7), set.splice(0, 7)];
      chain = []; leftEnd = -1; rightEnd = -1;
      cur = 0; isRun = false; gameOver = false; selected = null; passed = [false, false];
      hud();
    }
    function hud() {
      setHud({ score: hands[0].length, lives: hands[1].length, level: chain.length, state: gameOver ? (hands[0].length===0?'P1胜':'P2胜') : (isRun ? 'P'+(cur+1)+'回合' : '空闲') });
    }
    function canPlay(tile) {
      if (chain.length === 0) return true;
      return tile[0] === leftEnd || tile[1] === leftEnd || tile[0] === rightEnd || tile[1] === rightEnd;
    }
    function hasMove(p) { return hands[p].some(t => canPlay(t)); }
    function drawTile(x, y, a, b, horiz, highlight) {
      const tw = horiz ? 60 : 30, th = horiz ? 30 : 60;
      ctx.fillStyle = highlight ? '#f0e68c' : '#f5f0e0';
      ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 2;
      ctx.fillRect(x, y, tw, th); ctx.strokeRect(x, y, tw, th);
      ctx.beginPath();
      if (horiz) { ctx.moveTo(x+tw/2,y); ctx.lineTo(x+tw/2,y+th); }
      else { ctx.moveTo(x,y+th/2); ctx.lineTo(x+tw,y+th/2); }
      ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 1; ctx.stroke();
      drawPips(x, y, a, horiz, true);
      drawPips(x, y, b, horiz, false);
    }
    function drawPips(x, y, val, horiz, first) {
      const positions = {
        0: [], 1: [[0.5,0.5]], 2: [[0.25,0.25],[0.75,0.75]], 3: [[0.25,0.25],[0.5,0.5],[0.75,0.75]],
        4: [[0.25,0.25],[0.75,0.25],[0.25,0.75],[0.75,0.75]], 5: [[0.25,0.25],[0.75,0.25],[0.5,0.5],[0.25,0.75],[0.75,0.75]],
        6: [[0.25,0.25],[0.75,0.25],[0.25,0.5],[0.75,0.5],[0.25,0.75],[0.75,0.75]]
      };
      const ox = horiz ? (first ? x+1 : x+31) : x+1;
      const oy = horiz ? y+1 : (first ? y+1 : y+31);
      const pw = horiz ? 28 : 28, ph = horiz ? 28 : 28;
      ctx.fillStyle = '#2a1a0a';
      for (const [px,py] of (positions[val]||[])) {
        ctx.beginPath(); ctx.arc(ox+px*pw, oy+py*ph, 2.5, 0, Math.PI*2); ctx.fill();
      }
    }
    function draw() {
      ctx.fillStyle = '#1a3a2a'; ctx.fillRect(0, 0, w, h);
      // Chain
      ctx.font = '14px Barlow'; ctx.fillStyle = '#90b090'; ctx.textAlign = 'center';
      ctx.fillText('牌链 (' + chain.length + '张)', w/2, 60);
      if (chain.length > 0) {
        const startX = Math.max(20, w/2 - chain.length * 22);
        for (let i = 0; i < Math.min(chain.length, 20); i++) {
          drawTile(startX + i*44, 70, chain[i][0], chain[i][1], true, false);
        }
        if (chain.length > 20) {
          ctx.fillStyle = '#90b090'; ctx.font = '12px Barlow'; ctx.fillText('...', startX + 20*44, 95);
        }
      } else {
        ctx.fillStyle = '#555'; ctx.font = '16px Barlow'; ctx.fillText('空 - 先出一张牌', w/2, 90);
      }
      // P1 hand (bottom)
      ctx.font = '14px Barlow'; ctx.fillStyle = '#90b090'; ctx.fillText('P1手牌', w/2, h - 100);
      for (let i = 0; i < hands[0].length; i++) {
        const isSel = selected && selected.p === 0 && selected.i === i;
        drawTile(30 + i*44, h - 90, hands[0][i][0], hands[0][i][1], true, isSel);
      }
      // P2 hand (top area)
      ctx.fillText('P2手牌 (' + hands[1].length + '张)', w/2, 170);
      for (let i = 0; i < hands[1].length; i++) {
        drawTile(30 + i*44, 180, 0, 0, true, false); // face down
      }
      // Info
      ctx.font = 'bold 16px Chakra Petch'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText('左端:' + (leftEnd >= 0 ? leftEnd : '-') + '  右端:' + (rightEnd >= 0 ? rightEnd : '-'), w/2, 220);
    }
    function onClick(e) {
      if (!isRun || gameOver) return;
      const rect = canvas.getBoundingClientRect(), sx = canvas.width/rect.width, sy = canvas.height/rect.height;
      const mx = (e.clientX-rect.left)*sx, my = (e.clientY-rect.top)*sy;
      if (cur !== 0) return; // Only P1 clicks
      // Click on P1 hand
      for (let i = 0; i < hands[0].length; i++) {
        const tx = 30 + i*44, ty = h - 90;
        if (mx >= tx && mx <= tx+60 && my >= ty && my <= ty+30) {
          const tile = hands[0][i];
          if (!canPlay(tile)) { setStatus('无法出这张牌'); return; }
          if (selected && selected.p === 0 && selected.i === i) {
            // Place the tile
            placeTile(0, i); selected = null;
          } else {
            selected = {p: 0, i: i}; setStatus('再次点击确认出牌');
          }
          draw(); return;
        }
      }
    }
    function placeTile(p, i) {
      const tile = hands[p].splice(i, 1)[0];
      if (chain.length === 0) {
        chain.push(tile); leftEnd = tile[0]; rightEnd = tile[1];
      } else {
        if (tile[1] === leftEnd) { chain.unshift([tile[0], tile[1]]); leftEnd = tile[0]; }
        else if (tile[0] === leftEnd) { chain.unshift([tile[1], tile[0]]); leftEnd = tile[1]; }
        else if (tile[0] === rightEnd) { chain.push([tile[0], tile[1]]); rightEnd = tile[1]; }
        else if (tile[1] === rightEnd) { chain.push([tile[1], tile[0]]); rightEnd = tile[0]; }
      }
      if (hands[p].length === 0) { gameOver = true; const b = parseInt(localStorage.getItem('best-dominoes-v1')||0); if(chain.length>b)localStorage.setItem('best-dominoes-v1',chain.length); setStatus((p===0?'P1':'P2')+'出完了！获胜！'); hud(); draw(); return; }
      nextTurn();
    }
    function nextTurn() {
      passed = [false, false];
      cur = 1 - cur;
      // Simple AI for P2
      if (cur === 1) setTimeout(aiTurn, 600);
      else { setStatus('P1回合 - 选择出牌'); hud(); draw(); }
    }
    function aiTurn() {
      const playable = hands[1].filter(t => canPlay(t));
      if (playable.length > 0) {
        const idx = hands[1].indexOf(playable[0]);
        placeTile(1, idx); setStatus('P2出牌了'); hud(); draw();
      } else {
        setStatus('P2无牌可出，跳过'); cur = 0; hud(); draw();
      }
    }
    function start() { reset(); isRun = true; setStatus('P1先手'); hud(); draw(); }
    function togglePause() {}
    function restart() { reset(); draw(); setStatus('新局！'); }
    function destroy() { canvas.removeEventListener('click', onClick); }
    return { mount, start, togglePause, restart, destroy };
  }
  global.TTTArcade = global.TTTArcade || {}; global.TTTArcade.createDominoesV1 = createGame;
})(window);
