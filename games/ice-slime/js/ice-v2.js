(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=800,H=500;
var CELL=25,cols=Math.floor(W/CELL),rows=Math.floor(H/CELL);
var grid,slimes,goal,moves,score,level,state,raf;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;W=canvas.width;H=canvas.height;cols=Math.floor(W/CELL);rows=Math.floor(H/CELL);rs();dr();sSts('点击融化冰块，三个史莱姆竞赛！');}
function rs(){
  grid=[];for(var r=0;r<rows;r++){grid.push([]);for(var c=0;c<cols;c++){var isWall=c===0||c===cols-1||r===0||r===rows-1||(r%4===0&&c%5===0&&Math.random()<0.3);grid[r].push(isWall?2:0);}}
  slimes=[{x:2,y:rows-2,col:'#A3E635',won:false},{x:2,y:rows-4,col:'#60A5FA',won:false},{x:4,y:rows-2,col:'#F472B6',won:false}];
  goal={x:cols-3,y:2};
  moves=0;score=0;level=1;state='playing';upH();
}
function upH(){sHud({score:score,lives:0,level:level,state:state==='playing'?'竞赛中':'结束'});}
function findPath(sx,sy,gx,gy){
  var q=[[sx,sy]];var vis={};vis[[sx,sy]]=true;var par={};
  while(q.length>0){
    var cur=q.shift();
    if(cur[0]===gx&&cur[1]===gy){
      var path=[];var c=cur;while(c){path.unshift(c);c=par[[c[0],c[1]]];}return path;
    }
    var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(var d=0;d<4;d++){
      var nx=cur[0]+dirs[d][0],ny=cur[1]+dirs[d][1];
      if(nx>=0&&nx<cols&&ny>=0&&ny<rows&&grid[ny][nx]!==2&&!vis[[nx,ny]]){
        vis[[nx,ny]]=true;q.push([nx,ny]);par[[nx,ny]]=cur;
      }
    }
  }
  return [];
}
function upd(){
  if(state!=='playing')return;
  slimes.forEach(function(s){
    if(s.won)return;
    var path=findPath(s.x,s.y,goal.x,goal.y);
    if(path.length>1){
      s.x=path[1][0];s.y=path[1][1];
      if(s.x===goal.x&&s.y===goal.y){s.won=true;}
    }
  });
  var won=slimes.filter(function(s){return s.won;});
  if(won.length>0){
    score+=500+won[0].col===slimes[0].col?200:0;
    slimes.forEach(function(s){s.won=false;s.x=2+Math.random()*3|0;s.y=rows-2-Math.random()*3|0;});
    state='idle';sSts('第'+level+'轮！按"开始"继续');level++;upH();
  }
}
function dr(){
  ctx.fillStyle='#0a1628';ctx.fillRect(0,0,W,H);
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
    var x=c*CELL,y=r*CELL;
    if(grid[r][c]===0){ctx.fillStyle='#1a3a5e';ctx.fillRect(x+1,y+1,CELL-2,CELL-2);}
    else if(grid[r][c]===1){ctx.fillStyle='#4a90d9';ctx.fillRect(x+1,y+1,CELL-2,CELL-2);}
    else {ctx.fillStyle='#2a4a6a';ctx.fillRect(x+1,y+1,CELL-2,CELL-2);}
  }
  ctx.fillStyle='#22C55E';ctx.shadowColor='#22C55E';ctx.shadowBlur=15;ctx.beginPath();ctx.arc(goal.x*CELL+CELL/2,goal.y*CELL+CELL/2,12,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  slimes.forEach(function(s){
    ctx.fillStyle=s.col;ctx.shadowColor=s.col;ctx.shadowBlur=15;ctx.beginPath();ctx.arc(s.x*CELL+CELL/2,s.y*CELL+CELL/2,10,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#000';ctx.beginPath();ctx.arc(s.x*CELL+CELL/2-3,s.y*CELL+CELL/2-3,2,0,Math.PI*2);ctx.arc(s.x*CELL+CELL/2+3,s.y*CELL+CELL/2-3,2,0,Math.PI*2);ctx.fill();
  });
}
function gl(){upd();dr();raf=requestAnimationFrame(gl);}
canvas&&canvas.addEventListener('click',function(e){
  if(state!=='playing')return;
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  var c=Math.floor(mx/CELL),r=Math.floor(my/CELL);
  if(c>=0&&c<cols&&r>=0&&r<rows&&grid[r][c]===1){grid[r][c]=0;moves++;}
});
gl();
return{mount:mt,start:function(){if(state==='idle'){state='playing';}},togglePause:function(){if(state==='playing')state='paused',sSts('暂停');else if(state==='paused')state='playing',sSts('继续');upH();},restart:function(){rs();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.IceSlime||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'ice-v2',name:'三球竞赛',desc:'三个史莱姆同时竞赛，看谁先到目标！',instructions:'点击冰块融化，三个史莱姆自动寻路',create:mk});window.IceSlime=R;})(window);
