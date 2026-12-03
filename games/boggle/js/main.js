(function bootBoggleArcade(global) {
  const ns = global.BoggleArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createBoggleV1 = ns.createBoggleV1;
  const createBoggleV2 = ns.createBoggleV2;

  if (!GameRegistry || !GameHost || !createBoggleV1 || !createBoggleV2) {
    throw new Error('BoggleArcade scripts failed to load in correct order.');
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
      id: 'boggle-v1',
      name: '字母方块 V1: 3×3模式',
      description: '3×3字母网格，60秒限时，寻找相邻字母组成的单词。',
      instructions: '输入相邻字母组成的单词，按回车提交。最少2个字母。',
      create: function create() { return createBoggleV1(); }
    })
    .register({
      id: 'boggle-v2',
      name: '字母方块 V2: 4×4模式',
      description: '4×4字母网格，90秒限时，更多组合更多分数。',
      instructions: '输入相邻字母组成的单词，按回车提交。最少3个字母。',
      create: function create() { return createBoggleV2(); }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('boggle-v1');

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