/**
 * Fifteen Puzzle V2 - 5x5
 */
(function createPuzzleV2(global) {
  const C={bg:'#1a1a2e',tile:'#ff7043',tileT:'#ffffff',empty:'#0a0a18',correct:'#4caf50',text:'#e0e0f0'};
  const SZ=5;
  function createGame(){
    let canvas,ctx,w,h,cs,ox,oy,tiles,emptyIdx,moves,isRun,setHud,setStatus;
    function mount(opts){canvas=opts.canvas;ctx=canvas.getContext('2d');setHud=opts.setHud;setStatus=opts.setStatus;w=canvas.width;h=canvas.height;cs=Math.min(w,h)*0.16;ox=(w-SZ*cs)/2;oy=(h-SZ*cs)/2;reset();draw();setStatus('5×5华容道 - 更大挑战！');canvas.addEventListener('click',onClick);}
    function reset(){tiles=[];for(let i=1;i<SZ*SZ;i++)tiles.push(i);tiles.push(0);emptyIdx=SZ*SZ-1;moves=0;isRun=false;hud();}
    function shuffle(){for(let i=0;i<400;i++){const nb=neighbors(emptyIdx),p=nb[Math.floor(Math.random()*nb.length)];tiles[emptyIdx]=tiles[p];tiles[p]=0;emptyIdx=p;}moves=0;}
    function neighbors(idx){const r=Math.floor(idx/SZ),c=idx%SZ,n=[];if(r>0)n.push(idx-SZ);if(r<SZ-1)n.push(idx+SZ);if(c>0)n.push(idx-1);if(c<SZ-1)n.push(idx+1);return n;}
    function solved(){for(let i=0;i<SZ*SZ-1;i++)if(tiles[i]!==i+1)return false;return true;}
    function hud(){setHud({score:moves,lives:SZ*SZ-1,level:2,state:isRun?'移动中':'空闲'});}
    function draw(){
      ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
      for(let i=0;i<SZ*SZ;i++){const r=Math.floor(i/SZ),c=i%SZ,tx=ox+c*cs,ty=oy+r*cs;
        if(tiles[i]===0){ctx.fillStyle=C.empty;ctx.fillRect(tx+1,ty+1,cs-2,cs-2);}
        else{const ic=tiles[i]===i+1;ctx.fillStyle=ic&&isRun?C.correct:C.tile;ctx.beginPath();ctx.roundRect(tx+1,ty+1,cs-2,cs-2,6);ctx.fill();ctx.font='bold '+(cs*0.35)+'px Chakra Petch';ctx.fillStyle=C.tileT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(tiles[i],tx+cs/2,ty+cs/2);}}
      ctx.font='bold 18px Chakra Petch';ctx.fillStyle=C.text;ctx.textAlign='center';ctx.fillText('步数: '+moves,w/2,oy-20);
    }
    function onClick(e){
      if(!isRun)return;const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;const x=(e.clientX-rect.left)*sx,y=(e.clientY-rect.top)*sy;const c=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(c<0||c>=SZ||r<0||r>=SZ)return;const idx=r*SZ+c;
      if(neighbors(emptyIdx).includes(idx)){tiles[emptyIdx]=tiles[idx];tiles[idx]=0;emptyIdx=idx;moves++;hud();draw();
        if(solved()){isRun=false;const b=parseInt(localStorage.getItem('best-puzzle-v2')||9999);if(moves<b)localStorage.setItem('best-puzzle-v2',moves);setStatus('恭喜！'+moves+'步完成5×5！');hud();}}
    }
    function start(){reset();shuffle();isRun=true;hud();draw();setStatus('5×5挑战开始！');}
    function togglePause(){}
    function restart(){reset();draw();setStatus('点击开始！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return {mount,start,togglePause,restart,destroy};
  }
  global.PuzzleArcade=global.PuzzleArcade||{};global.PuzzleArcade.createV2=createGame;
})(window);