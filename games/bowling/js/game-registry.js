/**
 * Bowling Game Registry
 */
(function registerBowlingRegistry(global) {
  class GameRegistry {
    constructor() { this._games = new Map(); }
    register(def) {
      if (!def || !def.id || !def.name || typeof def.create !== 'function') throw new TypeError('Invalid definition');
      if (this._games.has(def.id)) throw new Error('Duplicate: ' + def.id);
      this._games.set(def.id, def);
      return this;
    }
    list() { return Array.from(this._games.values()); }
    get(id) { return this._games.get(id) || null; }
  }
  global.BowlingArcade = global.BowlingArcade || {};
  global.BowlingArcade.GameRegistry = GameRegistry;
})(window);