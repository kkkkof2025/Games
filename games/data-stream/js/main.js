(function bootDataStreamArcade(global) {
  const ns = global.DataStreamArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createStreamV1 = ns.createStreamV1;
  const createStreamV2 = ns.createStreamV2;

  if (!GameRegistry || !GameHost || !createStreamV1 || !createStreamV2) {
    throw new Error('DataStreamArcade scripts failed to load in correct order.');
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
      id: 'stream-v1',
      name: '数据流 V1: 经典模式',
      description: '4车道经典模式，过滤数据包，接受安全包，拒绝恶意包。',
      instructions: '↑↓ 移动滤网 | 空格 接受 | X 拒绝。绿色=安全(接受)，红色=恶意(拒绝)，蓝色=未知。',
      create: function create() {
        return createStreamV1();
      }
    })
    .register({
      id: 'stream-v2',
      name: '数据流 V2: 洪流模式',
      description: '6车道洪流模式，数据包会变色，蓝色包需要扫描后才能判断。',
      instructions: '↑↓ 移动滤网 | 空格 接受/扫描 | X 拒绝。蓝色包需按住空格0.5秒扫描。',
      create: function create() {
        return createStreamV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('stream-v1');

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
