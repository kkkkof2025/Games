/**
 * Light Beam Game Registry & Host
 */
(function registerLightRegistry(global) {
  class GameRegistry {
    constructor() { this._games = new Map(); }
    register(def) {
      if (!def || !def.id || !def.name || typeof def.create !== 'function') throw new Error('Invalid');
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
        setStatus: (t) => { this.elements.statusText.textContent = t || ''; }
      });
    }
    unload() {
      if (this.current?.instance?.destroy) this.current.instance.destroy();
      this.current = null;
    }
    start() { if (this.current?.instance?.check) this.current.instance.check(); }
    togglePause() { if (this.current?.instance?.clear) this.current.instance.clear(); }
    restart() { if (this.current?.instance?.restart) this.current.instance.restart(); }
    _setHud(d) {
      if (d.score !== undefined) this.elements.scoreValue.textContent = String(d.score);
      if (d.lives !== undefined) this.elements.livesValue.textContent = String(d.lives);
      if (d.level !== undefined) this.elements.levelValue.textContent = String(d.level);
      if (d.state !== undefined) this.elements.stateValue.textContent = d.state;
    }
  }

  global.LightArcade = { GameRegistry, GameHost };
})(window);


// namespace fix: registry 导出 LightArcade，main 期望 LightBeamArcade
(function(){ var A=window.LightArcade||{}, B=window.LightBeamArcade||{};
  B.GameRegistry=A.GameRegistry; B.GameHost=A.GameHost;
  window.LightBeamArcade=B;
})();
