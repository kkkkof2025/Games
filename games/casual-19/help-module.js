// 通用玩法帮助模块：读取内联 __GUIDE，生成 ? 帮助按钮与弹窗（纯静态，无依赖）
(function () {
  'use strict';
  var G = window.__GUIDE;
  if (!G) return;
  var CSS = '#fmHelp{position:fixed;right:10px;top:10px;z-index:10000;width:36px;height:36px;border-radius:50%;border:2px solid #fbbf24;background:rgba(15,23,42,.9);color:#fbbf24;font:bold 18px/1 system-ui;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)}' +
    '#fmHelp:hover{background:#fbbf24;color:#000}' +
    '#fmHelpPanel{position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.72);padding:16px}' +
    '#fmHelpPanel.show{display:flex}' +
    '#fmHelpCard{width:calc(100vw - 32px);max-width:460px;box-sizing:border-box;max-height:86vh;overflow:auto;background:#0f172a;border:1px solid #334155;border-radius:14px;padding:18px 20px;color:#e8eefc;font:14px/1.7 system-ui;box-shadow:0 18px 50px rgba(0,0,0,.6)}' +
    '#fmHelpCard h2{margin:0 0 4px;font-size:19px;color:#fbbf24}' +
    '#fmHelpCard .cat{font-size:12px;color:#94a3b8;margin-bottom:12px}' +
    '#fmHelpCard .row{margin:10px 0}' +
    '#fmHelpCard .row b{display:block;color:#38bdf8;font-size:13px;margin-bottom:2px}' +
    '#fmHelpCard .close{margin-top:14px;width:100%;padding:10px;border:none;border-radius:8px;background:#fbbf24;color:#000;font-weight:700;cursor:pointer;min-height:44px}';
  var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);

  var btn = document.createElement('button'); btn.id = 'fmHelp'; btn.textContent = '?'; btn.title = '玩法说明'; btn.setAttribute('aria-label', '玩法说明');
  var panel = document.createElement('div'); panel.id = 'fmHelpPanel';
  var card = document.createElement('div'); card.id = 'fmHelpCard';
  card.innerHTML = '<h2>' + esc(G.title || '') + '</h2><div class="cat">玩法类型：' + esc(G.cat || '通用') + '</div>' +
    '<div class="row"><b>怎么操作</b><div>' + esc(G.op || '') + '</div></div>' +
    '<div class="row"><b>怎么获胜 / 目标</b><div>' + esc(G.goal || '') + '</div></div>' +
    '<div class="row"><b>小提示</b><div>' + esc(G.tip || '') + '</div></div>' +
    '<button class="close" type="button">知道了</button>';
  panel.appendChild(card);
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function open() { panel.classList.add('show'); }
  function close() { panel.classList.remove('show'); }
  btn.addEventListener('click', open);
  card.querySelector('.close').addEventListener('click', close);
  panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function boot() { if (!document.body) return setTimeout(boot, 50); document.body.appendChild(btn); document.body.appendChild(panel); }
  boot();
  window.__FMHELP = { open: open, close: close };
})();
