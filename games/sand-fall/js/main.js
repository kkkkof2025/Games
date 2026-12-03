(function bootSandArcade(global) {
  const ns = global.SandArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createSandV1 = ns.createSandV1;
  const createSandV2 = ns.createSandV2;

  if (!GameRegistry || !GameHost || !createSandV1 || !createSandV2) {
    throw new Error('SandArcade scripts failed to load in correct order.');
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
      id: 'sand-v1',
      name: '沙粒下落 V1: 自由模式',
      description: '自由沙粒模拟，点击倒沙，创造沙粒艺术。可放置墙壁，多种颜色可选。',
      instructions: '左键点击倒沙，按W键切换到墙壁模式，C键清除所有沙粒，点击切换颜色。',
      create: function create() {
        return createSandV1();
      }
    })
    .register({
      id: 'sand-v2',
      name: '沙粒下落 V2: 挑战模式',
      description: '在限定时间内填充容器到目标百分比，考验策略和技巧！',
      instructions: '点击倒沙填充容器，达到目标填充率即可过关。注意时间限制！',
      create: function create() {
        return createSandV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('sand-v1');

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
