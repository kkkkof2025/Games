(function bootShellArcade(global) {
  var ns = global.ShellArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost = ns.GameHost;
  var createShellV1 = ns.createShellV1;
  var createShellV2 = ns.createShellV2;

  if (!GameRegistry || !GameHost || !createShellV1 || !createShellV2) {
    throw new Error('ShellArcade scripts failed to load in correct order.');
  }

  var elements = {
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

  var registry = new GameRegistry();
  registry
    .register({
      id: 'shell-v1',
      name: '三杯猜球 V1: 经典模式',
      description: '经典3杯猜球，追踪小球位置，越快越难！',
      instructions: '观察小球藏在哪个杯子下，追踪洗牌，点击正确的杯子。',
      create: function create() { return createShellV1(); }
    })
    .register({
      id: 'shell-v2',
      name: '三杯猜球 V2: 困难5杯',
      description: '5杯模式，更多洗牌，仅2条命！奖励轮有2个球可找。',
      instructions: '追踪5个杯子的洗牌，偶尔奖励轮有2个球——找到任意一个即可！',
      create: function create() { return createShellV2(); }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('shell-v1');

  function renderGameList() {
    var games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = '<p>没有可用的游戏。</p>';
      return;
    }
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < games.length; i += 1) {
      var game = games[i];
      var button = document.createElement('button');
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
    var gameDefinition = registry.get(gameId);
    if (!gameDefinition) return;
    host.load(gameDefinition);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    var cards = elements.gameList.querySelectorAll('.game-card');
    cards.forEach(function each(card) {
      card.classList.toggle('is-active', card.dataset.gameId === activeId);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
})(window);