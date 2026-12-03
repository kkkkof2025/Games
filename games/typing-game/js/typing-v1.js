/**
 * Typing V1 - Word Mode
 * 单词模式：输入下落的单词
 */
(function(g){const C={bg:'#0a1a0a',word:'#44ff44',typed:'#88ffaa',cursor:'#ffffff',text:'#e0ffe0'};
const WORDS=['apple','banana','orange','grape','melon','cherry','lemon','mango','peach','plum','coding','program','keyboard','monitor','screen','window','button','click','scroll','drag','function','variable','string','number','array','object','method','class','debug','compile'];
function create(){let cv,ctx,w,h,setHud,setStatus;let running=false,score=0,correct=0,wpm=0,words=[],input='',startTime=0,totalChars=0;
function mount(o){cv=o.canvas;ctx=cv.getContext('2d');setHud=o.setHud;setStatus=o.setStatus;w=cv.width;h=cv.height;reset();draw();setStatus('输入下落的单词！');document.addEventListener('keydown',onKey);}
function reset(){running=false;score=0;correct=0;wpm=0;words=[];input='';startTime=0;totalChars=0;update();}
function update(){const time=startTime?(Date.now()-startTime)/60000:0;setHud({score,correct,level:time>0?Math.round(totalChars/5/time)+'WPM':'-',state:running?'游戏中':'空闲'});}
function draw(){ctx.fillStyle=C.bg;ctx.fillRect(0,0,w,h);
words.forEach(wd=>{ctx.font='bold 28px Chakra Petch';ctx.fillStyle=C.word;ctx.textAlign='center';const typedLen=wd.word.startsWith(input)?input.length:0;if(typedLen>0){ctx.fillStyle=C.typed;ctx.fillText(input,wd.x,wd.y);ctx.fillStyle=C.word;ctx.fillText(wd.word.slice(typedLen),wd.x+ctx.measureText(input).width/2+ctx.measureText(wd.word.slice(typedLen)).width/2,wd.y);}else{ctx.fillText(wd.word,wd.x,wd.y);}});
ctx.font='24px Barlow';ctx.fillStyle=C.text;ctx.textAlign='left';ctx.fillText('输入: '+input+(Date.now()%1000<500?'|':''),20,h-30);}
function spawnWord(){words.push({word:WORDS[Math.floor(Math.random()*WORDS.length)],x:50+Math.random()*(w-100),y:-20,speed:0.5+Math.random()*0.5});}
function onKey(e){if(!running)return;if(e.key==='Enter'){const found=words.findIndex(wd=>wd.word===input);if(found>=0){score+=input.length*10;correct++;totalChars+=input.length;words.splice(found,1);update();}input='';}else if(e.key==='Backspace'){input=input.slice(0,-1);}else if(e.key.length===1&&/[a-zA-Z]/.test(e.key)){input+=e.key.toLowerCase();}draw();}
function loop(){if(!running)return;words.forEach(wd=>wd.y+=wd.speed);words=words.filter(wd=>wd.y<h);draw();}
function start(){if(running)return;reset();running=true;startTime=Date.now();update();setStatus('输入单词后按回车！');const anim=setInterval(()=>{if(!running){clearInterval(anim);return}loop();},16);const sp=setInterval(()=>{if(!running){clearInterval(sp);return}spawnWord();},2000);spawnWord();}
function togglePause(){}
function restart(){reset();draw();setStatus('准备就绪');}
function destroy(){document.removeEventListener('keydown',onKey);}
return{mount,start,togglePause,restart,destroy};}
g.TypingArcade=g.TypingArcade||{};g.TypingArcade.createTypingV1=create;})(window);
