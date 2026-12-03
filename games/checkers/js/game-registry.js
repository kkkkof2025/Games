(function(){
var games=[
  {id:'checkers-v1',name:'V1 双人对战',desc:'两人轮流下棋，先吃完对方所有棋子获胜'},
  {id:'checkers-v2',name:'V2 人机对战',desc:'执红棋与AI对战，先吃完AI所有棋子获胜'}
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
    var fn=tag+'.js';
    var existing=document.getElementById('game-script');
    if(existing)existing.remove();
    var s=document.createElement('script');
    s.id='game-script';s.src='js/'+fn;document.body.appendChild(s);
  }
};
})();