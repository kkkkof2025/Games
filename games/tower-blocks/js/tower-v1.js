(function(g){function mk(){
var canvas,ctx,sHud,sSts;
var W=480,H=600;
var movingBlock,placedBlocks,score,height,state,raf,dir;
var SPEED=3,CUT_LINE=120;
function mt(o){canvas=o.canvas;ctx=canvas.getContext('2d');sHud=o.setHud;sSts=o.setStatus;rs();dr();sSts('在最佳位置按空格切割积木！');}
function rs(){
  placedBlocks=[];score=0;height=0;state='moving';
  var bw=160;placedBlocks.push({x:(W-bw)/2,y:H-40,w:bw,h:30,col:'#3b82f6'});
  spawnBlock();upH();
}
function spawnBlock(){
  var bw=160- height*2;bw=Math.max(40,bw);
  var bh=30;dir=Math.random()>0.5?1:-1;
  var bx=dir>0?-bw:W;
  movingBlock={x:bx,y:H-40-(placedBlocks.length+1)*35,w:bw,h:bh,col:'hsl('+(placedBlocks.length*30+180)%360+',70%,60%)'};
}
function upH(){sHud({score:score,lives:0,level:placedBlocks.length-1,state:state==='moving'?'移动中':state==='cutting'?'切割中':'结束'});}
function upd(){
  if(state==='moving'){
    movingBlock.x+=dir*SPEED;
    if(dir>0&&movingBlock.x>W||dir<0&&movingBlock.x+movingBlock.w<0){
      state='gameover';sSts('游戏结束！得分：'+score+' 高度：'+(placedBlocks.length-2)+'层');upH();
    }
  }
}
function dr(){
  ctx.fillStyle='#1a1a2e';ctx.fillRect(0,0,W,H);
  placedBlocks.forEach(function(b){
    ctx.fillStyle=b.col;ctx.shadowColor=b.col;ctx.shadowBlur=8;
    ctx.fillRect(b.x,b.y,b.w,b.h);ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=1;ctx.strokeRect(b.x,b.y,b.w,b.h);
  });
  if(movingBlock){
    ctx.fillStyle=movingBlock.col;ctx.shadowColor=movingBlock.col;ctx.shadowBlur=10;
    ctx.fillRect(movingBlock.x,movingBlock.y,movingBlock.w,movingBlock.h);ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1;ctx.strokeRect(movingBlock.x,movingBlock.y,movingBlock.w,movingBlock.h);
  }
  ctx.fillStyle='rgba(255,0,0,0.3)';ctx.fillRect(CUT_LINE-2,0,4,H);
  ctx.fillStyle='rgba(0,255,0,0.3)';var top=placedBlocks[placedBlocks.length-1];
  ctx.fillRect(top.x-2,top.y,4,top.h);
  ctx.fillRect(top.x+top.w-2,top.y,4,top.h);
  ctx.fillStyle='#FFF';ctx.font='16px Chakra Petch,sans-serif';ctx.fillText('高度: '+(placedBlocks.length-2),10,25);
  ctx.fillText('得分: '+score,W-100,25);
  ctx.textAlign='center';ctx.font='14px Chakra Petch,sans-serif';
  ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText('红线=切割线 绿线=目标',W/2,H-10);
  ctx.textAlign='left';
  if(state==='gameover'){ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#EF4444';ctx.font='bold 40px Chakra Petch,sans-serif';ctx.textAlign='center';ctx.fillText('游戏结束',W/2,H/2-20);ctx.fillStyle='#FFF';ctx.font='24px Chakra Petch,sans-serif';ctx.fillText('得分：'+score,W/2,H/2+20);ctx.fillText('高度：'+(placedBlocks.length-2)+'层',W/2,H/2+50);ctx.textAlign='left';}
}
function gl(){upd();dr();raf=requestAnimationFrame(gl);}
window.addEventListener('keydown',function(e){
  if(e.key===' '&&(state==='moving'||state==='cutting')){
    if(state==='moving'){
      state='cutting';
      var top=placedBlocks[placedBlocks.length-1];
      var overlap=movingBlock.x<top.x+top.w&&movingBlock.x+movingBlock.w>top.x;
      if(overlap){
        var left=Math.max(movingBlock.x,top.x);
        var right=Math.min(movingBlock.x+movingBlock.w,top.x+top.w);
        var newW=right-left;
        if(newW<=0){state='gameover';sSts('游戏结束！得分：'+score);upH();return;}
        score+=Math.floor(newW);height++;
        placedBlocks.push({x:left,y:movingBlock.y,w:newW,h:movingBlock.h,col:movingBlock.col});
        movingBlock={x:left,y:movingBlock.y,w:newW,h:movingBlock.h,col:movingBlock.col};
        dir=Math.random()>0.5?1:-1;
        state='moving';
      }else{state='gameover';sSts('游戏结束！得分：'+score);upH();}
    }
    e.preventDefault();
  }
});
gl();
return{mount:mt,start:function(){if(state==='gameover')rs();},togglePause:function(){if(state==='moving')state='paused',sSts('暂停');else if(state==='paused')state='moving',sSts('继续');upH();},restart:function(){rs();},destroy:function(){if(raf)cancelAnimationFrame(raf);}};
}var R=window.TowerBlocks||{};R.GameRegistry=R.GameRegistry||[];R.GameRegistry.push({id:'tower-v1',name:'精准切割',desc:'移动积木，在最佳位置按空格切割叠放！',instructions:'空格键切割积木',create:mk});window.TowerBlocks=R;})(window);
