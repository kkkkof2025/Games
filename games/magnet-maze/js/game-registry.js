/**
 * Magnet Maze Game Registry & Host (Combined)
 */
(function registerMagnetRegistry(global) {
  class GameRegistry {
    constructor() { this._games = new Map(); }
    register(def) {
      if (!def || !def.id || !def.name || typeof def.create !== 'function') throw new Error('Invalid game definition');
      if (this._games.has(def.id)) throw new Error('Game id already exists: ' + def.id);
      this._games.set(def.id, def);
      return this;
    }
    list() { return Array.from(this._games.values()); }
    get(id) { return this._games.get(id) || null; }
  }

  class GameHost {
    constructor(el) {
      this.elements = el;
      this.current = null;
      el.startBtn.addEventListener('click', () => this.start());
      el.pauseBtn.addEventListener('click', () => this.togglePause());
      el.restartBtn.addEventListener('click', () => this.restart());
    }
    load(def) {
      this.unload();
      this.elements.gameTag.textContent = '当前版本';
      this.elements.gameTitle.textContent = def.name;
      this.elements.gameDescription.textContent = def.description || '';
      this.elements.statusText.textContent = '准备就绪';
      this.elements.instructionText.textContent = def.instructions || '';
      this._setHud({ score: 0, lives: 3, level: 1, state: '空闲' });
      const inst = def.create();
      this.current = { definition: def, instance: inst };
      inst.mount({
        canvas: this.elements.canvas,
        setHud: (p) => this._setHud(p),
        setStatus: (t) => { this.elements.statusText.textContent = t || ''; },
        setInstruction: (t) => { this.elements.instructionText.textContent = t || ''; }
      });
      this.elements.startBtn.disabled = false;
      this.elements.pauseBtn.disabled = true;
      this.elements.restartBtn.disabled = false;
    }
    unload() {
      if (this.current && this.current.instance.destroy) this.current.instance.destroy();
      this.current = null;
    }
    start() { if (this.current?.instance.start) this.current.instance.start(); }
    togglePause() { if (this.current?.instance.togglePause) this.current.instance.togglePause(); }
    restart() { if (this.current?.instance.restart) this.current.instance.restart(); }
    _setHud(d) {
      if (d.score !== undefined) this.elements.scoreValue.textContent = String(d.score);
      if (d.lives !== undefined) this.elements.livesValue.textContent = String(d.lives);
      if (d.level !== undefined) this.elements.levelValue.textContent = String(d.level);
      if (d.state !== undefined) this.elements.stateValue.textContent = d.state;
    }
  }

  global.MagnetArcade = { GameRegistry, GameHost };
})(window);
