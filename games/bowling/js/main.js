(function bootBowlingArcade(global) {
  const ns = global.BowlingArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createBowlingV1 = ns.createBowlingV1;
  const createBowlingV2 = ns.createBowlingV2;

  if (!GameRegistry || !GameHost || !createBowlingV1 || !createBowlingV2) {
    throw new Error('BowlingArcade scripts failed to load in correct order.');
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
      id: 'bowling-v1',
      name: '保龄球 V1: 经典10帧',
      description: '标准10帧保龄球，追求全中与补中，满分300。',
      instructions: '点击并拖拽瞄准方向，松开投球。每帧最多两次投球。',
      create: function create() { return createBowlingV1(); }
    })
    .register({
      id: 'bowling-v2',
      name: '保龄球 V2: 极速5帧',
      description: '90秒限时5帧保龄球，连续全中有倍率加成！',
      instructions: '点击拖拽投球，90秒内完成5帧，连续全中可得分翻倍。',
      create: function create() { return createBowlingV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('bowling-v1');

  function renderGameList() {
    const games = registry.list();
    if (games.length === 0) { elements.gameList.innerHTML = '<p>没有可用的游戏。</p>'; return; }
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i += 1) {
      const game = games[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-card';
      button.dataset.gameId = game.id;
      button.setAttribute('role', 'listitem');
      button.innerHTML = '<div class="game-name">' + escapeHtml(game.name) + '</div><p class="game-meta">' + escapeHtml(game.description || '暂无描述。') + '</p>';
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
    elements.gameList.querySelectorAll('.game-card').forEach(function each(card) {
      card.classList.toggle('is-active', card.dataset.gameId === activeId);
    });
  }

  function escapeHtml(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
})(window);