(function registerBreakout(global) {
  const WORLD_WIDTH = 960;
  const WORLD_HEIGHT = 540;
  const PADDLE_SPEED = 560;
  const BALL_BASE_SPEED = 340;
  const BRICK_COLUMNS = 10;
  const BRICK_WIDTH = 80;
  const BRICK_HEIGHT = 24;
  const BRICK_GAP = 8;
  const PROGRESS_KEY = "mini-arcade:breakout:v1:progress";

  function createBreakoutGame() {
    return new BreakoutGame();
  }

  class BreakoutGame {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.callbacks = {};
      this.animationId = 0;
      this.lastFrameTime = 0;
      this.autoPlay = false;
      this.timeMultiplier = 1;

      this.input = {
        left: false,
        right: false
      };

      this.state = "ready";
      this.score = 0;
      this.lives = 3;
      this.level = 1;
      this.progress = loadProgressV1();
      this.paddle = { x: 0, y: 0, width: 140, height: 14 };
      this.ball = { x: 0, y: 0, radius: 9, vx: 0, vy: 0 };
      this.bricks = [];

      this._onFrame = (timestamp) => this._frame(timestamp);
      this._onKeyDown = (event) => this._handleKeyDown(event);
      this._onKeyUp = (event) => this._handleKeyUp(event);
      this._onPointerMove = (event) => this._handlePointerMove(event);
    }

    mount(bridge) {
      this.canvas = bridge.canvas;
      this.ctx = this.canvas.getContext("2d");
      this.callbacks = bridge;

      this._resetSession();
      this._attachEvents();
      this._draw();
      this._syncHud();
      const startLevel = this._getStartLevel();
      this._setStatus(startLevel > 1 ? "Classic mode ready. Continue from level " + startLevel + "." : "Classic mode ready.");
      this._setInstruction("A/D or arrow keys to move. Space toggles pause. Auto button enables bot play.");
      this._syncControls();
    }

    start() {
      if (this.state === "game-over") {
        this.restart();
        return;
      }
      if (this.state === "running") {
        return;
      }
      if (this.state === "paused") {
        this.state = "running";
        this._setStatus("Resumed.");
        this._syncHud();
        this._syncControls();
        this.lastFrameTime = performance.now();
        this.animationId = requestAnimationFrame(this._onFrame);
        return;
      }

      this._launchBall();
      this.state = "running";
      this._setStatus(this.autoPlay ? "Running with auto-play." : "Running.");
      this._syncHud();
      this._syncControls();
      this.lastFrameTime = performance.now();
      this.animationId = requestAnimationFrame(this._onFrame);
    }

    togglePause() {
      if (this.state === "running") {
        this.state = "paused";
        cancelAnimationFrame(this.animationId);
        this.animationId = 0;
        this._setStatus("Paused.");
        this._syncHud();
        this._syncControls();
        this._draw();
        return;
      }
      if (this.state === "paused") {
        this.start();
      }
    }

    toggleAutoPlay() {
      this.autoPlay = !this.autoPlay;
      this.input.left = false;
      this.input.right = false;
      this._syncControls();
      this._setStatus(this.autoPlay ? "Auto-play enabled." : "Auto-play disabled.");
      return this.autoPlay;
    }

    isAutoPlayEnabled() {
      return this.autoPlay;
    }

    setTimeMultiplier(value) {
      const numeric = Number(value);
      this.timeMultiplier = Number.isFinite(numeric) ? clamp(numeric, 1, 32) : 1;
      return this.timeMultiplier;
    }

    getTimeMultiplier() {
      return this.timeMultiplier;
    }

    resetProgress() {
      this.progress = { unlockedLevel: 1 };
      saveProgressV1(this.progress);
      this.restart();
      this._setStatus("Progress reset. Back to level 1.");
    }

    restart() {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._resetSession();
      this.state = "ready";
      this._syncHud();
      this._setStatus("Restarted. Hit start.");
      this._syncControls();
      this._draw();
    }

    destroy() {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._detachEvents();
    }

    _resetSession() {
      this.score = 0;
      this.lives = 3;
      this.level = this._getStartLevel();
      this._setupLevel();
      this._resetPaddle();
      this._parkBallOnPaddle();
      this.state = "ready";
    }

    _getStartLevel() {
      const unlocked = this.progress && typeof this.progress.unlockedLevel === "number"
        ? this.progress.unlockedLevel
        : 1;
      return normalizeUnlockedLevel(unlocked);
    }

    _unlockLevel(level) {
      const target = normalizeUnlockedLevel(level);
      if (target <= this.progress.unlockedLevel) {
        return;
      }
      this.progress.unlockedLevel = target;
      saveProgressV1(this.progress);
    }

    _setupLevel() {
      const rowCount = Math.min(4 + this.level, 8);
      const totalBricksWidth = BRICK_COLUMNS * BRICK_WIDTH + (BRICK_COLUMNS - 1) * BRICK_GAP;
      const offsetX = Math.round((WORLD_WIDTH - totalBricksWidth) / 2);
      const offsetY = 56;

      this.bricks = [];
      for (let row = 0; row < rowCount; row += 1) {
        for (let col = 0; col < BRICK_COLUMNS; col += 1) {
          this.bricks.push({
            x: offsetX + col * (BRICK_WIDTH + BRICK_GAP),
            y: offsetY + row * (BRICK_HEIGHT + BRICK_GAP),
            w: BRICK_WIDTH,
            h: BRICK_HEIGHT,
            hp: 1,
            row: row
          });
        }
      }
    }

    _resetPaddle() {
      this.paddle.width = Math.max(88, 140 - this.level * 4);
      this.paddle.x = (WORLD_WIDTH - this.paddle.width) / 2;
      this.paddle.y = WORLD_HEIGHT - 36;
    }

    _parkBallOnPaddle() {
      this.ball.x = this.paddle.x + this.paddle.width / 2;
      this.ball.y = this.paddle.y - this.ball.radius - 1;
      this.ball.vx = 0;
      this.ball.vy = 0;
    }

    _launchBall() {
      const speed = BALL_BASE_SPEED + this.level * 24;
      const horizontal = (Math.random() * 0.8 + 0.6) * (Math.random() < 0.5 ? -1 : 1);
      this.ball.vx = horizontal * speed * 0.55;
      this.ball.vy = -Math.abs(speed);
    }

    _frame(timestamp) {
      const delta = Math.min((timestamp - this.lastFrameTime) / 1000, 0.034) * this.timeMultiplier;
      this.lastFrameTime = timestamp;

      let remaining = delta;
      while (remaining > 0 && this.state === "running") {
        const step = Math.min(0.034, remaining);
        this._update(step);
        remaining -= step;
      }
      this._draw();

      if (this.state === "running") {
        this.animationId = requestAnimationFrame(this._onFrame);
      }
    }

    _update(delta) {
      this._updatePaddle(delta);
      this._updateBall(delta);
    }

    _updatePaddle(delta) {
      if (this.autoPlay) {
        this._updateAutoPaddle(delta);
        return;
      }

      if (this.input.left) {
        this.paddle.x -= PADDLE_SPEED * delta;
      }
      if (this.input.right) {
        this.paddle.x += PADDLE_SPEED * delta;
      }
      this.paddle.x = clamp(this.paddle.x, 0, WORLD_WIDTH - this.paddle.width);

      if (this.state === "ready") {
        this._parkBallOnPaddle();
      }
    }

    _updateAutoPaddle() {
      let targetX = this.ball.x;
      if (this.state === "running" && this.ball.vy > 0) {
        const targetY = this.paddle.y - this.ball.radius - 1;
        const time = Math.max(0, (targetY - this.ball.y) / this.ball.vy);
        const projected = this.ball.x + this.ball.vx * time;
        targetX = reflectX(projected, this.ball.radius);
        if (this._isLandingCovered(targetX)) {
          return;
        }
      }
      this._movePaddleToX(targetX);

      if (this.state === "ready") {
        this._parkBallOnPaddle();
      }
    }

    _isLandingCovered(targetX) {
      const paddleCenter = this.paddle.x + this.paddle.width / 2;
      const tolerance = this.paddle.width * 0.43 + 6;
      return Math.abs(targetX - paddleCenter) <= tolerance;
    }

    _movePaddleToX(targetX) {
      this.paddle.x = clamp(targetX - this.paddle.width / 2, 0, WORLD_WIDTH - this.paddle.width);
    }

    _updateBall(delta) {
      this.ball.x += this.ball.vx * delta;
      this.ball.y += this.ball.vy * delta;

      if (this.ball.x - this.ball.radius <= 0) {
        this.ball.x = this.ball.radius;
        this.ball.vx *= -1;
      } else if (this.ball.x + this.ball.radius >= WORLD_WIDTH) {
        this.ball.x = WORLD_WIDTH - this.ball.radius;
        this.ball.vx *= -1;
      }

      if (this.ball.y - this.ball.radius <= 0) {
        this.ball.y = this.ball.radius;
        this.ball.vy *= -1;
      }

      if (this.ball.y - this.ball.radius > WORLD_HEIGHT) {
        this._loseLife();
        return;
      }

      this._handlePaddleBounce();
      this._handleBrickCollision();
    }

    _handlePaddleBounce() {
      const paddle = this.paddle;
      const ball = this.ball;
      const intersectsX = ball.x + ball.radius >= paddle.x && ball.x - ball.radius <= paddle.x + paddle.width;
      const intersectsY = ball.y + ball.radius >= paddle.y && ball.y - ball.radius <= paddle.y + paddle.height;

      if (!intersectsX || !intersectsY || ball.vy <= 0) {
        return;
      }

      ball.y = paddle.y - ball.radius - 1;
      const relative = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      let clamped = clamp(relative, -1, 1);
      if (Math.abs(clamped) < 0.1) {
        const fallbackDirection = ball.vx === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(ball.vx);
        clamped = fallbackDirection * 0.1;
      }
      const speed = Math.min(760, Math.hypot(ball.vx, ball.vy) * 1.02);
      ball.vx = speed * clamped;
      ball.vy = -Math.sqrt(Math.max(80, speed * speed - ball.vx * ball.vx));
    }

    _handleBrickCollision() {
      for (let index = 0; index < this.bricks.length; index += 1) {
        const brick = this.bricks[index];
        if (!circleIntersectsRect(this.ball, brick)) {
          continue;
        }

        const overlaps = {
          left: this.ball.x + this.ball.radius - brick.x,
          right: brick.x + brick.w - (this.ball.x - this.ball.radius),
          top: this.ball.y + this.ball.radius - brick.y,
          bottom: brick.y + brick.h - (this.ball.y - this.ball.radius)
        };
        const minOverlap = Math.min(overlaps.left, overlaps.right, overlaps.top, overlaps.bottom);
        if (minOverlap === overlaps.left || minOverlap === overlaps.right) {
          this.ball.vx *= -1;
        } else {
          this.ball.vy *= -1;
        }

        this.bricks.splice(index, 1);
        this.score += 10 + (this.level - 1) * 2;
        this._syncHud();

        if (this.bricks.length === 0) {
          this._nextLevel();
        }
        return;
      }
    }

    _nextLevel() {
      this.level += 1;
      this._unlockLevel(this.level);
      this._setupLevel();
      this._resetPaddle();
      this._parkBallOnPaddle();
      this.state = "ready";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._syncHud();
      this._setStatus("Level " + this.level + ". Hit start.");
      this._syncControls();
    }

    _loseLife() {
      this.lives -= 1;
      if (this.lives <= 0) {
        this.lives = 0;
        this.state = "game-over";
        cancelAnimationFrame(this.animationId);
        this.animationId = 0;
        this._syncHud();
        this._setStatus("Game over. Try restart.");
        this._syncControls();
        return;
      }

      this.state = "ready";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._resetPaddle();
      this._parkBallOnPaddle();
      this._syncHud();
      this._setStatus("Ball lost. Lives left: " + this.lives + ".");
      this._syncControls();
    }

    _draw() {
      const ctx = this.ctx;
      if (!ctx) {
        return;
      }

      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      const background = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
      background.addColorStop(0, "#03151e");
      background.addColorStop(1, "#071f2d");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      ctx.strokeStyle = "rgba(92, 165, 197, 0.09)";
      for (let x = 0; x < WORLD_WIDTH; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, WORLD_HEIGHT);
        ctx.stroke();
      }

      this._drawBricks(ctx);
      this._drawPaddle(ctx);
      this._drawBall(ctx);
      this._drawOverlay(ctx);
    }

    _drawBricks(ctx) {
      const palette = ["#68d1ff", "#7ddf9e", "#ffd166", "#ff9b73", "#ff7b7b", "#f9c8ff", "#a7b4ff", "#c3f2ff"];
      for (let i = 0; i < this.bricks.length; i += 1) {
        const brick = this.bricks[i];
        const color = palette[brick.row % palette.length];
        ctx.fillStyle = color;
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
        ctx.strokeStyle = "rgba(3, 20, 29, 0.4)";
        ctx.strokeRect(brick.x + 0.5, brick.y + 0.5, brick.w - 1, brick.h - 1);
      }
    }

    _drawPaddle(ctx) {
      const gradient = ctx.createLinearGradient(this.paddle.x, this.paddle.y, this.paddle.x + this.paddle.width, this.paddle.y);
      gradient.addColorStop(0, "#4ad4ff");
      gradient.addColorStop(1, "#ffd166");
      ctx.fillStyle = gradient;
      ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
    }

    _drawBall(ctx) {
      ctx.beginPath();
      ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(117, 222, 255, 0.9)";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    _drawOverlay(ctx) {
      if (this.state !== "ready" && this.state !== "paused" && this.state !== "game-over") {
        return;
      }

      ctx.fillStyle = "rgba(1, 8, 12, 0.52)";
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      ctx.fillStyle = "#e8faff";
      ctx.textAlign = "center";
      ctx.font = "700 36px Chakra Petch";

      if (this.state === "paused") {
        ctx.fillText("PAUSED", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
        ctx.font = "600 20px Chakra Petch";
        ctx.fillText("Press Pause or Start to continue.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 28);
        return;
      }

      if (this.state === "game-over") {
        const title = this.lives > 0 ? "YOU WIN" : "GAME OVER";
        ctx.fillText(title, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
        ctx.font = "600 20px Chakra Petch";
        ctx.fillText("Press Restart to play again.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 28);
        return;
      }

      ctx.fillText("LEVEL " + this.level, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
      ctx.font = "600 20px Chakra Petch";
      ctx.fillText("Hit Start to launch ball.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 28);
    }

    _syncHud() {
      this.callbacks.setHud({
        score: this.score,
        lives: this.lives,
        level: this.level,
        state: translateState(this.state)
      });
    }

    _syncControls() {
      const isReady = this.state === "ready";
      const isRunning = this.state === "running";
      const isPaused = this.state === "paused";
      const isOver = this.state === "game-over";

      this.callbacks.setControls({
        startDisabled: isRunning || isOver,
        pauseDisabled: !(isRunning || isPaused),
        restartDisabled: false,
        pauseLabel: isPaused ? "Resume" : "Pause",
        autoDisabled: false,
        autoLabel: this.autoPlay ? "Auto: On" : "Auto: Off",
        autoActive: this.autoPlay
      });

      if (isReady) {
        this.callbacks.setControls({
          pauseLabel: "Pause"
        });
      }
    }

    _setStatus(text) {
      this.callbacks.setStatus(text);
    }

    _setInstruction(text) {
      this.callbacks.setInstruction(text);
    }

    _attachEvents() {
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      this.canvas.addEventListener("pointerdown", this._onPointerMove);
      this.canvas.addEventListener("pointermove", this._onPointerMove);
    }

    _detachEvents() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      if (this.canvas) {
        this.canvas.removeEventListener("pointerdown", this._onPointerMove);
        this.canvas.removeEventListener("pointermove", this._onPointerMove);
      }
    }

    _handleKeyDown(event) {
      if (!this.autoPlay) {
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
          this.input.left = true;
        }
        if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
          this.input.right = true;
        }
      }
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        if (this.state === "running" || this.state === "paused") {
          this.togglePause();
        } else {
          this.start();
        }
      }
    }

    _handleKeyUp(event) {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        this.input.left = false;
      }
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        this.input.right = false;
      }
    }

    _handlePointerMove(event) {
      if (this.autoPlay) {
        return;
      }
      if (event.pointerType === "mouse" && event.type === "pointermove" && event.buttons !== 1) {
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      const normalizedX = (event.clientX - rect.left) / rect.width;
      const worldX = normalizedX * WORLD_WIDTH;
      this.paddle.x = clamp(worldX - this.paddle.width / 2, 0, WORLD_WIDTH - this.paddle.width);
      if (this.state === "ready") {
        this._parkBallOnPaddle();
        this._draw();
      }
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function reflectX(x, radius) {
    const min = radius;
    const max = WORLD_WIDTH - radius;
    let projected = x;
    while (projected < min || projected > max) {
      if (projected < min) {
        projected = min + (min - projected);
      } else {
        projected = max - (projected - max);
      }
    }
    return projected;
  }

  function circleIntersectsRect(circle, rect) {
    const closestX = clamp(circle.x, rect.x, rect.x + rect.w);
    const closestY = clamp(circle.y, rect.y, rect.y + rect.h);
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  }

  function translateState(state) {
    const map = {
      ready: "Ready",
      running: "Running",
      paused: "Paused",
      "game-over": "Finished"
    };
    return map[state] || "Unknown";
  }

  function loadProgressV1() {
    const fallback = { unlockedLevel: 1 };
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) {
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return fallback;
      }
      const unlockedLevel = Number(parsed.unlockedLevel);
      if (!Number.isFinite(unlockedLevel)) {
        return fallback;
      }
      return { unlockedLevel: normalizeUnlockedLevel(unlockedLevel) };
    } catch (_error) {
      return fallback;
    }
  }

  function saveProgressV1(progress) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        unlockedLevel: normalizeUnlockedLevel(progress.unlockedLevel || 1)
      }));
    } catch (_error) {
      return;
    }
  }

  function normalizeUnlockedLevel(level) {
    const numeric = Number(level);
    if (!Number.isFinite(numeric)) {
      return 1;
    }
    return Math.max(1, Math.floor(numeric));
  }

  global.MiniArcade = global.MiniArcade || {};
  global.MiniArcade.createBreakoutGame = createBreakoutGame;
})(window);
