import { GAME_CONFIG } from '../config/game.ts';

// Compatibility exports; the canonical defaults live in config/game.ts.
export const WIDTH = GAME_CONFIG.viewport.width;
export const HEIGHT = GAME_CONFIG.viewport.height;
export const START_X = GAME_CONFIG.movement.startX;
export const SPEED = GAME_CONFIG.movement.speedPxPerSecond;
export function move(x: number, axis: number, dt: number): number {
  const { marginPx } = GAME_CONFIG.movement;
  return Math.min(WIDTH - marginPx, Math.max(marginPx, x + Math.max(-1, Math.min(1, axis)) * SPEED * Math.max(0, dt)));
}
