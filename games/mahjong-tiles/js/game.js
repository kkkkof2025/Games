// 麻将配对 - V1标准4×4 V2挑战6×4
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(500, innerWidth - 20);
const H = Math.min(500, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-mahjong-tiles';
let mode, cols, rows, cards, first, second, canClick, pairs, moves, animId;

const MAHJONG_CHARS = ['一','二','三','四','五','六','七','八','九','東','西','南','北','中','發','白'];

function init() {
  cancelAnimationFrame(animId);
  first = null; second = null; canClick = true; pairs = 0; moves = 0;
  if (mode === 0) { cols = 4; rows = 4; }
  else { cols = 6; rows = 4; }
  const total = cols * rows;
  const pairs_needed = total / 2;
  const chars = MAHJONG_CHARS.slice(0, pairs_needed);
  let pool = [...chars, ...chars];
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  cards = pool.map((c, i) => ({ char: c, flipped: false, matched: false, x: i % cols, y: Math.floor(i / cols) }));
  updateInfo();
  draw();
}

function updateInfo() {
  const totalPairs = (cols * rows) / 2;
  document.getElementById('pairs').textContent = `配对: ${pairs}/${totalPairs}`;
  document.getElementById('moves').textContent = `尝试: ${moves}`;
  const best = localStorage.getItem(BEST_KEY + mode);
  document.getElementById('best').textContent = best ? `最高: ${best}对` : '最高: -';
}

function draw() {
  ctx.fillStyle = '#1a3a2e';
  ctx.fillRect(0, 0, W, H);
  const cardW = (W - 20) / cols;
  const cardH = (H - 60) / rows;
  for (let card of cards) {
    const px = 10 + card.x * cardW;
    const py = 10 + card.y * cardH;
    if (card.matched) {
      ctx.fillStyle = 'rgba(102,187,106,.3)';
      ctx.fillRect(px + 2, py + 2, cardW - 4, cardH - 4);
      continue;
    }
    if (card.flipped) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(px + 2, py + 2, cardW - 4, cardH - 4, 6); ctx.fill();
      ctx.fillStyle = '#1a3a2e';
      ctx.font = `bold ${Math.min(cardW, cardH) * 0.5}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(card.char, px + cardW / 2, py + cardH / 2);
    } else {
      ctx.fillStyle = '#4a7a5a';
      ctx.beginPath(); ctx.roundRect(px + 2, py + 2, cardW - 4, cardH - 4, 6); ctx.fill();
      ctx.fillStyle = '#2a5a3a';
      ctx.font = `bold ${Math.min(cardW, cardH) * 0.3}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('麻', px + cardW / 2, py + cardH / 2);
    }
  }
  if (pairs * 2 === cards.length) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd700'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('全部配对完成!', W / 2, H / 2 - 20);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(`尝试次数: ${moves}`, W / 2, H / 2 + 20);
    const key = BEST_KEY + mode;
    const prev = localStorage.getItem(key);
    if (!prev || pairs > parseInt(prev)) localStorage.setItem(key, pairs);
    updateInfo();
  }
  ctx.fillStyle = '#888'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('点击两张相同麻将牌', W / 2, H - 8);
}

canvas.onclick = e => {
  if (!canClick) return;
  if (pairs * 2 === cards.length) { init(); return; }
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  const cardW = (W - 20) / cols;
  const cardH = (H - 60) / rows;
  const tx = Math.floor(cx / cardW);
  const ty = Math.floor(cy / cardH);
  const clicked = cards.find(c => c.x === tx && c.y === ty && !c.matched && !c.flipped);
  if (!clicked) return;
  clicked.flipped = true;
  if (!first) {
    first = clicked;
  } else if (!second) {
    second = clicked;
    moves++;
    canClick = false;
    if (first.char === second.char) {
      setTimeout(() => {
        first.matched = true; second.matched = true;
        pairs++;
        first = null; second = null; canClick = true;
        updateInfo(); draw();
      }, 500);
    } else {
      setTimeout(() => {
        first.flipped = false; second.flipped = false;
        first = null; second = null; canClick = true;
        draw();
      }, 800);
    }
    updateInfo();
  }
  draw();
};

document.getElementById('mode-btn').onclick = () => {
  mode = mode === 0 ? 1 : 0;
  document.getElementById('mode-btn').textContent = mode === 0 ? '标准模式' : '挑战模式';
  init();
};
document.getElementById('reset-btn').onclick = () => init();
init();
