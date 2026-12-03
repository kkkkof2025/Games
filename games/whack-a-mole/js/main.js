(function bootWhackArcade(global) {
  const ns = global.WhackArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createWhackV1 = ns.createWhackV1;
  const createWhackV2 = ns.createWhackV2;

  if (!GameRegistry || !GameHost || !createWhackV1 || !createWhackV2) {
    throw new Error('WhackArcade scripts failed to load.');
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
      id: 'whack-v1',
      name: '打地鼠 V1: 经典模式',
      description: '经典打地鼠，60秒内尽可能多得分！',
      instructions: '点击冒出的地鼠得分，漏打扣分。',
      create: function create() { return createWhackV1(); }
    })
    .register({
      id: 'whack-v2',
      name: '打地鼠 V2: 闪电模式',
      description: '连击加成，金地鼠双倍得分！',
      instructions: '连续命中增加连击加成，金地鼠双倍得分！',
      create: function create() { return createWhackV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('whack-v1');

  function renderGameList() {
    const games = registry.list();
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i++) {
      const game = games[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-card';
      button.dataset.gameId = game.id;
      button.setAttribute('role', 'listitem');
      button.innerHTML = '<div class="game-name">' + escapeHtml(game.name) + '</div><p class="game-meta">' + escapeHtml(game.description) + '</p>';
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
    cards.forEach(card => card.classList.toggle('is-active', card.dataset.gameId === activeId));
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
})(window);
