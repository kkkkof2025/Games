/**
 * Whack-a-Mole Game Host
 */
(function registerGameHost(global) {
  class GameHost {
    constructor(elements) {
      this.elements = elements;
      this.current = null;
      this._bindControls();
    }
    load(gameDefinition) {
      if (!gameDefinition) throw new Error('Missing game definition.');
      this.unload();
      this._setGameMeta(gameDefinition);
      this._setStatus('准备就绪');
      this._setInstruction(gameDefinition.instructions || '');
      this._setHud({ score: 0, lives: 3, level: 1, state: '空闲' });
      const instance = gameDefinition.create();
      if (!instance || typeof instance.mount !== 'function') {
        throw new Error('Game ' + gameDefinition.id + ' is missing a mount() method.');
      }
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
    unload() {
      if (!this.current) return;
      const instance = this.current.instance;
      if (instance && typeof instance.destroy === 'function') instance.destroy();
      this.current = null;
    }
    start() { if (this.current && typeof this.current.instance.start === 'function') this.current.instance.start(); }
    togglePause() { if (this.current && typeof this.current.instance.togglePause === 'function') this.current.instance.togglePause(); }
    restart() { if (this.current && typeof this.current.instance.restart === 'function') this.current.instance.restart(); }
    _bindControls() {
      this.elements.startBtn.addEventListener('click', () => this.start());
      this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
      this.elements.restartBtn.addEventListener('click', () => this.restart());
    }
    _setGameMeta(gameDefinition) {
      this.elements.gameTag.textContent = '当前版本';
      this.elements.gameTitle.textContent = gameDefinition.name;
      this.elements.gameDescription.textContent = gameDefinition.description || '';
    }
    _setHud(partial) {
      if (partial.score !== undefined) this.elements.scoreValue.textContent = partial.score;
      if (partial.lives !== undefined) this.elements.livesValue.textContent = partial.lives;
      if (partial.level !== undefined) this.elements.levelValue.textContent = partial.level;
      if (partial.state !== undefined) this.elements.stateValue.textContent = partial.state;
    }
    _setStatus(text) { this.elements.statusText.textContent = text; }
    _setInstruction(text) { this.elements.instructionText.textContent = text; }
    _setControls(state) {
      this.elements.startBtn.disabled = state.startDisabled;
      this.elements.pauseBtn.disabled = state.pauseDisabled;
      this.elements.restartBtn.disabled = state.restartDisabled;
      this.elements.pauseBtn.textContent = state.pauseLabel || '暂停';
    }
  }
  global.WhackMoleArcade = global.WhackMoleArcade || {};
  global.WhackMoleArcade.GameHost = GameHost;
})(window);