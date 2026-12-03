(function(){
var cv=document.getElementById('game-canvas');
var x=cv.getContext('2d');
cv.width=960;cv.height=540;
var W=cv.width,H=cv.height;
var TILE=60,ROWS=8,COLS=8;
var OX=(W-COLS*TILE)/2,OY=(H-ROWS*TILE)/2;
var board=[],selected=null,validMoves=[],turn='red',score=0;
var redCount=12,blueCount=12;
function init(){
  board=[];
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    if((r+c)%2===1){
      if(r<3)board.push({r,c,player:'blue',king:false});
      else if(r>4)board.push({r,c,player:'red',king:false});
      else board.push({r,c,player:null,king:false});
    } else board.push({r,c,player:null,king:false});
  }
  selected=null;validMoves=[];turn='red';redCount=12;blueCount=12;
}
function getTile(r,c){return board.find(function(t){return t.r===r&&t.c===c;});}
function isValid(r,c){return r>=0&&r<ROWS&&c>=0&&c<COLS;}
function getMoves(piece){
  var moves=[];
  var dirs=piece.king?[[-1,-1],[-1,1],[1,-1],[1,1]]:piece.player==='red'?[[-1,-1],[-1,1]]:[[1,-1],[1,1]];
  for(var d of dirs){
    var nr=piece.r+d[0],nc=piece.c+d[1];
    if(isValid(nr,nc)&&!getTile(nr,nc).player){moves.push({r:nr,c:nc,jump:null});}
    var jr=nr+d[0],jc=nc+d[1];
    if(isValid(jr,jc)&&getTile(jr,jc).player&&getTile(jr,jc).player!==piece.player)moves.push({r:jr,c:jc,jump:{r:nr,nc:nc}});
  }
  return moves;
}
function draw(){
  x.fillStyle='#1a1a1a';x.fillRect(0,0,W,H);
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    var tile=getTile(r,c);
    x.fillStyle=(r+c)%2===0?'#8B7355':'#d4a96a';x.fillRect(OX+c*TILE,OY+r*TILE,TILE,TILE);
    if(selected&&selected.r===r&&selected.c===c){x.strokeStyle='#ffd700';x.lineWidth=4;x.strokeRect(OX+c*TILE,OY+r*TILE,TILE,TILE);}
    if(validMoves.some(function(m){return m.r===r&&m.c===c;})){x.fillStyle='rgba(255,255,0,0.3)';x.beginPath();x.arc(OX+c*TILE+TILE/2,OY+r*TILE+TILE/2,TILE/3,0,Math.PI*2);x.fill();}
    if(tile.player){
      x.fillStyle=tile.player==='red'?'#c0392b':'#2980b9';
      x.beginPath();x.arc(OX+c*TILE+TILE/2,OY+r*TILE+TILE/2,TILE/2-4,0,Math.PI*2);x.fill();
      if(tile.king){x.fillStyle='#ffd700';x.font='bold 20px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('K',OX+c*TILE+TILE/2,OY+r*TILE+TILE/2);}
    }
  }
  document.getElementById('score-value').textContent=score;
  document.getElementById('lives-value').textContent=redCount+'/'+blueCount;
  document.getElementById('state-value').textContent=turn==='red'?'红方回合':'蓝方回合';
  document.getElementById('status-text').textContent=selected?'选择目标位置':'点击棋子移动';
}
function clickAt(mx,my){
  var c=Math.floor((mx-OX)/TILE),r=Math.floor((my-OY)/TILE);
  if(r<0||r>=ROWS||c<0||c>=COLS)return;
  var tile=getTile(r,c);
  if(selected&&validMoves.some(function(m){return m.r===r&&m.c===c;})){
    var from=selected;
    if(tile.player){// jump
      var midR=(from.r+r)/2,midC=(from.c+c)/2;
      var mid=getTile(midR,midC);
      mid.player=null;
      if(mid.player==='red')blueCount--;else redCount--;
      score+=20;
    }
    tile.player=from.player;tile.king=from.king||(tile.player==='red'&&r===0)||(tile.player==='blue'&&r===ROWS-1);
    getTile(from.r,from.c).player=null;
    selected=null;validMoves=[];
    if(redCount===0||blueCount===0){document.getElementById('status-text').textContent=redCount===0?'蓝方胜利!':'红方胜利!';}
    turn=turn==='red'?'blue':'red';
    draw();return;
  }
  if(tile.player&&tile.player===turn){
    selected=tile;validMoves=getMoves(tile);
    draw();
  }
}
cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect();clickAt(e.clientX-r.left,e.clientY-r.top);});
document.getElementById('start-btn').addEventListener('click',function(){init();draw();});
init();draw();
})();