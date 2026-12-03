(function bootSlotArcade(global) {
  const ns = global.SlotArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createSlotV1 = ns.createSlotV1;
  const createSlotV2 = ns.createSlotV2;

  if (!GameRegistry || !GameHost || !createSlotV1 || !createSlotV2) {
    throw new Error('SlotArcade scripts failed to load in correct order.');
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
      id: 'slot-v1',
      name: '老虎机 V1: 经典3轴',
      description: '经典3轴老虎机，7个经典符号，1000金币起步。点击转动，1/2/3键调整下注。',
      instructions: '点击画布或按空格键转动。1键=10金币，2键=50金币，3键=100金币下注。',
      create: function create() {
        return createSlotV1();
      }
    })
    .register({
      id: 'slot-v2',
      name: '老虎机 V2: 钻石5轴',
      description: '5轴老虎机，钻石💎+百搭🃏+免费旋转⭐。2倍乘数！更高风险更高回报！',
      instructions: '点击画布或按空格键转动。1键=20，2键=100，3键=200金币下注。3个⭐触发5次免费！',
      create: function create() {
        return createSlotV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('slot-v1');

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
    if (!gameDefinition) return;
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
