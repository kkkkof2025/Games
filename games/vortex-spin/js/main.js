(function bootVortexArcade(global) {
  const ns = global.VortexSpinArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createVortexV1 = ns.createVortexV1;
  const createVortexV2 = ns.createVortexV2;

  if (!GameRegistry || !GameHost || !createVortexV1 || !createVortexV2) {
    throw new Error('VortexSpinArcade scripts failed to load in correct order.');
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
      id: 'vortex-v1',
      name: '漩涡旋转 V1: 经典模式',
      description: '中心漩涡旋转，匹配彩色粒子颜色。使用左右方向键旋转漩涡。',
      instructions: '使用←→方向键旋转漩涡，匹配粒子颜色得分，不匹配失去生命。3条命，每50分升级。',
      create: function create() {
        return createVortexV1();
      }
    })
    .register({
      id: 'vortex-v2',
      name: '漩涡旋转 V2: 双漩涡',
      description: '两个漩涡同时操作！A/D控制左漩涡，方向键控制右漩涡。难度更高！',
      instructions: 'A/D键旋转左漩涡，←→方向键旋转右漩涡。双漩涡双倍挑战，得分更高！',
      create: function create() {
        return createVortexV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('vortex-v1');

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
