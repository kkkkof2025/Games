/**
 * Gravity Painter Game Host
 */
(function registerGravityHost(global) {
  var NS = global.GravityPainterArcade = global.GravityPainterArcade || {};

  function GameHost(elements) {
    this.elements = elements;
    this.current = null;
    this._bindControls();
  }

  GameHost.prototype.load = function(gameDefinition) {
    if (!gameDefinition) throw new Error('Missing game definition.');
    this.unload();
    this._setGameMeta(gameDefinition);
    this._setStatus('准备就绪');
    this._setInstruction(gameDefinition.instructions || '');
    this._setHud({ score: 0, lives: 0, level: 1, state: '空闲' });

    var instance = gameDefinition.create();
    if (!instance || typeof instance.mount !== 'function') {
      throw new Error('Game ' + gameDefinition.id + ' is missing a mount() method.');
    }
    this.current = { definition: gameDefinition, instance: instance };

    instance.mount({
      canvas: this.elements.canvas,
      setHud: function(partial) { this._setHud(partial); }.bind(this),
      setStatus: function(text) { this._setStatus(text); }.bind(this),
      setInstruction: function(text) { this._setInstruction(text); }.bind(this),
      setControls: function(state) { this._setControls(state); }.bind(this)
    });

    this._setControls({
      startDisabled: false,
      pauseDisabled: true,
      restartDisabled: false,
      pauseLabel: '暂停'
    });
  };

  GameHost.prototype.unload = function() {
    if (!this.current) return;
    var instance = this.current.instance;
    if (instance && typeof instance.destroy === 'function') instance.destroy();
    this.current = null;
  };

  GameHost.prototype.start = function() {
    if (this.current && typeof this.current.instance.start === 'function') {
      this.current.instance.start();
    }
  };

  GameHost.prototype.togglePause = function() {
    if (this.current && typeof this.current.instance.togglePause === 'function') {
      this.current.instance.togglePause();
    }
  };

  GameHost.prototype.restart = function() {
    if (this.current && typeof this.current.instance.restart === 'function') {
      this.current.instance.restart();
    }
  };

  GameHost.prototype._bindControls = function() {
    var self = this;
    this.elements.startBtn.addEventListener('click', function() { self.start(); });
    this.elements.pauseBtn.addEventListener('click', function() { self.togglePause(); });
    this.elements.restartBtn.addEventListener('click', function() { self.restart(); });
  };

  GameHost.prototype._setGameMeta = function(gameDefinition) {
    this.elements.gameTag.textContent = '当前版本';
    this.elements.gameTitle.textContent = gameDefinition.name;
    this.elements.gameDescription.textContent = gameDefinition.description || '';
  };

  GameHost.prototype._setHud = function(data) {
    if (typeof data.score === 'number') this.elements.scoreValue.textContent = String(data.score);
    if (typeof data.lives === 'number') this.elements.livesValue.textContent = String(data.lives);
    if (typeof data.level === 'number') this.elements.levelValue.textContent = String(data.level);
    if (typeof data.state === 'string') this.elements.stateValue.textContent = data.state;
  };

  GameHost.prototype._setStatus = function(text) {
    this.elements.statusText.textContent = text || '';
  };

  GameHost.prototype._setInstruction = function(text) {
    this.elements.instructionText.textContent = text || '';
  };

  GameHost.prototype._setControls = function(data) {
    if (typeof data.startDisabled === 'boolean') this.elements.startBtn.disabled = data.startDisabled;
    if (typeof data.pauseDisabled === 'boolean') this.elements.pauseBtn.disabled = data.pauseDisabled;
    if (typeof data.restartDisabled === 'boolean') this.elements.restartBtn.disabled = data.restartDisabled;
    if (typeof data.pauseLabel === 'string') this.elements.pauseBtn.textContent = data.pauseLabel;
  };

  NS.GameHost = GameHost;
})(window);
