/**
 * Boggle Game Registry
 */
(function registerBoggleRegistry(global) {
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
  global.BoggleArcade = global.BoggleArcade || {};
  global.BoggleArcade.GameRegistry = GameRegistry;
})(window);

// namespace fix: registry 误写为 ToggleArcade，补回 BoggleArcade
(function(){ if(!window.BoggleArcade) window.BoggleArcade={};
  if(window.ToggleArcade && window.ToggleArcade.GameRegistry) window.BoggleArcade.GameRegistry=window.ToggleArcade.GameRegistry;
})();
