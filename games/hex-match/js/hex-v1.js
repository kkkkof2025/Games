/**
 * Hex Match V1 - Rotation Match
 * 旋转匹配：点击六边形旋转，使相邻边颜色匹配
 */
(function(g){const COLORS=['#ff4444','#44ff44','#4444ff','#ffff44','#ff44ff'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,level=1,rotations=0,hexes=[],hexSize=50;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('点击六边形旋转，匹配相邻边颜色！');cv.addEventListener('click',onClick);}
function reset(){running=false;score=0;level=1;rotations=0;initHexes();update();}
function initHexes(){hexes=[];const cols=5,rows=4;const sx=w/2-(cols-1)*hexSize*1.8/2;const sy=h/2-(rows-1)*hexSize*1.6/2;for(let r=0;r<rows;r++){for(let c=0;c<cols;c++){const x=sx+c*hexSize*1.8+(r%2?hexSize*0.9:0);const y=sy+r*hexSize*1.6;const colors=[];for(let i=0;i<6;i++)colors.push(Math.floor(Math.random()*COLORS.length));hexes.push({x,y,colors,rotation:0});}}}
function update(){setHud({score,level,level:rotations,state:running?'匹配中':'空闲'});}
function drawHex(x,y,size,colors,rotation){const sides=6;ctx.beginPath();for(let i=0;i<sides;i++){const angle=(i*60+rotation-90)*Math.PI/180;const px=x+Math.cos(angle)*size;const py=y+Math.sin(angle)*size;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fillStyle='#1a1a2a';ctx.fill();ctx.strokeStyle='#333';ctx.lineWidth=1;ctx.stroke();
for(let i=0;i<sides;i++){const angle=(i*60+rotation-90)*Math.PI/180;const midAngle=((i+0.5)*60+rotation-90)*Math.PI/180;const mx=x+Math.cos(midAngle)*size*0.7;const my=y+Math.sin(midAngle)*size*0.7;ctx.beginPath();ctx.arc(mx,my,8,0,Math.PI*2);ctx.fillStyle=COLORS[colors[i]];ctx.fill();}}
function draw(){ctx.fillStyle='#101820';ctx.fillRect(0,0,w,h);hexes.forEach(h=>drawHex(h.x,h.y,hexSize,h.colors,h.rotation));ctx.font='bold 20px Chakra Petch';ctx.fillStyle='#e0e8f0';ctx.textAlign='right';ctx.fillText('关卡 '+level,w-20,30);}
function onClick(e){if(!running)return;const rect=cv.getBoundingClientRect();const mx=(e.clientX-rect.left)*cv.width/rect.width;const my=(e.clientY-rect.top)*cv.height/rect.height;
for(let h of hexes){if(Math.hypot(mx-h.x,my-h.y)<hexSize){h.rotation=(h.rotation+60)%360;rotations++;update();checkMatches();draw();break;}}}
function checkMatches(){let matched=0;hexes.forEach((h,i)=>{hexes.forEach((h2,j)=>{if(i>=j)return;const dx=h2.x-h.x,dy=h2.y-h.y;if(Math.hypot(dx,dy)<hexSize*2.2){const side1=Math.round((Math.atan2(dy,dx)*180/Math.PI+90-h.rotation)/60)%6;const side2=Math.round((Math.atan2(-dy,-dx)*180/Math.PI+90-h2.rotation)/60)%6;if(side1>=0&&side1<6&&side2>=0&&side2<6&&h.colors[side1]===h2.colors[side2])matched++;}});});
if(matched>=hexes.length/2){score+=100*level;level++;initHexes();setStatus('匹配成功！进入第 '+level+' 关');}}
function start(){if(running)return;reset();running=true;update();setStatus('点击旋转六边形！');}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){cv.removeEventListener('click',onClick);}
return{mount,start,togglePause,restart,destroy};}
g.HexArcade=g.HexArcade||{};g.HexArcade.createHexV1=create;})(window);
