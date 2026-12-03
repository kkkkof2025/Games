(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=600,H=600;var cx=W/2,cy=H/2;
var points=[],curColor='#22C55E',isDrawing=false;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('鼠标拖动画线，自动生成镜像！');}
function rs(){points=[];curColor='#22C55E';upH();}
function upH(){sHud({score:points.length,lives:0,level:1,state:'创作中'});}
function dr(){
  ctx.fillStyle='#0a0a1a';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(100,100,150,0.3)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx,H);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(W,cy);ctx.stroke();
  points.forEach(function(p){
    ctx.fillStyle=p.col;ctx.shadowColor=p.col;ctx.shadowBlur=6;
    ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(W-p.x,p.y,4,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(p.x,H-p.y,4,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(W-p.x,H-p.y,4,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
  });
  var colors=['#22C55E','#3B82F6','#EF4444','#F59E0B','#8B5CF6','#EC4899','#06B6D4','#EAB308'];
  for(var i=0;i<colors.length;i++){
    var bx=20+i*36,by=H-35;
    ctx.fillStyle=colors[i];ctx.shadowColor=colors[i];ctx.shadowBlur=curColor===colors[i]?10:0;
    ctx.beginPath();ctx.arc(bx+12,by+12,12,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W/2-80,10,160,28);
  ctx.fillStyle='#FFF';ctx.font='14px Chakra Petch,sans-serif';ctx.textAlign='center';
  ctx.fillText('点击颜色 | 鼠标拖动画线',W/2,28);ctx.textAlign='left';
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
  isDrawing=true;points.push({x:mx,y:my,col:curColor});
  upH();
});
canvas&&canvas.addEventListener('mousemove',function(e){
  if(!isDrawing)return;
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  var last=points[points.length-1];
  ctx.strokeStyle=curColor;ctx.lineWidth=2;ctx.shadowColor=curColor;ctx.shadowBlur=4;
  ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(mx,my);ctx.stroke();
  ctx.beginPath();ctx.moveTo(W-last.x,last.y);ctx.lineTo(W-mx,my);ctx.stroke();
  ctx.beginPath();ctx.moveTo(last.x,H-last.y);ctx.lineTo(mx,H-my);ctx.stroke();
  ctx.beginPath();ctx.moveTo(W-last.x,H-last.y);ctx.lineTo(W-mx,H-my);ctx.stroke();
  ctx.shadowBlur=0;
  points.push({x:mx,y:my,col:curColor});upH();
});
window.addEventListener('mouseup',function(){isDrawing=false;});
function gl(){dr();raf=requestAnimationFrame(gl);}
gl();
return{mount:mt,start:function(){},togglePause:function(){},restart:function(){rs();dr();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.MirrorDraw||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'mirror-v1',name:'双轴镜像',desc:'拖动鼠标画画，自动生成四重镜像！',instructions:'鼠标拖动画线，点击下方色块换颜色',create:mk});window.MirrorDraw=R;})(window);
