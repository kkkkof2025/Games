/**
 * Dominoes V2 - vs AI (Draw Game)
 */
(function createDominoesV2(global) {
  function createGame() {
    let canvas, ctx, w, h, setHud, setStatus, setInstruction;
    let playerHand, aiHand, boneyard, chain, leftEnd, rightEnd, isRun, gameOver, selected, score;
    function mount(opts) {
      canvas = opts.canvas; ctx = canvas.getContext('2d'); setHud = opts.setHud; setStatus = opts.setStatus; setInstruction = opts.setInstruction;
      w = canvas.width; h = canvas.height;
      reset(); draw(); setStatus('人机对战 - 无牌时从牌堆摸牌');
      canvas.addEventListener('click', onClick);
    }
    function generateSet() {
      const set = [];
      for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) set.push([a, b]);
      for (let i=set.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[set[i],set[j]]=[set[j],set[i]];}
      return set;
    }
    function reset() {
      const set = generateSet();
      playerHand = set.splice(0, 7); aiHand = set.splice(0, 7); boneyard = set;
      chain = []; leftEnd = -1; rightEnd = -1; isRun = false; gameOver = false; selected = null; score = 0;
      hud();
    }
    function hud() { setHud({ score: score, lives: boneyard.length, level: playerHand.length, state: gameOver?(score>0?'胜利':'失败'):(isRun?'进行中':'空闲') }); }
    function canPlay(tile) {
      if (chain.length===0) return true;
      return tile[0]===leftEnd||tile[1]===leftEnd||tile[0]===rightEnd||tile[1]===rightEnd;
    }
    function hasMove(hand) { return hand.some(t => canPlay(t)); }
    function drawTile(x, y, a, b, horiz, hl) {
      const tw=horiz?56:28,th=horiz?28:56;
      ctx.fillStyle=hl?'#f0e68c':'#f5f0e0'; ctx.strokeStyle='#5a4a3a'; ctx.lineWidth=2;
      ctx.fillRect(x,y,tw,th); ctx.strokeRect(x,y,tw,th);
      ctx.beginPath();
      if(horiz){ctx.moveTo(x+tw/2,y);ctx.lineTo(x+tw/2,y+th);}else{ctx.moveTo(x,y+th/2);ctx.lineTo(x+tw,y+th/2);}
      ctx.strokeStyle='#8a7a6a';ctx.lineWidth=1;ctx.stroke();
      const pos={0:[],1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.25,.25],[.75,.25],[.25,.5],[.75,.5],[.25,.75],[.75,.75]]};
      ctx.fillStyle='#2a1a0a';
      for (const v of [a,b]) {
        const ox2=horiz?(v===a?x+1:x+29):x+1, oy2=horiz?y+1:(v===a?y+1:y+29);
        for (const [px,py] of (pos[v]||[])) ctx.beginPath();ctx.arc(ox2+px*26,oy2+py*26,2.2,0,Math.PI*2);ctx.fill();
      }
    }
    function draw() {
      ctx.fillStyle='#1a2a3a'; ctx.fillRect(0,0,w,h);
      ctx.font='14px Barlow'; ctx.fillStyle='#7090a0'; ctx.textAlign='center';
      ctx.fillText('牌链 ('+chain.length+'张) | 牌堆:'+boneyard.length, w/2, 50);
      if (chain.length>0) {
        const startX=Math.max(20,w/2-Math.min(chain.length,16)*22);
        for (let i=0;i<Math.min(chain.length,16);i++) drawTile(startX+i*44,60,chain[i][0],chain[i][1],true,false);
      } else { ctx.fillStyle='#555';ctx.font='16px Barlow';ctx.fillText('空',w/2,80); }
      ctx.font='14px Barlow'; ctx.fillStyle='#7090a0';
      ctx.fillText('你的手牌',w/2,h-80);
      for (let i=0;i<playerHand.length;i++) {
        const isSel=selected&&selected===i;
        drawTile(20+i*44,h-70,playerHand[i][0],playerHand[i][1],true,isSel);
      }
      ctx.fillText('AI手牌 ('+aiHand.length+'张)',w/2,140);
      for (let i=0;i<aiHand.length;i++) drawTile(20+i*44,150,0,0,true,false);
      ctx.font='bold 14px Chakra Petch'; ctx.fillStyle='#fff';
      ctx.fillText('左端:'+(leftEnd>=0?leftEnd:'-')+'  右端:'+(rightEnd>=0?rightEnd:'-'),w/2,200);
    }
    function onClick(e) {
      if (!isRun||gameOver) return;
      const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
      const mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
      for (let i=0;i<playerHand.length;i++) {
        const tx=20+i*44,ty=h-70;
        if(mx>=tx&&mx<=tx+56&&my>=ty&&my<=ty+28) {
          const tile=playerHand[i];
          if(!canPlay(tile)){setStatus('无法出这张牌');return;}
          if(selected===i){placePlayer(i);selected=null;}else{selected=i;setStatus('再次点击确认出牌');}
          draw(); return;
        }
      }
      // Click boneyard
      if (!hasMove(playerHand) && boneyard.length > 0) {
        playerHand.push(boneyard.pop()); setStatus('摸了一张牌'); hud(); draw();
      }
    }
    function placePlayer(i) {
      const tile=playerHand.splice(i,1)[0]; addToChain(tile);
      if(playerHand.length===0){gameOver=true;score=aiHand.reduce((s,t)=>s+t[0]+t[1],0);const b=parseInt(localStorage.getItem('best-dominoes-v2')||0);if(score>b)localStorage.setItem('best-dominoes-v2',score);setStatus('你赢了！得分:'+score);}
      else setTimeout(aiTurn,500);
      hud();draw();
    }
    function addToChain(tile) {
      if(chain.length===0){chain.push([tile[0],tile[1]]);leftEnd=tile[0];rightEnd=tile[1];}
      else if(tile[1]===leftEnd){chain.unshift([tile[0],tile[1]]);leftEnd=tile[0];}
      else if(tile[0]===leftEnd){chain.unshift([tile[1],tile[0]]);leftEnd=tile[1];}
      else if(tile[0]===rightEnd){chain.push([tile[0],tile[1]]);rightEnd=tile[1];}
      else{chain.push([tile[1],tile[0]]);rightEnd=tile[0];}
    }
    function aiTurn() {
      while(!hasMove(aiHand)&&boneyard.length>0) aiHand.push(boneyard.pop());
      const playable=aiHand.filter(t=>canPlay(t));
      if(playable.length>0){
        const idx=aiHand.indexOf(playable[0]);
        const tile=aiHand.splice(idx,1)[0]; addToChain(tile);
        if(aiHand.length===0){gameOver=true;setStatus('AI赢了！');}
        else setStatus('AI出牌了');
      } else setStatus('AI无牌可出');
      hud();draw();
    }
    function start(){reset();isRun=true;setStatus('你先手！');hud();draw();}
    function togglePause(){}
    function restart(){reset();draw();setStatus('新局！');}
    function destroy(){canvas.removeEventListener('click',onClick);}
    return{mount,start,togglePause,restart,destroy};
  }
  global.TTTArcade=global.TTTArcade||{}; global.TTTArcade.createDominoesV2=createGame;
})(window);
