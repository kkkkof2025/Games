(function bootChronoSplit(global) {
  const ns = global.ChronoSplit || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createChronoV1 = ns.createChronoV1;
  const createChronoV2 = ns.createChronoV2;

  if (!GameRegistry || !GameHost || !createChronoV1 || !createChronoV2) {
    throw new Error('ChronoSplit scripts failed to load in correct order.');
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
      id: 'chrono-v1',
      name: '时空分裂 V1: 时间膨胀',
      description: '进入时间膨胀区域，减缓时间流速，收集时空碎片解锁出口！',
      instructions: 'WASD或方向键移动。进入发光区域可触发时间膨胀效果。收集5个时空碎片解锁出口。',
      create: function create() {
        return createChronoV1();
      }
    })
    .register({
      id: 'chrono-v2',
      name: '时空分裂 V2: 双线时空',
      description: '同时控制两个时空的角色，让两个角色同时到达出口！',
      instructions: 'WASD或方向键同时控制两个时空的角色。协调两个角色的行动，同时到达出口。',
      create: function create() {
        return createChronoV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('chrono-v1');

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
    if (!gameDefinition) return;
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
