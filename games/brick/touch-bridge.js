// 增强双端触摸桥接：按游戏类型提供专用手势，合成原版键盘/鼠标事件（原版内核零改动）
// 桌面键盘/鼠标完全不受影响。手机：方向类=四向滑动，俄罗斯方块=滑动+点按旋转，挡板类=跟手拖动，跳跃类=点按。
(function () {
  'use strict';
  var DIR_GAMES = ['snake', 'pacman-mini', 'frogger', 'centipede', 'berzerk', 'labyrinth', 'maze-run', 'space-invaders', 'galaga', 'joust', 'neo-runner', 'neon-runner'];
  var TETRIS_GAMES = ['tetris', 'columns', 'brick'];
  var PADDLE_GAMES = ['pong', 'breakout', 'breakout-3d', 'breakout-v2', 'breakout-escape', 'arkanoid', 'arkanoid', 'air-hockey'];
  var JUMP_GAMES = ['flappy', 'helicopter-2', 'jump-rope', 'rift-jump', 'dodge-3d'];

  function id() {
    if (window.__GAME_ID) return window.__GAME_ID;
    var m = location.pathname.match(/\/games\/([^/]+)\//);
    return m ? m[1] : '';
  }
  var KIND = window.__GAME_KIND || (DIR_GAMES.indexOf(id()) >= 0 ? 'dir'
    : TETRIS_GAMES.indexOf(id()) >= 0 ? 'tetris'
    : PADDLE_GAMES.indexOf(id()) >= 0 ? 'paddle'
    : JUMP_GAMES.indexOf(id()) >= 0 ? 'jump'
    : 'auto');

  function fireKey(code, type) {
    var key = code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase();
    var ev = new KeyboardEvent(type || 'keydown', { key: key, code: code, bubbles: true, cancelable: true });
    document.dispatchEvent(ev);
  }
  function tapKey(code) { fireKey(code, 'keydown'); setTimeout(function () { fireKey(code, 'keyup'); }, 60); }
  function releaseAll() {
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach(function (k) { fireKey(k, 'keyup'); });
  }
  function fireMouse(type, x, y) {
    var c = document.querySelector('canvas'); if (!c) return;
    c.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true }));
    document.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true }));
  }

  function startGame() {
    // registry 架构：选版本 + 点开始；否则找开始按钮
    var v = document.querySelector('.game-card'); if (v) v.click();
    var bs = document.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var t = bs[i].textContent.trim();
      if (/^(开始|开始游戏|新游戏|再玩一次|play|start)$/i.test(t)) { bs[i].click(); break; }
    }
  }

  function bind() {
    var c = document.querySelector('canvas');
    if (!c || c.__touchBridged) return;
    c.__touchBridged = true;
    c.style.touchAction = 'none';
    if (window.innerWidth <= 600) {
      c.style.width = Math.min(460, window.innerWidth - 24) + 'px';
      c.style.maxWidth = 'none';
      c.style.height = 'auto';
    } else { c.style.maxWidth = '100%'; c.style.height = 'auto'; }

    var sx = 0, sy = 0, holding = null, holdTimer = null, started = false;
    function ensureStart() { if (!started) { started = true; startGame(); } }

    c.addEventListener('pointerdown', function (e) {
      sx = e.clientX; sy = e.clientY;
      var r = c.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width, ry = (e.clientY - r.top) / r.height;

      if (KIND === 'dir') {
        // 方向类：先记录起点，滑动时判定方向（pointermove 里处理）；短按也开始游戏
        holdTimer = setTimeout(function () { if (!started) { ensureStart(); } }, 180);
      } else if (KIND === 'tetris') {
        // 俄罗斯方块：上半部点按=旋转，下半部左右半边=移动，下滑=加速
        ensureStart();
        if (ry < 0.35) { tapKey('ArrowUp'); }
        else {
          holding = rx < 0.35 ? 'ArrowLeft' : rx > 0.65 ? 'ArrowRight' : 'ArrowDown';
          fireKey(holding, 'keydown');
          if (holding === 'ArrowDown') holdTimer = setTimeout(function () { fireKey(holding, 'keydown'); }, 100);
        }
      } else if (KIND === 'paddle') {
        // 挡板类：触摸位置直接驱动挡板（合成鼠标移动 + 方向键）
        ensureStart();
        tapKey('Space');
        fireMouse('mousemove', e.clientX, e.clientY);
        holding = rx < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        fireKey(holding, 'keydown');
      } else if (KIND === 'jump') {
        // 跳跃类：点按=空格
        ensureStart();
        tapKey('Space');
      } else {
        // auto：兼容旧行为（上=空格，左右=方向）
        ensureStart();
        if (ry < 0.2) tapKey('Space');
        else { holding = rx < 0.5 ? 'ArrowLeft' : 'ArrowRight'; fireKey(holding, 'keydown'); }
        fireMouse('mousemove', e.clientX, e.clientY);
      }
      if (e.pointerType !== 'mouse') e.preventDefault();
    }, { passive: false });

    c.addEventListener('pointermove', function (e) {
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (KIND === 'dir') {
        // 四方向滑动：超过阈值即触发（可连续滑）
        var TH = 22;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > TH) {
          ensureStart();
          tapKey(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
          sx = e.clientX; sy = e.clientY;
        } else if (Math.abs(dy) > TH) {
          ensureStart();
          tapKey(dy > 0 ? 'ArrowDown' : 'ArrowUp');
          sx = e.clientX; sy = e.clientY;
        }
      } else if (KIND === 'tetris' || KIND === 'paddle' || KIND === 'auto') {
        var r = c.getBoundingClientRect();
        var rx = (e.clientX - r.left) / r.width;
        fireMouse('mousemove', e.clientX, e.clientY);
        var want = KIND === 'paddle' ? (rx < 0.5 ? 'ArrowLeft' : 'ArrowRight') : (rx < 0.35 ? 'ArrowLeft' : rx > 0.65 ? 'ArrowRight' : holding);
        if (want !== holding) {
          releaseAll(); holding = want;
          if (holding) fireKey(holding, 'keydown');
        }
      }
    });

    function end() {
      if (holdTimer) clearTimeout(holdTimer);
      releaseAll(); holding = null;
    }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', end);
  }

  // 兜底：内联 onclick 全局函数缺失时提供样式切换 + 触发内部监听（防递归）
  function installOnclickFallbacks() {
    var names = {};
    document.querySelectorAll('[onclick]').forEach(function (el) {
      var m = String(el.getAttribute('onclick')).match(/^\s*([A-Za-z_$][\w$]*)\s*\(/);
      if (m && typeof window[m[1]] !== 'function') names[m[1]] = 1;
    });
    Object.keys(names).forEach(function (name) {
      window[name] = function () {
        var btn = document.querySelector('[onclick*="' + name + '("]');
        if (btn && /switch|setver|loadversion|version|ver/i.test(name)) {
          var sibs = btn.parentNode ? btn.parentNode.querySelectorAll('button') : [];
          for (var i = 0; i < sibs.length; i++) sibs[i].classList.remove('active');
          btn.classList.add('active');
        }
        if (btn) {
          var saved = btn.getAttribute('onclick');
          btn.removeAttribute('onclick'); btn.click();
          if (saved) btn.setAttribute('onclick', saved);
        }
      };
    });
  }

  function boot() { setTimeout(function () { installOnclickFallbacks(); bind(); }, 80); }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
  window.__TB = { bind: bind, tapKey: tapKey, kind: KIND, releaseAll: releaseAll };
})();
