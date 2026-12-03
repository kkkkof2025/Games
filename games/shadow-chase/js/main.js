(function bootShadowArcade(global) {
  const ns = global.ShadowArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createShadowV1 = ns.createShadowV1;
  const createShadowV2 = ns.createShadowV2;

  if (!GameRegistry || !GameHost || !createShadowV1 || !createShadowV2) {
    throw new Error('ShadowArcade scripts failed to load in correct order.');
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
      id: 'shadow-v1',
      name: '影子追逐 V1: 追逐模式',
      description: '追逐影子，收集光点得分，碰到影子失去生命。',
      instructions: '方向键移动，收集黄色光点，躲避黑色影子。',
      create: function create() { return createShadowV1(); }
    })
    .register({
      id: 'shadow-v2',
      name: '影子追逐 V2: 躲避模式',
      description: '躲避多个影子，生存时间越长分数越高。',
      instructions: '方向键移动，躲避影子，收集绿色能量恢复生命。',
      create: function create() { return createShadowV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('shadow-v1');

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
      button.innerHTML = '<div class="game-name">' + escapeHtml(game.name) + '</div><p class="game-meta">' + escapeHtml(game.description || '') + '</p>';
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
