const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const BEST_KEY = 'best-jump-rope';

let W, H;
let gameMode = 'classic'; // 'classic' or 'speed'
let score = 0;
let bestScore = parseInt(localStorage.getItem(BEST_KEY)) || 0;
let lives = 3;
let gameRunning = false;
let gameOver = false;
let ropeAngle = 0;
let ropeSpeed = 0.05;
let baseRopeSpeed = 0.05;
let character = { x: 0, y: 0, jumping: false, jumpVel: 0, jumpHeight: 0 };
let gravity = 0.5;
let jumpPower = -12;
let groundY = 0;
let time = 0;
let animationId = null;

function init() {
    resize();
    resetGame();
    updateDisplay();
    window.addEventListener('resize', resize);
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            jump();
        }
    });
    canvas.addEventListener('click', jump);
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        jump();
    });
    document.getElementById('mode-btn').addEventListener('click', toggleMode);
    document.getElementById('reset-btn').addEventListener('click', resetGame);
    gameLoop();
}

function resize() {
    W = canvas.width = Math.min(500, window.innerWidth - 20);
    H = canvas.height = Math.min(600, window.innerHeight - 100);
    groundY = H * 0.7;
    character.x = W / 2;
    character.y = groundY;
}

function toggleMode() {
    if (gameMode === 'classic') {
        gameMode = 'speed';
        document.getElementById('mode-btn').textContent = '经典模式';
        lives = 1;
    } else {
        gameMode = 'classic';
        document.getElementById('mode-btn').textContent = '加速模式';
        lives = 3;
    }
    resetGame();
}

function resetGame() {
    score = 0;
    gameOver = false;
    gameRunning = true;
    ropeAngle = 0;
    ropeSpeed = baseRopeSpeed;
    character.y = groundY;
    character.jumping = false;
    character.jumpVel = 0;
    character.jumpHeight = 0;
    time = 0;
    updateDisplay();
}

function jump() {
    if (!gameRunning || gameOver) return;
    if (!character.jumping) {
        character.jumping = true;
        character.jumpVel = jumpPower;
    }
}

function update() {
    if (!gameRunning || gameOver) return;
    
    time++;
    score = Math.floor(time / 10);
    
    // Update rope
    ropeAngle += ropeSpeed;
    
    // In speed mode, gradually increase rope speed
    if (gameMode === 'speed') {
        ropeSpeed = baseRopeSpeed + time * 0.00001;
    }
    
    // Update character jump
    if (character.jumping) {
        character.jumpVel += gravity;
        character.y += character.jumpVel;
        
        if (character.y >= groundY) {
            character.y = groundY;
            character.jumping = false;
            character.jumpVel = 0;
        }
    }
    
    // Collision detection
    checkCollision();
    
    // Update best score
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem(BEST_KEY, bestScore);
    }
    
    updateDisplay();
}

function checkCollision() {
    // Rope passes through character position
    let ropeY = getRopeYAt(character.x);
    let characterBottom = character.y + 30; // Character height approx
    
    // If rope is near character's feet and character is not jumping
    if (ropeY > groundY - 20 && ropeY < groundY + 10 && !character.jumping) {
        // Collision!
        lives--;
        if (lives <= 0) {
            gameOver = true;
            gameRunning = false;
        }
    }
}

function getRopeYAt(x) {
    // Rope is a rotating line, check Y position at character's X
    let t = (x / W) * Math.PI * 2 + ropeAngle;
    let ropeY = groundY - Math.sin(t) * 50;
    return ropeY;
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a2e1a';
    ctx.fillRect(0, 0, W, H);
    
    // Draw ground
    ctx.strokeStyle = '#4a7a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 5);
    ctx.lineTo(W, groundY + 5);
    ctx.stroke();
    
    // Draw rope
    drawRope();
    
    // Draw character
    drawCharacter();
    
    // Draw game over
    if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', W / 2, H / 2 - 20);
        ctx.font = '20px Arial';
        ctx.fillText('得分: ' + score, W / 2, H / 2 + 20);
        ctx.fillText('点击重置按钮重新开始', W / 2, H / 2 + 50);
    }
}

function drawRope() {
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    for (let x = 0; x < W; x += 2) {
        let t = (x / W) * Math.PI * 2 + ropeAngle;
        let y = groundY - Math.sin(t) * 50;
        
        if (x === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    
    ctx.stroke();
    
    // Draw rope handles
    ctx.fillStyle = '#ff6b6b';
    let handleY1 = groundY - Math.sin(ropeAngle) * 50;
    let handleY2 = groundY - Math.sin(ropeAngle + Math.PI) * 50;
    ctx.beginPath();
    ctx.arc(0, handleY1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W, handleY2, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawCharacter() {
    let x = character.x;
    let y = character.y;
    
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    
    // Head
    ctx.beginPath();
    ctx.arc(x, y - 25, 8, 0, Math.PI * 2);
    ctx.stroke();
    
    // Body
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.lineTo(x, y);
    ctx.stroke();
    
    // Arms
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 10);
    ctx.lineTo(x, y - 12);
    ctx.lineTo(x + 12, y - 10);
    ctx.stroke();
    
    // Legs
    if (character.jumping) {
        // Jumping pose
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 8, y + 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 8, y + 15);
        ctx.stroke();
    } else {
        // Standing pose
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 6, y + 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 6, y + 20);
        ctx.stroke();
    }
}

function updateDisplay() {
    document.getElementById('score').textContent = '得分: ' + score;
    document.getElementById('lives').textContent = '生命: ' + '❤️'.repeat(lives);
    document.getElementById('best').textContent = '最高: ' + bestScore;
}

function gameLoop() {
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

// Initialize game
init();