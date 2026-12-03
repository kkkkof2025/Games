// 猜拳大师 - V1经典模式 V2连胜模式
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 300, H = 300;
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-rps-v2';
const CHOICES = ['石', '布', '剪刀'];
const WIN = [2, 0, 1]; // index beats previous
let mode, myScore, cpuScore, drawScore, myChoice, cpuChoice, animTimer, result, streak;

function init() {
  myScore = cpuScore = drawScore = streak = 0;
  myChoice = cpuChoice = -1; result = ''; animTimer = 0;
  updateUI();
  draw();
}

function updateUI() {
  document.getElementById('my-score').textContent = myScore;
  document.getElementById('cpu-score').textContent = cpuScore;
  document.getElementById('draw-score').textContent = drawScore;
}

function play(n) {
  myChoice = n;
  cpuChoice = Math.floor(Math.random() * 3);
  animTimer = 30;
  setTimeout(() => {
    let r;
    if (myChoice === cpuChoice) {
      r = 'draw'; drawScore++;
    } else if ((myChoice + 2) % 3 === cpuChoice) {
      r = 'win'; myScore++; streak++;
    } else {
      r = 'lose'; cpuScore++; streak = 0;
    }
    result = r;
    updateUI();
    const resEl = document.getElementById('result');
    const texts = { win: '胜! 🎉', lose: '负 💔', draw: '平手 🤝' };
    resEl.textContent = texts[r];
    resEl.className = 'show';
    setTimeout(() => resEl.className = '', 1500);
    if (mode === 2 && r === 'win' && streak > 0) {
      const best = localStorage.getItem(BEST_KEY);
      if (!best || streak > parseInt(best)) {
        localStorage.setItem(BEST_KEY, streak);
        document.getElementById('mode-label').textContent = `🏆 新纪录! 连胜 ${streak}`;
      }
    } else if (mode === 1 && (myScore >= 3 || cpuScore >= 3)) {
      setTimeout(() => {
        alert(myScore > cpuScore ? '🎊 你赢了!' : '💔 你输了!');
        init();
      }, 300);
    } else if (mode === 2 && r === 'lose') {
      setTimeout(() => {
        alert(`游戏结束! 连胜 ${streak} 局`);
        const best = localStorage.getItem(BEST_KEY);
        document.getElementById('mode-label').textContent = `最高连胜: ${best || 0}`;
        init();
      }, 300);
    }
    draw();
  }, 600);
  draw();
}

function draw() {
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, W, H);
  const fsize = 48;
  ctx.font = `bold ${fsize}px sans-serif`;
  ctx.textAlign = 'center';
  // My choice
  ctx.fillStyle = myChoice >= 0 ? '#fff' : '#555';
  ctx.fillText(myChoice >= 0 ? CHOICES[myChoice] : '?', W * 0.5, 80);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText('你的选择', W * 0.5, 100);
  // VS
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffd700';
  ctx.fillText('VS', W * 0.5, 150);
  // CPU choice
  ctx.font = `bold ${fsize}px sans-serif`;
  ctx.fillStyle = '#aaa';
  if (animTimer > 0) {
    ctx.fillText(CHOICES[Math.floor(animTimer / 5) % 3], W * 0.5, 230);
  } else if (cpuChoice >= 0) {
    ctx.fillStyle = '#fff';
    ctx.fillText(CHOICES[cpuChoice], W * 0.5, 230);
  } else {
    ctx.fillStyle = '#555';
    ctx.fillText('?', W * 0.5, 230);
  }
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText('电脑', W * 0.5, 250);
  if (mode === 2) {
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#4fc3f7';
    ctx.fillText(`连胜: ${streak}`, W * 0.5, 290);
  }
}

document.getElementById('v1-btn').onclick = () => {
  mode = 1; document.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  document.getElementById('v1-btn').classList.add('active');
  document.getElementById('mode-label').textContent = 'V1 经典模式 - 三局两胜';
  init();
};
document.getElementById('v2-btn').onclick = () => {
  mode = 2; document.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  document.getElementById('v2-btn').classList.add('active');
  const best = localStorage.getItem(BEST_KEY);
  document.getElementById('mode-label').textContent = `V2 连胜模式 - 最高连胜: ${best || 0}`;
  init();
};
document.addEventListener('keydown', e => {
  if (mode) {
    if (e.key === '1') play(0);
    else if (e.key === '2') play(1);
    else if (e.key === '3') play(2);
  }
});
canvas.onclick = e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  if (!mode) return;
  if (x < W / 3) play(0);
  else if (x < W * 2 / 3) play(1);
  else play(2);
};
setInterval(() => { if (animTimer > 0) { animTimer--; draw(); } }, 50);