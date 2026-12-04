// 桌面鼠标适配模块：把鼠标移动/点击合成为原版已支持的键盘/鼠标事件（不改动游戏内核）
// 与 touch-bridge 共存，仅在 pointerType==='mouse' 时生效，手机触摸走 touch-bridge。
(function () {
  'use strict';
  var KIND = window.__GAME_KIND || 'auto';
  function codeToKey(code) { return code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase(); }
  function fireKey(code, type) {
    document.dispatchEvent(new KeyboardEvent(type || 'keydown', { key: codeToKey(code), code: code, bubbles: true, cancelable: true }));
  }
  function tapKey(code) { fireKey(code, 'keydown'); setTimeout(function () { fireKey(code, 'keyup'); }, 60); }
  function syntheticMouse(type, x, y, target) {
    var e = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true });
    e.__fmSynthetic = true;
    (target || document).dispatchEvent(e);
  }
  function fireMouse(type, x, y) {
    var c = document.querySelector('canvas'); if (!c) return;
    syntheticMouse(type, x, y, c);
    syntheticMouse(type, x, y, document);
  }
  var started = false, holding = null;
  function bind() {
    var c = document.querySelector('canvas');
    if (!c || c.__mouseBridged) return;
    c.__mouseBridged = true;
    var drag = false;
    c.addEventListener('mousedown', function (e) {
      started = true;
      var r = c.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width, ry = (e.clientY - r.top) / r.height;
      fireMouse('mousemove', e.clientX, e.clientY);
      if (KIND === 'jump') { tapKey('Space'); return; }
      if (KIND === 'tetris') {
        if (ry < 0.35) { tapKey('ArrowUp'); return; } // 点上=旋转
        holding = rx < 0.35 ? 'ArrowLeft' : rx > 0.65 ? 'ArrowRight' : 'ArrowDown';
        fireKey(holding, 'keydown'); drag = true; return;
      }
      if (KIND === 'paddle') { tapKey('Space'); return; }
      if (KIND === 'dir') {
        // 方向类：点击画布四区决定方向（上/下/左/右）
        holding = ry < 0.4 ? 'ArrowUp' : ry > 0.6 ? 'ArrowDown' : rx < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        tapKey(holding); drag = true; return;
      }
      // auto：点击当空格/开始，移动当方向
      if (ry < 0.3) tapKey('Space');
      else { holding = rx < 0.5 ? 'ArrowLeft' : 'ArrowRight'; fireKey(holding, 'keydown'); }
      drag = true;
    });
    c.addEventListener('mousemove', function (e) {
      if (e.__fmSynthetic) return;
      var r = c.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width;
      fireMouse('mousemove', e.clientX, e.clientY);
      if (!drag) return;
      if (KIND === 'paddle') {
        // 挡板跟手：鼠标横向位置直接映射（连续发方向键）
        var want = rx < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        if (want !== holding) { if (holding) fireKey(holding, 'keyup'); holding = want; fireKey(holding, 'keydown'); }
      } else if (KIND === 'tetris') {
        var want2 = rx < 0.35 ? 'ArrowLeft' : rx > 0.65 ? 'ArrowRight' : 'ArrowDown';
        if (want2 !== holding) { if (holding) fireKey(holding, 'keyup'); holding = want2; fireKey(want2, 'keydown'); }
      } else if (KIND === 'dir') {
        var ry = (e.clientY - r.top) / r.height;
        var want3 = ry < 0.4 ? 'ArrowUp' : ry > 0.6 ? 'ArrowDown' : rx < 0.5 ? 'ArrowLeft' : 'ArrowRight';
        if (want3 !== holding) { tapKey(want3); holding = want3; }
      }
    });
    function up() { drag = false; if (holding) { fireKey(holding, 'keyup'); holding = null; } }
    document.addEventListener('mouseup', up);
    c.addEventListener('mouseleave', up);
  }
  function boot() { setTimeout(bind, 90); }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
  window.__MOUSE = { bind: bind, kind: KIND };
})();
