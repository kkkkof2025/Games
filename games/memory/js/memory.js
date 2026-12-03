/**
 * Memory Card Game
 */
(function() {
  const EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑', '🍌', '🥭', '🍍', '🫐'];
  let rows = 4, cols = 4;
  let cards = [];
  let flipped = [];
  let matched = [];
  let moves = 0;
  let canClick = true;

  const boardEl = document.getElementById('board');
  const movesEl = document.getElementById('moves');
  const matchesEl = document.getElementById('matches');
  const totalEl = document.getElementById('total');
  const messageEl = document.getElementById('message');

  window.loadVersion = function(v) {
    document.querySelectorAll('.version-btn').forEach((btn, i) => btn.classList.toggle('active', i === v - 1));
    if (v === 1) { rows = 4; cols = 4; }
    else { rows = 4; cols = 6; }
    initGame();
  };

  window.initGame = function() {
    const pairs = (rows * cols) / 2;
    const selectedEmojis = EMOJIS.slice(0, pairs);
    cards = [...selectedEmojis, ...selectedEmojis];
    cards.sort(() => Math.random() - 0.5);
    flipped = [];
    matched = [];
    moves = 0;
    canClick = true;
    movesEl.textContent = 0;
    matchesEl.textContent = 0;
    totalEl.textContent = pairs;
    messageEl.textContent = '';
    renderBoard();
  };

  function renderBoard() {
    boardEl.innerHTML = '';
    boardEl.style.gridTemplateColumns = `repeat(${cols}, 70px)`;
    cards.forEach((emoji, i) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.dataset.index = i;
      if (flipped.includes(i) || matched.includes(i)) {
        card.classList.add(flipped.includes(i) ? 'flipped' : 'matched');
        card.textContent = emoji;
      }
      card.addEventListener('click', () => handleClick(i));
      boardEl.appendChild(card);
    });
  }

  function handleClick(i) {
    if (!canClick || flipped.includes(i) || matched.includes(i)) return;
    
    flipped.push(i);
    renderBoard();
    
    if (flipped.length === 2) {
      moves++;
      movesEl.textContent = moves;
      canClick = false;
      
      const [a, b] = flipped;
      if (cards[a] === cards[b]) {
        matched.push(a, b);
        matchesEl.textContent = matched.length / 2;
        flipped = [];
        canClick = true;
        
        if (matched.length === cards.length) {
          messageEl.textContent = `🎉 恭喜！用了 ${moves} 步完成！`;
        }
      } else {
        setTimeout(() => {
          flipped = [];
          canClick = true;
          renderBoard();
        }, 800);
      }
    }
  }

  initGame();
})();
