// 通用双端触摸桥接（不改动原版玩法内核）
// 原理：把触摸/指针事件合成为原版游戏已支持的键盘/鼠标事件，桌面输入照常工作。
(function () {
  'use strict';
  function fireKey(key, type) {
    document.dispatchEvent(new KeyboardEvent(type || 'keydown', { key: key, code: key, bubbles: true, cancelable: true }));
  }
  function tapKey(key) { fireKey(key, 'keydown'); setTimeout(function () { fireKey(key, 'keyup'); }, 90); }
  function releaseKeys() {
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'a', 'd', 'w', 's'].forEach(function (k) { fireKey(k, 'keyup'); });
  }
  function fireMouse(type, x, y) {
    var c = document.querySelector('canvas'); if (!c) return;
    c.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true }));
    document.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true }));
  }

  function bind() {
    var c = document.querySelector('canvas');
    if (!c || c.__touchBridged) return;
    c.__touchBridged = true;
    c.style.touchAction = 'none';
    // 手机端让画布尽量铺满视口宽度（父容器窄时也不被挤成小图）
    if (window.innerWidth <= 600) {
      c.style.width = Math.min(460, window.innerWidth - 32) + 'px';
      c.style.maxWidth = 'none';
      c.style.height = 'auto';
    } else {
      c.style.maxWidth = '100%';
      c.style.height = 'auto';
    }

    var sx = 0, sy = 0, holdKey = null, timer = null;
    c.addEventListener('pointerdown', function (e) {
      sx = e.clientX; sy = e.clientY;
      var r = c.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width, ry = (e.clientY - r.top) / r.height;
      // 顶部 18% 区域：空格发球/确认
      if (ry < 0.18) { tapKey(' '); }
      else {
        holdKey = rx < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        fireKey(holdKey, 'keydown');
        timer = setTimeout(function () { fireKey(holdKey, 'keydown'); }, 110);
      }
      // 同时合成 mousemove，兼容鼠标控制类游戏（空气曲棍球等）
      fireMouse('mousemove', e.clientX, e.clientY);
      if (e.pointerType !== 'mouse') e.preventDefault();
    }, { passive: false });
    c.addEventListener('pointermove', function (e) {
      fireMouse('mousemove', e.clientX, e.clientY);
      if (Math.abs(e.clientX - sx) > 10) {
        var r = c.getBoundingClientRect();
        var k = (e.clientX - r.left) / r.width < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        if (k !== holdKey) { releaseKeys(); holdKey = k; fireKey(k, 'keydown'); }
      }
    });
    function end() { if (timer) clearTimeout(timer); releaseKeys(); holdKey = null; }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', end);
  }

  // 兜底：内联 onclick 调用的全局函数若缺失（原版 IIFE 未暴露），提供样式切换 + 触发内部监听
  function installOnclickFallbacks() {
    var names = new Set();
    document.querySelectorAll('[onclick]').forEach(function (el) {
      var m = String(el.getAttribute('onclick')).match(/^\s*([A-Za-z_$][\w$]*)\s*\(/);
      if (m && typeof window[m[1]] !== 'function') names.add(m[1]);
    });
    names.forEach(function (name) {
      window[name] = function (n) {
        // 若按钮带 id，切换 active 样式（常见版本切换模式）
        var btn = document.querySelector('[onclick*="' + name + '("]');
        if (btn && /switch|setVer|loadVersion|version|ver/i.test(name)) {
          var siblings = btn.parentNode ? btn.parentNode.querySelectorAll('button') : [];
          for (var i = 0; i < siblings.length; i++) siblings[i].classList.remove('active');
          btn.classList.add('active');
        }
        // 触发按钮的内部 addEventListener 逻辑（临时摘掉 inline onclick 避免递归）
        if (btn) {
          var saved = btn.getAttribute('onclick');
          btn.removeAttribute('onclick');
          btn.click();
          if (saved) btn.setAttribute('onclick', saved);
        }
      };
    });
  }

  function boot() { setTimeout(function () { installOnclickFallbacks(); bind(); }, 80); }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
  window.__TB = { bind: bind, tapKey: tapKey, releaseKeys: releaseKeys };
})();
