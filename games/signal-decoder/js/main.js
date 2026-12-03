(function bootSignalDecoderArcade(global) {
  const ns = global.SignalDecoderArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createSignalV1 = ns.createSignalV1;
  const createSignalV2 = ns.createSignalV2;

  if (!GameRegistry || !GameHost || !createSignalV1 || !createSignalV2) {
    throw new Error('SignalDecoderArcade scripts failed to load in correct order.');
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
      id: 'signal-v1',
      name: '信号解码 V1: 经典模式',
      description: '观察信号闪烁顺序，按相同顺序点击按钮解码！',
      instructions: '观察信号序列闪烁，然后按1-4数字键或点击按钮按相同顺序输入。',
      create: function create() { return createSignalV1(); }
    })
    .register({
      id: 'signal-v2',
      name: '信号解码 V2: 干扰模式',
      description: '信号显示时出现干扰闪烁，忽略干扰识别正确序列！',
      instructions: '观察信号序列（忽略紫色干扰），然后按1-4数字键或点击按钮输入正确序列。',
      create: function create() { return createSignalV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('signal-v1');

  function renderGameList() {
    const games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = '<p>没有可用的游戏。</p>';
      return;
    }
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i++) {
      const game = games[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-card';
      button.dataset.gameId = game.id;
      button.setAttribute('role', 'listitem');
      button.innerHTML =
        '<div class="game-name">' + escapeHtml(game.name) + '</div>' +
        '<p class="game-meta">' + escapeHtml(game.description || '暂无描述。') + '</p>';
      button.addEventListener('click', function onClick() { loadGame(game.id); });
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
      card.classList.toggle('is-active', card.dataset.gameId === activeId);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
})(window);
