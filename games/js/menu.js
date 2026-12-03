const canvas=document.getElementById('gameCanvas');
const ctx=canvas.getContext('2d');
let W,H,dpr;

function resize(){dpr=window.devicePixelRatio||1;W=canvas.offsetWidth;H=canvas.offsetHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.scale(dpr,dpr);}
window.addEventListener('resize',resize);resize();

let mouseX=0,mouseY=0;
let time=0;

const GAMES=[
  {title:'虚空合并',sub:'V1 单向融合 / V2 双向引力',color:'#9b59b6',dir:'void-merge'},
  {title:'相位链式',sub:'V1 经典相位 / V2 混沌相位',color:'#00e5ff',dir:'phase-chain'},
  {title:'脉冲桥梁',sub:'V1 搭建桥梁 / V2 无尽模式',color:'#00ffff',dir:'pulse-bridge'},
  {title:'轨道攀升',sub:'V1 经典攀升 / V2 多轨道',color:'#00aaff',dir:'orbit-climb'},
  {title:'颜色陷阱',sub:'V1 经典陷阱 / V2 极速模式',color:'#f39c12',dir:'color-trap'}
];

function roundRect(x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);
  ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);
  ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}

function draw(){
  time++;
  ctx.fillStyle='#0a0a14';ctx.fillRect(0,0,W,H);
  for(let i=0;i<40;i++){
    let px=(i*173)%W,py=(i*97+time*0.3)%H;
    ctx.fillStyle='rgba(255,255,255,0.3)';ctx.fillRect(px,py,1,1);
  }

  for(let i=0;i<5;i++){
    let cx=W*(0.2+i*0.15),cy=H*0.2;
    let g=ctx.createRadialGradient(cx,cy,2,cx,cy,20);
    g.addColorStop(0,GAMES[i].color+'44');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,20,0,Math.PI*2);ctx.fill();
  }

  let fs=Math.min(W*0.1,56);
  ctx.fillStyle='#fff';ctx.font=`bold ${fs}px "Microsoft YaHei",sans-serif`;
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor='rgba(255,255,255,0.3)';ctx.shadowBlur=15;
  ctx.fillText('小游戏合集',W/2,H*0.1);
  ctx.shadowBlur=0;

  let cols=2,itemW=Math.min(W*0.38,220),itemH=H*0.22;
  let gapX=(W-cols*itemW)/(cols+1),gapY=H*0.04;
  let startY=H*0.2;

  GAMES.forEach((g,i)=>{
    let col=i%cols,row=Math.floor(i/cols);
    let bx=gapX+col*(itemW+gapX),by=startY+row*(itemH+gapY);
    let hov=mouseX>bx&&mouseX<bx+itemW&&mouseY>by&&mouseY<by+itemH;
    let shimmer=0.5+0.5*Math.sin(time*0.05+i);

    ctx.fillStyle=hov?g.color+'33':'rgba(20,20,40,0.6)';
    ctx.strokeStyle=hov?g.color:('rgba(100,100,140,0.3)');
    ctx.lineWidth=hov?2.5:1;
    roundRect(bx,by,itemW,itemH,12);ctx.fill();ctx.stroke();

    if(hov){
      ctx.save();
      ctx.shadowColor=g.color;ctx.shadowBlur=20*shimmer;
      ctx.strokeStyle=g.color+'88';ctx.lineWidth=1.5;
      roundRect(bx,by,itemW,itemH,12);ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle=g.color;
    ctx.font=`bold ${Math.min(W*0.045,22)}px "Microsoft YaHei",sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(g.title,bx+itemW/2,by+itemH*0.35);

    ctx.fillStyle='rgba(255,255,255,0.45)';
    ctx.font=`${Math.min(W*0.025,13)}px "Microsoft YaHei",sans-serif`;
    ctx.fillText(g.sub,bx+itemW/2,by+itemH*0.6);
  });

  ctx.fillStyle='rgba(255,255,255,0.25)';
  ctx.font=`${Math.min(W*0.028,14)}px "Microsoft YaHei",sans-serif`;
  ctx.textAlign='center';
  ctx.fillText('点击游戏进入主菜单，选择版本开始游戏',W/2,H*0.96);
}

canvas.addEventListener('mousemove',e=>{let r=getRect();mouseX=e.clientX-r.left;mouseY=e.clientY-r.top;});
canvas.addEventListener('click',e=>{let r=getRect();let x=e.clientX-r.left,y=e.clientY-r.top;
  let cols=2,itemW=Math.min(W*0.38,220),itemH=H*0.22;
  let gapX=(W-cols*itemW)/(cols+1),gapY=H*0.04;
  let startY=H*0.2;
  GAMES.forEach((g,i)=>{
    let col=i%cols,row=Math.floor(i/cols);
    let bx=gapX+col*(itemW+gapX),by=startY+row*(itemH+gapY);
    if(x>bx&&x<bx+itemW&&y>by&&y<by+itemH){
      window.location.href=g.dir+'/index.html';
    }
  });
});
function getRect(){return canvas.getBoundingClientRect();}

function loop(){draw();requestAnimationFrame(loop);}
requestAnimationFrame(loop);
