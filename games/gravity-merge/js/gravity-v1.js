(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=500,H=500;var CELL=100,GRID=4;
var board,score,state,raf;var gravDir='down';
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('方向键翻转引力，相同数字合并！');}
function rs(){board=[];for(var i=0;i<GRID*GRID;i++)board.push(Math.random()<0.8?2:4);score=0;state='playing';gravDir='down';upH();}
function upH(){sHud({score:score,lives:0,level:1,state:state==='playing'?'进行中':'结束'});}
function applyGravity(){
  var moved=false;
  for(var i=0;i<4;i++){
    var col=[];for(var r=0;r<GRID;r++)col.push(board[r*GRID+i]);
    var orig=col.slice();
    if(gravDir==='down')col.reverse();
    var merged=[];var skip=false;
    for(var j=0;j<col.length;j++){
      if(skip){skip=false;continue;}
      if(j<col.length-1&&col[j]===col[j+1]&&col[j]!==0){merged.push(col[j]*2);score+=col[j]*2;skip=true;}
      else merged.push(col[j]);
    }
    while(merged.length<GRID)merged.push(0);
    if(gravDir==='down')merged.reverse();
    for(var r=0;r<GRID;r++){if(board[r*GRID+i]!==merged[r])moved=true;board[r*GRID+i]=merged[r];}
  }
  return moved;
}
function addTile(){
  var empty=[];board.forEach(function(v,i){if(v===0)empty.push(i);});
  if(empty.length===0)return false;
  var idx=empty[Math.floor(Math.random()*empty.length)];
  board[idx]=Math.random()<0.9?2:4;return true;
}
function canMove(){return board.some(function(v){return v===0;});}
function upd(){
  if(state!=='playing')return;
  if(!canMove()){state='over';sSts('游戏结束！得分：'+score);upH();}
}
function dr(){
  ctx.fillStyle='#0a1628';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#1a3a5e';ctx.lineWidth=2;
  for(var i=0;i<=GRID;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,H);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(W,i*CELL);ctx.stroke();}
  var colors={2:'#3b82f6',4:'#22c55e',8:'#f59e0b',16:'#ef4444',32:'#8b5cf6',64:'#ec4899',128:'#06b6d4',256:'#84cc16',512:'#f97316',1024:'#14b8a6',2048:'#eab308'};
  board.forEach(function(v,i){
    var x=(i%GRID)*CELL,y=Math.floor(i/GRID)*CELL;
    if(v>0){
      ctx.fillStyle=colors[v]||'#6b7280';ctx.shadowColor=colors[v]||'#6b7280';ctx.shadowBlur=8;
      ctx.fillRect(x+3,y+3,CELL-6,CELL-6);ctx.shadowBlur=0;
      ctx.fillStyle='#FFF';ctx.font='bold '+(v>=1000?'24':v>=100?'28':'32')+'px Chakra Petch,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(v,x+CELL/2,y+CELL/2);
    }
  });
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W/2-60,10,120,30);
  ctx.fillStyle='#FFF';ctx.font='16px Chakra Petch,sans-serif';ctx.textAlign='center';ctx.fillText('引力:'+({up:'上',down:'下',left:'左',right:'右'})[gravDir],W/2,30);
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  if(state==='over'){ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#EF4444';ctx.font='bold 40px Chakra Petch,sans-serif';ctx.textAlign='center';ctx.fillText('游戏结束',W/2,H/2-20);ctx.fillStyle='#FFF';ctx.font='24px Chakra Petch,sans-serif';ctx.fillText('得分：'+score,W/2,H/2+20);ctx.textAlign='left';}
}
function gl(){upd();dr();raf=requestAnimationFrame(gl);}
window.addEventListener('keydown',function(e){
  if(state!=='playing')return;
  var keyDir=null;
  if(e.key==='ArrowUp')keyDir='up';
  else if(e.key==='ArrowDown')keyDir='down';
  else if(e.key==='ArrowLeft')keyDir='left';
  else if(e.key==='ArrowRight')keyDir='right';
  if(keyDir&&keyDir!==gravDir){gravDir=keyDir;if(applyGravity())addTile();}
  e.preventDefault();
});
gl();
return{mount:mt,start:function(){if(state==='over')rs();},togglePause:function(){if(state==='playing')state='paused',sSts('暂停');else if(state==='paused')state='playing',sSts('继续');upH();},restart:function(){rs();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.GravMerge||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'gravity-v1',name:'单向合并',desc:'按方向键翻转引力方向，数字滑动合并！',instructions:'方向键翻转引力方向',create:mk});window.GravMerge=R;})(window);
