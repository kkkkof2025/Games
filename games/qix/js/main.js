/**
 * Qix Arcade - Main Bootstrap
 * 启动文件：注册游戏版本，挂载UI
 */
(function bootQixArcade(global) {
  const ns = global.QixArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createQixV1 = ns.createQixV1;
  const createQixV2 = ns.createQixV2;

  if (!GameRegistry || !GameHost || !createQixV1 || !createQixV2) {
    throw new Error('QixArcade scripts failed to load in correct order.');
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
      id: 'qix-v1',
      name: 'Qix V1: 经典模式',
      description: '经典画线占地游戏，占领75%领土即可过关。小心Qix敌人！',
      instructions: '方向键或WASD移动，空格键开始/结束画线。',
      create: function create() {
        return createQixV1();
      }
    })
    .register({
      id: 'qix-v2',
      name: 'Qix V2: 双Qix挑战',
      description: '双Qix敌人模式！需要占领80%领土，更考验走位与策略。',
      instructions: '⚠️ 两个Qix移动更快！方向键移动，空格画线。',
      create: function create() {
        return createQixV2();
      }
    });

  const host = new GameHost(elements);

  renderGameList();
  loadGame('qix-v1');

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

  // 显示最高分
  const bestScore = localStorage.getItem('best-qix');
  if (bestScore) {
    elements.statusText.textContent = '历史最高分: ' + bestScore;
  }
})(window);
