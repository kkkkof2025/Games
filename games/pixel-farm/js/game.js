(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=520;cv.height=500;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score');
var bestEl=document.getElementById('best');
var mode=1,score=0,coins=100,run=false,grid=[],selected=null;
var CROPS=['🥕','🥬','🍅','🌽','🍓','🍆'];
var GROW_TIME=[5,8,12,15,20,25];
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;coins=mode===1?999:100;run=true;grid=[];
  for(var r=0;r<5;r++)for(var c=0;c<6;c++)grid.push({r,c,x:20+c*80,y:60+r*80,plant:null,water:0,grow:0,stage:0});
  scoreEl.textContent=mode===1?score:coins;bestEl.textContent=localStorage.getItem('best-pixel-farm-v'+mode)||'0';
  loop();
}
function loop(){if(!run)return;up();dr();requestAnimationFrame(loop);}
function up(){
  for(var g of grid){
    if(g.plant&&g.water>0){
      g.grow++;
      if(g.grow>=GROW_TIME[g.plant.type]){g.stage=2;g.grow=GROW_TIME[g.plant.type];}
      else if(g.grow>=GROW_TIME[g.plant.type]/2){g.stage=1;}
      g.water-=0.1;
      if(g.water<=0){g.water=0;g.plant=null;g.stage=0;g.grow=0;}
    }
  }
}
function dr(){
  x.fillStyle='#5d4037';x.fillRect(0,0,W,H);
  for(var g of grid){
    x.fillStyle=g.water>0?'#3e2723':'#8d6e63';
    x.fillRect(g.x,g.y,70,70);
    x.strokeStyle='#333';x.lineWidth=2;x.strokeRect(g.x,g.y,70,70);
    if(g.plant&&g.stage>0){
      var emoji=['🌱','🌿',CROPS[g.plant.type]][g.stage];
      x.font=(20+g.stage*5)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';
      x.fillText(emoji,g.x+35,g.y+35);
    }
    if(selected&&selected.r===g.r&&selected.c===g.c){
      x.strokeStyle='#ffd700';x.lineWidth=3;x.strokeRect(g.x,g.y,70,70);
    }
  }
  x.fillStyle='rgba(0,0,0,0.7)';x.fillRect(0,0,W,50);
  x.fillStyle='#fff';x.font='14px sans-serif';x.textAlign='left';
  var val=mode===1?'分数:'+score:'金币:'+coins;
  x.fillText(val+' | [点击]选地 [1-6]播种 [空格]浇水 [R]收获',10,30);
}
cv.addEventListener('click',function(e){
  var r=cv.getBoundingClientRect();
  var mx=e.clientX-r.left,my=e.clientY-r.top;
  for(var g of grid){
    if(mx>g.x&&mx<g.x+70&&my>g.y&&my<g.y+70){
      if(selected&&selected.r===g.r&&selected.c===g.c){
        // harvest
        if(g.stage===2){score+=g.plant.type*10+20;coins+=g.plant.type*5+5;g.plant=null;g.stage=0;g.grow=0;g.water=0;}
        selected=null;
      } else {
        selected=g;
      }
    }
  }
  scoreEl.textContent=mode===1?score:coins;
});
document.addEventListener('keydown',function(e){
  if(!selected)return;
  if(e.key>='1'&&e.key<='6'){
    var type=parseInt(e.key)-1;
    selected.plant={type:type};selected.stage=0;selected.grow=0;selected.water=3;
    if(mode===2)coins-=5;
    scoreEl.textContent=mode===1?score:coins;
  }
  if(e.key===' '){selected.water=Math.min(selected.water+5,10);}
  if(e.key==='r'||e.key==='R'){
    if(selected.stage===2){score+=selected.plant.type*10+20;coins+=selected.plant.type*5+5;selected.plant=null;selected.stage=0;selected.grow=0;selected.water=0;scoreEl.textContent=mode===1?score:coins;}
  }
});
startGame();
})();