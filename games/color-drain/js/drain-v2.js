/**
 * Color Drain V2 - Chain Mode
 * 链式消除：消除会触发连锁反应
 */
(function(g){const COLORS=['#ff6600','#00ff88','#0088ff','#ff00aa','#aaaa00'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,level=1,combo=0,grid=[],cellSize=0,cols=14,rows=9;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;cellSize=w/cols;reset();draw();setStatus('链式消除！一次消除引发连锁反应');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;combo=0;initGrid();update();}
function initGrid(){grid=[];for(let y=0;y<rows;y++){grid[y]=[];for(let x=0;x<cols;x++){grid[y][x]=Math.floor(Math.random()*COLORS.length);}}}
function update(){setHud({score,level,level:combo,state:running?'连击x'+combo:'空闲'});}
function draw(){ctx.fillStyle='#1a1020';ctx.fillRect(0,0,w,h);const offsetX=(w-cols*cellSize)/2;const offsetY=(h-rows*cellSize)/2;
for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){if(grid[y][x]>=0){ctx.fillStyle=COLORS[grid[y][x]];ctx.beginPath();ctx.arc(offsetX+x*cellSize+cellSize/2,offsetY+y*cellSize+cellSize/2,cellSize/2-3,0,Math.PI*2);ctx.fill();}}}
ctx.font='bold 20px Chakra Petch';ctx.fillStyle='#f0e6ff';ctx.textAlign='center';ctx.fillText('连击: '+combo,w/2,30);}
function floodFill(x,y,color,visited){if(x<0||x>=cols||y<0||y>=rows)return[];if(visited[y][x]||grid[y][x]!==color||grid[y][x]<0)return[];visited[y][x]=true;let cells=[{x,y}];cells=cells.concat(floodFill(x+1,y,color,visited));cells=cells.concat(floodFill(x-1,y,color,visited));cells=cells.concat(floodFill(x,y+1,color,visited));cells=cells.concat(floodFill(x,y-1,color,visited));return cells;}
function onClick(e){if(!running)return;const rect=cv.getBoundingClientRect();const sx=cv.width/rect.width;const sy=cv.height/rect.height;const mx=(e.clientX-rect.left)*sx;const my=(e.clientY-rect.top)*sy;const offsetX=(w-cols*cellSize)/2;const offsetY=(h-rows*cellSize)/2;const gx=Math.floor((mx-offsetX)/cellSize);const gy=Math.floor((my-offsetY)/cellSize);if(gx<0||gx>=cols||gy<0||gy>=rows)return;const color=grid[gy][gx];if(color<0)return;const visited=[];for(let y=0;y<rows;y++)visited[y]=[];const cells=floodFill(gx,gy,color,visited);if(cells.length>=2){combo++;score+=cells.length*cells.length*combo;cells.forEach(c=>grid[c.y][c.x]=-1);triggerChain(color);applyGravity();update();draw();}}
function triggerChain(color){let changed=true;while(changed){changed=false;for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){if(grid[y][x]>=0){let adjacentColors=new Set();[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].forEach(([ax,ay])=>{if(ax>=0&&ax<cols&&ay>=0&&ay<rows&&grid[ay][ax]===-1){adjacentColors.add(color);}});if(adjacentColors.size>0&&Math.random()<0.3){grid[y][x]=-1;changed=true;}}}}}}
function applyGravity(){for(let x=0;x<cols;x++){let empty=[];for(let y=rows-1;y>=0;y--){if(grid[y][x]<0){empty.push(y);}else if(empty.length>0){const newY=empty.shift();grid[newY][x]=grid[y][x];grid[y][x]=-1;empty.push(y);}}}}
function start(){if(running)return;reset();running=true;update();setStatus('开始！点击触发连锁');}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.DrainArcade=g.DrainArcade||{};g.DrainArcade.createDrainV2=create;})(window);
