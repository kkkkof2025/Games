/**
 * Pachinko Game Host
 */
(function registerPachinkoHost(global) {
  class GameHost {
    constructor(elements) { this.elements = elements; this.current = null; this._bindControls(); }
    load(gameDefinition) {
      if (!gameDefinition) throw new Error('Missing game definition.');
      this.unload();
      this._setGameMeta(gameDefinition);
      this._setStatus('准备就绪');
      this._setInstruction(gameDefinition.instructions || '');
      this._setHud({ score: 0, lives: 0, level: 1, state: '空闲' });
      const instance = gameDefinition.create();
      if (!instance || typeof instance.mount !== 'function') throw new Error('Game ' + gameDefinition.id + ' is missing a mount() method.');
      this.current = { definition: gameDefinition, instance: instance };
      instance.mount({
        canvas: this.elements.canvas,
        setHud: (partial) => this._setHud(partial),
        setStatus: (text) => this._setStatus(text),
        setInstruction: (text) => this._setInstruction(text),
        setControls: (state) => this._setControls(state)
      });
      this._setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }
    unload() { if (!this.current) return; if (this.current.instance && typeof this.current.instance.destroy === 'function') this.current.instance.destroy(); this.current = null; }
    start() { if (this.current && typeof this.current.instance.start === 'function') this.current.instance.start(); }
    togglePause() { if (this.current && typeof this.current.instance.togglePause === 'function') this.current.instance.togglePause(); }
    restart() { if (this.current && typeof this.current.instance.restart === 'function') this.current.instance.restart(); }
    _bindControls() {
      this.elements.startBtn.addEventListener('click', () => this.start());
      this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
      this.elements.restartBtn.addEventListener('click', () => this.restart());
    }
    _setGameMeta(d) { this.elements.gameTag.textContent = '当前版本'; this.elements.gameTitle.textContent = d.name; this.elements.gameDescription.textContent = d.description || ''; }
    _setHud(data) {
      if (typeof data.score === 'number') this.elements.scoreValue.textContent = String(data.score);
      if (typeof data.lives === 'number') this.elements.livesValue.textContent = String(data.lives);
      if (typeof data.level === 'number') this.elements.levelValue.textContent = String(data.level);
      if (typeof data.state === 'string') this.elements.stateValue.textContent = data.state;
    }
    _setStatus(t) { this.elements.statusText.textContent = t || ''; }
    _setInstruction(t) { this.elements.instructionText.textContent = t || ''; }
    _setControls(d) {
      if (typeof d.startDisabled === 'boolean') this.elements.startBtn.disabled = d.startDisabled;
      if (typeof d.pauseDisabled === 'boolean') this.elements.pauseBtn.disabled = d.pauseDisabled;
      if (typeof d.restartDisabled === 'boolean') this.elements.restartBtn.disabled = d.restartDisabled;
      if (typeof d.pauseLabel === 'string') this.elements.pauseBtn.textContent = d.pauseLabel;
    }
  }
  global.PachinkoArcade = global.PachinkoArcade || {};
  global.PachinkoArcade.GameHost = GameHost;
})(window);
