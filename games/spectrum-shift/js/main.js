(function bootSpectrumArcade(global) {
  const ns = global.SpectrumArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createSpectrumV1 = ns.createSpectrumV1;
  const createSpectrumV2 = ns.createSpectrumV2;

  if (!GameRegistry || !GameHost || !createSpectrumV1 || !createSpectrumV2) {
    throw new Error('SpectrumArcade scripts failed to load in correct order.');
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
      id: 'spectrum-v1',
      name: '光谱漂移 V1: 色彩匹配',
      description: '敌人颜色不断漂移，只有匹配你当前颜色才能消灭它们。用1-5键切换色彩！',
      instructions: '按1-5键切换颜色，点击颜色匹配你的敌人消灭它们。连续击杀有连击加成！',
      create: function () {
        return createSpectrumV1();
      }
    })
    .register({
      id: 'spectrum-v2',
      name: '光谱链式 V2: 链式反应',
      description: '消灭敌人产生分裂，触发连锁反应！同色连锁获得海量加成。按空格锁定色彩！',
      instructions: '点击敌人消灭它们，敌人会分裂。按空格键锁定颜色3秒，防止颜色漂移！',
      create: function () {
        return createSpectrumV2();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('spectrum-v1');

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