// 抓娃娃机游戏 - Claw Machine Game
// 作者: 代可行 👔

const BEST_KEY = 'best-claw-machine';

// Canvas 设置
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

let W, H;
function resize() {
    W = Math.min(500, window.innerWidth - 20);
    H = Math.min(700, window.innerHeight - 100);
    canvas.width = W;
    canvas.height = H;
}
resize();
window.addEventListener('resize', resize);

// 游戏状态
let score = 0;
let bestScore = parseInt(localStorage.getItem(BEST_KEY)) || 0;
let gameMode = 'classic'; // 'classic' or 'timed'
let chances = 5;
let timeLeft = 30;
let gameRunning = true;
let gameOver = false;
let timerInterval = null;

// 爪子属性
const claw = {
    x: 0,
    y: 80,
    width: 60,
    lineLength: 40,
    openAngle: 30,
    closeAngle: 5,
    currentAngle: 30,
    state: 'moving', // moving, dropping, grabbing, returning, grabbing_back
    speed: 3,
    dropSpeed: 4,
    returnSpeed: 3,
    targetY: 0,
    grabbedDoll: null,
    shakeOffset: 0,
    shakeIntensity: 0
};

// 娃娃数组
let dolls = [];
const DOLL_COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe', '#fd79a8', '#00b894'];
const DOLL_SHAPES = ['circle', 'square', 'triangle'];

// 机器区域
const MACHINE = {
    left: 50,
    right: 0,
    top: 150,
    bottom: 0,
    dollAreaTop: 300,
    dollAreaBottom: 0
};

function initMachine() {
    MACHINE.right = W - 50;
    MACHINE.bottom = H - 50;
    MACHINE.dollAreaBottom = MACHINE.bottom - 20;
    claw.x = (MACHINE.left + MACHINE.right) / 2;
}

// 初始化娃娃
function initDolls() {
    dolls = [];
    const numDolls = 12;
    for (let i = 0; i < numDolls; i++) {
        createDoll();
    }
}

function createDoll() {
    const size = 20 + Math.random() * 15;
    const x = MACHINE.left + size + Math.random() * (MACHINE.right - MACHINE.left - size * 2);
    const y = MACHINE.dollAreaTop + Math.random() * (MACHINE.dollAreaBottom - MACHINE.dollAreaTop - size);
    
    dolls.push({
        x: x,
        y: y,
        size: size,
        color: DOLL_COLORS[Math.floor(Math.random() * DOLL_COLORS.length)],
        shape: DOLL_SHAPES[Math.floor(Math.random() * DOLL_SHAPES.length)],
        grabbed: false,
        falling: false,
        fallSpeed: 0,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.05
    });
}

// 绘制娃娃
function drawDoll(doll) {
    ctx.save();
    ctx.translate(doll.x, doll.y);
    ctx.rotate(doll.rotation);
    ctx.fillStyle = doll.color;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    
    const s = doll.size;
    
    switch(doll.shape) {
        case 'circle':
            ctx.beginPath();
            ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // 画眼睛
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(-s/5, -s/6, s/8, 0, Math.PI * 2);
            ctx.arc(s/5, -s/6, s/8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(-s/5, -s/6, s/15, 0, Math.PI * 2);
            ctx.arc(s/5, -s/6, s/15, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'square':
            ctx.fillRect(-s/2, -s/2, s, s);
            ctx.strokeRect(-s/2, -s/2, s, s);
            // 画笑脸
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(-s/4, -s/6, s/10, 0, Math.PI * 2);
            ctx.arc(s/4, -s/6, s/10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, s/6, s/6, 0, Math.PI);
            ctx.stroke();
            break;
            
        case 'triangle':
            ctx.beginPath();
            ctx.moveTo(0, -s/2);
            ctx.lineTo(-s/2, s/2);
            ctx.lineTo(s/2, s/2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
    }
    
    ctx.restore();
}

// 绘制爪子
function drawClaw() {
    ctx.save();
    ctx.translate(claw.x, claw.y);
    
    // 绘制绳索
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(claw.x, 0);
    ctx.lineTo(claw.x, claw.y);
    ctx.stroke();
    
    // 绘制爪子主体
    const angle = claw.currentAngle * Math.PI / 180;
    const lineLen = claw.lineLength;
    
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 3;
    
    // 左爪
    ctx.beginPath();
    ctx.moveTo(claw.x, claw.y);
    ctx.lineTo(claw.x - Math.cos(angle) * lineLen, claw.y + Math.sin(angle) * lineLen);
    ctx.stroke();
    
    // 右爪
    ctx.beginPath();
    ctx.moveTo(claw.x, claw.y);
    ctx.lineTo(claw.x + Math.cos(angle) * lineLen, claw.y + Math.sin(angle) * lineLen);
    ctx.stroke();
    
    // 中爪
    ctx.beginPath();
    ctx.moveTo(claw.x, claw.y);
    ctx.lineTo(claw.x, claw.y + lineLen);
    ctx.stroke();
    
    // 爪子尖端圆形
    ctx.fillStyle = '#ddd';
    ctx.beginPath();
    ctx.arc(claw.x - Math.cos(angle) * lineLen, claw.y + Math.sin(angle) * lineLen, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(claw.x + Math.cos(angle) * lineLen, claw.y + Math.sin(angle) * lineLen, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(claw.x, claw.y + lineLen, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// 绘制机器
function drawMachine() {
    // 背景
    const grad = ctx.createLinearGradient(0, MACHINE.top, 0, MACHINE.bottom);
    grad.addColorStop(0, '#1a1a2e');
    grad.addColorStop(1, '#16213e');
    ctx.fillStyle = grad;
    ctx.fillRect(MACHINE.left - 10, MACHINE.top, MACHINE.right - MACHINE.left + 20, MACHINE.bottom - MACHINE.top);
    
    // 玻璃效果
    ctx.fillStyle = 'rgba(100, 200, 255, 0.05)';
    ctx.fillRect(MACHINE.left, MACHINE.top + 50, MACHINE.right - MACHINE.left, MACHINE.bottom - MACHINE.top - 50);
    
    // 边框
    ctx.strokeStyle = '#4fc3f7';
    ctx.lineWidth = 3;
    ctx.strokeRect(MACHINE.left - 10, MACHINE.top, MACHINE.right - MACHINE.left + 20, MACHINE.bottom - MACHINE.top);
    
    // 顶部装饰
    ctx.fillStyle = '#4fc3f7';
    ctx.fillRect(MACHINE.left - 10, MACHINE.top, MACHINE.right - MACHINE.left + 20, 30);
    
    // 娃娃放置区域底线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(MACHINE.left, MACHINE.dollAreaTop);
    ctx.lineTo(MACHINE.right, MACHINE.dollAreaTop);
    ctx.stroke();
    ctx.setLineDash([]);
}

// 碰撞检测
function checkCollision(clawX, clawY) {
    for (let doll of dolls) {
        if (doll.grabbed || doll.falling) continue;
        
        const dx = clawX - doll.x;
        const dy = clawY - doll.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < doll.size / 2 + 15) {
            return doll;
        }
    }
    return null;
}

// 更新爪子
function updateClaw() {
    if (!gameRunning || gameOver) return;
    
    switch(claw.state) {
        case 'moving':
            // 爪子移动状态，由键盘控制
            break;
            
        case 'dropping':
            claw.y += claw.dropSpeed;
            claw.shakeIntensity = Math.sin(Date.now() / 50) * 2;
            
            if (claw.y >= MACHINE.dollAreaBottom - 30) {
                claw.y = MACHINE.dollAreaBottom - 30;
                claw.state = 'grabbing';
                setTimeout(() => {
                    if (claw.state === 'grabbing') {
                        claw.currentAngle = claw.closeAngle;
                        claw.state = 'returning';
                        
                        // 尝试抓取娃娃
                        const grabbed = checkCollision(claw.x, claw.y);
                        if (grabbed) {
                            claw.grabbedDoll = grabbed;
                            grabbed.grabbed = true;
                        }
                    }
                }, 300);
            }
            break;
            
        case 'returning':
            claw.y -= claw.returnSpeed;
            
            if (claw.grabbedDoll) {
                claw.grabbedDoll.x = claw.x;
                claw.grabbedDoll.y = claw.y + claw.lineLength + 10;
                
                // 限时模式：更容易脱手
                if (gameMode === 'timed' && Math.random() < 0.02) {
                    claw.grabbedDoll.grabbed = false;
                    claw.grabbedDoll.falling = true;
                    claw.grabbedDoll = null;
                }
            }
            
            if (claw.y <= 80) {
                claw.y = 80;
                claw.currentAngle = claw.openAngle;
                
                if (claw.grabbedDoll) {
                    // 成功抓到娃娃
                    score += 10;
                    claw.grabbedDoll.grabbed = false;
                    dolls = dolls.filter(d => d !== claw.grabbedDoll);
                    claw.grabbedDoll = null;
                    createDoll(); // 补充新娃娃
                    
                    // 更新最高分
                    if (score > bestScore) {
                        bestScore = score;
                        localStorage.setItem(BEST_KEY, bestScore);
                    }
                    
                    updateDisplay();
                }
                
                if (gameMode === 'classic') {
                    chances--;
                    updateDisplay();
                    
                    if (chances <= 0) {
                        endGame();
                        return;
                    }
                }
                
                claw.state = 'moving';
            }
            break;
    }
}

// 更新娃娃
function updateDolls() {
    for (let doll of dolls) {
        if (doll.falling) {
            doll.fallSpeed += 0.5;
            doll.y += doll.fallSpeed;
            
            if (doll.y > MACHINE.dollAreaBottom) {
                doll.y = MACHINE.dollAreaBottom;
                doll.falling = false;
                doll.fallSpeed = 0;
            }
        }
        
        doll.rotation += doll.rotationSpeed;
    }
}

// 绘制函数
function draw() {
    ctx.clearRect(0, 0, W, H);
    
    // 绘制机器
    drawMachine();
    
    // 绘制娃娃
    for (let doll of dolls) {
        drawDoll(doll);
    }
    
    // 绘制爪子
    if (claw.shakeIntensity !== 0) {
        ctx.save();
        ctx.translate(claw.shakeOffset, 0);
        drawClaw();
        ctx.restore();
        claw.shakeOffset = Math.sin(Date.now() / 30) * claw.shakeIntensity;
    } else {
        drawClaw();
    }
}

// 更新显示
function updateDisplay() {
    document.getElementById('score').textContent = `得分: ${score}`;
    
    if (gameMode === 'classic') {
        document.getElementById('status').textContent = `次数: ${chances}`;
    } else {
        document.getElementById('status').textContent = `时间: ${timeLeft}s`;
    }
    
    document.getElementById('best').textContent = `最高: ${bestScore}`;
}

// 键盘控制
const keys = {};
document.addEventListener('keydown', (e) => {
    if (gameOver) return;
    
    keys[e.key] = true;
    
    if ((e.key === ' ' || e.key === 'Spacebar') && claw.state === 'moving') {
        e.preventDefault();
        claw.state = 'dropping';
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// 处理输入
function handleInput() {
    if (claw.state !== 'moving' || !gameRunning || gameOver) return;
    
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        claw.x -= claw.speed;
        if (claw.x < MACHINE.left + 30) claw.x = MACHINE.left + 30;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        claw.x += claw.speed;
        if (claw.x > MACHINE.right - 30) claw.x = MACHINE.right - 30;
    }
}

// 游戏循环
function gameLoop() {
    if (!gameOver) {
        handleInput();
        updateClaw();
        updateDolls();
    }
    
    draw();
    requestAnimationFrame(gameLoop);
}

// 切换模式
function toggleMode() {
    if (gameMode === 'classic') {
        gameMode = 'timed';
        document.getElementById('mode-btn').textContent = '切换经典模式';
        document.getElementById('mode-display').textContent = '限时模式';
        document.getElementById('mode-display').style.background = 'rgba(255,152,0,.6)!important';
    } else {
        gameMode = 'classic';
        document.getElementById('mode-btn').textContent = '切换限时模式';
        document.getElementById('mode-display').textContent = '经典模式';
        document.getElementById('mode-display').style.background = 'rgba(76,175,80,.6)!important';
    }
    
    resetGame();
}

// 重置游戏
function resetGame() {
    score = 0;
    chances = 5;
    timeLeft = 30;
    gameRunning = true;
    gameOver = false;
    
    claw.x = (MACHINE.left + MACHINE.right) / 2;
    claw.y = 80;
    claw.state = 'moving';
    claw.currentAngle = claw.openAngle;
    claw.grabbedDoll = null;
    claw.shakeIntensity = 0;
    
    initDolls();
    updateDisplay();
    
    document.getElementById('game-over').style.display = 'none';
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    if (gameMode === 'timed') {
        timerInterval = setInterval(() => {
            if (!gameOver) {
                timeLeft--;
                updateDisplay();
                
                if (timeLeft <= 0) {
                    endGame();
                }
            }
        }, 1000);
    }
}

// 结束游戏
function endGame() {
    gameOver = true;
    gameRunning = false;
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    document.getElementById('game-over-title').textContent = '游戏结束';
    document.getElementById('game-over-score').textContent = `最终得分: ${score}`;
    document.getElementById('game-over-best').textContent = `最高纪录: ${bestScore}`;
    document.getElementById('game-over').style.display = 'block';
}

// 初始化
function init() {
    initMachine();
    initDolls();
    updateDisplay();
    gameLoop();
}

// 按钮事件
document.getElementById('mode-btn').addEventListener('click', toggleMode);
document.getElementById('reset-btn').addEventListener('click', resetGame);

// 启动游戏
init();
