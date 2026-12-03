(function(){
var cv=document.getElementById('game-canvas');
var x=cv.getContext('2d');
cv.width=960;cv.height=540;
var W=cv.width,H=cv.height;
var TILE=55,ROWS=8,COLS=8;
var OX=(W-COLS*TILE)/2,OY=(H-ROWS*TILE)/2;
var DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
var BLACK=1,WHITE=2,EMPTY=0;
var board=[],turn=BLACK,gameOver=false;
var blackCount=2,whiteCount=2,score=0;
var bestKey='best-reversi-v1';

function init(){
  board=[];
  for(var r=0;r<ROWS;r++){board[r]=[];for(var c=0;c<COLS;c++)board[r][c]=EMPTY;}
  board[3][3]=WHITE;board[3][4]=BLACK;board[4][3]=BLACK;board[4][4]=WHITE;
  turn=BLACK;gameOver=false;blackCount=2;whiteCount=2;score=0;
  updateHUD();draw();
}

function inBounds(r,c){return r>=0&&r<ROWS&&c>=0&&c<COLS;}

function getFlips(r,c,player){
  if(board[r][c]!==EMPTY)return[];
  var opp=player===BLACK?WHITE:BLACK;
  var allFlips=[];
  for(var d=0;d<DIRS.length;d++){
    var dr=DIRS[d][0],dc=DIRS[d][1];
    var flips=[];
    var nr=r+dr,nc=c+dc;
    while(inBounds(nr,nc)&&board[nr][nc]===opp){
      flips.push({r:nr,c:nc});
      nr+=dr;nc+=dc;
    }
    if(flips.length>0&&inBounds(nr,nc)&&board[nr][nc]===player){
      allFlips=allFlips.concat(flips);
    }
  }
  return allFlips;
}

function hasMove(player){
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    if(getFlips(r,c,player).length>0)return true;
  }
  return false;
}

function countPieces(){
  blackCount=0;whiteCount=0;
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    if(board[r][c]===BLACK)blackCount++;
    else if(board[r][c]===WHITE)whiteCount++;
  }
}

function updateHUD(){
  document.getElementById('score-value').textContent=score;
  document.getElementById('lives-value').textContent=blackCount+'/'+whiteCount;
  document.getElementById('state-value').textContent=gameOver?'结束':(turn===BLACK?'黑方回合':'白方回合');
  document.getElementById('status-text').textContent=gameOver?
    (blackCount>whiteCount?'黑方胜利! '+blackCount+' vs '+whiteCount:
     whiteCount>blackCount?'白方胜利! '+whiteCount+' vs '+blackCount:
     '平局! '+blackCount+' vs '+whiteCount):
    (turn===BLACK?'黑方落子':'白方落子');
}

function draw(){
  x.fillStyle='#1a3a1a';x.fillRect(0,0,W,H);
  // Board background
  x.fillStyle='#0a6a0a';
  x.fillRect(OX-4,OY-4,COLS*TILE+8,ROWS*TILE+8);
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    x.fillStyle='#0a8a0a';
    x.fillRect(OX+c*TILE,OY+r*TILE,TILE,TILE);
    x.strokeStyle='#066006';x.lineWidth=1;
    x.strokeRect(OX+c*TILE,OY+r*TILE,TILE,TILE);
    // Show valid moves
    if(!gameOver&&turn===BLACK){
      var flips=getFlips(r,c,turn);
      if(flips.length>0){
        x.fillStyle='rgba(0,255,0,0.15)';
        x.beginPath();x.arc(OX+c*TILE+TILE/2,OY+r*TILE+TILE/2,8,0,Math.PI*2);x.fill();
      }
    }
    // Draw pieces
    if(board[r][c]!==EMPTY){
      var cx=OX+c*TILE+TILE/2,cy=OY+r*TILE+TILE/2,rad=TILE/2-5;
      x.fillStyle=board[r][c]===BLACK?'#111':'#eee';
      x.beginPath();x.arc(cx,cy,rad,0,Math.PI*2);x.fill();
      x.strokeStyle=board[r][c]===BLACK?'#333':'#ccc';
      x.lineWidth=2;x.stroke();
      // Highlight
      x.fillStyle=board[r][c]===BLACK?'rgba(255,255,255,0.08)':'rgba(255,255,255,0.4)';
      x.beginPath();x.arc(cx-rad*0.25,cy-rad*0.25,rad*0.35,0,Math.PI*2);x.fill();
    }
  }
  // Star points
  var pts=[[2,2],[2,6],[6,2],[6,6]];
  for(var p of pts){
    x.fillStyle='#066006';
    x.beginPath();x.arc(OX+p[1]*TILE,OY+p[0]*TILE,4,0,Math.PI*2);x.fill();
  }
  updateHUD();
}

function clickAt(mx,my){
  if(gameOver)return;
  var c=Math.floor((mx-OX)/TILE),r=Math.floor((my-OY)/TILE);
  if(!inBounds(r,c))return;
  var flips=getFlips(r,c,turn);
  if(flips.length===0)return;
  board[r][c]=turn;
  for(var f of flips)board[f.r][f.c]=turn;
  score+=flips.length*10+5;
  countPieces();
  var nextTurn=turn===BLACK?WHITE:BLACK;
  if(hasMove(nextTurn)){turn=nextTurn;}
  else if(!hasMove(turn)){gameOver=true;saveBest();}
  draw();
}

function saveBest(){
  var b=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>b)localStorage.setItem(bestKey,score);
}

cv.addEventListener('click',function(e){
  var rect=cv.getBoundingClientRect();
  var scaleX=W/rect.width,scaleY=H/rect.height;
  clickAt((e.clientX-rect.left)*scaleX,(e.clientY-rect.top)*scaleY);
});

document.getElementById('start-btn').addEventListener('click',function(){init();});
init();
})();