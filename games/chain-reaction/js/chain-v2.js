(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=600,H=500;
var orbs=[],ripples=[],score,totalOrbs,placed,state,raf,phase,curType;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('红球触发红线，蓝球触发蓝线，混合布局！');}
function rs(){orbs=[];ripples=[];score=0;phase='place';placed=0;totalOrbs=20;curType=0;upH();}
function upH(){sHud({score:score,lives:0,level:totalOrbs-placed,state:phase==='place'?'放置中('+placed+'/'+totalOrbs+')':phase==='react'?'连锁中':'结束'});}
function upd(){
  if(phase!=='react')return;
  ripples.forEach(function(r){r.r+=3;r.life--;});
  ripples=ripples.filter(function(r){return r.life>0;});
  orbs.forEach(function(o){
    if(o.exploding){
      o.radius+=4;o.alpha-=0.1;
      if(o.alpha<=0)o.dead=true;
    }
    if(!o.exploded&&!o.exploding)return;
    ripples.forEach(function(r){
      if(r.type!==o.type)return;
      var dx=o.x-r.x,dy=o.y-r.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<r.r&&d>r.r-12&&!o.chainTriggered){
        o.chainTriggered=true;o.curr++;
      }
    });
    if(o.curr>=o.threshold&&!o.exploding){
      o.exploding=true;o.radius=5;
      ripples.push({x:o.x,y:o.y,r:o.radius*1.5,life:30,col:o.col,type:o.type});
    }
  });
  orbs=orbs.filter(function(o){return!o.dead;});
  var allDone=orbs.every(function(o){return o.exploded||o.exploding||o.dead;});
  if(allDone||orbs.length===0){
    var exploded=orbs.filter(function(o){return o.exploded||o.exploding;});
    score+=exploded.length*15+orbs.filter(function(o){return o.type===0&&(o.exploded||o.exploding);}).length*5;
    phase='done';sSts('反应结束！得分：'+score+' 爆炸：'+exploded.length+'个');upH();
  }
}
function dr(){
  ctx.fillStyle='#0a0a1a';ctx.fillRect(0,0,W,H);
  orbs.forEach(function(o){
    if(o.exploding){
      ctx.globalAlpha=o.alpha;
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius,0,Math.PI*2);ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
    }else if(o.exploded){
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius*1.5,0,Math.PI*2);ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
    }else{
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius,0,Math.PI*2);ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=o.radius>5?15:5;ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,0.6)';ctx.beginPath();ctx.arc(o.x-o.radius/3,o.y-o.radius/3,o.radius/3,0,Math.PI*2);ctx.fill();
    }
  });
  ripples.forEach(function(r){
    ctx.globalAlpha=r.life/30;ctx.strokeStyle=r.col;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  });
  // Color selector
  [[0,'#22C55E'],[1,'#3B82F6']].forEach(function(p){
    var bx=p[0]===0?20:70,by=H-35;
    ctx.fillStyle=p[1];ctx.shadowColor=p[1];ctx.shadowBlur=curType===p[0]?15:0;
    ctx.beginPath();ctx.arc(bx+12,by+12,14,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,0.6)';ctx.beginPath();ctx.arc(bx+9,by+9,4,0,Math.PI*2);ctx.fill();
  });
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W/2-120,10,240,28);
  ctx.fillStyle='#FFF';ctx.font='14px Chakra Petch,sans-serif';ctx.textAlign='center';
  ctx.fillText('放置:'+placed+'/'+totalOrbs+' | 空格引爆',W/2,28);ctx.textAlign='left';
  if(phase==='done'){ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#22C55E';ctx.font='bold 40px Chakra Petch,sans-serif';ctx.textAlign='center';ctx.fillText('链式反应！',W/2,H/2-20);ctx.fillStyle='#FFF';ctx.font='24px Chakra Petch,sans-serif';ctx.fillText('得分：'+score,W/2,H/2+20);ctx.textAlign='left';}
}
function gl(){upd();dr();raf=requestAnimationFrame(gl);}
canvas&&canvas.addEventListener('click',function(e){
  if(phase!=='place'||placed>=totalOrbs)return;
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  var bx1=20,bx2=70,by=H-35;
  if(Math.abs(mx-(bx1+12))<20&&Math.abs(my-(by+12))<20){curType=0;return;}
  if(Math.abs(mx-(bx2+12))<20&&Math.abs(my-(by+12))<20){curType=1;return;}
  var col=curType===0?'#22C55E':'#3B82F6';
  orbs.push({x:mx,y:my,radius:9,curr:0,threshold:2+Math.floor(Math.random()*2),exploded:false,exploding:false,dead:false,alpha:1,col:col,type:curType,chainTriggered:false});
  placed++;upH();
});
window.addEventListener('keydown',function(e){
  if(e.key===' '&&phase==='place'&&placed>0){
    phase='react';
    orbs.forEach(function(o){o.curr++;});
    orbs.filter(function(o){return o.curr>=o.threshold;}).forEach(function(o){o.exploding=true;o.radius=5;ripples.push({x:o.x,y:o.y,r:o.radius*1.5,life:30,col:o.col,type:o.type});});
    upH();
  }
  if(e.key==='r'||e.key==='R'){rs();}
  e.preventDefault();
});
gl();
return{mount:mt,start:function(){if(phase==='done')rs();},togglePause:function(){},restart:function(){rs();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.ChainReact||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'chain-v2',name:'双色连锁',desc:'绿球触发绿线，蓝球触发蓝线，混合连锁更策略！',instructions:'点击放置球，空格引爆，点击下方切换颜色',create:mk});window.ChainReact=R;})(window);
