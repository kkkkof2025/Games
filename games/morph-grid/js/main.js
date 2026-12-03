(function bootArcade(global) {
  const ns = global.GameArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createMorphV1 = ns.createMorphV1;
  const createMorphV2 = ns.createMorphV2;

  if (!GameRegistry || !GameHost || !createMorphV1 || !createMorphV2) {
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
      id: 'morph-grid-v1',
      name: '形态网格 V1：经典模式',
      description: '点击格子变换形态，连通相同颜色消除。',
      instructions: '点击格子改变其颜色，连通3个以上同色格子自动消除。',
      create: function create() { return createMorphV1(); }
    })
    .register({
      id: 'morph-grid-v2',
      name: '形态网格 V2：连锁模式',
      description: '消除引发连锁反应，一次性大片消除！',
      instructions: '消除后会引发周围格子变化，形成连锁消除。',
      create: function create() { return createMorphV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('morph-grid-v1');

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
