/**
 * Sliding Puzzle Game Host
 */
(function registerGameHost(global) {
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
      instance.mount({ canvas: this.elements.canvas, setHud: (p) => this._setHud(p), setStatus: (t) => this._setStatus(t), setInstruction: (t) => this._setInstruction(t), setControls: (s) => this._setControls(s) });
      this._setControls({ startDisabled: false, pauseDisabled: true, restartDisabled: false, pauseLabel: '暂停' });
    }
    unload() { if (!this.current) return; const i = this.current.instance; if (i && typeof i.destroy === 'function') i.destroy(); this.current = null; }
    start() { if (this.current && typeof this.current.instance.start === 'function') this.current.instance.start(); }
    togglePause() { if (this.current && typeof this.current.instance.togglePause === 'function') this.current.instance.togglePause(); }
    restart() { if (this.current && typeof this.current.instance.restart === 'function') this.current.instance.restart(); }
    _bindControls() { this.elements.startBtn.addEventListener('click', () => this.start()); this.elements.pauseBtn.addEventListener('click', () => this.togglePause()); this.elements.restartBtn.addEventListener('click', () => this.restart()); }
    _setGameMeta(g) { this.elements.gameTag.textContent = '当前版本'; this.elements.gameTitle.textContent = g.name; this.elements.gameDescription.textContent = g.description || ''; }
    _setHud(p) { if (p.score !== undefined) this.elements.scoreValue.textContent = p.score; if (p.lives !== undefined) this.elements.livesValue.textContent = p.lives; if (p.level !== undefined) this.elements.levelValue.textContent = p.level; if (p.state !== undefined) this.elements.stateValue.textContent = p.state; }
    _setStatus(t) { this.elements.statusText.textContent = t; }
    _setInstruction(t) { this.elements.instructionText.textContent = t; }
    _setControls(s) { this.elements.startBtn.disabled = s.startDisabled; this.elements.pauseBtn.disabled = s.pauseDisabled; this.elements.restartBtn.disabled = s.restartDisabled; this.elements.pauseBtn.textContent = s.pauseLabel || '暂停'; }
  }
  global.SlidingPuzzleArcade = global.SlidingPuzzleArcade || {};
  global.SlidingPuzzleArcade.GameHost = GameHost;
})(window);
