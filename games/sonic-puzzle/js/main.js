(function(global){
  const ns=global.SonicPuzzleArcade||{};
  const R=ns.GameRegistry,H=ns.GameHost,v1=ns.createSonicPuzzleV1,v2=ns.createSonicPuzzleV2;
  const el={gameList:document.getElementById('game-list'),gameTag:document.getElementById('active-game-tag'),gameTitle:document.getElementById('active-game-title'),gameDescription:document.getElementById('active-game-description'),canvas:document.getElementById('game-canvas'),startBtn:document.getElementById('start-btn'),pauseBtn:document.getElementById('pause-btn'),restartBtn:document.getElementById('restart-btn'),scoreValue:document.getElementById('score-value'),livesValue:document.getElementById('lives-value'),levelValue:document.getElementById('level-value'),stateValue:document.getElementById('state-value'),statusText:document.getElementById('status-text'),instructionText:document.getElementById('instruction-text')};
  const reg=new R();
  reg.register({id:'sonic-puzzle-v1',name:'声波拼图 V1: 频率',description:'观察波形，选择匹配的频率！',instructions:'观察波形选择匹配频率。',create:v1})
     .register({id:'sonic-puzzle-v2',name:'声波拼图 V2: 混音',description:'多个波形叠加，分辨出正确频率！',instructions:'叠加波中找出正确频率！',create:v2});
  const host=new H(el);renderList();load('sonic-puzzle-v1');
  function renderList(){const g=reg.list();const f=document.createDocumentFragment();g.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='game-card';b.dataset.gameId=x.id;b.setAttribute('role','listitem');b.innerHTML='<div class="game-name">'+esc(x.name)+'</div><p class="game-meta">'+esc(x.description||'暂无描述。')+'</p>';b.addEventListener('click',()=>load(x.id));f.appendChild(b);});el.gameList.innerHTML='';el.gameList.appendChild(f);}
  function load(id){const d=reg.get(id);if(!d)return;host.load(d);document.querySelectorAll('.game-card').forEach(c=>c.classList.toggle('is-active',c.dataset.gameId===id));}
  function esc(v){return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
})(window);