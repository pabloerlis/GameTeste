/** Input semantics independent of DOM, Phaser and device APIs. */
export type Direction = 'left' | 'right';
export type ControlFrame = Readonly<{ axis: number; reset: boolean }>;
export interface PadSnapshot {
  readonly connected: boolean;
  readonly mapping: string;
  readonly axes: readonly number[];
  readonly buttons: readonly { readonly pressed: boolean }[];
}
export function readPads(pads: readonly (PadSnapshot | null)[], deadzone: number): ControlFrame {
  let left = 0, right = 0, reset = false;
  for (const pad of pads) {
    if (!pad?.connected || pad.mapping !== 'standard') continue;
    const raw = pad.axes[0] ?? 0;
    const bounded = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0;
    const axis = Math.abs(bounded) <= deadzone ? 0 : Math.sign(bounded) * (Math.abs(bounded) - deadzone) / (1 - deadzone);
    const l = !!pad.buttons[14]?.pressed, r = !!pad.buttons[15]?.pressed;
    const value = l || r ? Number(r) - Number(l) : axis;
    left = Math.max(left, -value);
    right = Math.max(right, value);
    reset ||= !!pad.buttons[9]?.pressed;
  }
  return { axis: right - left, reset };
}
export class Controls {
  private held = new Map<string, Direction>();
  private pendingReset = false;
  private padReset = false;
  private padBlocked = false;

  press(source: string, direction: Direction) { this.held.set(source, direction); }
  release(source: string) { this.held.delete(source); }
  requestReset() { this.pendingReset = true; }

  clear() {
    this.held.clear();
    this.pendingReset = false;
    this.padReset = false;
    // A physically held button or stick must return to neutral after reset/focus loss.
    this.padBlocked = true;
  }

  sample(pad: ControlFrame): ControlFrame {
    if (this.padBlocked) {
      if (!pad.axis && !pad.reset) this.padBlocked = false;
      pad = { axis: 0, reset: false };
    }
    const directions = [...this.held.values()];
    const left = directions.includes('left'), right = directions.includes('right');
    const reset = this.pendingReset || (pad.reset && !this.padReset);
    this.pendingReset = false;
    this.padReset = pad.reset;
    // Explicit digital input has priority, even when opposite directions cancel.
    return { axis: left || right ? Number(right) - Number(left) : pad.axis, reset };
  }
}
