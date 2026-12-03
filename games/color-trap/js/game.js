(function(){
var canvas=document.getElementById('game');
var ctx=canvas.getContext('2d');
var W,H;
var livesEl=document.getElementById('lives');
var timerEl=document.getElementById('timer');
var scoreEl=document.getElementById('score');
var menuEl=document.getElementById('menu');
var goEl=document.getElementById('gameover');
var scoreDisp=document.getElementById('score-display');
var bestDisp=document.getElementById('best-score');

function resize(){var r=canvas.parentElement;W=canvas.width=r.offsetWidth;H=canvas.height=r.offsetHeight}
window.addEventListener('resize',resize);

var COLORS=[
  {name:'红',key:'r',hex:'#e74c3c'},
  {name:'绿',key:'g',hex:'#2ecc71'},
  {name:'蓝',key:'b',hex:'#3498db'},
  {name:'黄',key:'y',hex:'#f1c40f'}
];

var version=1,score=0,lives=3,state='menu',bestKey='best-color-trap';
var wordIndex=0,colorIndex=0,word='',bgColor='',questionTimer=0,timeLimit=0;
var showingResult=false,resultTimer=0;
var lastV=1;

function startGame(v){
  lastV=v;version=v;score=0;lives=3;
  showingResult=false;resultTimer=0;
  nextQuestion();
  state='playing';
  menuEl.style.display='none';goEl.style.display='none';
  updateUI();
}

function showMenu(){state='menu';menuEl.style.display='flex';goEl.style.display='none'}

function nextQuestion(){
  wordIndex=Math.floor(Math.random()*COLORS.length);
  do{colorIndex=Math.floor(Math.random()*COLORS.length);}while(colorIndex===wordIndex&&Math.random()<0.5);
  word=COLORS[wordIndex].name;
  bgColor=COLORS[colorIndex];
  questionTimer=0;
  timeLimit=version===1?0:1.5;
  showingResult=false;
}

function updateUI(){
  livesEl.textContent=lives>0?('❤️'.repeat(lives)):'💔';
  scoreEl.textContent=score;
  if(version===2)timerEl.textContent='⏱'+timeLimit.toFixed(1)+'s';
  else timerEl.textContent='';
}

function update(){
  if(state!=='playing')return;
  if(showingResult){
    resultTimer++;
    if(resultTimer>30){showingResult=false;nextQuestion();}
    return;
  }
  if(timeLimit>0){
    questionTimer+=1/60;
    if(questionTimer>=timeLimit){
      lives--;updateUI();showingResult=true;resultTimer=0;
      if(lives<=0){gameOver();return;}
    }
  }
}

function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#1a1a2e';ctx.fillRect(0,0,W,H);
  if(state==='menu')return;

  if(showingResult){
    ctx.fillStyle=bgColor.hex;
    ctx.fillRect(W/2-120,H/2-60,240,120);
    ctx.fillStyle='#fff';ctx.font='bold 32px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(lives>0?'✗':'游戏结束',W/2,H/2);
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    return;
  }

  // background color
  ctx.fillStyle=bgColor.hex;
  ctx.fillRect(W/2-140,H/2-60,280,120);

  // word (in a different color)
  var wordColorObj=COLORS[wordIndex];
  ctx.fillStyle=wordColorObj.hex;
  ctx.font='bold 52px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(word,W/2,H/2);

  // timer bar for V2
  if(timeLimit>0){
    var pct=1-questionTimer/timeLimit;
    ctx.fillStyle='rgba(255,255,255,0.3)';
    ctx.fillRect(W/2-140,H/2+65,280,8);
    ctx.fillStyle='#fff';
    ctx.fillRect(W/2-140,H/2+65,280*pct,8);
  }

  // key hint
  ctx.fillStyle='rgba(255,255,255,0.6)';
  ctx.font='14px Microsoft YaHei';ctx.textAlign='center';
  ctx.fillText('按背景色: '+bgColor.key.toUpperCase()+'('+bgColor.name+')',W/2,H/2+95);
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
}

function gameOver(){
  state='over';
  var best=parseInt(localStorage.getItem(bestKey)||'0');
  if(score>best)localStorage.setItem(bestKey,score);
  scoreDisp.textContent=score;
  bestDisp.textContent='最高分: '+(score>best?score:best);
  goEl.style.display='flex';
}

document.addEventListener('keydown',function(e){
  if(state!=='playing')return;
  if(showingResult)return;
  var k=e.key.toLowerCase();
  if(['r','g','b','y'].indexOf(k)>=0){
    if(k===bgColor.key){
      score+=10;
      showingResult=true;resultTimer=0;
    }else{
      lives--;showingResult=true;resultTimer=0;
      if(lives<=0){gameOver();return;}
    }
    updateUI();
  }
});

window.startGame=startGame;
window.showMenu=showMenu;
window.lastV=1;
var _sg=startGame;
window.startGame=function(v){window.lastV=v;_sg(v);};

function loop(){resize();update();render();requestAnimationFrame(loop);}
resize();requestAnimationFrame(loop);
})();
