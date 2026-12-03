(function bootLabyrinthArcade(global) {
  const ns = global.LabyrinthArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createLabyrinthV1 = ns.createLabyrinthV1;
  const createLabyrinthV2 = ns.createLabyrinthV2;

  if (!GameRegistry || !GameHost) {
    throw new Error('LabyrinthArcade scripts failed to load in correct order.');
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
  if (createLabyrinthV1) {
    registry.register({
      id: 'labyrinth-v1',
      name: '迷宫 V1: 经典模式',
      description: '经典迷宫，收集3把钥匙解锁出口，5个关卡逐步加大！',
      instructions: 'WASD或方向键移动，收集钥匙后到达出口。用时越短分数越高。',
      create: function() { return createLabyrinthV1(); }
    });
  }
  if (createLabyrinthV2) {
    registry.register({
      id: 'labyrinth-v2',
      name: '迷宫 V2: 迷雾模式',
      description: '迷雾迷宫，只能看到周围区域，探索已走路段会留下痕迹记忆！',
      instructions: 'WASD或方向键移动。迷雾中探索记忆路径，找到出口！视野有限，要靠记忆。',
      create: function() { return createLabyrinthV2(); }
    });
  }

  const host = new GameHost(elements);
  renderGameList();
  const firstGame = registry.list()[0];
  if (firstGame) loadGame(firstGame.id);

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
      button.addEventListener('click', function() { loadGame(game.id); });
      fragment.appendChild(button);
    }
    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(gameId) {
    const def = registry.get(gameId);
    if (!def) return;
    host.load(def);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    const cards = elements.gameList.querySelectorAll('.game-card');
    cards.forEach(function(c) {
      c.classList.toggle('is-active', c.dataset.gameId === activeId);
    });
  }

  function escapeHtml(v) {
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})(window);
