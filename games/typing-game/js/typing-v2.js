/**
 * Typing V2 - Sentence Mode
 * 句子模式：输入完整句子
 */
(function(g){const C={bg:'#0a1a0a',correct:'#44ff44',wrong:'#ff4444',text:'#e0ffe0',cursor:'#ffffff'};
const SENTENCES=['hello world','good morning','have a nice day','keep it simple','practice makes perfect','code is poetry','think before you type','fast and accurate','type with care','enjoy the game'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,correct=0,sentences=[],currentSentence='',input='',startTime=0,charCount=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('输入完整句子！');document.addEventListener('keydown',onKey);}
function reset(){running=false;score=0;correct=0;sentences=[];currentSentence='';input='';startTime=0;charCount=0;update();}
function update(){const time=startTime?(Date.now()-startTime)/60000:0;setHud({score,correct,level:time>0?Math.round(charCount/5/time)+'WPM':'-',state:running?'游戏中':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
if(currentSentence){ctx.font='bold 32px Chakra Petch';ctx.textAlign='center';let x=w/2-currentSentence.length*8;for(let i=0;i<currentSentence.length;i++){ctx.fillStyle=i<input.length?(input[i]===currentSentence[i]?C.correct:C.wrong):C.text;ctx.fillText(currentSentence[i],x+i*16,h/2);}}
ctx.font='24px Barlow';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('输入: '+input+(Date.now()%1000<500?'|':''),20,h-60);ctx.fillText('空格完成句子',20,h-30);}
function onKey(e){if(!running)return;if(e.key===' '){if(input===currentSentence){score+=currentSentence.length*20;correct++;charCount+=currentSentence.length;nextSentence();}else{score-=10;}input='';update();}else if(e.key==='Backspace'){input=input.slice(0,-1);}else if(e.key.length===1){input+=e.key;}draw();}
function nextSentence(){currentSentence=SENTENCES[Math.floor(Math.random()*SENTENCES.length)];input='';}
function start(){if(running)return;reset();running=true;startTime=Date.now();nextSentence();update();draw();setStatus('输入正确后按空格继续！');}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);}
return{mount,start,togglePause,restart,destroy};}
g.TypingArcade=g.TypingArcade||{};g.TypingArcade.createTypingV2=create;})(window);
