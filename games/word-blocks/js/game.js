// 文字堆叠 - V1经典 V2限时
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = Math.min(460, innerWidth - 20);
const H = Math.min(520, innerHeight - 20);
canvas.width = W; canvas.height = H;

const BEST_KEY = 'best-word-blocks';
const WORDS = ['游戏','快乐','挑战','智慧','创意','未来','探索','梦想','冒险','胜利','力量','速度','神秘','奇迹','光辉','风暴','烈焰','寒冰','雷电','疾风'];
let words, currentWord, nextWords, score, timeLeft, gameLoop, mode, bestScore;

function init() {
  mode = document.getElementById('mode-btn').dataset.mode === '2' ? 2 : 1;
  words = [...WORDS];
  score = 0; timeLeft = mode === 1 ? 0 : 30;
  bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0');
  shuffleWords();
  pickNextWord();
  if (gameLoop) clearInterval(gameLoop);
  if (mode === 2) {
    gameLoop = setInterval(() => {
      timeLeft--;
      document.getElementById('word').textContent = `时间: ${timeLeft}s`;
      if (timeLeft <= 0) {
        clearInterval(gameLoop);
        if (score > bestScore) localStorage.setItem(BEST_KEY, score);
        alert(`⏱️ 时间到! 得分: ${score}`);
      }
    }, 1000);
  }
  updateInfo(); draw();
}

function shuffleWords() {
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
}

function pickNextWord() {
  nextWords = words.slice(0, 4);
  currentWord = nextWords[Math.floor(Math.random() * nextWords.length)];
}

function updateInfo() {
  document.getElementById('score').textContent = `分数: ${score}`;
  document.getElementById('word').textContent = mode === 1 ? `单词: ${currentWord}` : `时间: ${timeLeft}s`;
  document.getElementById('best').textContent = `纪录: ${bestScore}`;
}

function draw() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, W, H);
  // instruction
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`输入: ${currentWord}`, W / 2, 40);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText(mode === 1 ? '输入框拼写单词后按回车' : '倒计时内尽可能多拼写', W / 2, 60);
  // word options
  const btnW = Math.min(160, W / 2 - 20);
  const btnH = 50;
  const startX = (W - (btnW * 2 + 20)) / 2;
  for (let i = 0; i < Math.min(nextWords.length, 4); i++) {
    const col = i % 2, row = Math.floor(i / 2);
    const x = startX + col * (btnW + 20);
    const y = 100 + row * (btnH + 20);
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.roundRect(x, y, btnW, btnH, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(nextWords[i], x + btnW / 2, y + btnH / 2 + 6);
  }
  ctx.fillStyle = '#555';
  ctx.font = '12px sans-serif';
  ctx.fillText('点击选择当前单词，输入后按Enter', W / 2, H - 10);
}

const input = document.createElement('input');
input.type = 'text';
input.id = 'wordInput';
input.style.cssText = 'position:fixed;bottom:60px;left:50%;transform:translateX(-50%);padding:8px 16px;font-size:16px;border:none;border-radius:20px;background:#333;color:#fff;outline:none;width:200px;text-align:center;z-index:100';
document.body.appendChild(input);

input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && input.value.trim()) {
    if (input.value.trim() === currentWord) {
      score += 10 + currentWord.length * 2;
      words.splice(words.indexOf(currentWord), 1);
      if (words.length < 4) words = [...WORDS];
      pickNextWord();
    } else {
      score = Math.max(0, score - 5);
    }
    input.value = '';
    updateInfo(); draw();
  }
});

canvas.onclick = e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  const btnW = Math.min(160, W / 2 - 20);
  const btnH = 50;
  const startX = (W - (btnW * 2 + 20)) / 2;
  for (let i = 0; i < nextWords.length; i++) {
    const col = i % 2, row = Math.floor(i / 2);
    const bx = startX + col * (btnW + 20);
    const by = 100 + row * (btnH + 20);
    if (x >= bx && x <= bx + btnW && y >= by && y <= by + btnH) {
      currentWord = nextWords[i];
      input.value = '';
      input.focus();
      updateInfo(); draw();
      return;
    }
  }
};

document.getElementById('mode-btn').onclick = () => {
  const cur = document.getElementById('mode-btn').dataset.mode || '1';
  const next = cur === '1' ? '2' : '1';
  document.getElementById('mode-btn').dataset.mode = next;
  document.getElementById('mode-btn').textContent = next === '1' ? 'V2 限时' : 'V1 经典';
  init();
};
document.getElementById('reset-btn').onclick = () => init();

init();