(function(global){
  const ns=global.ParticleChoirArcade||{};
  const R=ns.GameRegistry,H=ns.GameHost,v1=ns.createParticleChoirV1,v2=ns.createParticleChoirV2;
  const el={gameList:document.getElementById('game-list'),gameTag:document.getElementById('active-game-tag'),gameTitle:document.getElementById('active-game-title'),gameDescription:document.getElementById('active-game-description'),canvas:document.getElementById('game-canvas'),startBtn:document.getElementById('start-btn'),pauseBtn:document.getElementById('pause-btn'),restartBtn:document.getElementById('restart-btn'),scoreValue:document.getElementById('score-value'),livesValue:document.getElementById('lives-value'),levelValue:document.getElementById('level-value'),stateValue:document.getElementById('state-value'),statusText:document.getElementById('status-text'),instructionText:document.getElementById('instruction-text')};
  const reg=new R();
  reg.register({id:'particle-choir-v1',name:'粒子合唱 V1: 和谐',description:'引导粒子到共振点，创造和谐！',instructions:'点击创建吸引点引导粒子。',create:v1})
     .register({id:'particle-choir-v2',name:'粒子合唱 V2: 混乱',description:'混乱粒子，快速归位才能得分！',instructions:'混乱中快速归位粒子！',create:v2});
  const host=new H(el);renderList();load('particle-choir-v1');
  function renderList(){const g=reg.list();const f=document.createDocumentFragment();g.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='game-card';b.dataset.gameId=x.id;b.setAttribute('role','listitem');b.innerHTML='<div class="game-name">'+esc(x.name)+'</div><p class="game-meta">'+esc(x.description||'暂无描述。')+'</p>';b.addEventListener('click',()=>load(x.id));f.appendChild(b);});el.gameList.innerHTML='';el.gameList.appendChild(f);}
  function load(id){const d=reg.get(id);if(!d)return;host.load(d);document.querySelectorAll('.game-card').forEach(c=>c.classList.toggle('is-active',c.dataset.gameId===id));}
  function esc(v){return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
})(window);