(function registerBreakoutV4(global) {
  const WORLD_WIDTH = 960;
  const WORLD_HEIGHT = 540;
  const PADDLE_SPEED = 600;
  const BALL_RADIUS = 9;
  const BALL_BASE_SPEED = 330;
  const BALL_SPEED_MAX = 820;
  const BRICK_COLUMNS = 10;
  const BRICK_WIDTH = 80;
  const BRICK_HEIGHT = 24;
  const BRICK_GAP = 8;
  const POWER_UP_SIZE = 24;
  const POWER_UP_FALL_SPEED = 188;
  const MAX_SLOW_STACKS = 7;
  const AUTO_SIMULTANEOUS_EPSILON = 0.075;
  const PROGRESS_KEY = "mini-arcade:breakout:v4:progress";

  const POWER_UPS = [
    { type: "expand", label: "W", color: "#57c5ff", weight: 24 },
    { type: "multi", label: "M", color: "#ffb84d", weight: 17 },
    { type: "life", label: "L", color: "#7bf7a9", weight: 15 },
    { type: "slow", label: "S", color: "#d8b6ff", weight: 14 },
    { type: "shield", label: "H", color: "#ff7892", weight: 12 },
    { type: "mass", label: "Q", color: "#ffe66d", weight: 18 }
  ];

  function createBreakoutV4Game() {
    return new BreakoutV4Game();
  }

  class BreakoutV4Game {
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
      this.progress = loadProgressV4();
      this.shieldCharges = 0;
      this.wideStacks = 0;
      this.slowStacks = 0;
      this.speedScale = 1;
      this.ballMass = 1;

      this.paddle = {
        x: 0,
        y: WORLD_HEIGHT - 36,
        width: 128,
        height: 14
      };

      this.balls = [];
      this.bricks = [];
      this.powerUps = [];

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
      this._setStatus(startLevel > 1 ? "V4 ready. Continue from level " + startLevel + "." : "V4 ready. Brick durability scales with level.");
      this._setInstruction("In V4, each level sets brick durability to level value. New Q drop raises ball mass and breaks stronger bricks faster.");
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
        this._setStatus(this.autoPlay ? "Resumed with auto-play." : "Resumed.");
        this._syncHud();
        this._syncControls();
        this.lastFrameTime = performance.now();
        this.animationId = requestAnimationFrame(this._onFrame);
        return;
      }

      this._launchBallFromPaddle();
      this.state = "running";
      this._setStatus(this.autoPlay ? "Running with auto-play." : "Stack power-ups and snowball.");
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
      this.progress = { unlockedLevel: 1, wideStacks: 0 };
      this._saveProgress();
      this.restart();
      this._setStatus("V4 progress reset. Back to level 1.");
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
      this.shieldCharges = 0;
      this.wideStacks = normalizeWideStacks(this.progress.wideStacks);
      this.slowStacks = 0;
      this.speedScale = 1;
      this.ballMass = 1;
      this.powerUps = [];
      this._setupLevel();
      this._resetPaddle();
      this._spawnBallOnPaddle();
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
      this._saveProgress();
    }

    _saveProgress() {
      this.progress.wideStacks = normalizeWideStacks(this.wideStacks);
      saveProgressV4(this.progress);
    }

    _setupLevel() {
      const rowCount = Math.min(4 + this.level, 9);
      const totalBricksWidth = BRICK_COLUMNS * BRICK_WIDTH + (BRICK_COLUMNS - 1) * BRICK_GAP;
      const offsetX = Math.round((WORLD_WIDTH - totalBricksWidth) / 2);
      const offsetY = 56;

      this.bricks = [];
      for (let row = 0; row < rowCount; row += 1) {
        for (let col = 0; col < BRICK_COLUMNS; col += 1) {
          const hp = levelDurabilityBase(this.level);
          this.bricks.push({
            x: offsetX + col * (BRICK_WIDTH + BRICK_GAP),
            y: offsetY + row * (BRICK_HEIGHT + BRICK_GAP),
            w: BRICK_WIDTH,
            h: BRICK_HEIGHT,
            row: row,
            hp: hp
          });
        }
      }
      this.powerUps = [];
    }

    _resetPaddle() {
      this._updatePaddleWidth();
      this.paddle.x = clamp(this.paddle.x, 0, WORLD_WIDTH - this.paddle.width);
      this.paddle.y = WORLD_HEIGHT - 36;
    }

    _updatePaddleWidth() {
      const baseWidth = Math.max(86, 126 - (this.level - 1) * 2);
      const stackBonus = this.wideStacks * 24;
      this.paddle.width = clamp(baseWidth + stackBonus, 86, WORLD_WIDTH - 12);
      this.paddle.x = clamp(this.paddle.x, 0, WORLD_WIDTH - this.paddle.width);
    }

    _spawnBallOnPaddle() {
      this.balls = [{
        x: this.paddle.x + this.paddle.width / 2,
        y: this.paddle.y - BALL_RADIUS - 1,
        radius: BALL_RADIUS,
        vx: 0,
        vy: 0
      }];
    }

    _launchBallFromPaddle() {
      if (this.balls.length === 0) {
        this._spawnBallOnPaddle();
      }
      const speed = (BALL_BASE_SPEED + this.level * 20) * this.speedScale;
      const horizontal = (Math.random() * 0.9 + 0.55) * (Math.random() < 0.5 ? -1 : 1);
      this.balls[0].vx = horizontal * speed * 0.56;
      this.balls[0].vy = -Math.abs(speed);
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
      this._updateBalls(delta);
      this._updatePowerUps(delta);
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

      if (this.state === "ready" && this.balls.length > 0) {
        this.balls[0].x = this.paddle.x + this.paddle.width / 2;
        this.balls[0].y = this.paddle.y - BALL_RADIUS - 1;
      }
    }

    _updateAutoPaddle() {
      const threat = this._getBallThreat();
      let targetX = threat ? threat.landingX : this.paddle.x + this.paddle.width / 2;
      const powerTarget = this._pickPowerUpTarget(threat);
      if (this._shouldChasePowerUp(powerTarget, threat)) {
        targetX = powerTarget.targetX;
      } else if (this._shouldStayForThreat(threat)) {
        targetX = null;
      }

      if (typeof targetX === "number") {
        this._movePaddleToX(targetX);
      }

      if (this.state === "ready" && this.balls.length > 0) {
        this.balls[0].x = this.paddle.x + this.paddle.width / 2;
        this.balls[0].y = this.paddle.y - BALL_RADIUS - 1;
      }
    }

    _shouldStayForThreat(threat) {
      if (!threat || !threat.descending) {
        return false;
      }
      const paddleCenter = this.paddle.x + this.paddle.width / 2;
      const tolerance = this.paddle.width * 0.43 + 6;
      return Math.abs(threat.landingX - paddleCenter) <= tolerance;
    }

    _pickTargetBall() {
      if (this.balls.length === 0) {
        return null;
      }
      let chosen = null;
      for (let i = 0; i < this.balls.length; i += 1) {
        const ball = this.balls[i];
        if (ball.vy > 0) {
          if (!chosen || ball.y > chosen.y) {
            chosen = ball;
          }
        }
      }
      if (chosen) {
        return chosen;
      }
      let highest = this.balls[0];
      for (let i = 1; i < this.balls.length; i += 1) {
        if (this.balls[i].y > highest.y) {
          highest = this.balls[i];
        }
      }
      return highest;
    }

    _getBallThreat() {
      const ball = this._pickTargetBall();
      if (!ball) {
        return null;
      }
      const descending = this.state === "running" && ball.vy > 0;
      if (!descending) {
        return {
          ball: ball,
          descending: false,
          landingX: ball.x,
          impactTime: Number.POSITIVE_INFINITY
        };
      }
      const targetY = this.paddle.y - ball.radius - 1;
      const impactTime = Math.max(0, (targetY - ball.y) / Math.max(1, ball.vy));
      return {
        ball: ball,
        descending: true,
        landingX: this._predictBallLandingX(ball),
        impactTime: impactTime
      };
    }

    _pickPowerUpTarget(threat) {
      if (this.powerUps.length === 0) {
        return null;
      }
      let best = null;
      const catchY = this.paddle.y - POWER_UP_SIZE;

      for (let i = 0; i < this.powerUps.length; i += 1) {
        const item = this.powerUps[i];
        if (item.vy <= 0 || item.y > catchY) {
          continue;
        }

        const targetX = item.x + item.size / 2;
        const timeToCatch = Math.max(0, (catchY - item.y) / item.vy);

        if (threat && threat.descending && Number.isFinite(threat.impactTime)) {
          const nearSameTime = Math.abs(timeToCatch - threat.impactTime) <= AUTO_SIMULTANEOUS_EPSILON;
          const overlapCatch = Math.abs(targetX - threat.landingX) <= this.paddle.width * 0.48;
          if (nearSameTime && !overlapCatch) {
            continue;
          }
        }

        const score = powerUpPriorityV4(item.type) * 3 - timeToCatch * 2;
        if (!best || score > best.score) {
          best = {
            targetX: targetX,
            catchTime: timeToCatch,
            score: score
          };
        }
      }

      return best;
    }

    _shouldChasePowerUp(powerTarget, threat) {
      if (!powerTarget) {
        return false;
      }
      if (!threat || !threat.descending || !Number.isFinite(threat.impactTime)) {
        return true;
      }
      if (powerTarget.catchTime + AUTO_SIMULTANEOUS_EPSILON < threat.impactTime) {
        return true;
      }
      const nearSameTime = Math.abs(powerTarget.catchTime - threat.impactTime) <= AUTO_SIMULTANEOUS_EPSILON;
      if (!nearSameTime) {
        return false;
      }
      return Math.abs(powerTarget.targetX - threat.landingX) <= this.paddle.width * 0.48;
    }

    _predictBallLandingX(ball) {
      if (this.state !== "running" || ball.vy <= 0) {
        return ball.x;
      }
      const targetY = this.paddle.y - ball.radius - 1;
      const time = Math.max(0, (targetY - ball.y) / ball.vy);
      const projected = ball.x + ball.vx * time;
      return reflectX(projected, ball.radius);
    }

    _movePaddleToX(targetX) {
      this.paddle.x = clamp(targetX - this.paddle.width / 2, 0, WORLD_WIDTH - this.paddle.width);
    }

    _updateBalls(delta) {
      for (let i = this.balls.length - 1; i >= 0; i -= 1) {
        const ball = this.balls[i];
        ball.x += ball.vx * delta;
        ball.y += ball.vy * delta;

        if (ball.x - ball.radius <= 0) {
          ball.x = ball.radius;
          ball.vx *= -1;
        } else if (ball.x + ball.radius >= WORLD_WIDTH) {
          ball.x = WORLD_WIDTH - ball.radius;
          ball.vx *= -1;
        }

        if (ball.y - ball.radius <= 0) {
          ball.y = ball.radius;
          ball.vy *= -1;
        }

        if (ball.y - ball.radius > WORLD_HEIGHT) {
          if (this._consumeShield(ball)) {
            continue;
          }
          this.balls.splice(i, 1);
          continue;
        }

        this._handlePaddleBounce(ball);
        this._handleBrickCollision(ball);
      }

      if (this.bricks.length === 0) {
        this._nextLevel();
      } else if (this.balls.length === 0) {
        this._loseLife();
      }
    }

    _handlePaddleBounce(ball) {
      const paddle = this.paddle;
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
      const speed = Math.min(BALL_SPEED_MAX, Math.hypot(ball.vx, ball.vy) * 1.02);
      ball.vx = speed * clamped;
      ball.vy = -Math.sqrt(Math.max(120, speed * speed - ball.vx * ball.vx));
    }

    _handleBrickCollision(ball) {
      for (let index = 0; index < this.bricks.length; index += 1) {
        const brick = this.bricks[index];
        if (!circleIntersectsRect(ball, brick)) {
          continue;
        }

        const overlaps = {
          left: ball.x + ball.radius - brick.x,
          right: brick.x + brick.w - (ball.x - ball.radius),
          top: ball.y + ball.radius - brick.y,
          bottom: brick.y + brick.h - (ball.y - ball.radius)
        };
        const minOverlap = Math.min(overlaps.left, overlaps.right, overlaps.top, overlaps.bottom);
        if (minOverlap === overlaps.left || minOverlap === overlaps.right) {
          ball.vx *= -1;
        } else {
          ball.vy *= -1;
        }

        const damage = Math.max(1, this.ballMass);
        brick.hp -= damage;
        if (brick.hp <= 0) {
          this.bricks.splice(index, 1);
          this.score += 18 + this.level * 2 + damage;
          this._dropPowerUp(brick);
        } else {
          this.score += 4 + damage;
        }
        this._syncHud();
        return;
      }
    }

    _dropPowerUp(brick) {
      const chance = Math.min(0.32 + this.level * 0.035, 0.78);
      if (Math.random() > chance) {
        return;
      }
      const chosen = choosePowerUpType();
      this.powerUps.push({
        type: chosen.type,
        label: chosen.label,
        color: chosen.color,
        x: brick.x + brick.w / 2 - POWER_UP_SIZE / 2,
        y: brick.y + brick.h / 2 - POWER_UP_SIZE / 2,
        size: POWER_UP_SIZE,
        vy: POWER_UP_FALL_SPEED + Math.random() * 22
      });
    }

    _updatePowerUps(delta) {
      for (let i = this.powerUps.length - 1; i >= 0; i -= 1) {
        const item = this.powerUps[i];
        item.y += item.vy * delta;

        if (rectIntersectsRect(item, this.paddle)) {
          this.powerUps.splice(i, 1);
          this._applyPowerUp(item.type);
          continue;
        }
        if (item.y > WORLD_HEIGHT + item.size) {
          this.powerUps.splice(i, 1);
        }
      }
    }

    _applyPowerUp(type) {
      let message = "Power-up collected.";

      if (type === "expand") {
        this.wideStacks += 1;
        this._updatePaddleWidth();
        this._saveProgress();
        message = "Permanent W stack +" + this.wideStacks + ". Paddle size increased.";
      } else if (type === "multi") {
        this._spawnExtraBalls(2);
        message = "Multi-ball added.";
      } else if (type === "life") {
        this.lives = Math.min(9, this.lives + 1);
        message = "Extra life gained.";
      } else if (type === "slow") {
        this.slowStacks = Math.min(MAX_SLOW_STACKS, this.slowStacks + 1);
        const nextScale = Math.max(0.45, Math.pow(0.9, this.slowStacks));
        this._applySpeedScale(nextScale);
        message = "Permanent slow stack +" + this.slowStacks + ".";
      } else if (type === "shield") {
        this.shieldCharges = Math.min(12, this.shieldCharges + 1);
        message = "Shield charge +" + this.shieldCharges + ".";
      } else if (type === "mass") {
        this.ballMass += 1;
        message = "Ball mass +" + this.ballMass + ". Heavy hits now deal " + this.ballMass + " damage.";
      }

      this.score += 30;
      this._syncHud();
      this._setStatus(message);
    }

    _applySpeedScale(nextScale) {
      if (nextScale === this.speedScale) {
        return;
      }
      const ratio = nextScale / this.speedScale;
      for (let i = 0; i < this.balls.length; i += 1) {
        this.balls[i].vx *= ratio;
        this.balls[i].vy *= ratio;
      }
      this.speedScale = nextScale;
    }

    _spawnExtraBalls(count) {
      if (this.balls.length === 0) {
        return;
      }
      const source = this.balls[0];
      const speed = Math.max(BALL_BASE_SPEED * this.speedScale, Math.hypot(source.vx, source.vy));
      for (let i = 0; i < count; i += 1) {
        const offset = i === 0 ? -0.58 : 0.58;
        this.balls.push({
          x: source.x,
          y: source.y,
          radius: BALL_RADIUS,
          vx: clamp(source.vx + speed * offset, -BALL_SPEED_MAX, BALL_SPEED_MAX),
          vy: -Math.abs(source.vy * (0.88 + Math.random() * 0.2))
        });
      }
    }

    _consumeShield(ball) {
      if (this.shieldCharges <= 0) {
        return false;
      }
      this.shieldCharges -= 1;
      ball.x = clamp(ball.x, ball.radius, WORLD_WIDTH - ball.radius);
      ball.y = WORLD_HEIGHT - ball.radius - 3;
      ball.vy = -Math.max(220, Math.abs(ball.vy));
      if (Math.abs(ball.vx) < 130) {
        ball.vx = (Math.random() < 0.5 ? -1 : 1) * 170;
      }
      this._setStatus("Shield saved one ball.");
      this._syncHud();
      return true;
    }

    _nextLevel() {
      this.level += 1;
      this._unlockLevel(this.level);
      this._setupLevel();
      this._resetPaddle();
      this._spawnBallOnPaddle();
      this.state = "ready";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._syncHud();
      this._setStatus("Level " + this.level + ". Durability raised, stacks kept.");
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

      this.powerUps = [];
      this._resetPaddle();
      this._spawnBallOnPaddle();
      this.state = "ready";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._syncHud();
      this._setStatus("Ball lost. Permanent stacks remain. Lives left: " + this.lives + ".");
      this._syncControls();
    }

    _draw() {
      const ctx = this.ctx;
      if (!ctx) {
        return;
      }

      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      const bg = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
      bg.addColorStop(0, "#081823");
      bg.addColorStop(1, "#11263a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      ctx.strokeStyle = "rgba(122, 190, 229, 0.12)";
      for (let y = 0; y < WORLD_HEIGHT; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WORLD_WIDTH, y);
        ctx.stroke();
      }

      this._drawBricks(ctx);
      this._drawPowerUps(ctx);
      this._drawPaddle(ctx);
      this._drawBalls(ctx);
      this._drawBuffBar(ctx);
      this._drawOverlay(ctx);
    }

    _drawBricks(ctx) {
      const palette = ["#73d8ff", "#93f0a2", "#ffd977", "#ffb87f", "#ff89a2", "#ccbeff", "#8beee4", "#f7c6ff", "#efef95"];
      for (let i = 0; i < this.bricks.length; i += 1) {
        const brick = this.bricks[i];
        const color = palette[brick.row % palette.length];
        ctx.fillStyle = color;
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
        ctx.strokeStyle = "rgba(6, 23, 34, 0.5)";
        ctx.strokeRect(brick.x + 0.5, brick.y + 0.5, brick.w - 1, brick.h - 1);
        if (brick.hp > 1) {
          ctx.fillStyle = "rgba(6, 22, 33, 0.76)";
          ctx.font = "700 14px Chakra Petch";
          ctx.textAlign = "center";
          ctx.fillText(String(brick.hp), brick.x + brick.w / 2, brick.y + brick.h - 7);
        }
      }
    }

    _drawPowerUps(ctx) {
      for (let i = 0; i < this.powerUps.length; i += 1) {
        const item = this.powerUps[i];
        ctx.fillStyle = item.color;
        ctx.fillRect(item.x, item.y, item.size, item.size);
        ctx.strokeStyle = "rgba(7, 20, 28, 0.45)";
        ctx.strokeRect(item.x + 0.5, item.y + 0.5, item.size - 1, item.size - 1);
        ctx.fillStyle = "#082130";
        ctx.font = "700 15px Chakra Petch";
        ctx.textAlign = "center";
        ctx.fillText(item.label, item.x + item.size / 2, item.y + item.size / 2 + 5);
      }
    }

    _drawPaddle(ctx) {
      const gradient = ctx.createLinearGradient(this.paddle.x, this.paddle.y, this.paddle.x + this.paddle.width, this.paddle.y);
      gradient.addColorStop(0, "#61d5ff");
      gradient.addColorStop(1, "#ffdf78");
      ctx.fillStyle = gradient;
      ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);

      if (this.shieldCharges > 0) {
        ctx.strokeStyle = "rgba(255, 121, 145, 0.95)";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.paddle.x - 2, this.paddle.y - 2, this.paddle.width + 4, this.paddle.height + 4);
        ctx.lineWidth = 1;
      }
    }

    _drawBalls(ctx) {
      for (let i = 0; i < this.balls.length; i += 1) {
        const ball = this.balls[i];
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(131, 221, 255, 0.95)";
        ctx.shadowBlur = 11;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    _drawBuffBar(ctx) {
      const labels = [];
      labels.push("Q x" + this.ballMass);
      if (this.wideStacks > 0) {
        labels.push("W x" + this.wideStacks);
      }
      if (this.slowStacks > 0) {
        labels.push("S x" + this.slowStacks);
        labels.push("SPD " + Math.round(this.speedScale * 100) + "%");
      }
      if (this.shieldCharges > 0) {
        labels.push("H x" + this.shieldCharges);
      }
      if (this.autoPlay) {
        labels.push("AUTO ON");
      }
      if (labels.length === 0) {
        return;
      }

      ctx.fillStyle = "rgba(3, 16, 24, 0.62)";
      ctx.fillRect(10, 10, 470, 28);
      ctx.fillStyle = "#d5f2ff";
      ctx.font = "600 14px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText(labels.join("  |  "), 18, 29);
    }

    _drawOverlay(ctx) {
      if (this.state !== "ready" && this.state !== "paused" && this.state !== "game-over") {
        return;
      }

      ctx.fillStyle = "rgba(1, 8, 12, 0.52)";
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      ctx.fillStyle = "#e8faff";
      ctx.textAlign = "center";
      ctx.font = "700 34px Chakra Petch";

      if (this.state === "paused") {
        ctx.fillText("PAUSED", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
        ctx.font = "600 18px Chakra Petch";
        ctx.fillText("Press pause or start to continue.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 26);
        return;
      }

      if (this.state === "game-over") {
        const title = this.lives > 0 ? "YOU WIN" : "GAME OVER";
        ctx.fillText(title, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
        ctx.font = "600 18px Chakra Petch";
        ctx.fillText("Restart for a new run.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 26);
        return;
      }

      ctx.fillText("BREAKOUT V4", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
      ctx.font = "600 18px Chakra Petch";
      ctx.fillText("Durability scales each level. Farm Q for heavy ball.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 26);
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
      if (this.state === "ready" && this.balls.length > 0) {
        this.balls[0].x = this.paddle.x + this.paddle.width / 2;
        this.balls[0].y = this.paddle.y - BALL_RADIUS - 1;
        this._draw();
      }
    }
  }

  function choosePowerUpType() {
    let total = 0;
    for (let i = 0; i < POWER_UPS.length; i += 1) {
      total += POWER_UPS[i].weight;
    }
    let hit = Math.random() * total;
    for (let i = 0; i < POWER_UPS.length; i += 1) {
      hit -= POWER_UPS[i].weight;
      if (hit <= 0) {
        return POWER_UPS[i];
      }
    }
    return POWER_UPS[0];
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

  function rectIntersectsRect(a, b) {
    return a.x < b.x + b.width &&
      a.x + a.size > b.x &&
      a.y < b.y + b.height &&
      a.y + a.size > b.y;
  }

  function powerUpPriorityV4(type) {
    if (type === "mass") {
      return 8;
    }
    if (type === "expand") {
      return 7;
    }
    if (type === "life") {
      return 5.5;
    }
    if (type === "shield") {
      return 5;
    }
    if (type === "multi") {
      return 4.5;
    }
    if (type === "slow") {
      return 4;
    }
    return 2;
  }

  function translateState(state) {
    if (state === "ready") {
      return "Ready";
    }
    if (state === "running") {
      return "Running";
    }
    if (state === "paused") {
      return "Paused";
    }
    if (state === "game-over") {
      return "Finished";
    }
    return "Unknown";
  }

  function loadProgressV4() {
    const fallback = { unlockedLevel: 1, wideStacks: 0 };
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
      return {
        unlockedLevel: normalizeUnlockedLevel(unlockedLevel),
        wideStacks: normalizeWideStacks(parsed.wideStacks)
      };
    } catch (_error) {
      return fallback;
    }
  }

  function saveProgressV4(progress) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        unlockedLevel: normalizeUnlockedLevel(progress.unlockedLevel || 1),
        wideStacks: normalizeWideStacks(progress.wideStacks)
      }));
    } catch (_error) {
      return;
    }
  }

  function levelDurabilityBase(level) {
    const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
    if (safeLevel === 1) {
      return 1;
    }
    if (safeLevel === 2) {
      return 2;
    }
    return Math.pow(2, safeLevel);
  }

  function normalizeUnlockedLevel(level) {
    const numeric = Number(level);
    if (!Number.isFinite(numeric)) {
      return 1;
    }
    return Math.max(1, Math.floor(numeric));
  }

  function normalizeWideStacks(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
      return 0;
    }
    return Math.max(0, Math.floor(numeric));
  }

  global.MiniArcade = global.MiniArcade || {};
  global.MiniArcade.createBreakoutV4Game = createBreakoutV4Game;
})(window);
