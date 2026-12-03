(function bootPachinkoArcade(global) {
  const ns = global.PachinkoArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createPachinkoV1 = ns.createPachinkoV1;
  const createPachinkoV2 = ns.createPachinkoV2;

  if (!GameRegistry || !GameHost || !createPachinkoV1 || !createPachinkoV2) {
    throw new Error('PachinkoArcade scripts failed to load in correct order.');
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
      id: 'pachinko-v1',
      name: '弹珠机 V1: 经典模式',
      description: '经典弹珠机，10颗弹珠从顶部落下，碰钉后落入计分区。中间区域分值最高！',
      instructions: '点击顶部区域选择投放位置，弹珠会弹跳落入不同分值的区域。',
      create: function () { return createPachinkoV1(); }
    })
    .register({
      id: 'pachinko-v2',
      name: '弹珠机 V2: 多通道模式',
      description: '移动钉子+金色奖励钉！15颗弹珠，部分区域可额外获得弹珠。高分挑战！',
      instructions: '点击投放弹珠，注意移动的金色钉子！落入特殊区域可获得额外弹珠。',
      create: function () { return createPachinkoV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('pachinko-v1');

  function renderGameList() {
    const games = registry.list();
    if (!games.length) { elements.gameList.innerHTML = '<p>没有可用的游戏。</p>'; return; }
    const frag = document.createDocumentFragment();
    games.forEach(function (g) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'game-card'; btn.dataset.gameId = g.id;
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = '<div class="game-name">' + esc(g.name) + '</div><p class="game-meta">' + esc(g.description || '') + '</p>';
      btn.addEventListener('click', function () { loadGame(g.id); });
      frag.appendChild(btn);
    });
    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(frag);
  }

  function loadGame(id) {
    const def = registry.get(id);
    if (!def) return;
    host.load(def);
    document.querySelectorAll('.game-card').forEach(function (c) {
      c.classList.toggle('is-active', c.dataset.gameId === id);
    });
  }

  function esc(v) { return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
})(window);
