// 21点
window.loadGame = function(container, version) {
  const SUITS = ['♥','♠','♦','♣'], RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  let W, H, deck = [], player = [], dealer = [], ver = version, wins = 0, losses = 0, phase = 'start', balance = 500;
  let canvas, ctx;
  function shuffle() { deck = []; for (let s of SUITS) for (let r of RANKS) deck.push(s + r); for (let i = deck.length - 1; i > 0; i--) { let j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
  function drawCard(who) { let c = deck.pop(); who.push(c); return calcScore(who); }
  function calcScore(h) { let s = 0, a = 0; for (let c of h) { let v = c.slice(0, -1); if (v === 'A') a++; else if (['K','Q','J'].includes(v)) s += 10; else s += parseInt(v); } s += a; while (s <= 11 && a > 0) { s += 10; a--; } return s; }
  function init() {
    const ms = Math.min(container.clientWidth, 500);
    container.innerHTML = '';
    canvas = document.createElement('canvas'); canvas.width = ms; canvas.height = ms;
    container.appendChild(canvas); ctx = canvas.getContext('2d');
    W = canvas.width; H = canvas.height;
    shuffle(); player = []; dealer = []; wins = 0; losses = 0; phase = 'start'; draw();
    canvas.onclick = e => {
      let mx = e.offsetX, my = e.offsetY;
      if (phase === 'start') { drawCard(player); drawCard(dealer); drawCard(player); drawCard(dealer); phase = 'player'; draw(); }
    };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0d1a0d'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('庄家: ' + (phase !== 'start' ? calcScore(dealer) : '?'), W / 2, 30);
    ctx.fillText('你: ' + calcScore(player), W / 2, H / 2 + 30);
  }
  init();
};