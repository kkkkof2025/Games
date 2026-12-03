(function bootCentipedeArcade(global) {
  const ns = global.CentipedeArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createCentipedeV1 = ns.createCentipedeV1;
  const createCentipedeV2 = ns.createCentipedeV2;

  if (!GameRegistry || !GameHost || !createCentipedeV1 || !createCentipedeV2) {
    throw new Error('CentipedeArcade scripts failed to load in correct order.');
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
      id: 'centipede-v1',
      name: '蜈蚣射击 V1: 经典模式',
      description: '经典蜈蚣射击，单条蜈蚣穿过蘑菇田下降，射击蜈蚣和蜘蛛得分。',
      instructions: '使用鼠标或方向键移动，点击或按空格键射击。避开蜈蚣和蜘蛛！',
      create: function create() {
        return createCentipedeV1();
      }
    })
    .register({
      id: 'centipede-v2',
      name: '蜈蚣射击 V2: 双蜈蚣模式',
      description: '两条蜈蚣同时进攻！更多蘑菇，更快的蜘蛛，更高的挑战！',
      instructions: '使用鼠标或方向键移动，点击或按空格键射击。双蜈蚣加倍刺激！',
      create: function create() {
        return createCentipedeV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('centipede-v1');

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
