(function bootArcade(global) {
  const ns = global.GameArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createPSV1 = ns.createPSV1;
  const createPSV2 = ns.createPSV2;

  if (!GameRegistry || !GameHost || !createPSV1 || !createPSV2) {
    throw new Error('Scripts failed to load in correct order.');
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
      id: 'peg-solitaire-v1',
      name: '孔明棋 V1：经典十字阵',
      description: '经典33孔十字棋盘，跳到只剩一颗。',
      instructions: '点击选中棋子，再点击空位跳跃，中间必须有棋子可跳。',
      create: function create() { return createPSV1(); }
    })
    .register({
      id: 'peg-solitaire-v2',
      name: '孔明棋 V2：计时挑战',
      description: '更大棋盘限时完成，考验你的规划能力！',
      instructions: '60秒内尽可能消除更多棋子，剩余越少得分越高。',
      create: function create() { return createPSV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('peg-solitaire-v1');

  function renderGameList() {
    const games = registry.list();
    if (games.length === 0) { elements.gameList.innerHTML = '<p>没有可用的游戏。</p>'; return; }
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i += 1) {
      const game = games[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-card';
      button.dataset.gameId = game.id;
      button.setAttribute('role', 'listitem');
      button.innerHTML = '<div class="game-name">' + escapeHtml(game.name) + '</div>' +
        '<p class="game-meta">' + escapeHtml(game.description || '暂无描述。') + '</p>';
      button.addEventListener('click', function onClick() { loadGame(game.id); });
      fragment.appendChild(button);
    }
    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(gameId) {
    const gameDefinition = registry.get(gameId);
    if (!gameDefinition) return;
    host.load(gameDefinition);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    const cards = elements.gameList.querySelectorAll('.game-card');
    cards.forEach(function each(card) { card.classList.toggle('is-active', card.dataset.gameId === activeId); });
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
})(window);
