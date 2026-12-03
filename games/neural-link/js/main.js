(function bootNeuralArcade(global) {
  const ns = global.NeuralArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createNeuralV1 = ns.createNeuralV1;
  const createNeuralV2 = ns.createNeuralV2;

  if (!GameRegistry || !GameHost) {
    throw new Error('NeuralArcade scripts failed to load.');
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
  if (createNeuralV1) registry.register({
    id: 'neural-v1', name: '神经链接 V1: 网络构建',
    description: '点击两个相同颜色的节点进行连接，线条不能交叉！5个关卡，考验你的空间规划能力。',
    instructions: '点击两个相同颜色的节点连线，同色连线必须成对连接。尽量避免交叉，交叉会扣分！',
    create: function() { return createNeuralV1(); }
  });
  if (createNeuralV2) registry.register({
    id: 'neural-v2', name: '神经链接 V2: 脉冲传递',
    description: '节点会超时消失，点击相邻节点传递脉冲保持网络活跃！无限模式。',
    instructions: '点击两个已连接的节点发射脉冲，重置它们的时间。节点超时消失则游戏结束！',
    create: function() { return createNeuralV2(); }
  });

  const host = new GameHost(elements);
  renderGameList();
  const first = registry.list()[0];
  if (first) loadGame(first.id);

  function renderGameList() {
    const games = registry.list();
    const fragment = document.createDocumentFragment();
    for (const game of games) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'game-card';
      btn.dataset.gameId = game.id; btn.setAttribute('role', 'listitem');
      btn.innerHTML = '<div class="game-name">' + escapeHtml(game.name) + '</div>' +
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
