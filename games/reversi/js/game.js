(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=480;cv.height=560;
var W=cv.width,H=cv.height;
var TILE=56,OX=24,OY=50;
var COLS=8,ROWS=8;
var board=[],player='black',score={black:2,white:2},gameOver=false;
var KC={};
function init(){
  board=[];for(var r=0;r<ROWS;r++){board[r]=[];for(var c=0;c<COLS;c++)board[r][c]=null;}
  board[3][3]='white';board[3][4]='black';board[4][3]='black';board[4][4]='white';
  player='black';score={black:2,white:2};gameOver=false;
}
function getFlips(r,c,color,dr,d){
  var flips=[],nr=r+dr,nc=c+d;
  if(nr<0||nr>=ROWS||nc<0||nc>=COLS||board[nr][nc]===null||board[nr][nc]===color)return [];
  var f=getFlips(nr,nc,color,dr,d);
  if(f.length>0)flips.push({r:nr,c:nc});return flips.concat(f);
}
function getAllFlips(r,c,color){
  var flips=[];
  for(var dr=-1;dr<=1;dr++)for(var d=-1;d<=1;d++)if(dr!==0||d!==0)flips=flips.concat(getFlips(r,c,color,dr,d));
  return flips;
}
function canPlay(r,c,color){return board[r][c]===null&&getAllFlips(r,c,color).length>0;}
function hasValidMove(color){
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++)if(canPlay(r,c,color))return true;
  return false;
}
function makeMove(r,c){
  var flips=getAllFlips(r,c,player);
  if(flips.length===0)return false;
  board[r][c]=player;
  for(var f of flips)board[f.r][f.c]=player;
  player=player==='black'?'white':'black';
  if(!hasValidMove(player))player=player==='black'?'white':'black';
  if(!hasValidMove('black')&&!hasValidMove('white'))gameOver=true;
  score.black=0;score.white=0;
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){if(board[r][c]==='black')score.black++;else if(board[r][c]==='white')score.white++;}
  document.getElementById('score').textContent=score.black+'/'+score.white;
  document.getElementById('lives').textContent=player==='black'?'黑方':'白方';
  document.getElementById('best').textContent=Math.max(score.black,score.white)+'';
  if(gameOver){
    document.getElementById('msg').textContent=score.black>score.white?'黑胜!':score.white>score.black?'白胜!':'平局!';
    var k='best-reversi';var best=parseInt(localStorage.getItem(k)||'0');if(score.black>best)localStorage.setItem(k,score.black);
  }
  draw();return true;
}
function aiMove(){
  var moves=[];
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++)if(canPlay(r,c,'white'))moves.push({r,c,score:getAllFlips(r,c,'white').length});
  if(moves.length===0)return;
  moves.sort(function(a,b){return b.score-a.score;});
  var pick=moves[0];
  if(pick.score>=2&&moves.length>1)pick=moves[Math.floor(Math.random()*(Math.min(3,moves.length)))];
  makeMove(pick.r,pick.c);
}
function draw(){
  x.fillStyle='#1a1a1a';x.fillRect(0,0,W,H);
  x.fillStyle='#2d5016';x.fillRect(OX,OY,COLS*TILE,ROWS*TILE);
  x.strokeStyle='#1a3008';x.lineWidth=1;
  for(var i=0;i<=COLS;i++){x.beginPath();x.moveTo(OX+i*TILE,OY);x.lineTo(OX+i*TILE,OY+ROWS*TILE);x.stroke();}
  for(var i=0;i<=ROWS;i++){x.beginPath();x.moveTo(OX,OY+i*TILE);x.lineTo(OX+COLS*TILE,OY+i*TILE);x.stroke();}
  for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
    if(board[r][c]){
      x.fillStyle=board[r][c]==='black'?'#111':'#eee';
      x.beginPath();x.arc(OX+c*TILE+TILE/2,OY+r*TILE+TILE/2,TILE/2-4,0,Math.PI*2);x.fill();
      x.strokeStyle=board[r][c]==='black'?'#444':'#aaa';x.lineWidth=1;x.stroke();
    }
    if(!gameOver&&canPlay(r,c,player)){
      x.fillStyle=player==='black'?'rgba(0,0,0,0.3)':'rgba(255,255,255,0.3)';
      x.beginPath();x.arc(OX+c*TILE+TILE/2,OY+r*TILE+TILE/2,TILE/4,0,Math.PI*2);x.fill();
    }
  }
}
cv.addEventListener('click',function(e){
  if(gameOver)return;
  var r=cv.getBoundingClientRect();
  var mx=e.clientX-r.left,my=e.clientY-r.top;
  var c=Math.floor((mx-OX)/TILE),row=Math.floor((my-OY)/TILE);
  if(row<0||row>=ROWS||c<0||c>=COLS)return;
  if(makeMove(row,c)&&player==='white')setTimeout(aiMove,400);
});
document.getElementById('btnStart')&&document.getElementById('btnStart').addEventListener('click',function(){init();draw();});
document.getElementById('btn-v1')&&document.getElementById('btn-v1').addEventListener('click',function(){init();draw();});
document.getElementById('btn-v2')&&document.getElementById('btn-v2').addEventListener('click',function(){init();draw();});
init();draw();
})();