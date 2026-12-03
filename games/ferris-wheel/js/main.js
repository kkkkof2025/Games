(function bootFerrisWheelArcade(global) {
  const ns = global.FerrisWheelArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createV1 = ns.createFerrisWheelV1;
  const createV2 = ns.createFerrisWheelV2;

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
  registry.register({
    id: 'ferris-wheel-v1',
    name: '摩天轮 V1: 经典模式',
    description: '摩天轮缓缓转动，点击停靠让乘客安全着陆，5轮挑战！',
    instructions: '点击画布停靠摩天轮，让乘客落在平台上。',
    create: createV1
  }).register({
    id: 'ferris-wheel-v2',
    name: '摩天轮 V2: 极速模式',
    description: '摩天轮越转越快，连击完美着陆获得额外分数！',
    instructions: '极速模式！连续完美停靠获得连击加分！',
    create: createV2
  });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('ferris-wheel-v1');

  function renderGameList() {
    const games = registry.list();
    const fragment = document.createDocumentFragment();
    games.forEach(game => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-card';
      btn.dataset.gameId = game.id;
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = '<div class="game-name">' + esc(game.name) + '</div><p class="game-meta">' + esc(game.description || '暂无描述。') + '</p>';
      btn.addEventListener('click', () => loadGame(game.id));
      fragment.appendChild(btn);
    });
    elements.gameList.innerHTML = '';
    elements.gameList.appendChild(fragment);
  }

  function loadGame(id) {
    const def = registry.get(id);
    if (!def) return;
    host.load(def);
    markActive(id);
  }

  function markActive(id) {
    document.querySelectorAll('.game-card').forEach(c => c.classList.toggle('is-active', c.dataset.gameId === id));
  }

  function esc(v) {
    return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
})(window);
