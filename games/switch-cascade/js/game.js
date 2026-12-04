(function(){
var cv=document.getElementById('gc')||document.getElementById('gameCanvas');
var x=cv.getContext('2d');
cv.width=480;cv.height=520;
var W=cv.width,H=cv.height;
var scoreEl=document.getElementById('score')||{textContent:''};
var bestEl=document.getElementById('best')||{textContent:''};
var mode=1,score=0,run=false,switches=[],bulbs=[],wires=[];
var KC={};
function switchV(v){mode=v;startGame();}
window.switchV=switchV;
function startGame(){
  score=0;run=true;
  switches=[];bulbs=[];wires=[];
  switches.push({x:50,y:80,on:false,id:0});
  bulbs.push({x:W-80,y:80,on:false,id:0,power:false});
  wires=generateCircuit();
  scoreEl.textContent=0;bestEl.textContent=localStorage.getItem('best-switch-v'+mode)||'0';
  loop();
}
function generateCircuit(){
  var w2=[];
  if(mode===1){
    w2.push({from:switches[0],to:bulbs[0],active:false});
    w2.push({x1:switches[0].x+20,y1:switches[0].y,x2:bulbs[0].x+15,y2:bulbs[0].y});
  } else {
    switches.push({x:150,y:80,on:false,id:1});
    bulbs.push({x:W-150,y:80,on:false,id:1,power:false});
    w2.push({from:switches[0],to:bulbs[1],active:false});
    w2.push({from:switches[1],to:bulbs[0],active:false});
  }
  return w2;
}
function updatePower(){
  var w2=wires.filter(function(w){return w.from;});
  for(var b of bulbs)b.power=false;
  for(var w3 of w2){
    if(w3.from&&w3.from.on)w3.active=true;
    else w3.active=false;
  }
  // bulbs
  for(var w3 of w2){
    if(w3.active&&w3.to){w3.to.power=true;}
  }
  var allOn=bulbs.every(function(b){return b.power;});
  if(allOn&&run){score+=100;scoreEl.textContent=score;var best=parseInt(localStorage.getItem('best-switch-v'+mode)||'0');if(score>best){localStorage.setItem('best-switch-v'+mode,score);bestEl.textContent=score;}}
}
function loop(){if(!run)return;dr();requestAnimationFrame(loop);}
function dr(){
  x.fillStyle='#0a0a0a';x.fillRect(0,0,W,H);
  // switches
  for(var s of switches){
    x.fillStyle=s.on?'#2ecc71':'#555';
    x.fillRect(s.x,s.y,40,25);
    x.fillStyle='#fff';x.font='11px sans-serif';x.textAlign='center';
    x.fillText(s.on?'ON':'OFF',s.x+20,s.y+17);
    x.fillText('开关'+(s.id+1),s.x+20,s.y+40);
  }
  // bulbs
  for(var b of bulbs){
    x.fillStyle=b.power?'#f1c40f':'#333';
    if(b.power){x.shadowColor='#f1c40f';x.shadowBlur=20;}
    x.beginPath();x.arc(b.x+15,b.y+15,18,0,Math.PI*2);x.fill();
    x.shadowBlur=0;
    x.fillStyle='#fff';x.font='10px sans-serif';x.textAlign='center';x.fillText(b.power?'亮':'灭',b.x+15,b.y+19);
  }
  // wires
  x.strokeStyle='#444';x.lineWidth=3;
  for(var w3 of wires){
    if(w3.x1!==undefined){
      x.beginPath();x.moveTo(w3.x1,w3.y1);x.lineTo(w3.x2,w3.y2);x.stroke();
    } else if(w3.from&&w3.to){
      x.strokeStyle=w3.active?'#2ecc71':'#444';
      x.beginPath();x.moveTo(w3.from.x+20,w3.from.y+12);
      var mx=(w3.from.x+w3.to.x)/2+20;
      x.bezierCurveTo(mx,w3.from.y+12,mx,w3.to.y+15,w3.to.x+15,w3.to.y+15);
      x.stroke();
    }
  }
  x.fillStyle='rgba(0,0,0,0.5)';x.fillRect(0,0,W,28);
  x.fillStyle='#fff';x.font='13px sans-serif';x.textAlign='left';
  x.fillText('分数:'+score+' [点击开关切换]',10,18);
}
cv.addEventListener('click',function(e){
  var r=cv.getBoundingClientRect();
  var mx=e.clientX-r.left,my=e.clientY-r.top;
  for(var s of switches){
    if(mx>s.x&&mx<s.x+40&&my>s.y&&my<s.y+25){
      s.on=!s.on;updatePower();
    }
  }
});
startGame();
})();