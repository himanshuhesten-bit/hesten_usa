/**
 * @fileoverview Minimal reactive state container with immutable updates and subscriptions.
 */

/**
 * Generic pub/sub state container.
 * @template {Record<string, unknown>} TState
 */
export class Store {
  /** @type {TState} */
  #state;
  /** @type {Set<(state: TState, prevState: TState) => void>} */
  #listeners = new Set();

  /**
   * @param {TState} initialState
   */
  constructor(initialState) {
    this.#state = Object.freeze({ ...initialState });
  }

  /**
   * Returns an immutable snapshot of the current state.
   * @returns {Readonly<TState>}
   */
  getState() {
    return this.#state;
  }

  /**
   * Applies a partial state patch or updater callback and notifies subscribers
   * only when the state reference changes.
   * @param {Partial<TState> | ((prev: Readonly<TState>) => Partial<TState>)} updater
   */
  setState(updater) {
    const prevState = this.#state;
    const patch = typeof updater === "function" ? updater(prevState) : updater;
    if (!patch || typeof patch !== "object") return;

    const nextState = Object.freeze({ ...prevState, ...patch });
    this.#state = nextState;

    for (const listener of this.#listeners) {
      listener(nextState, prevState);
    }
  }

  /**
   * Subscribes to state updates. Returns an unsubscribe cleanup callback.
   * @param {(state: Readonly<TState>, prevState: Readonly<TState>) => void} listener
   * @param {boolean} [emitImmediately=false]
   * @returns {() => void}
   */
  subscribe(listener, emitImmediately = false) {
    this.#listeners.add(listener);
    if (emitImmediately) {
      listener(this.#state, this.#state);
    }
    return () => {
      this.#listeners.delete(listener);
    };
  }
}
