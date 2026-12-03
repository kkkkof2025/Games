(function registerBreakoutV11(global) {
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
  const MAX_RUSH_STACKS = 8;
  const AUTO_SIMULTANEOUS_EPSILON = 0.075;
  const PHYSICS_MAX_STEP = 0.034;
  const PHYSICS_MIN_STEP = 0.0045;
  const SAFE_MOVE_PIXELS_PER_STEP = 9.5;
  const AUTOSAVE_INTERVAL = 2.5;
  const PROGRESS_KEY = "mini-arcade:breakout:v11:progress";
  const CONFIG_KEY = "mini-arcade:breakout:v11:config";

  const DEFAULT_CONFIG = {
    penetrationFactor: 1.36,
    armorRateBase: 0.14,
    armorRatePerLevel: 0.012,
    armorRateMax: 0.28,
    coreRateBase: 0.08,
    coreRatePerLevel: 0.009,
    coreRateMax: 0.2,
    corePulseRadiusScale: 0.98,
    dropBase: 0.26,
    dropPerLevel: 0.022,
    dropMax: 0.62,
    rushExponent: 1.08,
    autoStayFactor: 0.43,
    maxActiveBalls: 20,
    splitterChance: 0.16,
    ballTypeDropDecay: 0.22,
    ballTypeDropMinScale: 0.34,
    comboWindow: 1.4,
    comboDropBonusPerStack: 0.012,
    comboDropBonusMax: 0.24,
    furyThreshold: 10,
    furyDuration: 8,
    furyScoreMultiplier: 1.6,
    furyCoreBoost: 1.25,
    bossHpBase: 180,
    bossHpPerLevel: 36,
    bossHpScale: 1.16,
    bossMoveSpeed: 130,
    bossShotInterval: 1.6,
    bossProjectileSpeed: 250,
    bossDamageScale: 5.2,
    elementWeakBonus: 1.35,
    elementResistPenalty: 0.78,
    elementReactionBonus: 2.8,
    echoChargePerHit: 0.07,
    echoGhostCount: 2,
    echoGhostDuration: 4,
    echoGhostDamageScale: 0.56,
    stabilityGainPerHit: 1.8,
    stabilityGainReaction: 6.5,
    stabilityDecayPerSecond: 3.2,
    stabilityOverloadThreshold: 100,
    stabilityScoreBonusMax: 0.45,
    overloadDuration: 7,
    overloadPaddlePenalty: 0.22,
    mirrorTraitBonus: 0.2
  };

  const POWER_UPS = [
    { type: "expand", label: "W", color: "#57c5ff", weight: 14 },
    { type: "multi", label: "M", color: "#ffb84d", weight: 8 },
    { type: "life", label: "L", color: "#7bf7a9", weight: 10 },
    { type: "slow", label: "S", color: "#d8b6ff", weight: 7 },
    { type: "shield", label: "H", color: "#ff7892", weight: 9 },
    { type: "mass", label: "Q", color: "#ffe66d", weight: 12 },
    { type: "rush", label: "R", color: "#ff9f5b", weight: 12 },
    { type: "ball-lightning", label: "T", color: "#7de3ff", weight: 17 },
    { type: "ball-pierce", label: "P", color: "#ffd37d", weight: 16 },
    { type: "ball-giant", label: "G", color: "#ffa7a7", weight: 9 },
    { type: "ball-splitter", label: "X", color: "#c9b0ff", weight: 12 },
    { type: "ball-plasma", label: "N", color: "#9bffde", weight: 14 },
    { type: "combo-burst", label: "Z", color: "#ffd9ff", weight: 10 }
  ];

  const ELEMENT_TYPES = ["neutral", "fire", "ice", "storm", "void"];

  function createBreakoutV11Game() {
    return new BreakoutV11Game();
  }

  class BreakoutV11Game {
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
      this.progress = loadProgressV11();
      this.config = loadConfigV11();
      this.shieldCharges = 0;
      this.wideStacks = 0;
      this.slowStacks = 0;
      this.rushStacks = 0;
      this.speedScale = 1;
      this.ballMass = 1;
      this.lastImpulse = 1;
      this.penetrationHits = 0;
      this.lastChainCount = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.furyTimer = 0;
      this.bestCombo = 0;
      this.ballInventory = normalizeBallInventory(this.progress.inventory);
      this.stagePhase = "bricks";
      this.boss = null;
      this.bossProjectiles = [];
      this.bossDamageBoost = 1;
      this.mirrorDamageBoost = 1;
      this.echoCharge = 0;
      this.echoGhosts = [];
      this.stability = 0;
      this.overloadTimer = 0;
      this.evolutionChoices = [];
      this.evolutionPickCount = 0;
      this.awaitingEvolution = false;
      this.lastReaction = "";
      this.lastReactionTimer = 0;
      this.autoSaveTimer = 0;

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
      this._setStatus("V11 ready. Rift systems online.");
      this._setInstruction("Clear bricks, beat mini boss, draft evolution, trigger ECHO (E), and manage rift stability.");
      this._syncControls();
      const startLevel = this._getStartLevel();
      this._setStatus(startLevel > 1 ? "V11 ready. Continue from level " + startLevel + "." : "V11 ready. Rift systems online.");
      this._setInstruction("Clear bricks, beat mini boss, draft evolution, trigger ECHO (E), and manage rift stability.");
    }

    start() {
      if (this.state === "evolution") {
        this._setStatus("Choose one evolution first (1/2/3).");
        return;
      }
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
      this._setStatus(this.autoPlay ? "Running with auto-play." : "Build momentum, trigger echoes, and ride rift overdrive.");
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

    getConfigSchema() {
      return [
        { key: "penetrationFactor", label: "Penetration Factor", type: "number", min: 1, max: 2.4, step: 0.01 },
        { key: "armorRateBase", label: "Armor Base Rate", type: "number", min: 0, max: 0.5, step: 0.01 },
        { key: "armorRatePerLevel", label: "Armor Rate / Level", type: "number", min: 0, max: 0.05, step: 0.001 },
        { key: "coreRateBase", label: "Core Base Rate", type: "number", min: 0, max: 0.35, step: 0.01 },
        { key: "coreRatePerLevel", label: "Core Rate / Level", type: "number", min: 0, max: 0.05, step: 0.001 },
        { key: "corePulseRadiusScale", label: "Core Pulse Radius", type: "number", min: 0.7, max: 1.8, step: 0.01 },
        { key: "dropBase", label: "Drop Base Rate", type: "number", min: 0.05, max: 0.9, step: 0.01 },
        { key: "dropPerLevel", label: "Drop Rate / Level", type: "number", min: 0, max: 0.06, step: 0.001 },
        { key: "dropMax", label: "Drop Max Rate", type: "number", min: 0.1, max: 1, step: 0.01 },
        { key: "rushExponent", label: "Rush Growth", type: "number", min: 1, max: 1.25, step: 0.01 },
        { key: "autoStayFactor", label: "Auto Stay Factor", type: "number", min: 0.2, max: 0.7, step: 0.01 },
        { key: "maxActiveBalls", label: "Max Active Balls", type: "integer", min: 1, max: 60, step: 1 },
        { key: "splitterChance", label: "Splitter Chance", type: "number", min: 0.05, max: 0.8, step: 0.01 },
        { key: "ballTypeDropDecay", label: "Ball Type Drop Decay", type: "number", min: 0, max: 0.8, step: 0.01 },
        { key: "ballTypeDropMinScale", label: "Ball Type Min Weight", type: "number", min: 0.15, max: 0.9, step: 0.01 },
        { key: "comboWindow", label: "Combo Window (s)", type: "number", min: 0.6, max: 3, step: 0.05 },
        { key: "comboDropBonusPerStack", label: "Combo Drop Bonus / Stack", type: "number", min: 0, max: 0.05, step: 0.001 },
        { key: "comboDropBonusMax", label: "Combo Drop Bonus Max", type: "number", min: 0, max: 0.5, step: 0.01 },
        { key: "furyThreshold", label: "Fury Combo Threshold", type: "integer", min: 4, max: 30, step: 1 },
        { key: "furyDuration", label: "Fury Duration (s)", type: "number", min: 2, max: 18, step: 0.5 },
        { key: "furyScoreMultiplier", label: "Fury Score Multiplier", type: "number", min: 1, max: 4, step: 0.1 },
        { key: "furyCoreBoost", label: "Fury Core Radius Boost", type: "number", min: 1, max: 2.5, step: 0.05 },
        { key: "bossHpBase", label: "Boss HP Base", type: "integer", min: 60, max: 1200, step: 10 },
        { key: "bossHpPerLevel", label: "Boss HP / Level", type: "integer", min: 10, max: 240, step: 2 },
        { key: "bossHpScale", label: "Boss HP Scale", type: "number", min: 1, max: 1.4, step: 0.01 },
        { key: "bossMoveSpeed", label: "Boss Move Speed", type: "number", min: 50, max: 380, step: 1 },
        { key: "bossShotInterval", label: "Boss Shot Interval", type: "number", min: 0.3, max: 4, step: 0.05 },
        { key: "bossProjectileSpeed", label: "Boss Shot Speed", type: "number", min: 120, max: 620, step: 5 },
        { key: "bossDamageScale", label: "Boss Damage Scale", type: "number", min: 1, max: 16, step: 0.1 },
        { key: "elementWeakBonus", label: "Element Weak Bonus", type: "number", min: 1, max: 2.5, step: 0.01 },
        { key: "elementResistPenalty", label: "Element Resist Penalty", type: "number", min: 0.35, max: 1, step: 0.01 },
        { key: "elementReactionBonus", label: "Element Reaction Bonus", type: "number", min: 0.5, max: 8, step: 0.1 },
        { key: "echoChargePerHit", label: "Echo Charge / Hit", type: "number", min: 0.01, max: 0.4, step: 0.01 },
        { key: "echoGhostCount", label: "Echo Ghost Count", type: "integer", min: 1, max: 5, step: 1 },
        { key: "echoGhostDuration", label: "Echo Duration (s)", type: "number", min: 1.5, max: 10, step: 0.5 },
        { key: "echoGhostDamageScale", label: "Echo Damage Scale", type: "number", min: 0.2, max: 1.1, step: 0.01 },
        { key: "stabilityGainPerHit", label: "Stability Gain / Hit", type: "number", min: 0.2, max: 8, step: 0.1 },
        { key: "stabilityGainReaction", label: "Stability Gain / Reaction", type: "number", min: 1, max: 20, step: 0.5 },
        { key: "stabilityDecayPerSecond", label: "Stability Decay", type: "number", min: 0.4, max: 12, step: 0.1 },
        { key: "stabilityOverloadThreshold", label: "Overload Threshold", type: "number", min: 40, max: 220, step: 1 },
        { key: "stabilityScoreBonusMax", label: "Stability Score Bonus Max", type: "number", min: 0.1, max: 1.2, step: 0.01 },
        { key: "overloadDuration", label: "Overload Duration (s)", type: "number", min: 2, max: 16, step: 0.5 },
        { key: "overloadPaddlePenalty", label: "Overload Paddle Penalty", type: "number", min: 0.05, max: 0.45, step: 0.01 },
        { key: "mirrorTraitBonus", label: "Mirror Trait Bonus", type: "number", min: 0.05, max: 0.8, step: 0.01 }
      ];
    }

    getConfig() {
      return Object.assign({}, this.config);
    }

    updateConfig(partial) {
      if (!partial || typeof partial !== "object") {
        return;
      }
      this.config = sanitizeConfigV11(Object.assign({}, this.config, partial));
      saveConfigV11(this.config);
      this._recomputeSpeedScale();
    }

    resetConfig() {
      this.config = sanitizeConfigV11(DEFAULT_CONFIG);
      saveConfigV11(this.config);
      this._recomputeSpeedScale();
      this._setStatus("V11 config reset to defaults.");
    }

    resetProgress() {
      this.progress = {
        unlockedLevel: 1,
        wideStacks: 0,
        inventory: createDefaultInventory()
      };
      this.ballInventory = normalizeBallInventory(this.progress.inventory);
      saveProgressV11(this.progress);
      this.restart();
      this._setStatus("V11 progress reset. Back to level 1.");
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
      this._saveProgress();
      this._detachEvents();
    }

    _resetSession() {
      this.score = 0;
      this.lives = 3;
      this.level = this._getStartLevel();
      this.ballInventory = normalizeBallInventory(this.progress.inventory);
      this.shieldCharges = 0;
      this.wideStacks = normalizeWideStacks(this.progress.wideStacks);
      this.slowStacks = 0;
      this.rushStacks = 0;
      this.speedScale = 1;
      this.ballMass = 1;
      this.lastImpulse = 1;
      this.penetrationHits = 0;
      this.lastChainCount = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.furyTimer = 0;
      this.bestCombo = 0;
      this.powerUps = [];
      this.stagePhase = "bricks";
      this.boss = null;
      this.bossProjectiles = [];
      this.mirrorDamageBoost = 1;
      this.echoCharge = 0;
      this.echoGhosts = [];
      this.stability = 0;
      this.overloadTimer = 0;
      this.evolutionChoices = [];
      this.awaitingEvolution = false;
      this.evolutionPickCount = 0;
      this.lastReaction = "";
      this.lastReactionTimer = 0;
      this.autoSaveTimer = 0;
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
      this.progress.inventory = normalizeBallInventory(this.ballInventory);
      this.progress.wideStacks = normalizeWideStacks(this.wideStacks);
      saveProgressV11(this.progress);
    }

    _setupLevel() {
      this.stagePhase = "bricks";
      this.boss = null;
      this.bossProjectiles = [];
      const rowCount = Math.min(4 + this.level, 9);
      const totalBricksWidth = BRICK_COLUMNS * BRICK_WIDTH + (BRICK_COLUMNS - 1) * BRICK_GAP;
      const offsetX = Math.round((WORLD_WIDTH - totalBricksWidth) / 2);
      const offsetY = 56;

      this.bricks = [];
      for (let row = 0; row < rowCount; row += 1) {
        for (let col = 0; col < BRICK_COLUMNS; col += 1) {
          const kind = this._pickBrickKind(this.level);
          let hp = levelDurabilityBase(this.level);
          if (kind === "armor") {
            hp += 2 + Math.floor(this.level / 4);
          } else if (kind === "core") {
            hp = Math.max(1, hp - 1);
          }
          this.bricks.push({
            x: offsetX + col * (BRICK_WIDTH + BRICK_GAP),
            y: offsetY + row * (BRICK_HEIGHT + BRICK_GAP),
            w: BRICK_WIDTH,
            h: BRICK_HEIGHT,
            row: row,
            hp: hp,
            kind: kind,
            armorArmed: kind === "armor",
            element: pickBrickElement(this.level)
          });
        }
      }
      this.powerUps = [];
    }

    _pickBrickKind(level) {
      const roll = Math.random();
      const armorRate = Math.min(this.config.armorRateBase + level * this.config.armorRatePerLevel, this.config.armorRateMax);
      const coreRate = Math.min(this.config.coreRateBase + level * this.config.coreRatePerLevel, this.config.coreRateMax);
      if (roll < coreRate) {
        return "core";
      }
      if (roll < coreRate + armorRate) {
        return "armor";
      }
      return "normal";
    }

    _resetPaddle() {
      this._updatePaddleWidth();
      this.paddle.x = clamp(this.paddle.x, 0, WORLD_WIDTH - this.paddle.width);
      this.paddle.y = WORLD_HEIGHT - 36;
    }

    _updatePaddleWidth() {
      const baseWidth = Math.max(86, 126 - (this.level - 1) * 2);
      const stackBonus = this.wideStacks * 24;
      const overloadPenalty = this._isOverloadActive() ? (1 - this.config.overloadPaddlePenalty) : 1;
      this.paddle.width = clamp((baseWidth + stackBonus) * overloadPenalty, 72, WORLD_WIDTH - 12);
      this.paddle.x = clamp(this.paddle.x, 0, WORLD_WIDTH - this.paddle.width);
    }

    _spawnBallOnPaddle() {
      const lineup = this._buildInventoryLineup();
      const centerX = this.paddle.x + this.paddle.width / 2;
      const gap = 14;
      const origin = centerX - ((lineup.length - 1) * gap) / 2;
      this.balls = lineup.map((ballDef, index) => ({
        x: clamp(origin + index * gap, BALL_RADIUS + 2, WORLD_WIDTH - BALL_RADIUS - 2),
        y: this.paddle.y - ballDef.radius - 1,
        radius: ballDef.radius,
        vx: 0,
        vy: 0,
        kind: ballDef.kind,
        speedMult: ballDef.speedMult,
        damageMult: ballDef.damageMult,
        element: ballDef.element,
        pierce: ballDef.pierce,
        splitChance: ballDef.splitChance
      }));
    }

    _launchBallFromPaddle() {
      if (this.balls.length === 0) {
        this._spawnBallOnPaddle();
      }
      const total = this.balls.length;
      for (let i = 0; i < this.balls.length; i += 1) {
        const ball = this.balls[i];
        if (Math.abs(ball.vx) > 0.001 || Math.abs(ball.vy) > 0.001) {
          continue;
        }
        const speedBase = (BALL_BASE_SPEED + this.level * 20) * this.speedScale;
        const speed = speedBase * (ball.speedMult || 1);
        const spread = total <= 1 ? 0 : (i - (total - 1) / 2) / Math.max(1, total - 1);
        const horizontal = clamp(spread * 1.05 + (Math.random() * 0.22 - 0.11), -0.92, 0.92);
        ball.vx = horizontal * speed;
        ball.vy = -Math.sqrt(Math.max(120, speed * speed - ball.vx * ball.vx));
      }
    }

    _buildInventoryLineup() {
      const balls = [];
      const inventory = this.ballInventory;
      balls.push(createBallProfile("base", 1));
      if (inventory.giant > 0) {
        balls.push(createBallProfile("giant", inventory.giant));
      }
      for (let i = 0; i < inventory.lightning; i += 1) {
        balls.push(createBallProfile("lightning", 1));
      }
      for (let i = 0; i < inventory.pierce; i += 1) {
        balls.push(createBallProfile("pierce", 1));
      }
      for (let i = 0; i < inventory.splitter; i += 1) {
        balls.push(createBallProfile("splitter", this.config.splitterChance));
      }
      for (let i = 0; i < inventory.plasma; i += 1) {
        balls.push(createBallProfile("plasma", 1));
      }

      const cap = clamp(Math.floor(this.config.maxActiveBalls), 1, 60);
      if (balls.length > cap) {
        balls.length = cap;
      }
      return balls;
    }

    _frame(timestamp) {
      const delta = Math.min((timestamp - this.lastFrameTime) / 1000, PHYSICS_MAX_STEP) * this.timeMultiplier;
      this.lastFrameTime = timestamp;

      let remaining = delta;
      while (remaining > 0 && this.state === "running") {
        const stepCap = this._computeAdaptiveStepLimit();
        const step = Math.max(PHYSICS_MIN_STEP, Math.min(stepCap, remaining));
        this._update(step);
        remaining -= step;
      }
      this._draw();

      if (this.state === "running") {
        this.animationId = requestAnimationFrame(this._onFrame);
      }
    }

    _update(delta) {
      this._updateComboState(delta);
      this._updateRiftState(delta);
      this._updatePaddle(delta);
      this._updateBalls(delta);
      this._updateEchoGhosts(delta);
      this._updateBoss(delta);
      this._updateBossProjectiles(delta);
      this._updatePowerUps(delta);
      if (this.autoPlay && this.echoCharge >= 1 && this.state === "running" && (this.stagePhase === "boss" || this.comboCount >= Math.floor(this.config.furyThreshold * 0.7))) {
        this._activateEcho();
      }
      this.autoSaveTimer += delta;
      if (this.autoSaveTimer >= AUTOSAVE_INTERVAL) {
        this.autoSaveTimer = 0;
        this._saveProgress();
      }
    }

    _computeAdaptiveStepLimit() {
      if (!this.balls || this.balls.length === 0) {
        return PHYSICS_MAX_STEP;
      }
      let maxSpeed = 0;
      for (let i = 0; i < this.balls.length; i += 1) {
        const ball = this.balls[i];
        const speed = Math.hypot(ball.vx || 0, ball.vy || 0);
        if (speed > maxSpeed) {
          maxSpeed = speed;
        }
      }
      if (!Number.isFinite(maxSpeed) || maxSpeed <= 0) {
        return PHYSICS_MAX_STEP;
      }
      return clamp(SAFE_MOVE_PIXELS_PER_STEP / maxSpeed, PHYSICS_MIN_STEP, PHYSICS_MAX_STEP);
    }

    _getBallMinSpeed(ball) {
      const ballScale = clampNumber(ball && ball.speedMult, 0.6, 2.5, 1);
      return BALL_BASE_SPEED * this.speedScale * ballScale * 0.48;
    }

    _stabilizeBallVelocity(ball) {
      if (!ball) {
        return;
      }
      if (!Number.isFinite(ball.vx) || !Number.isFinite(ball.vy)) {
        const fallback = Math.max(170, this._getBallMinSpeed(ball));
        const dir = Math.random() < 0.5 ? -1 : 1;
        ball.vx = dir * fallback * 0.62;
        ball.vy = -fallback * 0.78;
        return;
      }

      const speedCap = BALL_SPEED_MAX * Math.max(1, ball.speedMult || 1) * 1.08;
      const minSpeed = Math.max(150, this._getBallMinSpeed(ball));
      let speed = Math.hypot(ball.vx, ball.vy);
      if (speed <= 0.001) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        ball.vx = dir * minSpeed * 0.58;
        ball.vy = -minSpeed * 0.82;
        speed = Math.hypot(ball.vx, ball.vy);
      }

      if (speed < minSpeed) {
        const ratio = minSpeed / Math.max(0.001, speed);
        ball.vx *= ratio;
        ball.vy *= ratio;
        speed = minSpeed;
      } else if (speed > speedCap) {
        const ratio = speedCap / speed;
        ball.vx *= ratio;
        ball.vy *= ratio;
        speed = speedCap;
      }

      const minHorizontal = Math.max(88, speed * 0.12);
      if (Math.abs(ball.vx) < minHorizontal) {
        const signX = ball.vx === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(ball.vx);
        ball.vx = signX * minHorizontal;
      }
      const minVertical = Math.max(150, speed * 0.28);
      if (Math.abs(ball.vy) < minVertical) {
        const signY = ball.vy === 0 ? -1 : Math.sign(ball.vy);
        ball.vy = signY * minVertical;
      }
    }

    _updateComboState(delta) {
      if (this.lastReactionTimer > 0) {
        this.lastReactionTimer = Math.max(0, this.lastReactionTimer - delta);
        if (this.lastReactionTimer === 0) {
          this.lastReaction = "";
        }
      }
      if (this.furyTimer > 0) {
        this.furyTimer = Math.max(0, this.furyTimer - delta);
      }
      if (this.comboTimer > 0) {
        this.comboTimer = Math.max(0, this.comboTimer - delta);
        if (this.comboTimer === 0) {
          this.comboCount = 0;
        }
      }
    }

    _updateRiftState(delta) {
      const wasOverloaded = this.overloadTimer > 0;
      if (this.stability > 0) {
        this.stability = Math.max(0, this.stability - this.config.stabilityDecayPerSecond * delta);
      }
      if (this.overloadTimer > 0) {
        this.overloadTimer = Math.max(0, this.overloadTimer - delta);
      }
      if (wasOverloaded && this.overloadTimer === 0) {
        this._updatePaddleWidth();
      }
      const threshold = Math.max(10, this.config.stabilityOverloadThreshold);
      if (this.stability >= threshold && this.overloadTimer <= 0) {
        this.stability = threshold * 0.52;
        this.overloadTimer = this.config.overloadDuration;
        this._updatePaddleWidth();
        this._setStatus("RIFT OVERLOAD! Risk up, reward up.");
      }
    }

    _isOverloadActive() {
      return this.overloadTimer > 0;
    }

    _gainStability(amount) {
      if (!Number.isFinite(amount) || amount <= 0) {
        return;
      }
      this.stability = clamp(this.stability + amount, 0, this.config.stabilityOverloadThreshold * 1.4);
    }

    _gainEchoCharge(amount) {
      if (!Number.isFinite(amount) || amount <= 0) {
        return;
      }
      this.echoCharge = clamp(this.echoCharge + amount, 0, 1);
    }

    _activateEcho() {
      if (this.echoCharge < 1 || this.state !== "running" || this.balls.length === 0) {
        return false;
      }
      const sourceBalls = this.balls.slice(0, Math.max(1, Math.floor(this.config.echoGhostCount)));
      const duration = this.config.echoGhostDuration;
      for (let i = 0; i < sourceBalls.length; i += 1) {
        const source = sourceBalls[i];
        const dir = i % 2 === 0 ? 1 : -1;
        const spread = (i - (sourceBalls.length - 1) / 2) * 0.18;
        this.echoGhosts.push({
          x: source.x,
          y: source.y,
          vx: source.vx * (0.9 + spread * dir),
          vy: source.vy * (0.9 - spread * dir),
          radius: Math.max(4, source.radius * 0.72),
          life: duration,
          damageMult: (source.damageMult || 1) * this.config.echoGhostDamageScale,
          element: source.element || getBallElement(source.kind)
        });
      }
      this.echoCharge = 0;
      this._setStatus("Echo launched!");
      return true;
    }

    _updateEchoGhosts(delta) {
      if (!this.echoGhosts || this.echoGhosts.length === 0) {
        return;
      }
      for (let i = this.echoGhosts.length - 1; i >= 0; i -= 1) {
        const ghost = this.echoGhosts[i];
        ghost.life -= delta;
        if (ghost.life <= 0) {
          this.echoGhosts.splice(i, 1);
          continue;
        }
        ghost.x += ghost.vx * delta;
        ghost.y += ghost.vy * delta;

        if (ghost.x - ghost.radius <= 0) {
          ghost.x = ghost.radius;
          ghost.vx *= -1;
        } else if (ghost.x + ghost.radius >= WORLD_WIDTH) {
          ghost.x = WORLD_WIDTH - ghost.radius;
          ghost.vx *= -1;
        }
        if (ghost.y - ghost.radius <= 0) {
          ghost.y = ghost.radius;
          ghost.vy *= -1;
        }
        if (ghost.y - ghost.radius > WORLD_HEIGHT + 20) {
          this.echoGhosts.splice(i, 1);
          continue;
        }

        if (this.stagePhase === "boss") {
          this._handleEchoGhostBossCollision(ghost);
        } else {
          this._handleEchoGhostBrickCollision(ghost);
        }
      }
    }

    _handleEchoGhostBossCollision(ghost) {
      if (!this.boss || !circleIntersectsRect(ghost, this.boss)) {
        return;
      }
      const impulse = this._computeImpulse(ghost);
      const elementScale = getElementDamageScale(ghost.element, this.boss.element, this.config);
      const mirrorScale = this._getMirrorTraitDamageScale();
      const damageScale = this.config.bossDamageScale * mirrorScale * elementScale;
      const damage = Math.max(1, Math.floor(impulse * damageScale * (ghost.damageMult || 0.5)));
      this.boss.hp -= damage;
      this._gainStability(this.config.stabilityGainPerHit * 0.9);
      ghost.vy = -Math.abs(ghost.vy) * 0.95;
      if (this.boss.hp <= 0) {
        this._awardScore(160 + this.level * 30);
        this._onBossDefeated();
      }
    }

    _handleEchoGhostBrickCollision(ghost) {
      for (let index = 0; index < this.bricks.length; index += 1) {
        const brick = this.bricks[index];
        if (!circleIntersectsRect(ghost, brick)) {
          continue;
        }
        const impulse = this._computeImpulse(ghost);
        const elementScale = getElementDamageScale(ghost.element, brick.element, this.config);
        let damage = Math.max(1, Math.floor(impulse * (ghost.damageMult || 0.5) * elementScale));
        if (brick.kind === "armor" && brick.armorArmed) {
          damage = Math.max(1, Math.floor(damage * 0.66));
          brick.armorArmed = false;
        }
        brick.hp -= damage;
        if (brick.hp <= 0) {
          this.bricks.splice(index, 1);
          this._awardScore(8 + damage);
        }
        this._gainStability(this.config.stabilityGainPerHit * 0.6);
        return;
      }
    }

    _registerComboHit() {
      if (this.comboTimer > 0) {
        this.comboCount = Math.min(99, this.comboCount + 1);
      } else {
        this.comboCount = 1;
      }
      this.comboTimer = this.config.comboWindow;
      this.bestCombo = Math.max(this.bestCombo, this.comboCount);
      this._tryActivateFury();
    }

    _tryActivateFury() {
      const threshold = Math.max(1, Math.floor(this.config.furyThreshold));
      if (this.comboCount < threshold || this.furyTimer > 0) {
        return;
      }
      this.comboCount = Math.max(0, this.comboCount - threshold);
      this.comboTimer = this.config.comboWindow;
      this.furyTimer = this.config.furyDuration;
      this._setStatus("FURY mode activated! Balls pierce and scoring spikes.");
    }

    _isFuryActive() {
      return this.furyTimer > 0;
    }

    _awardScore(baseScore) {
      const comboScale = 1 + Math.min(0.75, this.comboCount * 0.035);
      const furyScale = this._isFuryActive() ? this.config.furyScoreMultiplier : 1;
      const stabilityScale = this._getStabilityScoreScale();
      this.score += Math.max(1, Math.floor(baseScore * comboScale * furyScale * stabilityScale));
    }

    _getStabilityScoreScale() {
      const threshold = Math.max(10, this.config.stabilityOverloadThreshold);
      const progress = clamp(this.stability / threshold, 0, 1);
      return 1 + progress * this.config.stabilityScoreBonusMax;
    }

    _getMirrorTraitDamageScale() {
      if (!this.boss || !this.boss.mirrorTrait || this.boss.mirrorTrait === "adaptive") {
        return 1;
      }
      return this.mirrorDamageBoost;
    }

    _triggerReactionFeedback(reaction, attackerElement, defenderElement) {
      if (!reaction) {
        return;
      }
      this.lastReaction = reaction.label + " (" + formatElement(attackerElement) + " -> " + formatElement(defenderElement) + ")";
      this.lastReactionTimer = 1.15;
      this._gainStability(this.config.stabilityGainReaction);
      this._setStatus("Element reaction: " + reaction.label + "!");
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
        this._parkReadyBalls();
      }
    }

    _updateAutoPaddle() {
      const threat = this._getBallThreat();
      let targetX = threat ? threat.landingX : this.paddle.x + this.paddle.width / 2;
      if (this.stagePhase === "boss" && this.boss && (!threat || !threat.descending)) {
        targetX = this.boss.x + this.boss.w / 2;
      }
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
        this._parkReadyBalls();
      }
    }

    _parkReadyBalls() {
      if (this.balls.length === 0) {
        return;
      }
      const centerX = this.paddle.x + this.paddle.width / 2;
      const gap = 14;
      const origin = centerX - ((this.balls.length - 1) * gap) / 2;
      for (let i = 0; i < this.balls.length; i += 1) {
        const ball = this.balls[i];
        ball.x = clamp(origin + i * gap, ball.radius + 2, WORLD_WIDTH - ball.radius - 2);
        ball.y = this.paddle.y - ball.radius - 1;
        ball.vx = 0;
        ball.vy = 0;
      }
    }

    _shouldStayForThreat(threat) {
      if (!threat || !threat.descending) {
        return false;
      }
      const paddleCenter = this.paddle.x + this.paddle.width / 2;
      const tolerance = this.paddle.width * this.config.autoStayFactor + 6;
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

        const score = powerUpPriorityV11(item.type) * 3 - timeToCatch * 2;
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

    _updateBoss(delta) {
      if (this.stagePhase !== "boss" || !this.boss || this.state !== "running") {
        return;
      }

      const boss = this.boss;
      boss.x += boss.vx * delta;
      if (boss.x <= 20) {
        boss.x = 20;
        boss.vx = Math.abs(boss.vx);
      } else if (boss.x + boss.w >= WORLD_WIDTH - 20) {
        boss.x = WORLD_WIDTH - 20 - boss.w;
        boss.vx = -Math.abs(boss.vx);
      }

      boss.shotTimer -= delta;
      if (boss.shotTimer <= 0) {
        this._spawnBossShot();
        const haste = Math.min(0.85, this.level * 0.015);
        const mirrorHaste = boss.mirrorTrait === "haste" ? 0.2 : 0;
        const overloadHaste = this._isOverloadActive() ? 0.16 : 0;
        boss.shotTimer = Math.max(0.24, this.config.bossShotInterval * (1 - haste - mirrorHaste - overloadHaste));
      }

      boss.elementSwapTimer -= delta;
      if (boss.elementSwapTimer <= 0) {
        boss.element = pickBossElement(boss.element);
        boss.elementSwapTimer = clamp(5 - this.level * 0.08, 2.2, 5);
        this._setStatus("Boss element shifted to " + formatElement(boss.element) + ".");
      }
    }

    _updateBossProjectiles(delta) {
      if (this.bossProjectiles.length === 0) {
        return;
      }
      for (let i = this.bossProjectiles.length - 1; i >= 0; i -= 1) {
        const shot = this.bossProjectiles[i];
        shot.x += shot.vx * delta;
        shot.y += shot.vy * delta;
        if (shot.y - shot.r > WORLD_HEIGHT + 20) {
          this.bossProjectiles.splice(i, 1);
          continue;
        }
        if (shot.y + shot.r < this.paddle.y || shot.y - shot.r > this.paddle.y + this.paddle.height) {
          continue;
        }
        const nearX = shot.x + shot.r >= this.paddle.x && shot.x - shot.r <= this.paddle.x + this.paddle.width;
        if (!nearX) {
          continue;
        }
        this.bossProjectiles.splice(i, 1);
        if (this.shieldCharges > 0) {
          this.shieldCharges -= 1;
          this._setStatus("Shield blocked a boss shot.");
          this._syncHud();
          continue;
        }
        this._loseLife();
        return;
      }
    }

    _pickMirrorTrait() {
      const inventory = this.ballInventory || createDefaultInventory();
      const scores = [
        { id: "haste", score: inventory.lightning * 1.25 },
        { id: "void", score: inventory.pierce * 1.1 },
        { id: "bulwark", score: inventory.giant * 1.3 },
        { id: "swarm", score: inventory.splitter * 1.22 },
        { id: "surge", score: inventory.plasma * 1.18 }
      ];
      scores.sort(function sortByScore(a, b) {
        return b.score - a.score;
      });
      if (!scores[0] || scores[0].score <= 0) {
        return "adaptive";
      }
      if (Math.random() < 0.14) {
        return "adaptive";
      }
      return scores[0].id;
    }

    _spawnBossPhase() {
      this.stagePhase = "boss";
      const baseHp = this.config.bossHpBase + this.level * this.config.bossHpPerLevel;
      const scaledHp = Math.floor(baseHp * Math.pow(this.config.bossHpScale, Math.max(0, this.level - 1)));
      const mirrorTrait = this._pickMirrorTrait();
      const hpBoost = mirrorTrait === "bulwark" ? 1.24 : 1;
      this.boss = {
        x: WORLD_WIDTH / 2 - 84,
        y: 74,
        w: 168,
        h: 44,
        hp: Math.max(50, Math.floor(scaledHp * hpBoost)),
        maxHp: Math.max(50, Math.floor(scaledHp * hpBoost)),
        vx: (Math.random() < 0.5 ? -1 : 1) * this.config.bossMoveSpeed,
        shotTimer: Math.max(0.3, this.config.bossShotInterval * 0.7),
        element: pickBossElement(),
        elementSwapTimer: mirrorTrait === "surge" ? Math.max(2.1, 4.4 - this.level * 0.08) : Math.max(2.8, 5 - this.level * 0.08),
        mirrorTrait: mirrorTrait
      };
      this.bossProjectiles = [];
      this._setStatus("Boss appeared! Mirror trait: " + formatMirrorTrait(mirrorTrait) + ".");
    }

    _spawnBossShot() {
      if (!this.boss) {
        return;
      }
      const boss = this.boss;
      const burst = boss.mirrorTrait === "swarm" ? 2 : 1;
      const coreX = boss.x + boss.w / 2 + (Math.random() * 56 - 28);
      const coreY = boss.y + boss.h + 4;
      const targetX = this.paddle.x + this.paddle.width / 2 + (Math.random() * 26 - 13);
      const targetY = this.paddle.y + this.paddle.height / 2;
      const dx = targetX - coreX;
      const dy = targetY - coreY;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const mirrorSpeed = boss.mirrorTrait === "haste" ? 1.18 : 1;
      const overloadSpeed = this._isOverloadActive() ? 1.16 : 1;
      const speed = this.config.bossProjectileSpeed * (1 + Math.min(0.75, this.level * 0.04)) * mirrorSpeed * overloadSpeed;
      for (let i = 0; i < burst; i += 1) {
        const spread = burst === 1 ? 0 : (i === 0 ? -0.11 : 0.11);
        const vx = (dx / distance) * speed + speed * spread;
        const vy = (dy / distance) * speed;
        this.bossProjectiles.push({
          x: coreX,
          y: coreY,
          vx: vx,
          vy: vy,
          r: boss.mirrorTrait === "bulwark" ? 8 : 7,
          element: boss.element
        });
      }
    }

    _handleBossCollision(ball) {
      if (!this.boss || !circleIntersectsRect(ball, this.boss)) {
        return false;
      }
      const impulse = this._computeImpulse(ball);
      this.lastImpulse = impulse;
      const furyScale = this._isFuryActive() ? 1.25 : 1;
      const ballElement = normalizeElement(ball.element || getBallElement(ball.kind));
      const bossElement = normalizeElement(this.boss.element);
      const elementScale = getElementDamageScale(ballElement, bossElement, this.config);
      const mirrorScale = this._getMirrorTraitDamageScale();
      const damageScale = (ball.damageMult || 1) * this.config.bossDamageScale * this.bossDamageBoost * furyScale * elementScale * mirrorScale;
      let damage = Math.max(1, Math.floor(impulse * damageScale));
      const reaction = resolveElementReaction(ballElement, bossElement, impulse, this.config);
      if (reaction) {
        damage += reaction.bonusDamage;
        this._triggerReactionFeedback(reaction, ballElement, bossElement);
      }
      if (this.boss.mirrorTrait === "void") {
        damage = Math.max(1, Math.floor(damage * 0.86));
      } else if (this.boss.mirrorTrait === "bulwark" && !reaction) {
        damage = Math.max(1, Math.floor(damage * 0.9));
      }
      this.boss.hp -= damage;
      this._registerComboHit();
      this._gainEchoCharge(this.config.echoChargePerHit);
      this._gainStability(this.config.stabilityGainPerHit + (this._isFuryActive() ? 0.8 : 0));
      this._awardScore(14 + damage);

      if (ball.pierce || this._isFuryActive()) {
        const decay = 0.985;
        ball.vx *= decay;
        ball.vy *= decay;
      } else {
        ball.vy = -Math.abs(ball.vy);
        if (Math.abs(ball.vx) < 110) {
          ball.vx = (Math.random() < 0.5 ? -1 : 1) * 120;
        }
      }

      if (this.boss.hp <= 0) {
        this._awardScore(220 + this.level * 40);
        this._onBossDefeated();
      }
      this._syncHud();
      return true;
    }

    _onBossDefeated() {
      this.boss = null;
      this.bossProjectiles = [];
      this._beginEvolutionDraft();
    }

    _beginEvolutionDraft() {
      this.awaitingEvolution = true;
      this.evolutionChoices = this._rollEvolutionChoices(3);
      this.state = "evolution";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._syncHud();
      this._syncControls();
      this._setStatus("Boss down! Choose one evolution (1/2/3).");
      if (this.autoPlay) {
        this._chooseEvolution(0);
      }
    }

    _rollEvolutionChoices(count) {
      const pool = [
        { id: "mass", name: "Heavy Core", desc: "Q +1 (higher impulse damage)." },
        { id: "rush", name: "Flux Drive", desc: "R +1 and refresh speed scaling." },
        { id: "fort", name: "Fortress Plate", desc: "W +1 and shield +2." },
        { id: "fury", name: "Fury Tuner", desc: "Lower fury threshold, longer fury." },
        { id: "boss", name: "Hunter Mark", desc: "Deal +25% damage to boss." },
        { id: "chain", name: "Chain Lens", desc: "Core pulse radius +8%." },
        { id: "echo", name: "Echo Core", desc: "Echo charge gain +20% and +1 ghost." },
        { id: "stability", name: "Rift Valve", desc: "Overload threshold +15, decay slower." },
        { id: "mirror", name: "Mirror Breaker", desc: "Gain +15% bonus damage vs mirror traits." },
        { id: "arsenal", name: "Arsenal Cache", desc: "Gain +1 random permanent ball type." },
        { id: "life", name: "Life Bloom", desc: "Gain +1 life (max 9)." }
      ];
      const shuffled = pool.slice();
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = temp;
      }
      return shuffled.slice(0, Math.max(1, Math.min(count, shuffled.length)));
    }

    _chooseEvolution(index) {
      if (!this.awaitingEvolution || index < 0 || index >= this.evolutionChoices.length) {
        return;
      }
      const choice = this.evolutionChoices[index];
      this._applyEvolution(choice.id);
      this.evolutionPickCount += 1;
      this.awaitingEvolution = false;
      this.evolutionChoices = [];
      this._setStatus("Evolution selected: " + choice.name + ".");
      this._nextLevel();
    }

    _applyEvolution(id) {
      if (id === "mass") {
        this.ballMass += 1;
        return;
      }
      if (id === "rush") {
        this.rushStacks = Math.min(MAX_RUSH_STACKS, this.rushStacks + 1);
        this._recomputeSpeedScale();
        return;
      }
      if (id === "fort") {
        this.wideStacks += 1;
        this._updatePaddleWidth();
        this.shieldCharges = Math.min(12, this.shieldCharges + 2);
        this._saveProgress();
        return;
      }
      if (id === "fury") {
        this.config.furyThreshold = Math.max(4, Math.floor(this.config.furyThreshold - 1));
        this.config.furyDuration = clamp(this.config.furyDuration + 0.8, 2, 18);
        saveConfigV11(this.config);
        return;
      }
      if (id === "boss") {
        this.bossDamageBoost = clamp(this.bossDamageBoost + 0.25, 1, 4);
        return;
      }
      if (id === "chain") {
        this.config.corePulseRadiusScale = clamp(this.config.corePulseRadiusScale + 0.08, 0.7, 1.8);
        saveConfigV11(this.config);
        return;
      }
      if (id === "echo") {
        this.config.echoChargePerHit = clamp(this.config.echoChargePerHit * 1.2, 0.01, 0.4);
        this.config.echoGhostCount = Math.floor(clamp(this.config.echoGhostCount + 1, 1, 5));
        saveConfigV11(this.config);
        return;
      }
      if (id === "stability") {
        this.config.stabilityOverloadThreshold = clamp(this.config.stabilityOverloadThreshold + 15, 40, 220);
        this.config.stabilityDecayPerSecond = clamp(this.config.stabilityDecayPerSecond - 0.4, 0.4, 12);
        saveConfigV11(this.config);
        return;
      }
      if (id === "mirror") {
        this.mirrorDamageBoost = clamp(this.mirrorDamageBoost + this.config.mirrorTraitBonus, 1, 2.6);
        return;
      }
      if (id === "arsenal") {
        const keys = ["lightning", "pierce", "giant", "splitter", "plasma"];
        const picked = keys[Math.floor(Math.random() * keys.length)];
        this.ballInventory[picked] += 1;
        this._saveProgress();
        return;
      }
      if (id === "life") {
        this.lives = Math.min(9, this.lives + 1);
      }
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
        this._stabilizeBallVelocity(ball);
      }

      if (this.stagePhase === "bricks" && this.bricks.length === 0) {
        this._spawnBossPhase();
      } else if (this.stagePhase === "boss" && this.boss && this.boss.hp <= 0) {
        this._onBossDefeated();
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
      const speedCap = BALL_SPEED_MAX * Math.max(1, ball.speedMult || 1);
      const speedFloor = this._getBallMinSpeed(ball);
      const speed = clamp(Math.hypot(ball.vx, ball.vy) * 1.02, speedFloor, speedCap);
      ball.vx = speed * clamped;
      ball.vy = -Math.sqrt(Math.max(120, speed * speed - ball.vx * ball.vx));
    }

    _handleBrickCollision(ball) {
      if (this.stagePhase === "boss") {
        this._handleBossCollision(ball);
        return;
      }
      for (let index = 0; index < this.bricks.length; index += 1) {
        const brick = this.bricks[index];
        if (!circleIntersectsRect(ball, brick)) {
          continue;
        }

        const hpBeforeHit = brick.hp;
        const impulse = this._computeImpulse(ball);
        this.lastImpulse = impulse;
        const ballElement = normalizeElement(ball.element || getBallElement(ball.kind));
        const brickElement = normalizeElement(brick.element);
        const elementScale = getElementDamageScale(ballElement, brickElement, this.config);
        const damageScale = ball.damageMult || 1;
        let damage = Math.max(1, Math.floor(impulse * damageScale * elementScale));
        const reaction = resolveElementReaction(ballElement, brickElement, impulse, this.config);
        if (reaction) {
          damage += reaction.bonusDamage;
          this._triggerReactionFeedback(reaction, ballElement, brickElement);
        }
        if (brick.kind === "armor" && brick.armorArmed) {
          damage = Math.max(1, Math.floor(damage * 0.56));
          brick.armorArmed = false;
        }
        brick.hp -= damage;

        const destroyed = brick.hp <= 0;
        const forcePierce = !!ball.pierce || this._isFuryActive();
        const penetrates = forcePierce || (destroyed && impulse * damageScale * elementScale >= hpBeforeHit * this.config.penetrationFactor);
        if (penetrates) {
          const decay = forcePierce ? 0.982 : 0.9;
          ball.vx *= decay;
          ball.vy *= decay;
          this.penetrationHits += 1;
        } else {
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
        }

        if (destroyed) {
          this.bricks.splice(index, 1);
          const kindBonus = brick.kind === "core" ? 11 : brick.kind === "armor" ? 6 : 0;
          this._registerComboHit();
          this._gainEchoCharge(this.config.echoChargePerHit);
          this._gainStability(this.config.stabilityGainPerHit + (brick.kind === "core" ? 1.2 : 0));
          this._awardScore(18 + this.level * 2 + damage + Math.floor(impulse * 2) + kindBonus);
          this._dropPowerUp(brick);
          if (brick.kind === "core") {
            const chainCount = this._triggerCorePulse(brick);
            this.lastChainCount = chainCount;
            if (chainCount > 0) {
              this._gainEchoCharge(this.config.echoChargePerHit * Math.min(2.2, chainCount * 0.35));
              this._gainStability(chainCount * 0.6);
            }
            this._awardScore(chainCount * (9 + this.level));
          } else {
            this.lastChainCount = 0;
          }

          if (ball.kind === "splitter" && Math.random() < (ball.splitChance || this.config.splitterChance)) {
            this._spawnSplitFromBall(ball);
          }
        } else {
          this.lastChainCount = 0;
          this._gainEchoCharge(this.config.echoChargePerHit * 0.45);
          this._gainStability(this.config.stabilityGainPerHit * 0.45);
          this._awardScore(4 + damage + Math.floor(impulse * 0.8));
        }
        this._syncHud();
        return;
      }
    }

    _computeImpulse(ball) {
      const speed = Math.hypot(ball.vx, ball.vy);
      const speedFactor = Math.max(0.65, speed / BALL_BASE_SPEED);
      return this.ballMass * speedFactor;
    }

    _spawnSplitFromBall(sourceBall) {
      const cap = clamp(Math.floor(this.config.maxActiveBalls), 1, 60);
      if (this.balls.length >= cap) {
        return;
      }
      const speed = Math.hypot(sourceBall.vx, sourceBall.vy);
      const direction = sourceBall.vx >= 0 ? 1 : -1;
      this.balls.push({
        x: sourceBall.x,
        y: sourceBall.y,
        radius: Math.max(5, sourceBall.radius * 0.76),
        vx: clamp(-sourceBall.vx + direction * speed * 0.28, -BALL_SPEED_MAX * 1.4, BALL_SPEED_MAX * 1.4),
        vy: -Math.max(170, Math.abs(sourceBall.vy * (0.88 + Math.random() * 0.2))),
        kind: "split-frag",
        speedMult: 1,
        damageMult: 0.74,
        element: sourceBall.element || getBallElement(sourceBall.kind),
        pierce: false,
        splitChance: 0
      });
    }

    _triggerCorePulse(coreBrick) {
      const centerX = coreBrick.x + coreBrick.w / 2;
      const centerY = coreBrick.y + coreBrick.h / 2;
      const furyScale = this._isFuryActive() ? this.config.furyCoreBoost : 1;
      const radius = BRICK_WIDTH * this.config.corePulseRadiusScale * furyScale;
      let removed = 0;

      for (let i = this.bricks.length - 1; i >= 0; i -= 1) {
        const brick = this.bricks[i];
        const brickCenterX = brick.x + brick.w / 2;
        const brickCenterY = brick.y + brick.h / 2;
        const distance = Math.hypot(brickCenterX - centerX, brickCenterY - centerY);
        if (distance > radius) {
          continue;
        }
        this.bricks.splice(i, 1);
        removed += 1;
        this._dropPowerUp(brick);
      }

      return removed;
    }

    _dropPowerUp(brick) {
      const baseChance = this.config.dropBase + this.level * this.config.dropPerLevel;
      const comboBonus = Math.min(this.config.comboDropBonusMax, this.comboCount * this.config.comboDropBonusPerStack);
      const furyBonus = this._isFuryActive() ? 0.08 : 0;
      const stabilityRatio = clamp(this.stability / Math.max(10, this.config.stabilityOverloadThreshold), 0, 1);
      const stabilityBonus = stabilityRatio * 0.16;
      const maxChance = Math.min(1, this.config.dropMax + this.config.comboDropBonusMax + 0.24);
      const chance = clamp(baseChance + comboBonus + furyBonus + stabilityBonus, 0, maxChance);
      if (Math.random() > chance) {
        return;
      }
      const chosen = choosePowerUpType(this);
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
        this._recomputeSpeedScale();
        message = "Permanent slow stack +" + this.slowStacks + ".";
      } else if (type === "shield") {
        this.shieldCharges = Math.min(12, this.shieldCharges + 1);
        message = "Shield charge +" + this.shieldCharges + ".";
      } else if (type === "mass") {
        this.ballMass += 1;
        message = "Ball mass +" + this.ballMass + ". Impact damage scales higher now.";
      } else if (type === "rush") {
        this.rushStacks = Math.min(MAX_RUSH_STACKS, this.rushStacks + 1);
        this._recomputeSpeedScale();
        message = "R stack +" + this.rushStacks + ". Ball speed baseline boosted.";
      } else if (type === "combo-burst") {
        this.comboCount = Math.min(99, this.comboCount + 6);
        this.comboTimer = Math.max(this.comboTimer, this.config.comboWindow);
        this._gainEchoCharge(0.35);
        this._gainStability(this.config.stabilityGainReaction * 0.55);
        if (this._isFuryActive()) {
          this.furyTimer = Math.min(20, this.furyTimer + 1.5);
        } else {
          this._tryActivateFury();
        }
        message = this._isFuryActive()
          ? "Z burst! Fury extended."
          : "Z burst! Combo +" + this.comboCount + ".";
      } else if (type === "ball-lightning") {
        this.ballInventory.lightning += 1;
        this._saveProgress();
        this._spawnInventoryBall("lightning");
        message = "Lightning ball unlocked +" + this.ballInventory.lightning + ".";
      } else if (type === "ball-pierce") {
        this.ballInventory.pierce += 1;
        this._saveProgress();
        this._spawnInventoryBall("pierce");
        message = "Pierce ball unlocked +" + this.ballInventory.pierce + ".";
      } else if (type === "ball-giant") {
        this.ballInventory.giant += 1;
        this._saveProgress();
        this._growGiantBalls();
        if (this.ballInventory.giant === 1) {
          this._spawnInventoryBall("giant");
        }
        message = "Giant ball level +" + this.ballInventory.giant + ". Size increased.";
      } else if (type === "ball-splitter") {
        this.ballInventory.splitter += 1;
        this._saveProgress();
        this._spawnInventoryBall("splitter");
        message = "Splitter ball unlocked +" + this.ballInventory.splitter + ".";
      } else if (type === "ball-plasma") {
        this.ballInventory.plasma += 1;
        this._saveProgress();
        this._spawnInventoryBall("plasma");
        message = "Plasma ball unlocked +" + this.ballInventory.plasma + ".";
      }

      this.score += 30;
      this._syncHud();
      this._setStatus(message);
    }

    _recomputeSpeedScale() {
      const slowScale = Math.max(0.45, Math.pow(0.9, this.slowStacks));
      const rushScale = Math.min(1.9, Math.pow(this.config.rushExponent, this.rushStacks));
      const nextScale = clamp(slowScale * rushScale, 0.45, 2.2);
      this._applySpeedScale(nextScale);
    }

    _applySpeedScale(nextScale) {
      if (nextScale === this.speedScale) {
        return;
      }
      const ratio = nextScale / this.speedScale;
      for (let i = 0; i < this.balls.length; i += 1) {
        this.balls[i].vx *= ratio;
        this.balls[i].vy *= ratio;
        this._stabilizeBallVelocity(this.balls[i]);
      }
      this.speedScale = nextScale;
    }

    _spawnExtraBalls(count) {
      if (this.balls.length === 0) {
        return;
      }
      const cap = clamp(Math.floor(this.config.maxActiveBalls), 1, 60);
      const source = this.balls[0];
      const speed = Math.max(BALL_BASE_SPEED * this.speedScale, Math.hypot(source.vx, source.vy));
      for (let i = 0; i < count; i += 1) {
        if (this.balls.length >= cap) {
          break;
        }
        const offset = i === 0 ? -0.58 : 0.58;
        this.balls.push({
          x: source.x,
          y: source.y,
          radius: source.radius,
          vx: clamp(source.vx + speed * offset, -BALL_SPEED_MAX * 1.5, BALL_SPEED_MAX * 1.5),
          vy: -Math.abs(source.vy * (0.88 + Math.random() * 0.2)),
          kind: source.kind || "base",
          speedMult: source.speedMult || 1,
          damageMult: source.damageMult || 1,
          element: source.element || getBallElement(source.kind),
          pierce: !!source.pierce,
          splitChance: source.splitChance || 0
        });
      }
    }

    _spawnInventoryBall(kind) {
      if (this.state !== "running") {
        this._spawnBallOnPaddle();
        return;
      }
      const cap = clamp(Math.floor(this.config.maxActiveBalls), 1, 60);
      if (this.balls.length >= cap) {
        return;
      }
      const source = this.balls[0] || {
        x: this.paddle.x + this.paddle.width / 2,
        y: this.paddle.y - BALL_RADIUS - 1,
        vx: 0,
        vy: -BALL_BASE_SPEED
      };
      const profile = createBallProfile(
        kind,
        kind === "giant" ? this.ballInventory.giant : (kind === "splitter" ? this.config.splitterChance : 1)
      );
      const speed = (BALL_BASE_SPEED + this.level * 16) * this.speedScale * profile.speedMult;
      const horizontal = (Math.random() * 0.8 + 0.35) * (Math.random() < 0.5 ? -1 : 1);
      this.balls.push({
        x: source.x,
        y: source.y,
        radius: profile.radius,
        vx: horizontal * speed * 0.56,
        vy: -Math.abs(speed),
        kind: profile.kind,
        speedMult: profile.speedMult,
        damageMult: profile.damageMult,
        element: profile.element,
        pierce: profile.pierce,
        splitChance: profile.splitChance
      });
    }

    _growGiantBalls() {
      const giantLevel = this.ballInventory.giant;
      if (giantLevel <= 0) {
        return;
      }
      const radius = createBallProfile("giant", giantLevel).radius;
      for (let i = 0; i < this.balls.length; i += 1) {
        if (this.balls[i].kind === "giant") {
          this.balls[i].radius = radius;
        }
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
      this.comboCount = 0;
      this.comboTimer = 0;
      this.furyTimer = 0;
      this.stability = Math.max(0, this.stability * 0.58);
      this.overloadTimer = 0;
      this.echoGhosts = [];
      this.echoCharge = clamp(this.echoCharge + 0.18, 0, 1);
      this.stagePhase = "bricks";
      this.boss = null;
      this.bossProjectiles = [];
      this.awaitingEvolution = false;
      this.evolutionChoices = [];
      this._setupLevel();
      this._resetPaddle();
      this._spawnBallOnPaddle();
      this.state = "ready";
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
      this._syncHud();
      this._setStatus("Level " + this.level + ". Clear bricks, then defeat the mini boss.");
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
      this.comboCount = 0;
      this.comboTimer = 0;
      this.furyTimer = 0;
      this.echoGhosts = [];
      this.overloadTimer = 0;
      this.stability = Math.max(0, this.stability * 0.42);
      this.bossProjectiles = [];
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
      this._drawBoss(ctx);
      this._drawBossProjectiles(ctx);
      this._drawPowerUps(ctx);
      this._drawPaddle(ctx);
      this._drawEchoGhosts(ctx);
      this._drawBalls(ctx);
      this._drawBossHud(ctx);
      this._drawBuffBar(ctx);
      this._drawOverlay(ctx);
    }

    _drawBricks(ctx) {
      const palette = ["#73d8ff", "#93f0a2", "#ffd977", "#ffb87f", "#ff89a2", "#ccbeff", "#8beee4", "#f7c6ff", "#efef95"];
      for (let i = 0; i < this.bricks.length; i += 1) {
        const brick = this.bricks[i];
        const style = getBrickStyle(brick, palette[brick.row % palette.length]);
        ctx.fillStyle = style.fill;
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
        ctx.strokeStyle = style.stroke;
        ctx.strokeRect(brick.x + 0.5, brick.y + 0.5, brick.w - 1, brick.h - 1);
        if (brick.kind === "armor" && brick.armorArmed) {
          ctx.strokeStyle = "rgba(250, 250, 250, 0.9)";
          ctx.lineWidth = 2;
          ctx.strokeRect(brick.x + 3, brick.y + 3, brick.w - 6, brick.h - 6);
          ctx.lineWidth = 1;
        }
        if (brick.kind === "core") {
          ctx.fillStyle = "rgba(255, 250, 199, 0.95)";
          ctx.beginPath();
          ctx.arc(brick.x + brick.w / 2, brick.y + brick.h / 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        if (brick.hp > 1) {
          ctx.fillStyle = "rgba(6, 22, 33, 0.84)";
          ctx.font = "700 14px Chakra Petch";
          ctx.textAlign = "center";
          ctx.fillText(String(brick.hp), brick.x + brick.w / 2, brick.y + brick.h - 7);
        }
        if (brick.element && brick.element !== "neutral") {
          const badge = getElementColor(brick.element);
          ctx.beginPath();
          ctx.arc(brick.x + 9, brick.y + 9, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = badge.fill;
          ctx.fill();
          ctx.strokeStyle = badge.stroke;
          ctx.stroke();
        }
      }
    }

    _drawBoss(ctx) {
      if (!this.boss) {
        return;
      }
      const boss = this.boss;
      const bossElementColor = getElementColor(boss.element);
      const glow = ctx.createLinearGradient(boss.x, boss.y, boss.x + boss.w, boss.y + boss.h);
      glow.addColorStop(0, bossElementColor.fill);
      glow.addColorStop(1, bossElementColor.glow);
      ctx.fillStyle = glow;
      ctx.fillRect(boss.x, boss.y, boss.w, boss.h);
      ctx.strokeStyle = bossElementColor.stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(boss.x + 0.5, boss.y + 0.5, boss.w - 1, boss.h - 1);
      ctx.lineWidth = 1;
      ctx.fillStyle = "rgba(255, 245, 205, 0.95)";
      ctx.beginPath();
      ctx.arc(boss.x + boss.w / 2, boss.y + boss.h / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawBossProjectiles(ctx) {
      for (let i = 0; i < this.bossProjectiles.length; i += 1) {
        const shot = this.bossProjectiles[i];
        const shotColor = getElementColor(shot.element);
        ctx.beginPath();
        ctx.arc(shot.x, shot.y, shot.r, 0, Math.PI * 2);
        ctx.fillStyle = shotColor.fill;
        ctx.shadowColor = shotColor.glow;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    _drawBossHud(ctx) {
      if (!this.boss) {
        return;
      }
      const boss = this.boss;
      const barW = 320;
      const ratio = clamp(boss.hp / Math.max(1, boss.maxHp), 0, 1);
      ctx.fillStyle = "rgba(2, 12, 18, 0.72)";
      ctx.fillRect((WORLD_WIDTH - barW) / 2 - 2, 42, barW + 4, 24);
      ctx.fillStyle = "rgba(255, 95, 142, 0.95)";
      ctx.fillRect((WORLD_WIDTH - barW) / 2, 46, barW * ratio, 16);
      ctx.strokeStyle = "rgba(255, 235, 191, 0.92)";
      ctx.strokeRect((WORLD_WIDTH - barW) / 2 + 0.5, 46.5, barW - 1, 15);
      ctx.fillStyle = "#fff4d9";
      ctx.font = "700 13px Chakra Petch";
      ctx.textAlign = "center";
      ctx.fillText("BOSS HP " + Math.max(0, Math.ceil(boss.hp)) + " / " + boss.maxHp, WORLD_WIDTH / 2, 58);
      ctx.font = "600 12px Chakra Petch";
      ctx.fillStyle = "rgba(230, 247, 255, 0.9)";
      ctx.fillText("Element: " + formatElement(boss.element) + "  |  Mirror: " + formatMirrorTrait(boss.mirrorTrait), WORLD_WIDTH / 2, 72);
      ctx.textAlign = "left";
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
        ctx.fillStyle = getBallColor(ball.kind).fill;
        ctx.shadowColor = getBallColor(ball.kind).glow;
        ctx.shadowBlur = 11;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    _drawEchoGhosts(ctx) {
      if (!this.echoGhosts || this.echoGhosts.length === 0) {
        return;
      }
      for (let i = 0; i < this.echoGhosts.length; i += 1) {
        const ghost = this.echoGhosts[i];
        const color = getElementColor(ghost.element);
        ctx.beginPath();
        ctx.arc(ghost.x, ghost.y, ghost.radius, 0, Math.PI * 2);
        ctx.fillStyle = color.fill;
        ctx.globalAlpha = clamp(ghost.life / Math.max(1, this.config.echoGhostDuration), 0.2, 0.72);
        ctx.shadowColor = color.glow;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    _drawBuffBar(ctx) {
      const labels = [];
      labels.push("Q x" + this.ballMass);
      labels.push("IMP " + this.lastImpulse.toFixed(1));
      labels.push("ECHO " + Math.floor(this.echoCharge * 100) + "%");
      labels.push("RIFT " + Math.round(this.stability));
      if (this.rushStacks > 0) {
        labels.push("R x" + this.rushStacks);
      }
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
      if (this.penetrationHits > 0) {
        labels.push("PEN " + this.penetrationHits);
      }
      if (this.lastChainCount > 0) {
        labels.push("CORE +" + this.lastChainCount);
      }
      if (this.comboCount > 0) {
        labels.push("COMBO x" + this.comboCount);
      }
      if (this.furyTimer > 0) {
        labels.push("FURY " + this.furyTimer.toFixed(1) + "s");
      }
      if (this.bestCombo > 0) {
        labels.push("BEST " + this.bestCombo);
      }
      if (this.bossDamageBoost > 1) {
        labels.push("BOSS +" + Math.round((this.bossDamageBoost - 1) * 100) + "%");
      }
      if (this.mirrorDamageBoost > 1) {
        labels.push("MIRROR +" + Math.round((this.mirrorDamageBoost - 1) * 100) + "%");
      }
      if (this.evolutionPickCount > 0) {
        labels.push("EVO " + this.evolutionPickCount);
      }
      if (this.stagePhase === "boss" && this.boss) {
        labels.push("BOSS-E " + formatElement(this.boss.element));
        labels.push("MIRROR " + formatMirrorTrait(this.boss.mirrorTrait));
      }
      if (this.lastReactionTimer > 0 && this.lastReaction) {
        labels.push("REACTION " + this.lastReaction);
      }
      if (this._isOverloadActive()) {
        labels.push("OVERLOAD " + this.overloadTimer.toFixed(1) + "s");
      }
      if (this.ballInventory.lightning > 0) {
        labels.push("T x" + this.ballInventory.lightning);
      }
      if (this.ballInventory.pierce > 0) {
        labels.push("P x" + this.ballInventory.pierce);
      }
      if (this.ballInventory.giant > 0) {
        labels.push("G Lv" + this.ballInventory.giant);
      }
      if (this.ballInventory.splitter > 0) {
        labels.push("X x" + this.ballInventory.splitter);
      }
      if (this.ballInventory.plasma > 0) {
        labels.push("N x" + this.ballInventory.plasma);
      }
      if (this.autoPlay) {
        labels.push("AUTO ON");
      }
      if (labels.length === 0) {
        return;
      }

      ctx.fillStyle = "rgba(3, 16, 24, 0.62)";
      ctx.fillRect(10, 10, 900, 28);
      ctx.fillStyle = "#d5f2ff";
      ctx.font = "600 14px Chakra Petch";
      ctx.textAlign = "left";
      ctx.fillText(labels.join("  |  "), 18, 29);
    }

    _drawOverlay(ctx) {
      if (this.state !== "ready" && this.state !== "paused" && this.state !== "game-over" && this.state !== "evolution") {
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

      if (this.state === "evolution") {
        ctx.fillText("EVOLUTION PICK", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 110);
        ctx.font = "600 18px Chakra Petch";
        ctx.fillText("Choose with 1 / 2 / 3", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 82);
        const startY = WORLD_HEIGHT / 2 - 42;
        for (let i = 0; i < this.evolutionChoices.length; i += 1) {
          const option = this.evolutionChoices[i];
          const y = startY + i * 58;
          ctx.fillStyle = "rgba(8, 28, 40, 0.78)";
          ctx.fillRect(WORLD_WIDTH / 2 - 280, y - 24, 560, 44);
          ctx.strokeStyle = "rgba(154, 223, 255, 0.75)";
          ctx.strokeRect(WORLD_WIDTH / 2 - 279.5, y - 23.5, 559, 43);
          ctx.fillStyle = "#e8faff";
          ctx.font = "700 18px Chakra Petch";
          ctx.fillText((i + 1) + ". " + option.name, WORLD_WIDTH / 2, y - 2);
          ctx.font = "500 14px Chakra Petch";
          ctx.fillText(option.desc, WORLD_WIDTH / 2, y + 16);
        }
        ctx.fillStyle = "#ffd4ea";
        ctx.font = "600 16px Chakra Petch";
        ctx.fillText("Evolution picks used: " + this.evolutionPickCount, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 150);
        return;
      }

      ctx.fillText("BREAKOUT V11", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);
      ctx.font = "600 18px Chakra Petch";
      ctx.fillText("Defeat mini boss, draft evolution, trigger echo, and manage rift stability.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 26);
      ctx.font = "500 14px Chakra Petch";
      ctx.fillText("Press E to fire Echo when charged.", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 50);
    }

    _syncHud() {
      const stateLabel = this.state === "evolution"
        ? "Evolution"
        : (this.stagePhase === "boss" && this.state === "running" ? "Boss Fight" : translateState(this.state));
      this.callbacks.setHud({
        score: this.score,
        lives: this.lives,
        level: this.level,
        state: this._isOverloadActive() ? (stateLabel + " / Overload") : stateLabel
      });
    }

    _syncControls() {
      const isRunning = this.state === "running";
      const isPaused = this.state === "paused";
      const isOver = this.state === "game-over";
      const isEvolution = this.state === "evolution";

      this.callbacks.setControls({
        startDisabled: isRunning || isOver || isEvolution,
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
      if (this.state === "evolution") {
        if (event.key === "1") {
          this._chooseEvolution(0);
          return;
        }
        if (event.key === "2") {
          this._chooseEvolution(1);
          return;
        }
        if (event.key === "3") {
          this._chooseEvolution(2);
          return;
        }
      }
      if (!this.autoPlay) {
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
          this.input.left = true;
        }
        if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
          this.input.right = true;
        }
      }
      if (event.key === "e" || event.key === "E") {
        this._activateEcho();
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
        this._parkReadyBalls();
        this._draw();
      }
    }
  }

  function choosePowerUpType(game) {
    const weightedPool = [];
    let total = 0;
    for (let i = 0; i < POWER_UPS.length; i += 1) {
      const powerUp = POWER_UPS[i];
      const effectiveWeight = getEffectivePowerUpWeight(powerUp, game);
      if (effectiveWeight <= 0) {
        continue;
      }
      weightedPool.push({ powerUp: powerUp, weight: effectiveWeight });
      total += effectiveWeight;
    }
    if (weightedPool.length === 0 || total <= 0) {
      return POWER_UPS[0];
    }

    let hit = Math.random() * total;
    for (let i = 0; i < weightedPool.length; i += 1) {
      hit -= weightedPool[i].weight;
      if (hit <= 0) {
        return weightedPool[i].powerUp;
      }
    }
    return weightedPool[0].powerUp;
  }

  function getEffectivePowerUpWeight(powerUp, game) {
    if (!game) {
      return powerUp.weight;
    }

    let scale = 1;

    if (powerUp.type === "multi") {
      const cap = clamp(Math.floor(game.config.maxActiveBalls), 1, 60);
      if (game.balls.length >= cap - 1) {
        scale *= 0.32;
      } else if (game.balls.length >= Math.floor(cap * 0.75)) {
        scale *= 0.64;
      }
    } else if (powerUp.type === "life" && game.lives >= 7) {
      scale *= 0.42;
    } else if (powerUp.type === "shield" && game.shieldCharges >= 8) {
      scale *= 0.48;
    } else if (powerUp.type === "slow" && game.speedScale <= 0.76) {
      scale *= 0.5;
    } else if (powerUp.type === "combo-burst") {
      if (game.furyTimer > 0) {
        scale *= 0.72;
      }
      if (game.comboCount >= Math.floor(game.config.furyThreshold * 0.7)) {
        scale *= 0.78;
      }
    }

    const inventoryKey = mapBallTypeToInventoryKey(powerUp.type);
    if (inventoryKey) {
      const count = Math.max(0, Math.floor(Number(game.ballInventory[inventoryKey]) || 0));
      const decay = clampNumber(game.config.ballTypeDropDecay, 0, 0.8, DEFAULT_CONFIG.ballTypeDropDecay);
      const minScale = clampNumber(game.config.ballTypeDropMinScale, 0.15, 0.9, DEFAULT_CONFIG.ballTypeDropMinScale);
      const attenuated = Math.max(minScale, 1 / (1 + count * decay));
      scale *= attenuated;
    }

    return powerUp.weight * scale;
  }

  function mapBallTypeToInventoryKey(type) {
    if (type === "ball-lightning") {
      return "lightning";
    }
    if (type === "ball-pierce") {
      return "pierce";
    }
    if (type === "ball-giant") {
      return "giant";
    }
    if (type === "ball-splitter") {
      return "splitter";
    }
    if (type === "ball-plasma") {
      return "plasma";
    }
    return "";
  }

  function getBrickStyle(brick, baseColor) {
    if (brick.kind === "armor") {
      return {
        fill: brick.armorArmed ? "#a1b4c8" : "#7f96ad",
        stroke: "rgba(226, 239, 255, 0.8)"
      };
    }
    if (brick.kind === "core") {
      return {
        fill: "#ff836f",
        stroke: "rgba(255, 225, 165, 0.88)"
      };
    }
    return {
      fill: baseColor,
      stroke: "rgba(6, 23, 34, 0.5)"
    };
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

  function powerUpPriorityV11(type) {
    if (type === "combo-burst") {
      return 9.2;
    }
    if (type === "ball-pierce") {
      return 9.5;
    }
    if (type === "ball-lightning") {
      return 9;
    }
    if (type === "ball-plasma") {
      return 8.8;
    }
    if (type === "ball-giant") {
      return 8.2;
    }
    if (type === "ball-splitter") {
      return 8;
    }
    if (type === "rush") {
      return 8.5;
    }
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

  function sanitizeConfigV11(input) {
    const source = input || {};
    return {
      penetrationFactor: clampNumber(source.penetrationFactor, 1, 2.4, DEFAULT_CONFIG.penetrationFactor),
      armorRateBase: clampNumber(source.armorRateBase, 0, 0.5, DEFAULT_CONFIG.armorRateBase),
      armorRatePerLevel: clampNumber(source.armorRatePerLevel, 0, 0.05, DEFAULT_CONFIG.armorRatePerLevel),
      armorRateMax: clampNumber(source.armorRateMax, 0.05, 0.7, DEFAULT_CONFIG.armorRateMax),
      coreRateBase: clampNumber(source.coreRateBase, 0, 0.35, DEFAULT_CONFIG.coreRateBase),
      coreRatePerLevel: clampNumber(source.coreRatePerLevel, 0, 0.05, DEFAULT_CONFIG.coreRatePerLevel),
      coreRateMax: clampNumber(source.coreRateMax, 0.03, 0.55, DEFAULT_CONFIG.coreRateMax),
      corePulseRadiusScale: clampNumber(source.corePulseRadiusScale, 0.7, 1.8, DEFAULT_CONFIG.corePulseRadiusScale),
      dropBase: clampNumber(source.dropBase, 0.05, 0.9, DEFAULT_CONFIG.dropBase),
      dropPerLevel: clampNumber(source.dropPerLevel, 0, 0.06, DEFAULT_CONFIG.dropPerLevel),
      dropMax: clampNumber(source.dropMax, 0.1, 1, DEFAULT_CONFIG.dropMax),
      rushExponent: clampNumber(source.rushExponent, 1, 1.25, DEFAULT_CONFIG.rushExponent),
      autoStayFactor: clampNumber(source.autoStayFactor, 0.2, 0.7, DEFAULT_CONFIG.autoStayFactor),
      maxActiveBalls: Math.floor(clampNumber(source.maxActiveBalls, 1, 60, DEFAULT_CONFIG.maxActiveBalls)),
      splitterChance: clampNumber(source.splitterChance, 0.05, 0.8, DEFAULT_CONFIG.splitterChance),
      ballTypeDropDecay: clampNumber(source.ballTypeDropDecay, 0, 0.8, DEFAULT_CONFIG.ballTypeDropDecay),
      ballTypeDropMinScale: clampNumber(source.ballTypeDropMinScale, 0.15, 0.9, DEFAULT_CONFIG.ballTypeDropMinScale),
      comboWindow: clampNumber(source.comboWindow, 0.6, 3, DEFAULT_CONFIG.comboWindow),
      comboDropBonusPerStack: clampNumber(source.comboDropBonusPerStack, 0, 0.05, DEFAULT_CONFIG.comboDropBonusPerStack),
      comboDropBonusMax: clampNumber(source.comboDropBonusMax, 0, 0.5, DEFAULT_CONFIG.comboDropBonusMax),
      furyThreshold: Math.floor(clampNumber(source.furyThreshold, 4, 30, DEFAULT_CONFIG.furyThreshold)),
      furyDuration: clampNumber(source.furyDuration, 2, 18, DEFAULT_CONFIG.furyDuration),
      furyScoreMultiplier: clampNumber(source.furyScoreMultiplier, 1, 4, DEFAULT_CONFIG.furyScoreMultiplier),
      furyCoreBoost: clampNumber(source.furyCoreBoost, 1, 2.5, DEFAULT_CONFIG.furyCoreBoost),
      bossHpBase: Math.floor(clampNumber(source.bossHpBase, 60, 1200, DEFAULT_CONFIG.bossHpBase)),
      bossHpPerLevel: Math.floor(clampNumber(source.bossHpPerLevel, 10, 240, DEFAULT_CONFIG.bossHpPerLevel)),
      bossHpScale: clampNumber(source.bossHpScale, 1, 1.4, DEFAULT_CONFIG.bossHpScale),
      bossMoveSpeed: clampNumber(source.bossMoveSpeed, 50, 380, DEFAULT_CONFIG.bossMoveSpeed),
      bossShotInterval: clampNumber(source.bossShotInterval, 0.3, 4, DEFAULT_CONFIG.bossShotInterval),
      bossProjectileSpeed: clampNumber(source.bossProjectileSpeed, 120, 620, DEFAULT_CONFIG.bossProjectileSpeed),
      bossDamageScale: clampNumber(source.bossDamageScale, 1, 16, DEFAULT_CONFIG.bossDamageScale),
      elementWeakBonus: clampNumber(source.elementWeakBonus, 1, 2.5, DEFAULT_CONFIG.elementWeakBonus),
      elementResistPenalty: clampNumber(source.elementResistPenalty, 0.35, 1, DEFAULT_CONFIG.elementResistPenalty),
      elementReactionBonus: clampNumber(source.elementReactionBonus, 0.5, 8, DEFAULT_CONFIG.elementReactionBonus),
      echoChargePerHit: clampNumber(source.echoChargePerHit, 0.01, 0.4, DEFAULT_CONFIG.echoChargePerHit),
      echoGhostCount: Math.floor(clampNumber(source.echoGhostCount, 1, 5, DEFAULT_CONFIG.echoGhostCount)),
      echoGhostDuration: clampNumber(source.echoGhostDuration, 1.5, 10, DEFAULT_CONFIG.echoGhostDuration),
      echoGhostDamageScale: clampNumber(source.echoGhostDamageScale, 0.2, 1.1, DEFAULT_CONFIG.echoGhostDamageScale),
      stabilityGainPerHit: clampNumber(source.stabilityGainPerHit, 0.2, 8, DEFAULT_CONFIG.stabilityGainPerHit),
      stabilityGainReaction: clampNumber(source.stabilityGainReaction, 1, 20, DEFAULT_CONFIG.stabilityGainReaction),
      stabilityDecayPerSecond: clampNumber(source.stabilityDecayPerSecond, 0.4, 12, DEFAULT_CONFIG.stabilityDecayPerSecond),
      stabilityOverloadThreshold: clampNumber(source.stabilityOverloadThreshold, 40, 220, DEFAULT_CONFIG.stabilityOverloadThreshold),
      stabilityScoreBonusMax: clampNumber(source.stabilityScoreBonusMax, 0.1, 1.2, DEFAULT_CONFIG.stabilityScoreBonusMax),
      overloadDuration: clampNumber(source.overloadDuration, 2, 16, DEFAULT_CONFIG.overloadDuration),
      overloadPaddlePenalty: clampNumber(source.overloadPaddlePenalty, 0.05, 0.45, DEFAULT_CONFIG.overloadPaddlePenalty),
      mirrorTraitBonus: clampNumber(source.mirrorTraitBonus, 0.05, 0.8, DEFAULT_CONFIG.mirrorTraitBonus)
    };
  }

  function clampNumber(value, min, max, fallback) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
      return fallback;
    }
    return clamp(numeric, min, max);
  }

  function loadConfigV11() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) {
        return sanitizeConfigV11(DEFAULT_CONFIG);
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return sanitizeConfigV11(DEFAULT_CONFIG);
      }
      return sanitizeConfigV11(parsed);
    } catch (_error) {
      return sanitizeConfigV11(DEFAULT_CONFIG);
    }
  }

  function saveConfigV11(config) {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(sanitizeConfigV11(config)));
    } catch (_error) {
      return;
    }
  }

  function loadProgressV11() {
    const fallback = {
      unlockedLevel: 1,
      wideStacks: 0,
      inventory: createDefaultInventory()
    };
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
        wideStacks: normalizeWideStacks(parsed.wideStacks),
        inventory: normalizeBallInventory(parsed.inventory)
      };
    } catch (_error) {
      return fallback;
    }
  }

  function saveProgressV11(progress) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        unlockedLevel: normalizeUnlockedLevel(progress.unlockedLevel || 1),
        wideStacks: normalizeWideStacks(progress.wideStacks),
        inventory: normalizeBallInventory(progress.inventory)
      }));
    } catch (_error) {
      return;
    }
  }

  function createDefaultInventory() {
    return {
      lightning: 0,
      pierce: 0,
      giant: 0,
      splitter: 0,
      plasma: 0
    };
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

  function normalizeBallInventory(value) {
    const input = value && typeof value === "object" ? value : {};
    return {
      lightning: Math.max(0, Math.floor(Number(input.lightning) || 0)),
      pierce: Math.max(0, Math.floor(Number(input.pierce) || 0)),
      giant: Math.max(0, Math.floor(Number(input.giant) || 0)),
      splitter: Math.max(0, Math.floor(Number(input.splitter) || 0)),
      plasma: Math.max(0, Math.floor(Number(input.plasma) || 0))
    };
  }

  function createBallProfile(kind, variant) {
    if (kind === "lightning") {
      return { kind: "lightning", radius: BALL_RADIUS * 0.92, speedMult: 1.85, damageMult: 0.95, element: "storm", pierce: false, splitChance: 0 };
    }
    if (kind === "pierce") {
      return { kind: "pierce", radius: BALL_RADIUS, speedMult: 1.12, damageMult: 0.94, element: "void", pierce: true, splitChance: 0 };
    }
    if (kind === "giant") {
      const level = Math.max(1, Number(variant) || 1);
      return {
        kind: "giant",
        radius: BALL_RADIUS * (2 + (level - 1) * 0.24),
        speedMult: 0.78,
        damageMult: 2.05,
        element: "fire",
        pierce: false,
        splitChance: 0
      };
    }
    if (kind === "splitter") {
      const chance = clamp(Number(variant) || DEFAULT_CONFIG.splitterChance, 0.05, 0.8);
      return { kind: "splitter", radius: BALL_RADIUS * 0.94, speedMult: 1.04, damageMult: 0.92, element: "ice", pierce: false, splitChance: chance };
    }
    if (kind === "plasma") {
      return { kind: "plasma", radius: BALL_RADIUS * 0.95, speedMult: 1.36, damageMult: 1.34, element: "fire", pierce: false, splitChance: 0 };
    }
    return { kind: "base", radius: BALL_RADIUS, speedMult: 1, damageMult: 1, element: "neutral", pierce: false, splitChance: 0 };
  }

  function getBallColor(kind) {
    if (kind === "lightning") {
      return { fill: "#a9f6ff", glow: "rgba(157, 236, 255, 0.95)" };
    }
    if (kind === "pierce") {
      return { fill: "#ffe8a6", glow: "rgba(255, 215, 135, 0.95)" };
    }
    if (kind === "giant") {
      return { fill: "#ffd2d2", glow: "rgba(255, 151, 151, 0.9)" };
    }
    if (kind === "splitter" || kind === "split-frag") {
      return { fill: "#dcc8ff", glow: "rgba(196, 160, 255, 0.95)" };
    }
    if (kind === "plasma") {
      return { fill: "#b6ffe7", glow: "rgba(126, 255, 217, 0.96)" };
    }
    return { fill: "#ffffff", glow: "rgba(131, 221, 255, 0.95)" };
  }

  function getBallElement(kind) {
    if (kind === "lightning") {
      return "storm";
    }
    if (kind === "pierce") {
      return "void";
    }
    if (kind === "giant") {
      return "fire";
    }
    if (kind === "splitter" || kind === "split-frag") {
      return "ice";
    }
    if (kind === "plasma") {
      return "fire";
    }
    return "neutral";
  }

  function normalizeElement(value) {
    const text = typeof value === "string" ? value.toLowerCase() : "";
    if (ELEMENT_TYPES.indexOf(text) >= 0) {
      return text;
    }
    return "neutral";
  }

  function formatElement(element) {
    const safe = normalizeElement(element);
    if (safe === "fire") {
      return "Fire";
    }
    if (safe === "ice") {
      return "Ice";
    }
    if (safe === "storm") {
      return "Storm";
    }
    if (safe === "void") {
      return "Void";
    }
    return "Neutral";
  }

  function formatMirrorTrait(trait) {
    const safe = typeof trait === "string" ? trait : "adaptive";
    if (safe === "haste") {
      return "Haste";
    }
    if (safe === "void") {
      return "Void";
    }
    if (safe === "bulwark") {
      return "Bulwark";
    }
    if (safe === "swarm") {
      return "Swarm";
    }
    if (safe === "surge") {
      return "Surge";
    }
    return "Adaptive";
  }

  function getElementColor(element) {
    const safe = normalizeElement(element);
    if (safe === "fire") {
      return { fill: "#ff9f7c", glow: "rgba(255, 114, 86, 0.9)", stroke: "rgba(255, 220, 196, 0.95)" };
    }
    if (safe === "ice") {
      return { fill: "#9dd9ff", glow: "rgba(129, 208, 255, 0.9)", stroke: "rgba(225, 245, 255, 0.95)" };
    }
    if (safe === "storm") {
      return { fill: "#c7b5ff", glow: "rgba(178, 153, 255, 0.9)", stroke: "rgba(234, 224, 255, 0.95)" };
    }
    if (safe === "void") {
      return { fill: "#b6f0e4", glow: "rgba(133, 238, 214, 0.9)", stroke: "rgba(217, 255, 246, 0.95)" };
    }
    return { fill: "#ffd6a5", glow: "rgba(255, 166, 121, 0.92)", stroke: "rgba(255, 222, 189, 0.95)" };
  }

  function pickBrickElement(level) {
    const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
    if (safeLevel <= 2) {
      return "neutral";
    }
    const neutralRate = clamp(0.64 - safeLevel * 0.03, 0.14, 0.64);
    const roll = Math.random();
    if (roll < neutralRate) {
      return "neutral";
    }
    const pool = ["fire", "ice", "storm", "void"];
    const voidGate = safeLevel >= 6 ? 1 : 0.45;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked === "void" && Math.random() > voidGate) {
      return pool[Math.floor(Math.random() * 3)];
    }
    return picked;
  }

  function pickBossElement(previous) {
    const pool = ["fire", "ice", "storm", "void"];
    const prev = normalizeElement(previous);
    const options = pool.filter((item) => item !== prev);
    if (options.length === 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return options[Math.floor(Math.random() * options.length)];
  }

  function isElementAdvantage(attacker, defender) {
    const atk = normalizeElement(attacker);
    const def = normalizeElement(defender);
    if (atk === "neutral" || def === "neutral") {
      return false;
    }
    if (atk === "void") {
      return def !== "void";
    }
    if (atk === "fire") {
      return def === "ice";
    }
    if (atk === "ice") {
      return def === "storm";
    }
    if (atk === "storm") {
      return def === "fire";
    }
    return false;
  }

  function getElementDamageScale(attacker, defender, config) {
    const atk = normalizeElement(attacker);
    const def = normalizeElement(defender);
    if (atk === "neutral" || def === "neutral") {
      return 1;
    }
    const weakBonus = clampNumber(config && config.elementWeakBonus, 1, 2.5, DEFAULT_CONFIG.elementWeakBonus);
    const resistPenalty = clampNumber(config && config.elementResistPenalty, 0.35, 1, DEFAULT_CONFIG.elementResistPenalty);
    if (atk === def) {
      return Math.max(0.52, resistPenalty + 0.08);
    }
    if (isElementAdvantage(atk, def)) {
      return weakBonus;
    }
    if (isElementAdvantage(def, atk)) {
      return resistPenalty;
    }
    return 1;
  }

  function resolveElementReaction(attacker, defender, impulse, config) {
    const atk = normalizeElement(attacker);
    const def = normalizeElement(defender);
    if (atk === "neutral" || def === "neutral" || atk === def) {
      return null;
    }

    let label = "";
    let scale = 1;
    if ((atk === "fire" && def === "ice") || (atk === "ice" && def === "fire")) {
      label = "MELT";
      scale = 1;
    } else if ((atk === "fire" && def === "storm") || (atk === "storm" && def === "fire")) {
      label = "OVERLOAD";
      scale = 1.08;
    } else if ((atk === "ice" && def === "storm") || (atk === "storm" && def === "ice")) {
      label = "SHATTER";
      scale = 1.05;
    } else if (atk === "void" || def === "void") {
      label = "ANNIHILATE";
      scale = 1.42;
    } else {
      return null;
    }

    const reactionBase = clampNumber(config && config.elementReactionBonus, 0.5, 8, DEFAULT_CONFIG.elementReactionBonus);
    const bonusDamage = Math.max(1, Math.floor((reactionBase + impulse * 0.45) * scale));
    return {
      label: label,
      bonusDamage: bonusDamage
    };
  }

  global.MiniArcade = global.MiniArcade || {};
  global.MiniArcade.createBreakoutV11Game = createBreakoutV11Game;
})(window);

