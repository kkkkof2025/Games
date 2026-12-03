(function bootMiniArcade(global) {
  const ns = global.MiniArcade || {};
  const GameRegistry = ns.GameRegistry;
  const GameHost = ns.GameHost;
  const createBreakoutGame = ns.createBreakoutGame;
  const createBreakoutV2Game = ns.createBreakoutV2Game;
  const createBreakoutV3Game = ns.createBreakoutV3Game;
  const createBreakoutV4Game = ns.createBreakoutV4Game;
  const createBreakoutV5Game = ns.createBreakoutV5Game;
  const createBreakoutV6Game = ns.createBreakoutV6Game;
  const createBreakoutV7Game = ns.createBreakoutV7Game;
  const createBreakoutV8Game = ns.createBreakoutV8Game;
  const createBreakoutV9Game = ns.createBreakoutV9Game;
  const createBreakoutV10Game = ns.createBreakoutV10Game;
  const createBreakoutV11Game = ns.createBreakoutV11Game;

  if (!GameRegistry || !GameHost || !createBreakoutGame || !createBreakoutV2Game || !createBreakoutV3Game || !createBreakoutV4Game || !createBreakoutV5Game || !createBreakoutV6Game || !createBreakoutV7Game || !createBreakoutV8Game || !createBreakoutV9Game || !createBreakoutV10Game || !createBreakoutV11Game) {
    throw new Error("MiniArcade scripts failed to load in correct order.");
  }

  const elements = {
    gameList: document.getElementById("game-list"),
    gameTag: document.getElementById("active-game-tag"),
    gameTitle: document.getElementById("active-game-title"),
    gameDescription: document.getElementById("active-game-description"),
    canvas: document.getElementById("game-canvas"),
    startBtn: document.getElementById("start-btn"),
    pauseBtn: document.getElementById("pause-btn"),
    restartBtn: document.getElementById("restart-btn"),
    autoBtn: document.getElementById("auto-btn"),
    speedBtn: document.getElementById("speed-btn"),
    scoreValue: document.getElementById("score-value"),
    livesValue: document.getElementById("lives-value"),
    levelValue: document.getElementById("level-value"),
    stateValue: document.getElementById("state-value"),
    statusText: document.getElementById("status-text"),
    instructionText: document.getElementById("instruction-text"),
    configPanel: document.getElementById("config-panel"),
    configHelp: document.getElementById("config-help"),
    configForm: document.getElementById("config-form"),
    resetConfigBtn: document.getElementById("reset-config-btn"),
    resetProgressBtn: document.getElementById("reset-progress-btn")
  };

  const registry = new GameRegistry();
  registry
    .register({
      id: "breakout",
      name: "Breakout V1: Classic",
      description: "Classic mode with no drops. Now supports optional auto-play.",
      instructions: "Use A/D or arrow keys to move. Auto button can play for you.",
      create: function create() {
        return createBreakoutGame();
      }
    })
    .register({
      id: "breakout-v2",
      name: "Breakout V2: Timed Drops",
      description: "Power-ups with durations: W, M, L, S, H. Also supports auto-play.",
      instructions: "Catch drops quickly for temporary boosts. Auto-play is optional.",
      create: function create() {
        return createBreakoutV2Game();
      }
    })
    .register({
      id: "breakout-v3",
      name: "Breakout V3: Permanent Stack",
      description: "Permanent drops. Stack W enough times and the paddle can almost fill the screen.",
      instructions: "In V3, power-ups are permanent within the run. Farm W for near AFK clears.",
      create: function create() {
        return createBreakoutV3Game();
      }
    })
    .register({
      id: "breakout-v4",
      name: "Breakout V4: Mass vs Durability",
      description: "Each level sets brick durability equal to level value. New Q drop increases ball mass (damage).",
      instructions: "Example: level 6 bricks need 6 hits at mass 1, but only 1 hit at mass 6.",
      create: function create() {
        return createBreakoutV4Game();
      }
    })
    .register({
      id: "breakout-v5",
      name: "Breakout V5: Momentum Forge",
      description: "Momentum damage (mass × speed), armor/core bricks, and new R speed-growth power-up.",
      instructions: "Use momentum to penetrate: high mass + high speed can shatter and keep flying.",
      create: function create() {
        return createBreakoutV5Game();
      }
    })
    .register({
      id: "breakout-v6",
      name: "Breakout V6: Ball Arsenal",
      description: "Collect permanent ball types: lightning, pierce, giant, splitter, plasma. Counts stack forever.",
      instructions: "Ball pickups are permanent. Progress and arsenal are cached unless you manually reset.",
      create: function create() {
        return createBreakoutV6Game();
      }
    })
    .register({
      id: "breakout-v7",
      name: "Breakout V7: Fury Nexus",
      description: "New COMBO/FURY loop: chain breaks to trigger fury mode, then explode score and drop tempo.",
      instructions: "Keep combo alive to enter FURY. In FURY, balls pierce harder and chain scoring spikes.",
      create: function create() {
        return createBreakoutV7Game();
      }
    })
    .register({
      id: "breakout-v8",
      name: "Breakout V8: Boss Epoch",
      description: "Every level is now dual-phase: clear bricks first, then defeat a scaling mini boss.",
      instructions: "Beat boss each level to progress. Existing ball arsenal + combo/fury remain active.",
      create: function create() {
        return createBreakoutV8Game();
      }
    })
    .register({
      id: "breakout-v9",
      name: "Breakout V9-A: Evolution Draft",
      description: "Built on V8. After each boss, pick 1 of 3 evolutions to shape your run.",
      instructions: "Each level grants one evolution pick (1/2/3). Build synergy across mass, fury, boss damage, and arsenal.",
      create: function create() {
        return createBreakoutV9Game();
      }
    })
    .register({
      id: "breakout-v10",
      name: "Breakout V10: Elemental Reactions",
      description: "Built on V9. Adds elemental affinity, weakness/resistance, and reaction burst damage.",
      instructions: "Use ball elements to counter bricks/boss and trigger reactions like MELT/OVERLOAD/SHATTER/ANNIHILATE.",
      create: function create() {
        return createBreakoutV10Game();
      }
    })
    .register({
      id: "breakout-v11",
      name: "Breakout V11: Rift Overdrive",
      description: "Built on V10. Adds Echo active skill, Rift Stability/Overload risk loop, and Mirror Boss traits.",
      instructions: "Press E to trigger Echo when charged. Push stability for score/drop gains, but survive overload windows.",
      create: function create() {
        return createBreakoutV11Game();
      }
    });

  const host = new GameHost(elements);
  renderGameList();
  loadGame("breakout-v11");

  function renderGameList() {
    const games = registry.list();
    if (games.length === 0) {
      elements.gameList.innerHTML = "<p>No available game.</p>";
      return;
    }

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < games.length; i += 1) {
      const game = games[i];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "game-card";
      button.dataset.gameId = game.id;
      button.setAttribute("role", "listitem");
      button.innerHTML =
        "<div class=\"game-name\">" +
        escapeHtml(game.name) +
        "</div>" +
        "<p class=\"game-meta\">" +
        escapeHtml(game.description || "No description.") +
        "</p>";
      button.addEventListener("click", function onClick() {
        loadGame(game.id);
      });
      fragment.appendChild(button);
    }

    elements.gameList.innerHTML = "";
    elements.gameList.appendChild(fragment);
  }

  function loadGame(gameId) {
    const gameDefinition = registry.get(gameId);
    if (!gameDefinition) {
      return;
    }
    host.load(gameDefinition);
    markActiveCard(gameId);
  }

  function markActiveCard(activeId) {
    const cards = elements.gameList.querySelectorAll(".game-card");
    cards.forEach(function each(card) {
      const isActive = card.dataset.gameId === activeId;
      card.classList.toggle("is-active", isActive);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})(window);
