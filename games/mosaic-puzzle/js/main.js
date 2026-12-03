/**
 * mosaic-puzzle/main.js — Mosaic Arcade Boot
 */
(function bootMosaicArcade(global) {
  'use strict';

  var ns = global.MosaicArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost = ns.GameHost;
  var createMosaicV1 = global.createMosaicV1;
  var createMosaicV2 = global.createMosaicV2;

  if (!GameRegistry || !GameHost || !createMosaicV1 || !createMosaicV2) {
    throw new Error('MosaicArcade scripts failed to load in correct order.');
  }

  var elements = {
    gameList:       document.getElementById('game-list'),
    gameTag:        document.getElementById('active-game-tag'),
    gameTitle:      document.getElementById('active-game-title'),
    gameDescription:document.getElementById('active-game-description'),
    canvas:         document.getElementById('game-canvas'),
    startBtn:       document.getElementById('start-btn'),
    pauseBtn:       document.getElementById('pause-btn'),
    restartBtn:     document.getElementById('restart-btn'),
    scoreValue:     document.getElementById('score-value'),
    livesValue:     document.getElementById('lives-value'),
    levelValue:     document.getElementById('level-value'),
    stateValue:     document.getElementById('state-value'),
    statusText:     document.getElementById('status-text'),
    instructionText:document.getElementById('instruction-text')
  };

  var registry = new GameRegistry();
  registry
    .register({
      id: 'mosaic-v1',
      name: '马赛克拼图 V1',
      description: '旋转消除：点击切换颜色，匹配3个以上相同颜色即可消除。',
      instructions: '点击六边形切换颜色；匹配3+个相同颜色消除得分；存活3条命！',
      create: function create() {
        return createMosaicV1();
      }
    })
    .register({
      id: 'mosaic-v2',
      name: '光谱马赛克 V2',
      description: '图案匹配：参照目标图案，精准放置六边形，挑战100%完美匹配！',
      instructions: '点击下方颜色切换，再点击网格放置；参照右侧目标图案进行匹配！',
      create: function create() {
        return createMosaicV2();
      }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('mosaic-v1');

  // ── UI helpers ─────────────────────────────────────────────────────────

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
