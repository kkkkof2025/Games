(function bootNeonArcade(global) {
  const ns = global.NeonArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createNeonV1 = ns.createNeonV1;
  const createNeonV2 = ns.createNeonV2;

  if (!GameRegistry || !GameHost || !createNeonV1 || !createNeonV2) {
    throw new Error('NeonArcade scripts failed to load in correct order.');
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
      id: 'neon-v1',
      name: '霓虹跑酷 V1: 经典模式',
      description: '经典霓虹跑酷，跳跃躲避障碍，收集能量块，速度逐渐加快。',
      instructions: '使用空格键跳跃，躲避障碍物，收集黄色能量块得分。',
      create: function create() {
        return createNeonV1();
      }
    })
    .register({
      id: 'neon-v2',
      name: '霓虹跑酷 V2: 多轨道版',
      description: '3条轨道，左右切换，跳跃躲避，收集道具加速！',
      instructions: '使用左右键或A/D切换轨道，空格跳跃，收集绿色道具加速。',
      create: function create() {
        return createNeonV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('neon-v1');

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
