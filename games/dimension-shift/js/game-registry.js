(function(){
var games=[
  {id:'dimension-shift-v1',name:'V1 双维度',desc:'在两个平行世界间切换躲避障碍'},
  {id:'dimension-shift-v2',name:'V2 三维度',desc:'三个平行世界切换，障碍更复杂'}
];
var list=document.getElementById('game-list');
games.forEach(function(g){
  var btn=document.createElement('button');
  btn.className='game-btn';
  btn.textContent=g.name;
  btn.onclick=function(){loadGame(g.id,g.name,g.desc);};
  list.appendChild(btn);
});
function loadGame(id,name,desc){
  document.getElementById('active-game-title').textContent=name;
  document.getElementById('active-game-description').textContent=desc;
  document.getElementById('active-game-tag').textContent=id;
  document.querySelectorAll('.game-btn').forEach(function(b){b.classList.remove('active');});
  event.target.classList.add('active');
}
document.getElementById('start-btn').onclick=function(){
  var tag=document.getElementById('active-game-tag').textContent;
  if(tag&&tag!=='当前版本'){
    var existing=document.getElementById('game-script');
    if(existing)existing.remove();
    var s=document.createElement('script');
    s.id='game-script';s.src='js/'+tag+'.js';document.body.appendChild(s);
  }
};
})();