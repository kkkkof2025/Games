// 纸牌接龙 - Solitaire
(function() {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 700;
  canvas.height = 520;

  const SUITS = ['♠', '♥', '♦', '♣'];
  const COLORS = { '♠': '#1a1a8a', '♣': '#1a1a8a', '♥': '#cc1111', '♦': '#cc1111' };
  const CW = 70, CH = 96, OX = 10, OY = 10, GAP = 5;
  const COLS_N = 7, FOUND_N = 4;
  const FOUND_X = OX + COLS_N * (CW + GAP) + GAP * 3;
  const DRAW_X = OX;

  let deck = [], cols = [], found = [], draw = [], score = 0, coins = 100, bestV1 = 0, bestV2 = 0;
  let version = 1, selected = null, dragCard = null, gameOver = false, won = false;
  let undoStack = [];

  function init() {
    bestV1 = parseInt(localStorage.getItem('best-solitaire-v1') || '0');
    bestV2 = parseInt(localStorage.getItem('best-solitaire-v2-coin') || '0');
    setupEventListeners();
    newGame();
    requestAnimationFrame(render);
  }

  function makeDeck() {
    const d = [];
    for (let s of SUITS) for (let v = 1; v <= 13; v++) d.push({ suit: s, val: v, faceUp: false, x: 0, y: 0 });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }

  function newGame() {
    deck = makeDeck();
    cols = Array.from({ length: COLS_N }, (_, i) => deck.splice(0, i + 1).map((c, k) => ({ ...c, faceUp: k === i })));
    found = Array.from({ length: FOUND_N }, () => []);
    draw = [];
    score = version === 2 ? 100 : 0;
    coins = 100;
    selected = null; dragCard = null; gameOver = false; won = false;
    undoStack = [];
    updateHUD();
  }

  function saveUndo() { undoStack.push({ cols: cols.map(c => c.map(card => ({ ...card }))), found: found.map(c => c.map(card => ({ ...card }))), draw: draw.map(c => ({ ...c })), score, coins }); }

  function undo() {
    if (!undoStack.length) return;
    const st = undoStack.pop();
    cols = st.cols; found = st.found; draw = st.draw; score = st.score; coins = st.coins;
    selected = null; updateHUD();
  }

  function updateHUD() {
    document.getElementById('scoreEl').textContent = version === 2 ? coins : score;
    document.getElementById('bestEl').textContent = version === 2 ? bestV2 : bestV1;
    const lv = document.getElementById('lvLabel');
    const coinEl = document.getElementById('coinEl');
    if (version === 2) { lv.style.display = ''; coinEl.textContent = coins; }
    else { lv.style.display = 'none'; }
    document.getElementById('msg').textContent = won ? '🎉 你赢了！' : '';
  }

  function cardAt(px, py) {
    for (let c = 0; c < COLS_N; c++) {
      const col = cols[c];
      let ty = OY + 30 + c * (CH + GAP);
      for (let i = 0; i < col.length; i++) {
        const card = col[i];
        if (card.faceUp && px >= OX + c * (CW + GAP) && px <= OX + c * (CW + GAP) + CW && py >= ty && py <= ty + CH) return { type: 'col', col: c, idx: i };
        ty += (card.faceUp ? CH * 0.25 : CH * 0.18) + GAP;
      }
    }
    if (px >= DRAW_X && px <= DRAW_X + CW && py >= OY && py <= OY + CH) return { type: 'draw' };
    if (px >= FOUND_X && px <= FOUND_X + 4 * (CW + GAP) - GAP && py >= OY && py <= OY + CH) {
      const fi = Math.floor((px - FOUND_X) / (CW + GAP));
      return { type: 'found', fi: Math.min(fi, FOUND_N - 1) };
    }
    return null;
  }

  function canStack(a, b) { return a.val === b.val + 1 && COLORS[a.suit] === COLORS[b.suit]; }
  function canOnFound(a, fi) { const f = found[fi]; if (!f.length) return a.val === 1; return f[f.length - 1].val === a.val - 1 && f[f.length - 1].suit === a.suit; }

  function tryMove(target) {
    if (!selected) return;
    const { cards, fromCol, fromDraw } = selected;

    if (target.type === 'col') {
      const tc = cols[target.col];
      if (tc.length === 0) { if (COLORS[cards[0].suit] === '#1a1a8a') return; }
      else if (!canStack(cards[0], tc[tc.length - 1])) return;
      saveUndo();
      cols[fromCol] = cols[fromCol].slice(0, selected.idx);
      if (cols[fromCol].length > 0) cols[fromCol][cols[fromCol].length - 1].faceUp = true;
      cols[target.col].push(...cards);
      if (version === 1) score += 5;
    } else if (target.type === 'found' && cards.length === 1) {
      if (!canOnFound(cards[0], target.fi)) return;
      saveUndo();
      cols[fromCol].pop();
      if (cols[fromCol].length > 0) cols[fromCol][cols[fromCol].length - 1].faceUp = true;
      found[target.fi].push(cards[0]);
      if (version === 1) score += 10;
    } else if (target.type === 'draw') return;
    selected = null; checkWin(); updateHUD();
  }

  function flipDraw() {
    saveUndo();
    if (deck.length === 0) { draw = deck.reverse(); deck = []; }
    else draw.unshift(deck.shift());
    if (version === 1) score = Math.max(0, score - 1);
    updateHUD();
  }

  function tryClickAt(px, py) {
    if (won) return;
    const hit = cardAt(px, py);
    if (!hit) { selected = null; return; }

    if (hit.type === 'draw') {
      selected = null; flipDraw();
    } else if (hit.type === 'found') {
      if (selected && selected.fromCol !== undefined) tryMove({ type: 'found', fi: hit.fi });
      else selected = null;
    } else if (hit.type === 'col') {
      const col = cols[hit.col];
      const card = col[hit.idx];
      if (!card.faceUp) {
        if (hit.idx === col.length - 1) { saveUndo(); card.faceUp = true; updateHUD(); }
        return;
      }
      if (!selected) selected = { cards: col.slice(hit.idx), fromCol: hit.col, idx: hit.idx };
      else tryMove({ type: 'col', col: hit.col });
    }
  }

  function setupEventListeners() {
    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect();
      tryClickAt((e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height));
    });
    document.getElementById('btnV1').addEventListener('click', () => { version = 1; document.getElementById('btnV1').classList.add('active'); document.getElementById('btnV2').classList.remove('active'); newGame(); });
    document.getElementById('btnV2').addEventListener('click', () => { version = 2; document.getElementById('btnV2').classList.add('active'); document.getElementById('btnV1').classList.remove('active'); newGame(); });
    document.getElementById('btnStart').addEventListener('click', newGame);
    document.getElementById('btnUndo').addEventListener('click', undo);
  }

  function checkWin() {
    let total = 0; for (let c of cols) total += c.length; for (let f of found) total += f.length;
    if (total === 52) {
      won = true;
      if (version === 1) { if (score > bestV1) { bestV1 = score; localStorage.setItem('best-solitaire-v1', bestV1); } }
      else { if (coins > bestV2) { bestV2 = coins; localStorage.setItem('best-solitaire-v2-coin', bestV2); } coins += 500; }
      updateHUD();
    }
  }

  function drawCard(x, y, card, selected) {
    ctx.fillStyle = selected ? '#fffacd' : '#ffffff';
    ctx.fillRect(x + 1, y + 1, CW - 2, CH - 2);
    ctx.strokeStyle = '#888'; ctx.strokeRect(x + 1, y + 1, CW - 2, CH - 2);
    ctx.fillStyle = COLORS[card.suit];
    ctx.font = 'bold 20px serif'; ctx.textAlign = 'left';
    ctx.fillText(card.val === 1 ? 'A' : card.val === 11 ? 'J' : card.val === 12 ? 'Q' : card.val === 13 ? 'K' : card.val, x + 5, y + 24);
    ctx.font = '28px serif'; ctx.textAlign = 'center';
    ctx.fillText(card.suit, x + CW / 2, y + CH / 2 + 8);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px serif';
    ctx.fillText(card.val === 1 ? 'A' : card.val === 11 ? 'J' : card.val === 12 ? 'Q' : card.val === 13 ? 'K' : card.val, x + CW - 5, y + CH - 6);
  }

  function render() {
    ctx.fillStyle = '#0d6e3f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < 24; r++) for (let c = 0; c < 32; c++) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(c * 22, r * 22, 22, 22); }

    // Draw pile
    if (deck.length > 0) {
      ctx.fillStyle = '#1a5c2e'; ctx.fillRect(DRAW_X, OY, CW, CH);
      ctx.strokeStyle = '#0a3a1a'; ctx.strokeRect(DRAW_X, OY, CW, CH);
      ctx.fillStyle = '#ffd700'; ctx.font = 'bold 18px serif'; ctx.textAlign = 'center';
      ctx.fillText('🎴', DRAW_X + CW / 2, OY + CH / 2 + 6);
      ctx.font = '10px sans-serif'; ctx.fillText(deck.length, DRAW_X + CW - 6, OY + 12);
    }

    // Draw pile top card
    if (draw.length > 0) drawCard(DRAW_X, OY, draw[0], false);

    // Foundation
    for (let fi = 0; fi < FOUND_N; fi++) {
      const fx = FOUND_X + fi * (CW + GAP);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(fx, OY, CW, CH);
      ctx.strokeStyle = '#0a3a1a'; ctx.strokeRect(fx, OY, CW, CH);
      const suitName = ['♠', '♥', '♦', '♣'][fi];
      ctx.fillStyle = COLORS[suitName]; ctx.font = '22px serif'; ctx.textAlign = 'center';
      ctx.fillText(suitName, fx + CW / 2, OY + CH / 2 + 8);
      if (found[fi].length > 0) drawCard(fx, OY, found[fi][found[fi].length - 1], false);
    }

    // Columns
    for (let c = 0; c < COLS_N; c++) {
      let ty = OY + 30 + c * (CH + GAP);
      const col = cols[c];
      for (let i = 0; i < col.length; i++) {
        const card = col[i];
        const isSel = selected && selected.fromCol === c && selected.idx === i;
        if (card.faceUp) drawCard(OX + c * (CW + GAP), ty, card, isSel);
        else {
          ctx.fillStyle = '#1a3a6a'; ctx.fillRect(OX + c * (CW + GAP), ty, CW, CH);
          ctx.strokeStyle = '#0a2a4a'; ctx.strokeRect(OX + c * (CW + GAP), ty, CW, CH);
          ctx.fillStyle = '#fff'; ctx.font = '14px serif'; ctx.textAlign = 'center';
          ctx.fillText('🂠', OX + c * (CW + GAP) + CW / 2, ty + CH / 2 + 5);
        }
        ty += (card.faceUp ? CH * 0.25 : CH * 0.18) + GAP;
      }
    }
    requestAnimationFrame(render);
  }

  init();
})();
