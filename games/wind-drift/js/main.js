(function bootWindArcade(global) {
  var ns = global.WindArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost = ns.GameHost;
  var createWindV1 = ns.createWindV1;
  var createWindV2 = ns.createWindV2;

  if (!GameRegistry || !GameHost || !createWindV1 || !createWindV2) {
    throw new Error('WindArcade scripts failed to load in correct order.');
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
      id: 'wind-v1',
      name: '风力漂流 V1: 单风向',
      description: '固定风向漂流，点击屏幕提供向上推力，收集金币躲避障碍物！',
      instructions: '屏幕点击/空格键提供向上推力，抵抗风力收集金币！避开障碍物！',
      create: function create() {
        return createWindV1();
      }
    })
    .register({
      id: 'wind-v2',
      name: '风力漂流 V2: 变风向',
      description: '风向每5-8秒变化，出现龙卷风，考验你的适应能力！每次适应风向+50分！',
      instructions: '屏幕点击/空格键提供向上推力，风向每5-8秒变化！注意警告闪光！避开龙卷风！',
      create: function create() {
        return createWindV2();
      }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('wind-v1');

  // 键盘支持
  document.addEventListener('keydown', function(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      fireThrust();
    }
  });

  function fireThrust() {
    var inst = host.current && host.current.instance;
    if (inst && inst.onThrust) {
      inst.onThrust();
    } else {
      // 兜底：触发canvas点击
      var canvas = elements.canvas;
      canvas.click();
    }
  }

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
      button.addEventListener('click', function onClick() {
        loadGame(game.id);
      });
      fragment.appendChild(button);
    }

    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(gameId) {
    var gameDefinition = registry.get(gameId);
    if (!gameDefinition) {
      return;
    }
    host.load(gameDefinition);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    var cards = elements.gameList.querySelectorAll('.game-card');
    cards.forEach(function each(card) {
      var isActive = card.dataset.gameId === activeId;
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