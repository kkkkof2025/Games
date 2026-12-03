(function(){
var cv=document.getElementById('game-canvas');
var x=cv.getContext('2d');
cv.width=960;cv.height=540;
var W=cv.width,H=cv.height;
var COLS=6,ROWS=13,SZ=36;
var OX=(W-COLS*SZ)/2,OY=(H-ROWS*SZ)/2+10;
var COLORS=['#e74c3c','#3498db','#2ecc71','#f39c12'];
var board=[],piece=null,score=0,level=1,lines=0,running=false,paused=false,gameOver=false;
var dropTimer=0,dropSpeed=450,lastTime=0;
var specialTimer=0;
var bestKey='best-columns';
function init(){
  board=[];for(var r=0;r<ROWS;r++){board[r]=[];for(var c=0;c<COLS;c++)board[r][c]=0;}
  score=0;level=1;lines=0;running=true;paused=false;gameOver=false;dropSpeed=450;dropTimer=0;specialTimer=0;
  spawnPiece();draw();
}
function spawnPiece(){
  var cs=[Math.floor(Math.random()*4),Math.floor(Math.random()*4),Math.floor(Math.random()*4)];
  // special rainbow piece every 10 pieces
  if(Math.random()<0.1)cs=[5,5,5];
  piece={col:Math.floor(COLS/2)-1,row:0,colors:cs};
  if(board[piece.row][piece.col]!==0){running=false;gameOver=true;saveBest();}
}
function rotatePiece(){
  if(!piece)return;
  var c=piece.colors;
  piece.colors=[c[2],c[0],c[1]];
}
function movePiece(dir){
  if(!piece)return;
  var nc=piece.col+dir;
  if(nc>=0&&nc<COLS&&!board[piece.row][piece.col+dir])piece.col=nc;
}
function dropPiece(){
  if(!piece)return;
  if(piece.row+1<ROWS&&!board[piece.row+1][piece.col])piece.row++;
  else placePiece();
}
function hardDrop(){
  if(!piece)return;
  while(piece.row+1<ROWS&&!board[piece.row+1][piece.col])piece.row++;
  placePiece();
}
function placePiece(){
  if(!piece)return;
  var colors=piece.colors;
  for(var i=0;i<3;i++){
    var r=piece.row+i;
    if(r<ROWS)board[r][piece.col]=colors[i]+1;
  }
  piece=null;
  checkMatches();
  if(!gameOver)spawnPiece();
}
function checkMatches(){
  var found=true;
  while(found){
    found=false;
    var toRemove=new Set();
    for(var r=0;r<ROWS;r++){
      for(var c=0;c<=COLS-3;c++){
        if(board[r][c]&&board[r][c]===board[r][c+1]&&board[r][c]===board[r][c+2]){
          toRemove.add(r+','+c);toRemove.add(r+','+(c+1));toRemove.add(r+','+(c+2));found=true;
        }
      }
    }
    for(var c=0;c<COLS;c++){
      for(var r=0;r<=ROWS-3;r++){
        if(board[r][c]&&board[r][c]===board[r+1][c]&&board[r][c]===board[r+2][c]){
          toRemove.add(r+','+c);toRemove.add((r+1)+','+c);toRemove.add((r+2)+','+c);found=true;
        }
      }
    }
    for(var r=0;r<=ROWS-3;r++){
      for(var c=0;c<=COLS-3;c++){
        if(board[r][c]&&board[r][c]===board[r+1][c+1]&&board[r][c]===board[r+2][c+2]){
          toRemove.add(r+','+c);toRemove.add((r+1)+','+(c+1));toRemove.add((r+2)+','+(c+2));found=true;
        }
      }
      for(var c=2;c<COLS;c++){
        if(board[r][c]&&board[r][c]===board[r+1][c-1]&&board[r][c]===board[r+2][c-2]){
          toRemove.add(r+','+c);toRemove.add((r+1)+','+(c-1));toRemove.add((r+2)+','+(c-2));found=true;
        }
      }
    }
    // rainbow (6) matches anything
    var rainbowFound=false;
    for(var r=0;r<ROWS;r++){
      for(var c=0;c<=COLS-3;c++){
        if(board[r][c]===6&&board[r][c+1]&&board[r][c+2]&&board[r][c+1]===board[r][c+2]){
          toRemove.add(r+','+c);toRemove.add(r+','+(c+1));toRemove.add(r+','+(c+2));found=true;rainbowFound=true;
        }
      }
    }
    if(found){
      var count=toRemove.size;
      var bonus=rainbowFound?2:1;
      toRemove.forEach(function(k){
        var p=k.split(',');board[parseInt(p[0])][parseInt(p[1])]=0;
      });
      score+=count*10*level*bonus;
      lines+=count;
      level=Math.floor(lines/25)+1;
      dropSpeed=Math.max(80,450-level*35);
      for(var c=0;c<COLS;c++){
        var write=ROWS-1;
        for(var r=ROWS-1;r>=0;r--){
          if(board[r][c]){board[write][c]=board[r][c];if(write!==r)board[r][c]=0;write--;}
        }
        for(var r=write;r>=0;r--)board[r][c]=0;
      }
    }
  }
}
function saveBest(){
  var b=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>b)localStorage.setItem(bestKey,score);
}
function draw(){
  x.fillStyle='#0a0a1a';x.fillRect(0,0,W,H);
  x.strokeStyle='#f39c12';x.lineWidth=2;
  x.strokeRect(OX-2,OY-2,COLS*SZ+4,ROWS*SZ+4);
  for(var r=0;r<ROWS;r++){
    for(var c=0;c<COLS;c++){
      var v=board[r][c];
      if(v){
        if(v===6){
          // rainbow
          var grad=x.createLinearGradient(OX+c*SZ,OY+r*SZ,OX+(c+1)*SZ,OY+(r+1)*SZ);
          grad.addColorStop(0,'#e74c3c');grad.addColorStop(0.33,'#3498db');grad.addColorStop(0.66,'#2ecc71');grad.addColorStop(1,'#f39c12');
          x.fillStyle=grad;
        }else{
          x.fillStyle=COLORS[v-1];
        }
        x.fillRect(OX+c*SZ+1,OY+r*SZ+1,SZ-2,SZ-2);
        x.fillStyle='rgba(255,255,255,0.2)';
        x.fillRect(OX+c*SZ+1,OY+r*SZ+1,SZ-2,SZ/3);
      }else{
        x.fillStyle='rgba(30,50,70,0.4)';
        x.fillRect(OX+c*SZ+1,OY+r*SZ+1,SZ-2,SZ-2);
      }
    }
  }
  if(piece){
    for(var i=0;i<3;i++){
      var pr=piece.row+i;
      if(pr>=0&&pr<ROWS){
        if(piece.colors[i]===5){
          var grad=x.createLinearGradient(OX+piece.col*SZ,OY+pr*SZ,OX+(piece.col+1)*SZ,OY+(pr+1)*SZ);
          grad.addColorStop(0,'#e74c3c');grad.addColorStop(0.33,'#3498db');grad.addColorStop(0.66,'#2ecc71');grad.addColorStop(1,'#f39c12');
          x.fillStyle=grad;
        }else{
          x.fillStyle=COLORS[piece.colors[i]];
        }
        x.fillRect(OX+piece.col*SZ+1,OY+pr*SZ+1,SZ-2,SZ-2);
      }
    }
  }
  x.fillStyle='#fff';x.font='14px sans-serif';x.textAlign='left';
  x.fillText('关卡: '+level,OX+COLS*SZ+20,OY+20);
  x.fillText('消除: '+lines,OX+COLS*SZ+20,OY+40);
  x.fillStyle='#f39c12';x.fillText('★ 4色挑战',OX+COLS*SZ+20,OY+70);
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  x.fillStyle='#aaa';x.fillText('最高分: '+best,OX+COLS*SZ+20,OY+100);
  document.getElementById('score-value').textContent=score;
  document.getElementById('lives-value').textContent=lines;
  document.getElementById('level-value').textContent=level;
  document.getElementById('state-value').textContent=gameOver?'结束':paused?'暂停':'进行中';
  if(gameOver){
    x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,H);
    x.fillStyle='#f39c12';x.font='bold 36px sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText('游戏结束',W/2,H/2-30);
    x.fillStyle='#fff';x.font='20px sans-serif';
    x.fillText('得分: '+score,W/2,H/2+20);
    x.fillText('点击"重开"再来',W/2,H/2+50);
  }
}
function update(dt){
  if(!running||paused||gameOver)return;
  dropTimer+=dt;
  if(dropTimer>=dropSpeed){dropTimer=0;dropPiece();}
  draw();
}
function loop(t){
  if(!lastTime)lastTime=t;
  var dt=t-lastTime;lastTime=t;
  update(dt);
  requestAnimationFrame(loop);
}
document.addEventListener('keydown',function(e){
  if(!running||paused||gameOver)return;
  if(e.key==='ArrowLeft'){movePiece(-1);draw();}
  else if(e.key==='ArrowRight'){movePiece(1);draw();}
  else if(e.key==='ArrowUp'){rotatePiece();draw();}
  else if(e.key==='ArrowDown'){dropPiece();draw();score++;}
  else if(e.key===' '){hardDrop();draw();}
  else if(e.key==='p'){paused=!paused;}
});
document.getElementById('pause-btn').addEventListener('click',function(){paused=!paused;});
document.getElementById('start-btn').addEventListener('click',function(){init();lastTime=0;requestAnimationFrame(loop);});
init();draw();
document.getElementById('status-text').textContent='4色挑战！彩虹方块匹配任何颜色';
})();
