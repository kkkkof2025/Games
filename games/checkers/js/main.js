// Main for checkers arcade
document.getElementById('restart-btn').addEventListener('click',function(){
  var tag=document.getElementById('active-game-tag').textContent;
  if(tag&&tag!=='当前版本'){
    var s=document.getElementById('game-script');
    if(s){s.remove();}
    s=document.createElement('script');s.id='game-script';s.src='js/'+tag+'.js';document.body.appendChild(s);
  }
});