// Centralized Game State Architecture for Gondola Periscope
(function () {
  const GameState = Object.freeze({
    TITLE: "menu",
    MENU: "menu",
    LEVEL_SELECT: "levelSelect",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_COMPLETE: "levelComplete",
    WON: "won",
    VICTORY: "won",
    LOST: "lost",
    GAME_OVER: "lost"
  });

  const ALLOWED_TRANSITIONS = Object.freeze({
    [GameState.TITLE]: [GameState.LEVEL_SELECT, GameState.PLAYING],
    [GameState.LEVEL_SELECT]: [GameState.TITLE, GameState.PLAYING],
    [GameState.PLAYING]: [
      GameState.PAUSED,
      GameState.LEVEL_COMPLETE,
      GameState.WON,
      GameState.LOST,
      GameState.LEVEL_SELECT,
      GameState.TITLE,
      GameState.PLAYING
    ],
    [GameState.PAUSED]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.TITLE],
    [GameState.LEVEL_COMPLETE]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.TITLE],
    [GameState.WON]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.TITLE],
    [GameState.LOST]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.TITLE]
  });

  class StateManager {
    constructor(initialState = GameState.TITLE) {
      this.current = initialState;
      this.previous = null;
      this.listeners = new Set();
    }

    is(state) {
      return this.current === state;
    }

    canTransition(nextState) {
      if (!Object.values(GameState).includes(nextState)) return false;
      const allowed = ALLOWED_TRANSITIONS[this.current] || [];
      return allowed.includes(nextState);
    }

    transition(nextState, payload = null) {
      if (!this.canTransition(nextState)) {
        console.warn(`[StateManager] Blocked invalid transition: ${this.current} -> ${nextState}`);
        return false;
      }
      this.previous = this.current;
      this.current = nextState;
      for (const listener of this.listeners) {
        listener(this.current, this.previous, payload);
      }
      return true;
    }

    onChange(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
  }

  window.GameState = GameState;
  window.StateManager = StateManager;
})();
