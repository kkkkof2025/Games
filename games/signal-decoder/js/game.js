(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=480;cv.height=600;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var mode=1,score=0,level=1,sequence=[],playerSeq=[],run=false,showing=false;
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;level=1;sequence=[];playerSeq=[];run=true;
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-signal-v'+mode)||'0';
  nextLevel();
}
function nextLevel(){
  sequence=[];playerSeq=[];
  for(var i=0;i<level+2;i++){
    sequence.push(Math.floor(Math.random()*4));
  }
  showing=true;
  showSequence();
}
var si=0;
function showSequence(){
  if(si>=sequence.length){showing=false;si=0;return;}
  draw(sequence[si]);si++;
  setTimeout(showSequence,600);
}
function draw(highlight){
  x.fillStyle='#0a0a1a';x.fillRect(0,0,W,H);
  var waveTypes=[
    {name:'正弦波',fn:function(px,py,hi){return Math.sin(px*0.05)*40+py;}},
    {name:'方波',fn:function(px,py,hi){return Math.sin(px*0.05)>0?py-30:py+30;}},
    {name:'三角波',fn:function(px,py,hi){return py-Math.abs((px%40)-20)+15;}},
    {name:'噪声',fn:function(px,py,hi){return py+(Math.random()-0.5)*30;}}
  ];
  var cols=2;
  for(var i=0;i<4;i++){
    var cx=(i%cols)*W/cols+W/(cols*4);
    var cy=Math.floor(i/cols)*H/2+H/4;
    var wt=waveTypes[i];
    x.strokeStyle=highlight===i?'#ffd700':playerSeq.includes(i)?'#2ecc71':'#3498db';
    x.lineWidth=highlight===i?4:2;
    x.beginPath();
    for(var px=0;px<W/2;px++){
      var py2=wt.fn(px,cy,highlight===i);
      if(px===0)x.moveTo(cx-W/4+px,py2);else x.lineTo(cx-W/4+px,py2);
    }
    x.stroke();
    x.fillStyle='#aaa';x.font='11px sans-serif';x.textAlign='center';x.fillText(wt.name,cx,cy+55);
    x.fillStyle='#666';x.fillText(i+1+'',cx,cy+70);
  }
  x.fillStyle='rgba(0,0,0,0.5)';x.fillRect(0,0,W,30);
  x.fillStyle='#fff';x.font='13px sans-serif';x.textAlign='left';x.fillText('等级:'+level+' 正确:'+playerSeq.length+'/'+sequence.length+' 分数:'+score,10,20);
}
cv.addEventListener('click',function(e){
  if(showing||!run)return;
  var r=cv.getBoundingClientRect();
  var mx=e.clientX-r.left,my=e.clientY-r.top;
  var cols=2;
  var clicked=-1;
  for(var i=0;i<4;i++){
    var cx=(i%cols)*W/cols+W/(cols*4);
    var cy=Math.floor(i/cols)*H/2+H/4;
    if(Math.abs(mx-cx)<W/4&&Math.abs(my-cy)<50){clicked=i;break;}
  }
  if(clicked<0)return;
  playerSeq.push(clicked);
  var idx=playerSeq.length-1;
  if(sequence[idx]!==clicked){
    score=Math.max(0,score-10);scoreEl.textContent=score;
    playerSeq=[];showing=true;showSequence();return;
  }
  if(playerSeq.length===sequence.length){
    score+=level*20;scoreEl.textContent=score;
    var best=parseInt(localStorage.getItem('best-signal-v'+mode)||'0');if(score>best){localStorage.setItem('best-signal-v'+mode,score);bestEl.textContent=score;}
    level++;
    setTimeout(nextLevel,1000);
  }
});
startGame();
})();