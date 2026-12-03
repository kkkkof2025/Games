(function bootDnaArcade(global) {
  var ns = global.DnaArcade || {};
  var GameRegistry = ns.GameRegistry;
  var GameHost = ns.GameHost;
  var createDnaV1 = ns.createDnaV1;
  var createDnaV2 = ns.createDnaV2;

  if (!GameRegistry || !GameHost || !createDnaV1 || !createDnaV2) {
    throw new Error('DnaArcade scripts failed to load in correct order.');
  }

  var elements = {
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

  var registry = new GameRegistry();
  registry
    .register({
      id: 'dna-v1',
      name: '碱基配对 V1: 经典模式',
      description: 'DNA双螺旋缺口配对，点击选择正确的互补碱基。每10正确升级，速度加快。',
      instructions: '点击下方 A/T/G/C 按钮，选择与左侧碱基互补的正确碱基！',
      create: function create() {
        return createDnaV1();
      }
    })
    .register({
      id: 'dna-v2',
      name: '碱基配对 V2: 限时配对',
      description: '60秒限时，碱基链从右向左移动，点击选择互补碱基。连击越高分数越多！',
      instructions: '碱基链从右向左移动，点击下方按钮填入正确互补碱基！连击越高分数越多！',
      create: function create() {
        return createDnaV2();
      }
    });

  var host = new GameHost(elements);
  renderGameList();
  loadGame('dna-v1');

  // 画布下方的按钮层
  var btnLayer = document.getElementById('dna-btn-layer');
  if (!btnLayer) {
    btnLayer = document.createElement('div');
    btnLayer.id = 'dna-btn-layer';
    btnLayer.style.cssText = 'position:relative;display:flex;gap:10px;justify-content:center;margin-top:12px;';
    elements.canvas.parentElement.insertBefore(btnLayer, elements.canvas.nextSibling);
  }
  renderButtons();

  function renderButtons() {
    btnLayer.innerHTML = '';
    ['A', 'T', 'G', 'C'].forEach(function(base) {
      var colors = { A: '#ff6f61', T: '#3cd0ff', G: '#3ee58c', C: '#ffc857' };
      var color = colors[base];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = [
        'width:64px;height:64px;border-radius:50%;',
        'border:2px solid ' + color + ';',
        'background:radial-gradient(circle at 40% 40%, ' + shadeColor(color, 30) + ', ' + shadeColor(color, -30) + ');',
        'color:#fff;font-family:Chakra Petch,sans-serif;font-size:26px;font-weight:700;',
        'cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.5);',
        'transition:transform 120ms ease,box-shadow 120ms ease;'
      ].join('');
      btn.textContent = base;
      btn.addEventListener('mouseenter', function() {
        btn.style.transform = 'scale(1.1)';
        btn.style.boxShadow = '0 6px 20px ' + color + '66';
      });
      btn.addEventListener('mouseleave', function() {
        btn.style.transform = 'scale(1)';
        btn.style.boxShadow = '0 4px 14px rgba(0,0,0,0.5)';
      });
      btn.addEventListener('click', function() {
        fireBaseClick(base);
      });
      btnLayer.appendChild(btn);
    });
  }

  // 派发到当前活跃游戏实例
  function fireBaseClick(base) {
    var inst = host.current && host.current.instance;
    if (inst && inst.onBaseClick) {
      inst.onBaseClick(base);
    }
  }

  function shadeColor(color, percent) {
    if (!color) return '#888';
    var num = parseInt(color.replace('#', ''), 16);
    var amt = Math.round(2.55 * percent);
    var R = Math.max(0, Math.min(255, (num >> 16) + amt));
    var G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
    var B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  function renderGameList() {
    var games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = '<p>没有可用的游戏。</p>';
      return;
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < games.length; i += 1) {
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
    if (!gameDefinition) {
      return;
    }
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