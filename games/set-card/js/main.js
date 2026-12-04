(function bootArcade(global) {
  const ns = global.GameArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createSetV1 = ns.createSetV1;
  const createSetV2 = ns.createSetV2;

  if (!GameRegistry || !GameHost || !createSetV1 || !createSetV2) {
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
      id: 'set-card-v1',
      name: 'SET图形 V1：经典模式',
      description: '从12张卡中找出SET(3张匹配卡)。',
      instructions: '每张卡有4个属性(数量/颜色/形状/纹理)，3张卡每个属性全同或全异即为SET。',
      create: function create() { return createSetV1(); }
    })
    .register({
      id: 'set-card-v2',
      name: 'SET图形 V2：极速模式',
      description: '60秒极速挑战，找出尽可能多的SET！',
      instructions: '速度加快，60秒内找出的SET越多越好。',
      create: function create() { return createSetV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('set-card-v1');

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
