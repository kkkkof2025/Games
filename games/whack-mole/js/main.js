(function bootWhackMoleArcade(global) {
  const ns = global.WhackMoleArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createWhackMoleV1 = global.createWhackMoleV1;
  const createWhackMoleV2 = global.createWhackMoleV2;

  if (!GameRegistry || !GameHost || !createWhackMoleV1 || !createWhackMoleV2) {
    throw new Error('WhackMoleArcade scripts failed to load in correct order.');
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
      id: 'whack-mole-v1',
      name: '打地鼠 V1: 经典模式',
      description: '经典打地鼠，60秒内点击地鼠得分，每关增加难度。',
      instructions: '鼠标点击出现的地鼠得分，注意地鼠停留时间有限！',
      create: function() { return createWhackMoleV1(); }
    })
    .register({
      id: 'whack-mole-v2',
      name: '打地鼠 V2: 极速模式',
      description: '45秒极速挑战，地鼠出现更快，可同时出现多个！',
      instructions: '点击彩色地鼠获得不同分数，金色地鼠50分！',
      create: function() { return createWhackMoleV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('whack-mole-v1');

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
      button.addEventListener('click', function() { loadGame(game.id); });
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
    cards.forEach(card => {
      card.classList.toggle('is-active', card.dataset.gameId === activeId);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
})(window);