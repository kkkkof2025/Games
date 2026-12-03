(function(g){
  const ns=g.AimArcade||{},R=ns.GameRegistry,H=ns.GameHost,V1=ns.createAimV1,V2=ns.createAimV2;
  if(!R||!H||!V1||!V2)throw new Error('Load failed');
  const e={gameList:document.getElementById('game-list'),gameTitle:document.getElementById('active-game-title'),gameDescription:document.getElementById('active-game-description'),canvas:document.getElementById('game-canvas'),startBtn:document.getElementById('start-btn'),pauseBtn:document.getElementById('pause-btn'),restartBtn:document.getElementById('restart-btn'),scoreValue:document.getElementById('score-value'),livesValue:document.getElementById('lives-value'),levelValue:document.getElementById('level-value'),stateValue:document.getElementById('state-value'),statusText:document.getElementById('status-text'),instructionText:document.getElementById('instruction-text')};
  const r=new R();
  r.register({id:'aim-v1',name:'瞄准 V1: 靶心训练',description:'点击静态目标，考验精准度',instructions:'点击红色目标得分',create:()=>V1()})
   .register({id:'aim-v2',name:'瞄准 V2: 移动目标',description:'预判移动目标的轨迹',instructions:'目标是移动的，提前预判！',create:()=>V2()});
  const h=new H(e);
  (function render(){
    const f=document.createDocumentFragment();
    r.list().forEach(g=>{const b=document.createElement('button');b.type='button';b.className='game-card';b.dataset.gameId=g.id;b.innerHTML='<div class="game-name">'+g.name+'</div><p class="game-meta">'+g.description+'</p>';b.onclick=()=>load(g.id);f.appendChild(b);});
    e.gameList.innerHTML='';e.gameList.appendChild(f);
  })();
  function load(id){const d=r.get(id);if(d){h.load(d);e.gameList.querySelectorAll('.game-card').forEach(c=>c.classList.toggle('is-active',c.dataset.gameId===id));}}
  load('aim-v1');
})(window);
