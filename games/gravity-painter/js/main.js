(function bootGravityPainterArcade(global) {
  const ns = global.GravityPainterArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createV1 = ns.createGravityPainterV1;
  const createV2 = ns.createGravityPainterV2;

  if (!GameRegistry || !GameHost) {
    throw new Error('GravityPainterArcade scripts failed to load.');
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
      id: 'gravity-painter-v1',
      name: '引力画师 V1: 单重力',
      description: '利用中心引力场，将颜料球弹射到目标区域。5个关卡，考验你对物理轨迹的直觉！',
      instructions: '点击画布发射颜料球，引力会改变轨迹。用尽可能少的球击中所有目标。',
      create: function() { return createV1(); }
    })
    .register({
      id: 'gravity-painter-v2',
      name: '引力画师 V2: 多重力',
      description: '放置多个引力源，创造复杂轨迹！连锁击中多个目标有倍数加成！',
      instructions: '点击画布放置引力源(最多3个)，按H切换到发射模式，按空格/点击底部发射颜料球。',
      create: function() { return createV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('gravity-painter-v1');

  function renderGameList() {
    const games = registry.list();
    const fragment = document.createDocumentFragment();
    for (const game of games) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-card';
      btn.dataset.gameId = game.id;
      btn.setAttribute('role', 'listitem');
      btn.innerHTML =
        '<div class="game-name">' + escapeHtml(game.name) + '</div>' +
        '<p class="game-meta">' + escapeHtml(game.description || '') + '</p>';
      btn.addEventListener('click', () => loadGame(game.id));
      fragment.appendChild(btn);
    }
    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(id) {
    const def = registry.get(id);
    if (!def) return;
    host.load(def);
    elements.gameList.querySelectorAll('.game-card').forEach(c => {
      c.classList.toggle('is-active', c.dataset.gameId === id);
    });
  }

  function escapeHtml(v) {
    return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
})(window);
