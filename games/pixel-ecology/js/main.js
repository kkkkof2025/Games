(function bootPixelEcologyArcade(global) {
  const ns = global.PixelEcologyArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createEcologyV1 = ns.createEcologyV1;
  const createEcologyV2 = ns.createEcologyV2;

  if (!GameRegistry || !GameHost || !createEcologyV1 || !createEcologyV2) {
    throw new Error('PixelEcologyArcade scripts failed to load in correct order.');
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
    grassValue: document.getElementById('grass-value'),
    rabbitValue: document.getElementById('rabbit-value'),
    foxValue: document.getElementById('fox-value'),
    statusText: document.getElementById('status-text'),
    instructionText: document.getElementById('instruction-text')
  };

  const registry = new GameRegistry();
  registry
    .register({
      id: 'ecology-v1',
      name: '像素生态 V1: 平衡模式',
      description: '维持草、兔、狐三种生物平衡120秒。放置生物，让生态系统自行运转。',
      instructions: '左键循环放置：草→兔→狐→清除 | 右键移除 | 维持所有物种存活',
      create: function create() {
        return createEcologyV1();
      }
    })
    .register({
      id: 'ecology-v2',
      name: '像素生态 V2: 灾难模式',
      description: '平衡模式基础上，每20秒随机发生灾难！干旱、瘟疫、洪水考验你的应急能力。',
      instructions: '左键循环放置：草→兔→狐→清除 | 右键移除 | 每20秒随机灾难！生存180秒',
      create: function create() {
        return createEcologyV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('ecology-v1');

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
