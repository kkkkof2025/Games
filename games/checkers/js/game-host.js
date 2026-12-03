// Host for checkers arcade
(function(){
  var cv=document.getElementById('game-canvas');
  var x=cv.getContext('2d');
  cv.width=960;cv.height=540;
  x.fillStyle='#1a1a1a';x.fillRect(0,0,960,540);
  x.fillStyle='#fff';x.font='24px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('点击"开始"加载游戏',960/2,540/2);
})();