(function bootBerzerkArcade(global) {
  const ns = global.BerzerkArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createBerzerkV1 = ns.createBerzerkV1;
  const createBerzerkV2 = ns.createBerzerkV2;

  if (!GameRegistry || !GameHost || !createBerzerkV1 || !createBerzerkV2) {
    throw new Error('BerzerkArcade scripts failed to load in correct order.');
  }

  const elements = {
    gameList: document.getElementById('game-list'),
    gameTag: document.getElementById('active-game-tag'),
    gameTitle: document.getElementById('active-game-title'),
    gameDescription: document.getElementById('active-game-description'),
    canvas: document.getElementById('game-canvas'),
    startBtn: document.getElementById('start-btn'),
    pauseBtn: document.getElementById('pause-btn'),
    restartBtn: document.getElementById('restart-btn'),
    scoreValue: document.getElementById('score-value'),
    livesValue: document.getElementById('lives-value'),
    levelValue: document.getElementById('level-value'),
    stateValue: document.getElementById('state-value'),
    statusText: document.getElementById('status-text'),
    instructionText: document.getElementById('instruction-text')
  };

  const registry = new GameRegistry();
  registry
    .register({
      id: 'berzerk-v1',
      name: 'Berzerk V1: 经典模式',
      description: '经典机器人迷宫，击杀机器人获得分数，躲避邪恶奥托的追击！',
      instructions: '方向键或WASD移动，空格键射击，找到出口门进入下一房间。',
      create: function create() {
        return createBerzerkV1();
      }
    })
    .register({
      id: 'berzerk-v2',
      name: 'Berzerk V2: 极速模式',
      description: '更快的机器人，邪恶奥托更早出现，更多敌人，分数x2倍率！',
      instructions: '极速模式 - 机器人更智能更快速，考验你的反应速度！方向键移动，空格射击。',
      create: function create() {
        return createBerzerkV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('berzerk-v1');

  function renderGameList() {
    const games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = '<p>没有可用的游戏。</p>';
      return;
    }

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i += 1) {
      const game = games[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-card';
      button.dataset.gameId = game.id;
      button.setAttribute('role', 'listitem');
      button.innerHTML =
        '<div class="game-name">' + escapeHtml(game.name) + '</div>' +
        '<p class="game-meta">' + escapeHtml(game.description || '暂无描述。') + '</p>';
      button.addEventListener('click', function onClick() {
        loadGame(game.id);
      });
      fragment.appendChild(button);
    }

    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(gameId) {
    const gameDefinition = registry.get(gameId);
    if (!gameDefinition) {
      return;
    }
    host.load(gameDefinition);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    const cards = elements.gameList.querySelectorAll('.game-card');
    cards.forEach(function each(card) {
      const isActive = card.dataset.gameId === activeId;
      card.classList.toggle('is-active', isActive);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})(window);
