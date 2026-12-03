(() => {
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('scoreEl');
const bestEl = document.getElementById('bestEl');
const timerEl = document.getElementById('timerEl');
const timerLabel = document.getElementById('timerLabel');
const pairsEl = document.getElementById('pairsEl');
const msgEl = document.getElementById('msg');
const btnV1 = document.getElementById('btnV1');
const btnV2 = document.getElementById('btnV2');
const btnStart = document.getElementById('btnStart');

const EMOJIS = ['🍎','🍊','🍋','🍇','🍓','🍒','🥝','🌽','🌶️','🍅','🍆','🥕','🧅','🍄','🌸','🌺'];
const BACK_COLOR = '#2d4a7a';
const CARD_COLOR = '#f0f4ff';
const MATCHED_COLOR = '#4caf50';
const FAILED_COLOR = '#e74c3c';
const COLORS = {
  bg: '#1a1a2e',
  cardBack: '#2d4a7a',
  cardFront: '#f0f4ff',
  matched: '#4caf50',
  failed: '#e74c3c',
  text: '#ffd700',
  subtext: '#aaa'
};

let mode = 'v1';
let cols, rows, totalPairs;
let cards = [];
let flipped = [];
let matched = [];
let score = 0;
let timer = 0;
let timerInterval = null;
let canFlip = true;
let startTime = 0;
let cardW, cardH, gapX, gapY, offsetX, offsetY;
let cellSize;

function layout() {
  const maxW = Math.min(window.innerWidth - 40, 720);
  const maxH = Math.min(window.innerHeight - 220, 560);
  if (mode === 'v1') {
    cols = 4; rows = 4; totalPairs = 8;
  } else {
    cols = 6; rows = 5; totalPairs = 15;
  }
  const totalGapX = cols - 1;
  const totalGapY = rows - 1;
  cellSize = Math.min(
    Math.floor((maxW - totalGapX * 10) / cols),
    Math.floor((maxH - totalGapY * 10) / rows)
  );
  cardW = cellSize;
  cardH = Math.round(cellSize * 1.35);
  gapX = Math.round((maxW - cols * cardW) / (cols - 1));
  gapY = Math.round((maxH - rows * cardH) / (rows - 1));
  canvas.width = cols * cardW + (cols - 1) * gapX;
  canvas.height = rows * cardH + (rows - 1) * gapY;
  offsetX = 0;
  offsetY = 0;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function initGame() {
  clearInterval(timerInterval);
  flipped = [];
  matched = [];
  canFlip = true;
  score = 0;
  msgEl.textContent = '';
  scoreEl.textContent = '0';
  pairsEl.textContent = `0/${totalPairs}`;

  const emos = mode === 'v1' ? EMOJIS.slice(0, 8) : EMOJIS.slice(0, 15);
  const deck = shuffle([...emos, ...emos]);
  cards = deck.map((emo, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return {
      x: offsetX + col * (cardW + gapX),
      y: offsetY + row * (cardH + gapY),
      emoji: emo,
      idx
    };
  });

  layout();
  render();

  if (mode === 'v1') {
    timer = 60;
    timerEl.textContent = '60';
    timerLabel.innerHTML = '剩余: <strong id="timerEl">60</strong>秒';
    document.getElementById('timerEl').textContent = '60';
    timerInterval = setInterval(() => {
      timer--;
      const te = document.getElementById('timerEl');
      if (te) te.textContent = timer;
      if (timer <= 0) {
        clearInterval(timerInterval);
        if (matched.length < totalPairs) {
          endGame(false);
        }
      }
    }, 1000);
  } else {
    timer = null;
    startTime = Date.now();
    timerLabel.innerHTML = '用时: <strong id="timerEl">0.0</strong>秒';
    let sec = 0;
    timerInterval = setInterval(() => {
      sec = ((Date.now() - startTime) / 1000).toFixed(1);
      const te = document.getElementById('timerEl');
      if (te) te.textContent = sec;
    }, 100);
  }

  updateBestDisplay();
}

function updateBestDisplay() {
  const key = mode === 'v1' ? 'best-concentration-v1' : 'best-concentration-v2';
  const val = localStorage.getItem(key);
  bestEl.textContent = val !== null ? val : '--';
}

function render() {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  cards.forEach(card => {
    const isFlipped = flipped.includes(card.idx) || matched.includes(card.idx);
    const isMatched = matched.includes(card.idx);
    const isFailed = flipped.includes(card.idx) && matched.length < totalPairs;

    // Card shadow
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    if (isMatched) {
      ctx.fillStyle = COLORS.matched;
    } else if (isFlipped) {
      ctx.fillStyle = COLORS.cardFront;
    } else {
      ctx.fillStyle = COLORS.cardBack;
    }

    roundRect(ctx, card.x, card.y, cardW, cardH, 8);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Border
    ctx.strokeStyle = isMatched ? '#388e3c' : (isFlipped ? '#ccc' : '#1a3366');
    ctx.lineWidth = 2;
    roundRect(ctx, card.x, card.y, cardW, cardH, 8);
    ctx.stroke();

    if (isFlipped || isMatched) {
      // Emoji
      const fontSize = Math.round(cardH * 0.55);
      ctx.font = `${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#333';
      ctx.fillText(card.emoji, card.x + cardW / 2, card.y + cardH / 2);
    } else {
      // Back pattern
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      const cx = card.x + cardW / 2;
      const cy = card.y + cardH / 2;
      const r = Math.min(cardW, cardH) * 0.25;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function getCardAt(mx, my) {
  for (let i = cards.length - 1; i >= 0; i--) {
    const c = cards[i];
    if (mx >= c.x && mx <= c.x + cardW && my >= c.y && my <= c.y + cardH) {
      return c;
    }
  }
  return null;
}

canvas.addEventListener('click', e => {
  if (!canFlip) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;
  const card = getCardAt(mx, my);
  if (!card) return;
  if (matched.includes(card.idx)) return;
  if (flipped.includes(card.idx)) return;
  if (flipped.length >= 2) return;

  flipped.push(card.idx);
  render();

  if (flipped.length === 2) {
    canFlip = false;
    const [a, b] = flipped;
    const cardA = cards.find(c => c.idx === a);
    const cardB = cards.find(c => c.idx === b);
    if (cardA.emoji === cardB.emoji) {
      // Match!
      score += 10;
      matched.push(a, b);
      flipped = [];
      scoreEl.textContent = score;
      pairsEl.textContent = `${matched.length / 2}/${totalPairs}`;
      canFlip = true;
      render();

      if (matched.length === totalPairs * 2) {
        if (mode === 'v1') {
          const bonus = timer * 2 + 100;
          score += bonus;
          scoreEl.textContent = score;
          saveBest(score, null);
          clearInterval(timerInterval);
          endGame(true);
        } else {
          const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
          clearInterval(timerInterval);
          saveBest(null, parseFloat(elapsed));
          endGame(true);
        }
      }
    } else {
      // No match
      score = Math.max(0, score - 1);
      scoreEl.textContent = score;
      setTimeout(() => {
        flipped = [];
        render();
        canFlip = true;
      }, 900);
    }
  }
});

function endGame(win) {
  clearInterval(timerInterval);
  canFlip = false;
  if (win) {
    if (mode === 'v1') {
      msgEl.textContent = `🎉 恭喜通关！得分: ${score}`;
    } else {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      msgEl.textContent = `🎉 恭喜通关！用时: ${elapsed}秒`;
    }
  } else {
    msgEl.textContent = `⏰ 时间到！得分: ${score}`;
  }
}

function saveBest(s, t) {
  const key = mode === 'v1' ? 'best-concentration-v1' : 'best-concentration-v2';
  if (mode === 'v1') {
    const cur = localStorage.getItem(key);
    if (!cur || s > parseInt(cur)) {
      localStorage.setItem(key, s);
      bestEl.textContent = s;
    }
  } else {
    const cur = localStorage.getItem(key);
    if (!cur || t < parseFloat(cur)) {
      localStorage.setItem(key, t);
      bestEl.textContent = t;
    }
  }
}

// Mode switch
function setMode(m) {
  mode = m;
  btnV1.classList.toggle('active', m === 'v1');
  btnV2.classList.toggle('active', m === 'v2');
}

btnV1.addEventListener('click', () => { setMode('v1'); layout(); if (cards.length) render(); updateBestDisplay(); });
btnV2.addEventListener('click', () => { setMode('v2'); layout(); if (cards.length) render(); updateBestDisplay(); });
btnStart.addEventListener('click', () => initGame());

window.addEventListener('resize', () => {
  layout();
  if (cards.length) render();
});

// Init
layout();
render();
updateBestDisplay();
})();
