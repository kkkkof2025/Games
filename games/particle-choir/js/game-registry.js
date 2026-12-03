(function(global){
  class GameRegistry{
    constructor(){this._games=new Map();}
    register(d){
      if(!d||typeof d!=='object')throw new TypeError('Must be object.');
      if(!d.id||typeof d.id!=='string')throw new TypeError('Requires string id.');
      if(!d.name||typeof d.name!=='string')throw new TypeError('Requires string name.');
      if(typeof d.create!=='function')throw new TypeError('Requires create().');
      if(this._games.has(d.id))throw new Error('Duplicate id: '+d.id);
      this._games.set(d.id,d);return this;
    }
    list(){return Array.from(this._games.values());}
    get(id){return this._games.get(id)||null;}
  }
  global.ParticleChoirArcade=global.ParticleChoirArcade||{};
  global.ParticleChoirArcade.GameRegistry=GameRegistry;
})(window);