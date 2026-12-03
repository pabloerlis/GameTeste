export const motions = {
  idle:   { label: 'Repouso', frames: 12, milliseconds: 1200, loop: true },
  walk:   { label: 'Caminhada', frames: 12, milliseconds: 840, loop: true },
  run:    { label: 'Corrida', frames: 10, milliseconds: 560, loop: true },
  attack: { label: 'Ataque', frames: 12, milliseconds: 720, loop: false },
  guard:  { label: 'Defesa', frames: 10, milliseconds: 640, loop: false },
  dodge:  { label: 'Esquiva', frames: 10, milliseconds: 540, loop: false },
  hit:    { label: 'Reação a dano', frames: 8, milliseconds: 440, loop: false },
  fall:   { label: 'Queda', frames: 12, milliseconds: 820, loop: false }
} as const;
export type Motion = keyof typeof motions;
export function isMotion(value: string): value is Motion { return Object.hasOwn(motions, value); }

const ZERO = { x: 0, y: 0, lean: 0, left: 0, right: 0, liftL: 0, liftR: 0, arm: 0, farArm: 0, glow: 0, flash: 0, blade: 0, bladeAngle: -.7, trail: 0 };
export type Pose = typeof ZERO;
type Key = readonly [number, Partial<Pose>];
const tracks: Partial<Record<Motion, readonly Key[]>> = {
  attack: [[0, {}], [0.28, { x: -3, y: 1, lean: -.15, arm: .73, farArm: -.31, blade: 1, bladeAngle: -2.08 }],
    [.40, { x: 3, lean: .11, arm: -.9, farArm: .30, blade: 1, bladeAngle: -.34, trail: .8 }],
    [.55, { x: 9, y: 2, lean: .22, arm: -1.36, farArm: .23, blade: 1, bladeAngle: .61, trail: 1, left: .22, right: -.13 }],
    [.72, { x: 5, lean: .12, arm: -.85, blade: 1, bladeAngle: .30, trail: 0 }], [.92, {}], [1, {}]],
  guard: [[0, {}], [.23, { x: -2, y: 2, lean: -.12, arm: -.87, farArm: -.50, blade: 1, bladeAngle: -1.39, left: .16, right: -.14 }],
    [.65, { x: -2, y: 2, lean: -.12, arm: -.87, farArm: -.50, blade: 1, bladeAngle: -1.39, left: .16, right: -.14 }], [1, {}]],
  dodge: [[0, {}], [.22, { x: 1, y: 8, lean: .27, left: .4, right: -.34, arm: -.35 }],
    [.53, { x: -16, y: 8, lean: -.62, left: -.45, right: .25, liftR: 5, arm: .5, farArm: -.6 }],
    [.78, { x: -10, y: 5, lean: -.22, left: -.22, right: .12, farArm: -.3 }], [1, {}]],
  hit: [[0, {}], [.20, { x: -6, y: 2, lean: -.32, arm: .35, farArm: -.32, flash: .39 }],
    [.45, { x: -7, y: 5, lean: -.25, left: -.14, right: .1 }], [.78, { x: -2, lean: -.07 }], [1, {}]],
  fall: [[0, {}], [.23, { x: -6, y: 4, lean: -.36, arm: .30, farArm: -.22, left: -.18, right: .20 }],
    [.52, { x: -9, y: 7, lean: -.91, arm: .40, farArm: -.45, left: -.32, right: .15 }],
    [.78, { x: -9, y: 10, lean: -1.42, arm: .35, farArm: -.25, left: -.18, right: .07 }],
    [1, { x: -9, y: 12, lean: -1.49, arm: .33, farArm: -.25, left: -.18, right: .07 }]]
};
export function motionFrame(motion: Motion, elapsed: number): number {
  const { frames, milliseconds, loop } = motions[motion];
  const t = Math.max(0, Number.isFinite(elapsed) ? elapsed : 0);
  const frame = Math.floor(t * frames / milliseconds);
  return loop ? frame % frames : Math.min(frames - 1, frame);
}
export function motionPose(motion: Motion, index: number): Pose {
  const { frames, loop } = motions[motion];
  const u = index / (loop ? frames : frames - 1);
  const w = u * Math.PI * 2;
  if (motion === 'idle') return { ...ZERO, glow: (1 - Math.cos(w)) / 2, y: -.7 * (1 - Math.cos(w)) / 2, lean: .013 * Math.sin(w) };
  if (motion === 'walk' || motion === 'run') {
    const run = motion === 'run', a = Math.sin(w), b = Math.cos(w);
    return { ...ZERO, y: -(run ? 3 : 1) * Math.abs(a), lean: (run ? .19 : .04) + .025 * a,
      left: a * (run ? .54 : .34), right: -a * (run ? .54 : .34),
      liftL: Math.max(0, b) * (run ? 7 : 3), liftR: Math.max(0, -b) * (run ? 7 : 3),
      arm: -a * (run ? .62 : .28), farArm: a * (run ? .48 : .22), glow: (a + 1) / 2 };
  }
  const track = tracks[motion]!;
  const j = Math.min(track.length - 1, Math.max(1, track.findIndex(([at]) => at >= u)));
  const [a, from] = track[j - 1], [b, to] = track[j];
  const fraction = Math.max(0, Math.min(1, (u - a) / (b - a)));
  const result = { ...ZERO };
  for (const key of Object.keys(ZERO) as (keyof Pose)[])
    result[key] = (from[key] ?? ZERO[key]) * (1 - fraction) + (to[key] ?? ZERO[key]) * fraction;
  return result;
}
