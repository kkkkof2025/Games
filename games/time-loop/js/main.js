(function bootTimeLoop(global) {
  const ns = global.TimeLoop || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createTimeLoopV1 = ns.createTimeLoopV1;
  const createTimeLoopV2 = ns.createTimeLoopV2;

  if (!GameRegistry || !GameHost || !createTimeLoopV1 || !createTimeLoopV2) {
    throw new Error('TimeLoop scripts failed to load in correct order.');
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
      id: 'timeloop-v1',
      name: '时间循环 V1: 经典模式',
      description: '收集时间碎片，每次收集会重置位置但保留进度，需要在循环中找到出口。',
      instructions: '使用方向键或WASD控制移动。收集全部时间碎片后进入出口即可过关。',
      create: function create() {
        return createTimeLoopV1();
      }
    })
    .register({
      id: 'timeloop-v2',
      name: '时间循环 V2: 多循环模式',
      description: '增加多层循环、时间倒流、传送门。挑战更高难度的时空谜题！',
      instructions: '使用方向键或WASD移动，Space使用时间倒流（消耗能量），传送门随机出现。',
      create: function create() {
        return createTimeLoopV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('timeloop-v1');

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
    if (!gameDefinition) {
      return;
    }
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
