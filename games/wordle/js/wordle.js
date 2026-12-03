/**
 * Wordle-like Game
 */
(function() {
  const WORDS_EN = ['APPLE', 'BEACH', 'CHAIR', 'DANCE', 'EAGLE', 'FLAME', 'GRAPE', 'HOUSE', 'JUICE', 'KNIFE', 'LEMON', 'MUSIC', 'NIGHT', 'OCEAN', 'PIANO', 'QUEEN', 'RIVER', 'STORM', 'TIGER', 'WATER'];
  const WORDS_CN = ['一帆风顺', '画蛇添足', '守株待兔', '亡羊补牢', '刻舟求剑', '叶公好龙', '杯弓蛇影', '井底之蛙', '画龙点睛', '狐假虎威', '对牛弹琴', '掩耳盗铃', '塞翁失马', '自相矛盾', '班门弄斧'];
  
  let currentVersion = 1;
  let targetWord = '';
  let guesses = [];
  let currentGuess = '';
  let gameOver = false;
  const maxGuesses = 6;
  const wordLength = 5;

  const boardEl = document.getElementById('board');
  const keyboardEl = document.getElementById('keyboard');
  const messageEl = document.getElementById('message');

  window.loadVersion = function(v) {
    document.querySelectorAll('.version-btn').forEach((btn, i) => btn.classList.toggle('active', i === v - 1));
    currentVersion = v;
    initGame();
  };

  window.initGame = function() {
    const words = currentVersion === 1 ? WORDS_EN : WORDS_CN;
    targetWord = words[Math.floor(Math.random() * words.length)].toUpperCase();
    guesses = [];
    currentGuess = '';
    gameOver = false;
    messageEl.textContent = '';
    renderBoard();
    renderKeyboard();
  };

  function renderBoard() {
    boardEl.innerHTML = '';
    boardEl.style.gridTemplateColumns = `repeat(${currentVersion === 1 ? 5 : 4}, 50px)`;
    
    for (let i = 0; i < maxGuesses * (currentVersion === 1 ? 5 : 4); i++) {
      const row = Math.floor(i / (currentVersion === 1 ? 5 : 4));
      const col = i % (currentVersion === 1 ? 5 : 4);
      const cell = document.createElement('div');
      cell.className = 'cell';
      
      if (row < guesses.length) {
        const letter = guesses[row][col];
        cell.textContent = letter;
        if (letter === targetWord[col]) {
          cell.classList.add('correct');
        } else if (targetWord.includes(letter)) {
          cell.classList.add('present');
        } else {
          cell.classList.add('absent');
        }
      } else if (row === guesses.length) {
        cell.textContent = currentGuess[col] || '';
      }
      
      boardEl.appendChild(cell);
    }
  }

  function renderKeyboard() {
    keyboardEl.innerHTML = '';
    const rows = currentVersion === 1 
      ? ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
      : ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    
    const usedLetters = {};
    guesses.forEach(guess => {
      guess.split('').forEach((letter, i) => {
        if (letter === targetWord[i]) usedLetters[letter] = 'correct';
        else if (targetWord.includes(letter) && usedLetters[letter] !== 'correct') usedLetters[letter] = 'present';
        else if (!usedLetters[letter]) usedLetters[letter] = 'absent';
      });
    });

    rows.forEach(row => {
      const rowEl = document.createElement('div');
      row.split('').forEach(letter => {
        const btn = document.createElement('button');
        btn.textContent = letter;
        if (usedLetters[letter]) btn.classList.add(usedLetters[letter]);
        btn.onclick = () => typeLetter(letter);
        rowEl.appendChild(btn);
      });
      keyboardEl.appendChild(rowEl);
    });

    // Enter和Delete
    const controls = document.createElement('div');
    controls.innerHTML = `<button style="width:80px" onclick="submitGuess()">确定</button><button style="width:80px" onclick="deleteLetter()">删除</button>`;
    keyboardEl.appendChild(controls);
  }

  window.typeLetter = function(letter) {
    if (gameOver || currentGuess.length >= (currentVersion === 1 ? 5 : 4)) return;
    currentGuess += letter;
    renderBoard();
  };

  window.deleteLetter = function() {
    if (gameOver) return;
    currentGuess = currentGuess.slice(0, -1);
    renderBoard();
  };

  window.submitGuess = function() {
    if (gameOver || currentGuess.length !== (currentVersion === 1 ? 5 : 4)) {
      messageEl.textContent = '请输入完整的单词';
      return;
    }
    
    guesses.push(currentGuess);
    
    if (currentGuess === targetWord) {
      gameOver = true;
      messageEl.textContent = '🎉 恭喜猜对了！';
    } else if (guesses.length >= maxGuesses) {
      gameOver = true;
      messageEl.textContent = `答案: ${targetWord}`;
    }
    
    currentGuess = '';
    renderBoard();
    renderKeyboard();
  };

  document.addEventListener('keydown', (e) => {
    if (gameOver) return;
    if (e.key === 'Enter') submitGuess();
    else if (e.key === 'Backspace') deleteLetter();
    else if (/^[a-zA-Z]$/.test(e.key)) typeLetter(e.key.toUpperCase());
  });

  initGame();
})();
