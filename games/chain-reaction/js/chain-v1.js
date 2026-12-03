(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=600,H=500;var CELL=30;
var orbs=[],ripples=[],score,totalOrbs,placed,state,raf,phase;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('放置能量球，按空格引爆链式反应！');}
function rs(){orbs=[];ripples=[];score=0;phase='place';placed=0;totalOrbs=15;upH();}
function upH(){sHud({score:score,lives:0,level:totalOrbs-placed,state:phase==='place'?'放置中('+placed+'/'+totalOrbs+')':phase==='react'?'连锁中':'结束'});}
function upd(){
  if(phase!=='react')return;
  ripples.forEach(function(r){r.r+=3;r.life--;});
  ripples=ripples.filter(function(r){return r.life>0;});
  orbs.forEach(function(o){
    if(!o.exploded)return;
    ripples.forEach(function(r){
      var dx=o.x-r.x,dy=o.y-r.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<r.r&&d>r.r-10&&!o.chainTriggered){
        o.chainTriggered=true;o.threshold=1;o.curr++;
      }
    });
    if(o.curr>=o.threshold&&!o.exploding){
      o.exploding=true;o.radius=5;
    }
    if(o.exploding){
      o.radius+=4;o.alpha-=0.1;
      if(o.alpha<=0)o.dead=true;
    }
  });
  orbs=orbs.filter(function(o){return!o.dead;});
  var exploded=orbs.filter(function(o){return o.exploded;});
  var allDone=orbs.every(function(o){return o.exploded||o.dead;});
  if(allDone||orbs.length===0){
    score+=exploded.length*10;phase='done';sSts('反应结束！得分：'+score+' 爆炸：'+exploded.length+'个');upH();
  }
}
function dr(){
  ctx.fillStyle='#0a0a1a';ctx.fillRect(0,0,W,H);
  orbs.forEach(function(o){
    if(o.exploding){
      ctx.globalAlpha=o.alpha;
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius,0,Math.PI*2);
      ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;
      ctx.globalAlpha=1;
    }else if(o.exploded){
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius*1.5,0,Math.PI*2);
      ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
    }else{
      ctx.beginPath();ctx.arc(o.x,o.y,o.radius,0,Math.PI*2);
      ctx.fillStyle=o.col;ctx.shadowColor=o.col;ctx.shadowBlur=o.radius>5?15:5;ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,0.6)';ctx.beginPath();ctx.arc(o.x-o.radius/3,o.y-o.radius/3,o.radius/3,0,Math.PI*2);ctx.fill();
    }
  });
  ripples.forEach(function(r){
    ctx.globalAlpha=r.life/30;ctx.strokeStyle=r.col;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  });
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W/2-120,10,240,28);
  ctx.fillStyle='#FFF';ctx.font='14px Chakra Petch,sans-serif';ctx.textAlign='center';
  ctx.fillText('放置:'+placed+'/'+totalOrbs+' | 空格引爆 | R重置',W/2,28);ctx.textAlign='left';
  if(phase==='done'){
    ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#22C55E';ctx.font='bold 40px Chakra Petch,sans-serif';ctx.textAlign='center';
    ctx.fillText('链式反应！',W/2,H/2-20);ctx.fillStyle='#FFF';ctx.font='24px Chakra Petch,sans-serif';
    ctx.fillText('得分：'+score+' 爆炸：'+orbs.filter(function(o){return o.exploded||o.exploding;}).length+'个',W/2,H/2+20);ctx.textAlign='left';
  }
}
function gl(){upd();dr();raf=requestAnimationFrame(gl);}
canvas&&canvas.addEventListener('click',function(e){
  if(phase!=='place'||placed>=totalOrbs)return;
  var rect=canvas.getBoundingClientRect();
  var mx=(e.clientX-rect.left)*(canvas.width/rect.width);
  var my=(e.clientY-rect.top)*(canvas.height/rect.height);
  orbs.push({x:mx,y:my,radius:8,curr:0,threshold:3,exploded:false,exploding:false,dead:false,alpha:1,col:'#22C55E',chainTriggered:false});
  placed++;upH();
});
window.addEventListener('keydown',function(e){
  if(e.key===' '&&phase==='place'&&placed>0){
    phase='react';
    orbs.forEach(function(o){o.curr++;});
    orbs.forEach(function(o){
      if(o.curr>=o.threshold&&!o.exploding){o.exploding=true;o.radius=5;}
    });
    orbs.filter(function(o){return o.curr>=o.threshold;}).forEach(function(o){
      ripples.push({x:o.x,y:o.y,r:o.radius*1.5,life:30,col:o.col});
    });
    upH();
  }
  if(e.key==='r'||e.key==='R'){rs();}
  e.preventDefault();
});
gl();
return{mount:mt,start:function(){if(phase==='done')rs();},togglePause:function(){},restart:function(){rs();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.ChainReact||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'chain-v1',name:'单色连锁',desc:'放置能量球，引爆触发连锁反应！策略性布局得分！',instructions:'点击放置球，空格引爆，R重置',create:mk});window.ChainReact=R;})(window);
