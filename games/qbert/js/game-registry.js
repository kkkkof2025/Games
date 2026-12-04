/**
 * Qbert Game Registry
 */
(function registerQbertRegistry(global) {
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

  global.QbertArcade = global.QbertArcade || {};
  global.QbertArcade.GameRegistry = GameRegistry;
})(window);


// namespace fix: v1/v2 未导出 create 函数
(function(){ var n=window.QbertArcade||{};
  if(window.createQbertV1) n.createQbertV1=window.createQbertV1;
  if(window.createQbertV2) n.createQbertV2=window.createQbertV2;
  window.QbertArcade=n;
})();
