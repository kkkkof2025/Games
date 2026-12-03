(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var version=1,score=0,state='menu',bestKey='best-void-merge';
var grid,cellSize,gridCols,gridRows,bestScore=0;
var moving=false,canMove=true,lastV=1;
var moveDir=0,dropTimer=0,dropInterval=120;

function startGame(v){
  lastV=v;version=v;score=0;dropTimer=0;dropInterval=version===1?120:60;
  bestScore=parseInt(localStorage.getItem(bestKey)||'0');
  bestEl.textContent='最高: '+bestScore;
  gridCols=4;gridRows=4;
  cellSize=Math.floor(Math.min(W,H)*0.2);
  grid=[];
  for(var r=0;r<gridRows;r++){
    grid[r]=[];
    for(var c=0;c<gridCols;c++)grid[r][c]=0;
  }
  spawnTile();spawnTile();
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function updateUI(){scoreEl.textContent=score;}

function spawnTile(){
  var empty=[];
  for(var r=0;r<gridRows;r++)for(var c=0;c<gridCols;c++)if(grid[r][c]===0)empty.push({r,c});
  if(empty.length===0)return false;
  var cell=empty[Math.floor(Math.random()*empty.length)];
  grid[cell.r][cell.c]=Math.random()<0.9?2:4;
  return true;
}

function slide(row,reverse){
  if(reverse)row.reverse();
  var arr=row.filter(function(v){return v!==0});
  for(var i=0;i<arr.length-1;i++){
    if(arr[i]===arr[i+1]){arr[i]*=2;score+=arr[i];arr[i+1]=0;}
  }
  var res=arr.filter(function(v){return v!==0});
  while(res.length<gridCols)res.push(0);
  if(reverse)res.reverse();
  return res;
}

function move(dir){
  if(!canMove||state!=='playing')return;
  canMove=false;
  var moved=false;
  if(dir==='left'){
    for(var r=0;r<gridRows;r++){
      var old=grid[r].slice();
      grid[r]=slide(grid[r],false);
      if(grid[r].join()!==old.join())moved=true;
    }
  }else if(dir==='right'){
    for(var r=0;r<gridRows;r++){
      var old=grid[r].slice();
      grid[r]=slide(grid[r],true);
      if(grid[r].join()!==old.join())moved=true;
    }
  }else if(dir==='up'){
    for(var c=0;c<gridCols;c++){
      var col=[];for(var r=0;r<gridRows;r++)col.push(grid[r][c]);
      var old=col.slice();col=slide(col,false);
      for(var r=0;r<gridRows;r++)grid[r][c]=col[r];
      if(col.join()!==old.join())moved=true;
    }
  }else if(dir==='down'){
    for(var c=0;c<gridCols;c++){
      var col=[];for(var r=0;r<gridRows;r++)col.push(grid[r][c]);
      var old=col.slice();col=slide(col,true);
      for(var r=0;r<gridRows;r++)grid[r][c]=col[r];
      if(col.join()!==old.join())moved=true;
    }
  }
  if(moved){spawnTile();if(bestScore<score){bestScore=score;localStorage.setItem(bestKey,bestScore);bestEl.textContent='最高: '+bestScore;}}
  updateUI();
  setTimeout(function(){canMove=true;},80);
  checkGameOver();
}

function checkGameOver(){
  for(var r=0;r<gridRows;r++)for(var c=0;c<gridCols;c++)if(grid[r][c]===0)return;
  for(var r=0;r<gridRows;r++)for(var c=0;c<gridCols-1;c++)if(grid[r][c]===grid[r][c+1])return;
  for(var r=0;r<gridRows-1;r++)for(var c=0;c<gridCols;c++)if(grid[r][c]===grid[r+1][c])return;
  gameOver();
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>best)localStorage.setItem(bestKey,score);
  scoreDisp.textContent=score;
  bestDisp.textContent='最高分: '+(score>best?score:best);
  goEl.style.display='flex';
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#050510';ctx.fillRect(0,0,W,H);
  if(state==='menu')return;

  var gs=cellSize;
  var ox=(W-gs*gridCols)/2;
  var oy=(H-gs*gridRows)/2;

  // grid background
  for(var r=0;r<gridRows;r++)for(var c=0;c<gridCols;c++){
    ctx.fillStyle='#1a1a2e';ctx.fillRect(ox+c*gs+2,oy+r*gs+2,gs-4,gs-4);
  }

  // tiles
  var colors={2:'#4a4a6a',4:'#6a4a7a',8:'#7a3a8a',16:'#8a2a9a',32:'#9a1a9a',64:'#aa0a8a',128:'#cc2288',256:'#dd4488',512:'#ee6688',1024:'#ff8888',2048:'#ffaa44',4096:'#ffcc00'};
  for(var r=0;r<gridRows;r++)for(var c=0;c<gridCols;c++){
    var v=grid[r][c];if(v===0)continue;
    var col=colors[v]||'#a855f7';
    ctx.fillStyle=col;
    ctx.beginPath();ctx.roundRect(ox+c*gs+3,oy+r*gs+3,gs-6,gs-6,6);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold '+(gs>30?'18':'14')+'px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(v,ox+c*gs+gs/2,oy+r*gs+gs/2);
  }
  ctx.textAlign='left';
}

function update(){
  if(state!=='playing')return;
  if(version===2){
    dropTimer++;
    if(dropTimer>=dropInterval){
      dropTimer=0;
      // add new tile from top (gravity down equivalent)
      var col=Math.floor(Math.random()*gridCols);
      for(var r=gridRows-1;r>0;r--){
        grid[r][col]=grid[r-1][col];
      }
      grid[0][col]=Math.random()<0.9?2:4;
      checkGameOver();
    }
  }
}

document.addEventListener('keydown',function(e){
  if(e.key==='ArrowLeft')move('left');
  else if(e.key==='ArrowRight')move('right');
  else if(e.key==='ArrowUp')move('up');
  else if(e.key==='ArrowDown')move('down');
});

var touchStartX=0,touchStartY=0;
canvas.addEventListener('touchstart',function(e){touchStartX=e.touches[0].clientX;touchStartY=e.touches[0].clientY;},{passive:true});
canvas.addEventListener('touchend',function(e){
  var dx=e.changedTouches[0].clientX-touchStartX,dy=e.changedTouches[0].clientY-touchStartY;
  if(Math.abs(dx)<20&&Math.abs(dy)<20)return;
  if(Math.abs(dx)>Math.abs(dy)){move(dx>0?'right':'left');}else{move(dy>0?'down':'up');}
},{passive:true});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
