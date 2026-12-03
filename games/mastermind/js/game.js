// Mastermind 密码破译 - V1简单(4颜色6尝试) V2困难(5颜色8尝试)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(380, innerWidth - 20);
const H = Math.min(500, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-mastermind-v2';
const COLORS_V1 = ['#ef5350','#42a5f5','#66bb6a','#ffee58','#ab47bc','#ff9800'];
const COLORS_V2 = ['#ef5350','#42a5f5','#66bb6a','#ffee58','#ab47bc','#ff9800','#26c6da','#ec407a'];
const CODE_LEN_V1 = 4, MAX_GUESS_V1 = 8;
const CODE_LEN_V2 = 5, MAX_GUESS_V2 = 10;

let secret, mode, guesses, currentGuess, gameOver, win, codeLen, maxGuess, selected, cols;

function init() {
  mode = parseInt(document.getElementById('mode-btn').dataset.mode || '1');
  cols = mode === 1 ? COLORS_V1 : COLORS_V2;
  codeLen = mode === 1 ? CODE_LEN_V1 : CODE_LEN_V2;
  maxGuess = mode === 1 ? MAX_GUESS_V1 : MAX_GUESS_V2;
  secret = [];
  for (let i = 0; i < codeLen; i++) secret.push(Math.floor(Math.random() * cols.length));
  guesses = [];
  currentGuess = [];
  selected = [];
  gameOver = false; win = false;
  updateInfo();
  draw();
}

function updateInfo() {
  const r = guesses.length;
  const b = localStorage.getItem(BEST_KEY);
  document.getElementById('round').textContent = `回合: ${r}/${maxGuess}`;
  document.getElementById('hint').textContent = r > 0 ? `提示: -` : '提示: -';
  document.getElementById('best').textContent = b ? `纪录: ${b}回合` : '纪录: -';
}

function getPos(row, col) {
  const startY = 30;
  const cellW = 35, cellH = 28, gapX = 8, gapY = 5;
  return {
    x: 20 + col * (cellW + gapX),
    y: startY + row * (cellH + gapY + 12)
  };
}
function getColorBtn(i) {
  const bw = 38, bh = 30, gap = 6;
  const cols = 4;
  const startX = (W - cols * (bw + gap)) / 2;
  const row = Math.floor(i / cols);
  const col = i % cols;
  return { x: startX + col * (bw + gap), y: H - 100 + row * (bh + gap), w: bw, h: bh };
}

function draw() {
  ctx.fillStyle = '#16213e';
  ctx.fillRect(0, 0, W, H);
  const cellW = 35, cellH = 28;
  const startY = 30;
  // draw guesses
  for (let r = 0; r < guesses.length; r++) {
    const g = guesses[r];
    const y = startY + r * (cellH + 16);
    // guess colors
    for (let c = 0; c < g.guess.length; c++) {
      const pos = getPos(r, c);
      ctx.fillStyle = cols[g.guess[c]];
      ctx.beginPath();
      ctx.roundRect(pos.x, pos.y, cellW, cellH, 6);
      ctx.fill();
    }
    // hint pegs
    const hintX = 20 + codeLen * (cellW + 8) + 10;
    for (let h = 0; h < 4; h++) {
      const hx = hintX + (h % 2) * 14;
      const hy = y + Math.floor(h / 2) * 14;
      ctx.fillStyle = h < g.black ? '#000' : h < g.black + g.white ? '#fff' : '#444';
      ctx.beginPath();
      ctx.arc(hx + 7, hy + 7, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // draw current guess row
  if (!gameOver) {
    const row = guesses.length;
    const y = startY + row * (cellH + 16);
    for (let c = 0; c < codeLen; c++) {
      const pos = getPos(row, c);
      ctx.fillStyle = currentGuess[c] !== undefined ? cols[currentGuess[c]] : '#333';
      ctx.beginPath();
      ctx.roundRect(pos.x, pos.y, cellW, cellH, 6);
      ctx.fill();
      if (currentGuess[c] !== undefined) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    if (currentGuess.length === codeLen) {
      ctx.fillStyle = '#e94560';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('点击确认', W / 2, y + cellH + 14);
    }
  }
  // draw color palette
  for (let i = 0; i < cols.length; i++) {
    const btn = getColorBtn(i);
    ctx.fillStyle = selected.includes(i) ? '#fff' : cols[i];
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected.includes(i) ? '#fff' : 'transparent';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // result overlay
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = win ? '#ffd700' : '#e94560';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(win ? '🎉 破解成功!' : '💔 游戏结束', W / 2, H / 2 - 20);
    ctx.fillStyle = '#aaa';
    ctx.font = '14px sans-serif';
    ctx.fillText(`答案: ${secret.map(i => CHOICES[i]).join(' ')}`, W / 2, H / 2 + 15);
  }
}

const CHOICES = ['🔴','🔵','🟢','🟡','🟣','🟠','🔷','🌸'];

canvas.onclick = e => {
  if (gameOver) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  // color palette click
  for (let i = 0; i < cols.length; i++) {
    const btn = getColorBtn(i);
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      if (currentGuess.length < codeLen) {
        currentGuess.push(i);
        selected.push(i);
      }
      draw();
      return;
    }
  }
  // confirm guess
  if (currentGuess.length === codeLen) {
    const black = [], white = [];
    const sg = [...secret];
    const cg = [...currentGuess];
    for (let i = 0; i < codeLen; i++) {
      if (cg[i] === sg[i]) { black.push(i); sg[i] = -1; cg[i] = -2; }
    }
    for (let i = 0; i < codeLen; i++) {
      if (cg[i] >= 0) {
        const idx = sg.indexOf(cg[i]);
        if (idx >= 0) { white.push(i); sg[idx] = -1; }
      }
    }
    guesses.push({ guess: [...currentGuess], black: black.length, white: white.length });
    currentGuess = []; selected = [];
    if (black.length === codeLen) {
      gameOver = true; win = true;
      const b = localStorage.getItem(BEST_KEY);
      if (!b || guesses.length < parseInt(b)) localStorage.setItem(BEST_KEY, guesses.length);
    } else if (guesses.length >= maxGuess) {
      gameOver = true; win = false;
    }
    updateInfo();
    draw();
  }
};

document.getElementById('mode-btn').onclick = () => {
  const cur = parseInt(document.getElementById('mode-btn').dataset.mode || '1');
  const next = cur === 1 ? 2 : 1;
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === 1 ? 'V2 困难' : 'V1 简单';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();