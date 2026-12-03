export type Point = Readonly<{ x: number; y: number }>;

export const TILE_WIDTH = 56;
export const TILE_HEIGHT = 28;

/** Coordinates in tile units; origin is the center of tile (0, 0). */
export function project(col: number, row: number, origin: Point): Point {
  return {
    x: origin.x + (col - row) * TILE_WIDTH / 2,
    y: origin.y + (col + row) * TILE_HEIGHT / 2
  };
}

export function tileCorners({ x, y }: Point): readonly Point[] {
  return [
    { x, y: y - TILE_HEIGHT / 2 }, { x: x + TILE_WIDTH / 2, y },
    { x, y: y + TILE_HEIGHT / 2 }, { x: x - TILE_WIDTH / 2, y }
  ];
}
