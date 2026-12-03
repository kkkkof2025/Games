const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const BEST_KEY = 'best-balloon-shoot';

let W, H;
let score = 0;
let best = parseInt(localStorage.getItem(BEST_KEY)) || 0;
let timeLeft = 30;
let isV2 = false;
let gameRunning = false;
let gameOver = false;
let balloons = [];
let particles = [];
let lastSpawn = 0;
let spawnInterval = 1200;
let level = 1;
let balloonsPopped = 0;
let animFrame;

const colors = ['#ff4444', '#44ff44', '#4444ff', '#ffff44', '#ff44ff', '#44ffff', '#ff8844'];

function resize() {
    W = Math.min(500, innerWidth - 20);
    H = Math.min(700, innerHeight - 20);
    canvas.width = W;
    canvas.height = H;
}
resize();
window.addEventListener('resize', resize);

class Balloon {
    constructor() {
        this.radiusX = 18 + Math.random() * 12;
        this.radiusY = 24 + Math.random() * 16;
        this.x = this.radiusX + Math.random() * (W - this.radiusX * 2);
        this.y = H + this.radiusY;
        this.speedY = -(1.5 + Math.random() * 1.5);
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.isGolden = isV2 && Math.random() < 0.15;
        if (this.isGolden) this.color = '#ffd700';
        this.drift = 0;
        this.driftSpeed = 0;
        if (isV2) {
            this.driftSpeed = (Math.random() - 0.5) * 2;
        }
        this.ropeLength = 30 + Math.random() * 20;
        this.alive = true;
    }
    
    update() {
        this.y += this.speedY;
        if (isV2) {
            this.x += this.driftSpeed;
            if (this.x < this.radiusX) this.x = this.radiusX;
            if (this.x > W - this.radiusX) this.x = W - this.radiusX;
        }
        if (this.y < -this.radiusY) this.alive = false;
    }
    
    draw() {
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.radiusY);
        ctx.lineTo(this.x, this.y + this.radiusY + this.ropeLength);
        ctx.stroke();
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.radiusX, this.radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.stroke();
        
        if (this.isGolden) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x - this.radiusX * 0.3, this.y - this.radiusY * 0.3, this.radiusX * 0.3, this.radiusY * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    hitTest(mx, my) {
        const dx = mx - this.x;
        const dy = my - this.y;
        return (dx * dx) / (this.radiusX * this.radiusX) + (dy * dy) / (this.radiusY * this.radiusY) <= 1;
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8;
        this.life = 1;
        this.decay = 0.02 + Math.random() * 0.03;
        this.size = 2 + Math.random() * 4;
        this.color = color;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.life -= this.decay;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function spawnBalloon() {
    balloons.push(new Balloon());
}

function explode(x, y, color) {
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function update() {
    if (!gameRunning || gameOver) return;
    
    const now = Date.now();
    if (now - lastSpawn > spawnInterval) {
        spawnBalloon();
        lastSpawn = now;
    }
    
    balloons.forEach(b => b.update());
    balloons = balloons.filter(b => b.alive);
    
    particles.forEach(p => p.update());
    particles = particles.filter(p => p.life > 0);
    
    balloonsPopped = balloonsPopped || 0;
    if (score >= level * 10) {
        level++;
        spawnInterval = Math.max(400, spawnInterval - 100);
    }
}

function draw() {
    ctx.fillStyle = '#0a1a2e';
    ctx.fillRect(0, 0, W, H);
    
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for (let i = 0; i < 50; i++) {
        const sx = (i * 137.5) % W;
        const sy = (i * 73.7) % H;
        ctx.beginPath();
        ctx.arc(sx, sy, 1, 0, Math.PI * 2);
        ctx.fill();
    }
    
    balloons.forEach(b => b.draw());
    particles.forEach(p => p.draw());
    
    if (gameOver) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', W / 2, H / 2 - 30);
        ctx.font = '24px sans-serif';
        ctx.fillText('得分: ' + score, W / 2, H / 2 + 10);
        ctx.fillStyle = '#4fc3f7';
        ctx.font = '18px sans-serif';
        ctx.fillText('点击重置按钮重新开始', W / 2, H / 2 + 50);
        ctx.restore();
    }
}

function gameLoop() {
    update();
    draw();
    animFrame = requestAnimationFrame(gameLoop);
}

function startGame() {
    score = 0;
    balloons = [];
    particles = [];
    gameOver = false;
    gameRunning = true;
    level = 1;
    balloonsPopped = 0;
    spawnInterval = 1200;
    timeLeft = isV2 ? 45 : 30;
    lastSpawn = Date.now();
    
    document.getElementById('score').textContent = '得分: 0';
    document.getElementById('timer').textContent = '时间: ' + timeLeft;
    document.getElementById('best').textContent = '最高: ' + (best || '-');
    
    if (animFrame) cancelAnimationFrame(animFrame);
    gameLoop();
    
    timerInterval = setInterval(() => {
        if (!gameRunning || gameOver) return;
        timeLeft--;
        document.getElementById('timer').textContent = '时间: ' + timeLeft;
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

let timerInterval;

function endGame() {
    gameOver = true;
    gameRunning = false;
    clearInterval(timerInterval);
    if (score > best) {
        best = score;
        localStorage.setItem(BEST_KEY, best);
    }
    document.getElementById('best').textContent = '最高: ' + best;
}

canvas.addEventListener('click', (e) => {
    if (!gameRunning || gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    
    for (let i = balloons.length - 1; i >= 0; i--) {
        if (balloons[i].hitTest(mx, my)) {
            const points = balloons[i].isGolden ? 2 : 1;
            score += points;
            document.getElementById('score').textContent = '得分: ' + score;
            explode(balloons[i].x, balloons[i].y, balloons[i].color);
            balloons.splice(i, 1);
            break;
        }
    }
});

document.getElementById('mode-btn').addEventListener('click', () => {
    isV2 = !isV2;
    document.getElementById('mode-btn').textContent = isV2 ? '经典模式' : '移动模式';
    if (!gameRunning) startGame();
});

document.getElementById('reset-btn').addEventListener('click', () => {
    clearInterval(timerInterval);
    startGame();
});

best = parseInt(localStorage.getItem(BEST_KEY)) || 0;
document.getElementById('best').textContent = '最高: ' + (best || '-');
startGame();
