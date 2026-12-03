/**
 * Hex Match V2 - Slide Match
 * 滑动匹配：滑动六边形到相邻位置
 */
(function(g){const COLORS=['#ff6644','#44ff88','#4488ff','#ffcc44','#ff44cc','#44ccff'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,level=1,moves=0,hexes=[],hexSize=45,selected=null;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('点击选中，再点击相邻位置交换！');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;moves=0;selected=null;initHexes();update();}
function initHexes(){hexes=[];const cols=6,rows=4;const sx=w/2-(cols-1)*hexSize*1.7/2;const sy=h/2-(rows-1)*hexSize*1.5/2;for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const x=sx+c*hexSize*1.7+(r%2?hexSize*0.85:0);const y=sy+r*hexSize*1.5;hexes.push({x,y,color:Math.floor(Math.random()*COLORS.length),row:r,col:c});}}}
function update(){setHud({score,level,level:moves,state:running?'滑动中':'空闲'});}
function draw(){ctx.fillStyle='#101820';ctx.fillRect(0,0,w,h);hexes.forEach(h=>{ctx.beginPath();for(let i=0;i<6;i++){const angle=(i*60-90)*Math.PI/180;const px=h.x+Math.cos(angle)*hexSize;const py=h.y+Math.sin(angle)*hexSize;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fillStyle=COLORS[h.color];ctx.fill();if(selected===h){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}});ctx.font='bold 20px Chakra Petch';ctx.fillStyle='#e0e8f0';ctx.textAlign='right';ctx.fillText('移动: '+moves,w-20,30);}
function onClick(e){if(!running)return;const rect=cv.getBoundingClientRect();const mx=(e.clientX-rect.left)*cv.width/rect.width;const my=(e.clientY-rect.top)*cv.height/rect.height;
let clicked=null;for(let h of hexes){if(Math.hypot(mx-h.x,my-h.y)<hexSize){clicked=h;break;}}
if(clicked){if(selected&&selected!==clicked){const dx=Math.abs(selected.x-clicked.x);const dy=Math.abs(selected.y-clicked.y);if(dx<hexSize*1.2&&dy<hexSize*1.2){const temp=selected.color;selected.color=clicked.color;clicked.color=temp;moves++;checkMatches();}}selected=clicked;update();draw();}}
function checkMatches(){let matched=[];hexes.forEach((h,i)=>{hexes.forEach((h2,j)=>{if(i>=j)return;if(h.color===h2.color&&Math.hypot(h.x-h2.x,h.y-h2.y)<hexSize*1.8)matched.push(i,j);});});if(matched.length>=4){score+=matched.length*10;level++;setStatus('匹配成功！+ '+matched.length*10+'分');}}
function start(){if(running)return;reset();running=true;update();draw();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.HexArcade=g.HexArcade||{};g.HexArcade.createHexV2=create;})(window);
