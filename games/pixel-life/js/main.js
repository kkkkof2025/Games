(function bootPixelLifeArcade(global) {
  var ns = global.PixelLifeArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost = ns.GameHost;
  var createPixelLifeV1 = ns.createPixelLifeV1;
  var createPixelLifeV2 = ns.createPixelLifeV2;

  if (!GameRegistry || !GameHost || !createPixelLifeV1 || !createPixelLifeV2) {
    throw new Error('PixelLifeArcade scripts failed to load in correct order.');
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
      id: 'pixellife-v1',
      name: '像素生命 V1: 生命游戏',
      description: 'Conway生命游戏挑战版——放置细胞，让图案存活N代！',
      instructions: '点击格子放置/移除细胞，按开始运行模拟。每关要求存活更多代数。',
      create: function create() { return createPixelLifeV1(); }
    })
    .register({
      id: 'pixellife-v2',
      name: '像素生命 V2: 领地对抗',
      description: '你放绿色细胞 vs AI放红色细胞，10回合后看谁领地更大！',
      instructions: '每回合放置10个绿色细胞，AI放10个红色细胞，模拟运行20代后比较领地。',
      create: function create() { return createPixelLifeV2(); }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('pixellife-v1');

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