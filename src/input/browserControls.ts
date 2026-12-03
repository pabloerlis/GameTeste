import { GAME_CONFIG } from '../config/game';
import { Controls, readPads, type ControlFrame, type Direction } from '../systems/controls';

const neutral: ControlFrame = { axis: 0, reset: false };

export class BrowserControls {
  private state = new Controls();
  private listeners = new AbortController();
  private suspended = false;
  constructor(left: HTMLButtonElement, right: HTMLButtonElement, reset: HTMLButtonElement) {
    const { signal } = this.listeners;
    const config = GAME_CONFIG.controls;
    const direction = (e: KeyboardEvent): Direction | undefined => {
      if (config.leftKeys.includes(e.code)) return 'left';
      if (config.rightKeys.includes(e.code)) return 'right';
      if (e.code === 'Space' || e.code === 'Enter') {
        if (e.target === left) return 'left';
        if (e.target === right) return 'right';
      }
    };
    window.addEventListener('keydown', e => {
      if (this.suspended || e.altKey || e.ctrlKey || e.metaKey ||
          (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest('input, textarea, select, [role="dialog"], dialog')))) return;
      const d = direction(e);
      if (!d && e.code !== config.resetKey) return;
      e.preventDefault();
      if (e.repeat) return;
      if (d) this.state.press('key:' + e.code, d);
      else this.state.requestReset();
    }, { signal });
    window.addEventListener('keyup', e => this.state.release('key:' + e.code), { signal });
    const bind = (button: HTMLButtonElement, d: Direction) => {
      button.addEventListener('pointerdown', e => {
        if (this.suspended || e.button !== 0) return;
        button.setPointerCapture(e.pointerId);
        this.state.press('pointer:' + e.pointerId, d);
      }, { signal });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
        button.addEventListener(type, e => this.state.release('pointer:' + e.pointerId), { signal });
      button.addEventListener('blur', () => {
        this.state.release('key:Space');
        this.state.release('key:Enter');
      }, { signal });
    };
    bind(left, 'left');
    bind(right, 'right');
    reset.addEventListener('click', () => this.state.requestReset(), { signal });
    window.addEventListener('blur', () => { this.suspended = true; this.clear(); }, { signal });
    window.addEventListener('focus', () => { this.suspended = document.hidden; }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.suspended = true; this.clear(); }
      else this.suspended = !document.hasFocus();
    }, { signal });
  }

  sample(): ControlFrame {
    if (this.suspended || document.hidden) return neutral;
    let pad = neutral;
    try {
      // Browsers may restrict access until a controller interaction; keyboard remains available.
      pad = readPads(Array.from(navigator.getGamepads?.() ?? []), GAME_CONFIG.controls.gamepadDeadzone);
    } catch { /* Gamepad API unavailable or blocked. */ }
    return this.state.sample(pad);
  }
  clear() { this.state.clear(); }
  dispose() { this.listeners.abort(); this.clear(); this.suspended = true; }
}
