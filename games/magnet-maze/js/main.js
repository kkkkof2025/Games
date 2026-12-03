(function bootMagnetArcade(global) {
  const ns = global.MagnetArcade || {};
  const { GameRegistry, GameHost, createMagnetV1, createMagnetV2 } = ns;

  if (!GameRegistry || !GameHost || !createMagnetV1 || !createMagnetV2) {
    throw new Error('MagnetArcade scripts failed to load.');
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
      id: 'magnet-v1',
      name: '磁力迷宫 V1: 经典模式',
      description: '放置N极(吸引)或S极(排斥)磁铁，引导小球到达绿色目标。',
      instructions: '点击放置磁铁，R键切换N/S极，N极吸引小球，S极排斥小球。',
      create: () => createMagnetV1()
    })
    .register({
      id: 'magnet-v2',
      name: '磁力迷宫 V2: 多磁极版',
      description: '多个小球、电磁铁、可调强度，更复杂的磁力挑战！',
      instructions: 'R切换极性，E放置电磁铁，滚轮调整强度，引导所有小球到达目标。',
      create: () => createMagnetV2()
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame('magnet-v1');

  function renderGameList() {
    const games = registry.list();
    const fragment = document.createDocumentFragment();
    games.forEach(game => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-card';
      btn.dataset.gameId = game.id;
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = '<div class="game-name">' + esc(game.name) + '</div>' +
        '<p class="game-meta">' + esc(game.description || '') + '</p>';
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
    elements.gameList.querySelectorAll('.game-card').forEach(c => {
      c.classList.toggle('is-active', c.dataset.gameId === id);
    });
  }

  function esc(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
})(window);
