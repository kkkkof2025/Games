(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=600,H=600;var cx=W/2,cy=H/2;
var lines=[],curColor='#22C55E',isDrawing=false,lastPt=null;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('四象限镜像作画，画出对称图案！');}
function rs(){lines=[];curColor='#22C55E';lastPt=null;upH();}
function upH(){sHud({score:lines.length,lives:0,level:1,state:'创作中'});}
function mirrorPt(px,py){
  var qx=px<cx?1:-1,qy=py<cy?1:-1;
  var lx=px<cx?px:cx-(px-cx),ly=py<cy?py:cy-(py-cy);
  return[{x:px,y:py},{x:px<cx?W-px:px,y:py},{x:px,y:H-py},{x:W-px,y:H-py},{x:cx+(cy-py)*qx,y:cy+(px-cx)*qy}];
}
function drawLine(p1,p2,col){
  var pts=mirrorPt(p1.x,p1.y);
  pts.forEach(function(p){
    var mp=mirrorPt(p2.x,p2.y)[0];
    ctx.strokeStyle=col;ctx.lineWidth=2;ctx.shadowColor=col;ctx.shadowBlur=4;
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mp.x,mp.y);ctx.stroke();
    ctx.shadowBlur=0;
  });
}
function drawPoint(p,col){
  var pts=mirrorPt(p.x,p.y);
  pts.forEach(function(pt){
    ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=6;
    ctx.beginPath();ctx.arc(pt.x,pt.y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  });
}
function dr(){
  ctx.fillStyle='#0a0a1a';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(100,100,150,0.2)';ctx.lineWidth=1;
  [cx,W/4,3*W/4].forEach(function(x){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();});
  [cy,H/4,3*H/4].forEach(function(y){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();});
  lines.forEach(function(l){drawLine(l.p1,l.p2,l.col);});
  var colors=['#22C55E','#3B82F6','#EF4444','#F59E0B','#8B5CF6','#EC4899','#06B6D4','#EAB308'];
  for(var i=0;i<colors.length;i++){
    var bx=20+i*36,by=H-35;
    ctx.fillStyle=colors[i];ctx.shadowColor=colors[i];ctx.shadowBlur=curColor===colors[i]?10:0;
    ctx.beginPath();ctx.arc(bx+12,by+12,12,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W/2-90,10,180,28);
  ctx.fillStyle='#FFF';ctx.font='14px Chakra Petch,sans-serif';ctx.textAlign='center';
  ctx.fillText('五重镜像 | 点击颜色',W/2,28);ctx.textAlign='left';
}
canvas&&canvas.addEventListener('mousedown',function(e){
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  var colors=['#22C55E','#3B82F6','#EF4444','#F59E0B','#8B5CF6','#EC4899','#06B6D4','#EAB308'];
  for(var i=0;i<colors.length;i++){
    var bx=20+i*36,by=H-35;
    if(Math.abs(mx-(bx+12))<14&&Math.abs(my-(by+12))<14){curColor=colors[i];return;}
  }
  isDrawing=true;lastPt={x:mx,y:my};drawPoint(lastPt,curColor);
});
canvas&&canvas.addEventListener('mousemove',function(e){
  if(!isDrawing||!lastPt)return;
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  drawLine(lastPt,{x:mx,y:my},curColor);
  lines.push({p1:lastPt,p2:{x:mx,y:my},col:curColor});lastPt={x:mx,y:my};upH();
});
window.addEventListener('mouseup',function(){isDrawing=false;lastPt=null;});
function gl(){dr();raf=requestAnimationFrame(gl);}
gl();
return{mount:mt,start:function(){},togglePause:function(){},restart:function(){rs();dr();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.MirrorDraw||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'mirror-v2',name:'四象限镜像',desc:'画线在四个象限同步镜像，还有旋转对称！',instructions:'鼠标拖动画线，点击下方换颜色',create:mk});window.MirrorDraw=R;})(window);
