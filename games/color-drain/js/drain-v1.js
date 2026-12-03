/**
 * Color Drain V1 - Classic
 * 经典消除：点击同色块消除，相连越多分越高
 */
(function(g){const COLORS=['#ff4444','#44ff44','#4444ff','#ffff44','#ff44ff','#44ffff'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,level=1,grid=[],cellSize=0,cols=12,rows=8;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;cellSize=w/cols;reset();draw();setStatus('点击同色方块消除！相连越多分越高');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;initGrid();update();}
function initGrid(){grid=[];for(let y=0;y<rows;y++){grid[y]=[];for(let x=0;x<cols;x++){grid[y][x]=Math.floor(Math.random()*COLORS.length);}}}
function update(){const remaining=countRemaining();setHud({score,level,level:remaining,state:running?'游戏中':'空闲'});}
function countRemaining(){let c=0;grid.forEach(row=>row.forEach(cell=>{if(cell>=0)c++;}));return c;}
function draw(){ctx.fillStyle='#1a1020';ctx.fillRect(0,0,w,h);
const offsetX=(w-cols*cellSize)/2;const offsetY=(h-rows*cellSize)/2;
for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){if(grid[y][x]>=0){ctx.fillStyle=COLORS[grid[y][x]];ctx.fillRect(offsetX+x*cellSize+1,offsetY+y*cellSize+1,cellSize-2,cellSize-2);}}}
ctx.font='bold 20px Chakra Petch';ctx.fillStyle='#f0e6ff';ctx.textAlign='right';ctx.fillText('剩余: '+countRemaining(),w-20,30);}
function floodFill(x,y,color,visited){if(x<0||x>=cols||y<0||y>=rows)return[];if(visited[y][x]||grid[y][x]!==color||grid[y][x]<0)return[];visited[y][x]=true;let cells=[{x,y}];cells=cells.concat(floodFill(x+1,y,color,visited));cells=cells.concat(floodFill(x-1,y,color,visited));cells=cells.concat(floodFill(x,y+1,color,visited));cells=cells.concat(floodFill(x,y-1,color,visited));return cells;}
function onClick(e){if(!running)return;const rect=cv.getBoundingClientRect();const sx=cv.width/rect.width;const sy=cv.height/rect.height;const mx=(e.clientX-rect.left)*sx;const my=(e.clientY-rect.top)*sy;const offsetX=(w-cols*cellSize)/2;const offsetY=(h-rows*cellSize)/2;const gx=Math.floor((mx-offsetX)/cellSize);const gy=Math.floor((my-offsetY)/cellSize);if(gx<0||gx>=cols||gy<0||gy>=rows)return;const color=grid[gy][gx];if(color<0)return;const visited=[];for(let y=0;y<rows;y++)visited[y]=[];const cells=floodFill(gx,gy,color,visited);if(cells.length>=2){score+=cells.length*cells.length;cells.forEach(c=>grid[c.y][c.x]=-1);applyGravity();update();draw();if(countRemaining()===0)nextLevel();}}
function applyGravity(){for(let x=0;x<cols;x++){let empty=[];for(let y=rows-1;y>=0;y--){if(grid[y][x]<0){empty.push(y);}else if(empty.length>0){const newY=empty.shift();grid[newY][x]=grid[y][x];grid[y][x]=-1;empty.push(y);}}}}
function nextLevel(){level++;initGrid();update();setStatus('进入第 '+level+' 关！');}
function start(){if(running)return;reset();running=true;update();setStatus('开始！点击消除同色方块');}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.DrainArcade=g.DrainArcade||{};g.DrainArcade.createDrainV1=create;})(window);
