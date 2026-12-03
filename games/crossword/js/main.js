/**
 * Crossword Arcade — Boot Script
 * Registers both game versions and bootstraps the host.
 */
(function bootCrosswordArcade(global) {
  var ns = global.CrosswordArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost     = ns.GameHost;
  var createCrosswordV1 = ns.createCrosswordV1;
  var createCrosswordV2 = ns.createCrosswordV2;

  if (!GameRegistry || !GameHost || !createCrosswordV1 || !createCrosswordV2) {
    throw new Error(
      'CrosswordArcade scripts failed to load in correct order. ' +
      'Ensure game-registry.js, game-host.js, crossword-v1.js, and crossword-v2.js are present.'
    );
  }

  var elements = {
    gameList:        document.getElementById('game-list'),
    gameTag:         document.getElementById('active-game-tag'),
    gameTitle:       document.getElementById('active-game-title'),
    gameDescription: document.getElementById('active-game-description'),
    canvas:          document.getElementById('game-canvas'),
    startBtn:        document.getElementById('start-btn'),
    pauseBtn:        document.getElementById('pause-btn'),
    restartBtn:      document.getElementById('restart-btn'),
    scoreValue:      document.getElementById('score-value'),
    livesValue:      document.getElementById('lives-value'),
    levelValue:      document.getElementById('level-value'),
    stateValue:      document.getElementById('state-value'),
    statusText:      document.getElementById('status-text'),
    instructionText: document.getElementById('instruction-text')
  };

  var registry = new GameRegistry();

  registry
    .register({
      id:          'crossword-v1',
      name:        '填字 V1: 中文填字',
      description: '经典中文填字游戏，3关难度递增。点击格子选中词语，输入汉字完成填空。',
      instructions: '点击格子选中词语方向，输入汉字。Tab切换横竖方向。',
      create: function create() {
        return createCrosswordV1();
      }
    })
    .register({
      id:          'crossword-v2',
      name:        '填字 V2: 极速填字',
      description: '120秒极速挑战，根据提示猜词语。连续答对有连击加成，空格键跳过。',
      instructions: '根据拼音提示输入对应词语，Enter提交。空格键跳过当前词。',
      create: function create() {
        return createCrosswordV2();
      }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('crossword-v1');

  function renderGameList() {
    var games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = '<p>没有可用的游戏。</p>';
      return;
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < games.length; i++) {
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
    if (!gameDefinition) return;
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
