(function registerGameHost(global) {
  class GameHost {
    constructor(elements) {
      this.elements = elements;
      this.current = null;
      this.speedMultipliers = [1, 2, 4, 8, 16, 32];
      this.speedMultiplier = 1;
      this._onWindowKeyDown = (event) => this._handleWindowKeyDown(event);
      this._bindControls();
      this._renderConfig(null);
    }

    load(gameDefinition) {
      if (!gameDefinition) {
        throw new Error("Missing game definition.");
      }

      this.unload();
      this._setGameMeta(gameDefinition);
      this._setStatus("Ready.");
      this._setInstruction(gameDefinition.instructions || "");
      this._setHud({ score: 0, lives: 0, level: 1, state: "Idle" });

      const instance = gameDefinition.create();
      if (!instance || typeof instance.mount !== "function") {
        throw new Error("Game " + gameDefinition.id + " is missing a mount() method.");
      }

      this.current = {
        definition: gameDefinition,
        instance: instance
      };

      instance.mount({
        canvas: this.elements.canvas,
        setHud: (partial) => this._setHud(partial),
        setStatus: (text) => this._setStatus(text),
        setInstruction: (text) => this._setInstruction(text),
        setControls: (state) => this._setControls(state)
      });

      const supportsAuto = typeof instance.toggleAutoPlay === "function";
      const autoEnabled = supportsAuto && typeof instance.isAutoPlayEnabled === "function"
        ? instance.isAutoPlayEnabled()
        : false;
      const supportsSpeed = typeof instance.setTimeMultiplier === "function";
      if (supportsSpeed) {
        instance.setTimeMultiplier(this.speedMultiplier);
      }
      const speedValue = supportsSpeed && typeof instance.getTimeMultiplier === "function"
        ? instance.getTimeMultiplier()
        : this.speedMultiplier;
      this.speedMultiplier = this._sanitizeSpeedMultiplier(speedValue);

      this._setControls({
        startDisabled: false,
        pauseDisabled: true,
        restartDisabled: false,
        pauseLabel: "Pause",
        autoDisabled: !supportsAuto,
        autoLabel: supportsAuto ? (autoEnabled ? "Auto: On" : "Auto: Off") : "Auto: N/A",
        autoActive: supportsAuto ? autoEnabled : false,
        speedDisabled: !supportsSpeed,
        speedLabel: supportsSpeed ? ("Speed: " + this.speedMultiplier + "x") : "Speed: N/A",
        speedActive: supportsSpeed && this.speedMultiplier > 1
      });
      this._renderConfig(instance);
    }

    unload() {
      if (!this.current) {
        return;
      }
      const instance = this.current.instance;
      if (instance && typeof instance.destroy === "function") {
        instance.destroy();
      }
      this.current = null;
      this._renderConfig(null);
    }

    start() {
      if (this.current && typeof this.current.instance.start === "function") {
        this.current.instance.start();
      }
    }

    togglePause() {
      if (this.current && typeof this.current.instance.togglePause === "function") {
        this.current.instance.togglePause();
      }
    }

    restart() {
      if (this.current && typeof this.current.instance.restart === "function") {
        this.current.instance.restart();
      }
    }

    toggleAuto() {
      if (!this.current) {
        return;
      }
      const instance = this.current.instance;
      if (typeof instance.toggleAutoPlay !== "function") {
        return;
      }
      const next = instance.toggleAutoPlay();
      if (typeof next === "boolean") {
        this._setControls({
          autoLabel: next ? "Auto: On" : "Auto: Off",
          autoActive: next
        });
      }
    }

    _bindControls() {
      this.elements.startBtn.addEventListener("click", () => this.start());
      this.elements.pauseBtn.addEventListener("click", () => this.togglePause());
      this.elements.restartBtn.addEventListener("click", () => this.restart());
      this.elements.autoBtn.addEventListener("click", () => this.toggleAuto());
      this.elements.speedBtn.addEventListener("click", () => this.toggleSpeed());
      this.elements.resetConfigBtn.addEventListener("click", () => this.resetConfig());
      this.elements.resetProgressBtn.addEventListener("click", () => this.resetProgress());
      window.addEventListener("keydown", this._onWindowKeyDown);
    }

    toggleSpeed() {
      this._stepSpeed(1);
    }

    _stepSpeed(direction) {
      if (!this.current) {
        return;
      }
      const instance = this.current.instance;
      if (typeof instance.setTimeMultiplier !== "function") {
        return;
      }

      this.speedMultiplier = this._nextSpeedMultiplier(this.speedMultiplier, direction);
      instance.setTimeMultiplier(this.speedMultiplier);
      if (typeof instance.getTimeMultiplier === "function") {
        this.speedMultiplier = this._sanitizeSpeedMultiplier(instance.getTimeMultiplier());
      }

      this._setControls({
        speedDisabled: false,
        speedLabel: "Speed: " + this.speedMultiplier + "x",
        speedActive: this.speedMultiplier > 1
      });
      this._setStatus("Speed multiplier set to " + this.speedMultiplier + "x.");
    }

    _handleWindowKeyDown(event) {
      if (event.defaultPrevented || this._isTypingTarget(event.target)) {
        return;
      }
      if (event.code === "BracketRight" || event.key === "]") {
        event.preventDefault();
        this._stepSpeed(1);
        return;
      }
      if (event.code === "BracketLeft" || event.key === "[") {
        event.preventDefault();
        this._stepSpeed(-1);
      }
    }

    _isTypingTarget(target) {
      if (!target || typeof target !== "object") {
        return false;
      }
      const tagName = target.tagName ? target.tagName.toLowerCase() : "";
      if (tagName === "input" || tagName === "textarea" || tagName === "select") {
        return true;
      }
      return !!target.isContentEditable;
    }

    resetConfig() {
      if (!this.current) {
        return;
      }
      const instance = this.current.instance;
      if (typeof instance.resetConfig !== "function") {
        return;
      }
      instance.resetConfig();
      this._renderConfig(instance);
    }

    resetProgress() {
      if (!this.current) {
        return;
      }
      const instance = this.current.instance;
      if (typeof instance.resetProgress !== "function") {
        return;
      }
      const ok = window.confirm("Reset saved progress for this game?");
      if (!ok) {
        return;
      }
      instance.resetProgress();
      this._renderConfig(instance);
    }

    _setGameMeta(gameDefinition) {
      this.elements.gameTag.textContent = "Current Game";
      this.elements.gameTitle.textContent = gameDefinition.name;
      this.elements.gameDescription.textContent = gameDefinition.description || "";
    }

    _setHud(data) {
      if (typeof data.score === "number") {
        this.elements.scoreValue.textContent = String(data.score);
      }
      if (typeof data.lives === "number") {
        this.elements.livesValue.textContent = String(data.lives);
      }
      if (typeof data.level === "number") {
        this.elements.levelValue.textContent = String(data.level);
      }
      if (typeof data.state === "string") {
        this.elements.stateValue.textContent = data.state;
      }
    }

    _setStatus(text) {
      this.elements.statusText.textContent = text || "";
    }

    _setInstruction(text) {
      this.elements.instructionText.textContent = text || "";
    }

    _setControls(data) {
      if (typeof data.startDisabled === "boolean") {
        this.elements.startBtn.disabled = data.startDisabled;
      }
      if (typeof data.pauseDisabled === "boolean") {
        this.elements.pauseBtn.disabled = data.pauseDisabled;
      }
      if (typeof data.restartDisabled === "boolean") {
        this.elements.restartBtn.disabled = data.restartDisabled;
      }
      if (typeof data.pauseLabel === "string") {
        this.elements.pauseBtn.textContent = data.pauseLabel;
      }

      if (typeof data.autoDisabled === "boolean") {
        this.elements.autoBtn.disabled = data.autoDisabled;
      }
      if (typeof data.autoLabel === "string") {
        this.elements.autoBtn.textContent = data.autoLabel;
      }
      if (typeof data.autoActive === "boolean") {
        this.elements.autoBtn.classList.toggle("is-active", data.autoActive);
      }

      if (typeof data.speedDisabled === "boolean") {
        this.elements.speedBtn.disabled = data.speedDisabled;
      }
      if (typeof data.speedLabel === "string") {
        this.elements.speedBtn.textContent = data.speedLabel;
      }
      if (typeof data.speedActive === "boolean") {
        this.elements.speedBtn.classList.toggle("is-active", data.speedActive);
      }
    }

    _nextSpeedMultiplier(current, direction) {
      const safe = this._sanitizeSpeedMultiplier(current);
      const index = this.speedMultipliers.indexOf(safe);
      const dir = direction === -1 ? -1 : 1;
      if (index < 0) {
        return this.speedMultipliers[0];
      }
      if (dir > 0 && index >= this.speedMultipliers.length - 1) {
        return this.speedMultipliers[0];
      }
      if (dir < 0 && index <= 0) {
        return this.speedMultipliers[this.speedMultipliers.length - 1];
      }
      return this.speedMultipliers[index + dir];
    }

    _sanitizeSpeedMultiplier(value) {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) {
        return 1;
      }
      let nearest = this.speedMultipliers[0];
      let delta = Math.abs(numeric - nearest);
      for (let i = 1; i < this.speedMultipliers.length; i += 1) {
        const candidate = this.speedMultipliers[i];
        const gap = Math.abs(numeric - candidate);
        if (gap < delta) {
          nearest = candidate;
          delta = gap;
        }
      }
      return nearest;
    }

    _renderConfig(instance) {
      const form = this.elements.configForm;
      const help = this.elements.configHelp;
      if (!form || !help) {
        return;
      }

      form.innerHTML = "";
      this.elements.resetConfigBtn.disabled = !instance || typeof instance.resetConfig !== "function";
      this.elements.resetProgressBtn.disabled = !instance || typeof instance.resetProgress !== "function";

      if (!instance) {
        help.textContent = "No game loaded.";
        return;
      }

      const hasSchema = typeof instance.getConfigSchema === "function";
      const hasGetConfig = typeof instance.getConfig === "function";
      const hasUpdateConfig = typeof instance.updateConfig === "function";
      if (!hasSchema || !hasGetConfig || !hasUpdateConfig) {
        help.textContent = "This game does not expose configurable parameters.";
        return;
      }

      const schema = instance.getConfigSchema();
      const values = instance.getConfig();
      if (!Array.isArray(schema) || schema.length === 0) {
        help.textContent = "This game does not expose configurable parameters.";
        return;
      }

      help.textContent = "Config applies immediately and is persisted in cache.";
      for (let i = 0; i < schema.length; i += 1) {
        const field = schema[i];
        const key = field.key;
        if (!key) {
          continue;
        }

        const wrapper = document.createElement("div");
        wrapper.className = "config-field";

        const label = document.createElement("label");
        label.className = "config-label";
        label.setAttribute("for", "cfg-" + key);
        label.textContent = field.label || key;

        const input = document.createElement("input");
        input.className = "config-value";
        input.id = "cfg-" + key;
        input.name = key;
        input.type = field.type === "integer" ? "number" : (field.type || "number");
        input.value = String(values[key]);
        if (typeof field.min === "number") {
          input.min = String(field.min);
        }
        if (typeof field.max === "number") {
          input.max = String(field.max);
        }
        if (typeof field.step === "number") {
          input.step = String(field.step);
        } else {
          input.step = field.type === "integer" ? "1" : "0.01";
        }

        input.addEventListener("change", () => {
          const parsed = Number(input.value);
          if (!Number.isFinite(parsed)) {
            return;
          }
          const payload = {};
          payload[key] = parsed;
          instance.updateConfig(payload);
          const next = instance.getConfig();
          if (next && Object.prototype.hasOwnProperty.call(next, key)) {
            input.value = String(next[key]);
          }
        });

        wrapper.appendChild(label);
        wrapper.appendChild(input);
        form.appendChild(wrapper);
      }
    }
  }

  global.MiniArcade = global.MiniArcade || {};
  global.MiniArcade.GameHost = GameHost;
})(window);
