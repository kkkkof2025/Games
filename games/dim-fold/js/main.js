(function(global){
  const ns=global.DimFoldArcade||{};
  const R=ns.GameRegistry,H=ns.GameHost,v1=ns.createDimFoldV1,v2=ns.createDimFoldV2;
  const el={gameList:document.getElementById('game-list'),gameTag:document.getElementById('active-game-tag'),gameTitle:document.getElementById('active-game-title'),gameDescription:document.getElementById('active-game-description'),canvas:document.getElementById('game-canvas'),startBtn:document.getElementById('start-btn'),pauseBtn:document.getElementById('pause-btn'),restartBtn:document.getElementById('restart-btn'),scoreValue:document.getElementById('score-value'),livesValue:document.getElementById('lives-value'),levelValue:document.getElementById('level-value'),stateValue:document.getElementById('state-value'),statusText:document.getElementById('status-text'),instructionText:document.getElementById('instruction-text')};
  const reg=new R();
  reg.register({id:'dim-fold-v1',name:'维度折叠 V1: 经典',description:'折叠网格使所有面颜色一致！',instructions:'点击行/列边缘折叠网格。',create:v1})
     .register({id:'dim-fold-v2',name:'维度折叠 V2: 混沌',description:'折叠规则随机，更烧脑！',instructions:'随机折叠规则，更难！',create:v2});
  const host=new H(el);renderList();load('dim-fold-v1');
  function renderList(){const g=reg.list();const f=document.createDocumentFragment();g.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='game-card';b.dataset.gameId=x.id;b.setAttribute('role','listitem');b.innerHTML='<div class="game-name">'+esc(x.name)+'</div><p class="game-meta">'+esc(x.description||'暂无描述。')+'</p>';b.addEventListener('click',()=>load(x.id));f.appendChild(b);});el.gameList.innerHTML='';el.gameList.appendChild(f);}
  function load(id){const d=reg.get(id);if(!d)return;host.load(d);document.querySelectorAll('.game-card').forEach(c=>c.classList.toggle('is-active',c.dataset.gameId===id));}
  function esc(v){return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
})(window);