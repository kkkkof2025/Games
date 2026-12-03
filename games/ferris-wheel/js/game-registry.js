(function registerFerrisWheelRegistry(global) {
  class GameRegistry {
    constructor() { this._games = new Map(); }
    register(def) {
      if (!def || typeof def !== 'object') throw new TypeError('Game definition must be an object.');
      if (!def.id || typeof def.id !== 'string') throw new TypeError('Requires string id.');
      if (!def.name || typeof def.name !== 'string') throw new TypeError('Requires string name.');
      if (typeof def.create !== 'function') throw new TypeError('Requires create() function.');
      if (this._games.has(def.id)) throw new Error('Game id already exists: ' + def.id);
      this._games.set(def.id, def);
      return this;
    }
    list() { return Array.from(this._games.values()); }
    get(id) { return this._games.get(id) || null; }
  }
  global.FerrisWheelArcade = global.FerrisWheelArcade || {};
  global.FerrisWheelArcade.GameRegistry = GameRegistry;
})(window);
