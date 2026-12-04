/**
 * Dominoes Game Registry
 */
(function registerDominoesRegistry(global) {
  class GameRegistry {
    constructor() {
      this._games = new Map();
    }

    register(definition) {
      if (!definition || typeof definition !== 'object') {
        throw new TypeError('Game definition must be an object.');
      }
      if (!definition.id || typeof definition.id !== 'string') {
        throw new TypeError('Game definition requires a string id.');
      }
      if (!definition.name || typeof definition.name !== 'string') {
        throw new TypeError('Game definition requires a string name.');
      }
      if (typeof definition.create !== 'function') {
        throw new TypeError('Game definition requires a create() function.');
      }
      if (this._games.has(definition.id)) {
        throw new Error('Game id already exists: ' + definition.id);
      }
      this._games.set(definition.id, definition);
      return this;
    }

    list() {
      return Array.from(this._games.values());
    }

    get(id) {
      return this._games.get(id) || null;
    }
  }

  global.DominoesArcade = global.DominoesArcade || {};
  global.DominoesArcade.GameRegistry = GameRegistry;
})(window);


// namespace fix: 统一 DominoArcade 命名空间
(function(){ var n=window.DominoArcade||{};
  window.DominoArcade=n;
})();
