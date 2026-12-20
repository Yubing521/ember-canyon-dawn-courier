// Ember Canyon: Dawn Courier — shared constants for the canyon, the
// courier plane and the three dawn deliveries.
export const VIEW = { width: 1280, height: 720, horizon: 318 };
export const WORLD = {
  length: 26000,          // metres of canyon from the home strip to the last mesa
  halfWidth: 1500,        // lateral bound before the canyon walls turn you back
  floorY: 0,
  ceilingY: 640,
  runwayZ: 25200,
  runwayHalfWidth: 46,
};
export const PLANE = {
  minSpeed: 42,           // m/s, below this the wings stall
  cruiseSpeed: 96,
  maxSpeed: 168,
  boostSpeed: 205,
  turnRate: 0.85,         // rad/s at full bank
  climbRate: 34,          // m/s at full pitch
};
export const MISSIONS = [
  {
    name: 'Delivery 1 · First Light',
    brief: 'Thread the amber rings down the river and land on the mesa strip.',
    rings: 6, fuel: 100, wind: 0, palette: 0,
  },
  {
    name: 'Delivery 2 · Crosswind Post',
    brief: 'A morning crosswind pushes you sideways. Rings sit lower and tighter.',
    rings: 8, fuel: 88, wind: 9, palette: 1,
  },
  {
    name: 'Delivery 3 · Ember Run',
    brief: 'Dusk thermals, scarce fuel, and the last strip lit by lanterns.',
    rings: 10, fuel: 76, wind: -12, palette: 2,
  },
];
export const PALETTES = [
  { skyTop: '#3a2a5e', skyMid: '#b8546e', skyLow: '#ffb36b', sun: '#ffe3a3',
    far: '#7a4460', mesa: '#9c563f', mesaDark: '#6e3a30', floor: '#c97e4a',
    river: '#57c8c0', scrub: '#5d7a3a' },
  { skyTop: '#274b73', skyMid: '#7fb0c9', skyLow: '#ffe0ae', sun: '#fff3c4',
    far: '#5d7d8c', mesa: '#a96a44', mesaDark: '#7c4a33', floor: '#d99a5b',
    river: '#3fb7c9', scrub: '#6d8a42' },
  { skyTop: '#241436', skyMid: '#7e3358', skyLow: '#ff8a52', sun: '#ffc46b',
    far: '#59304e', mesa: '#8a4a38', mesaDark: '#5d3029', floor: '#b06a3e',
    river: '#4aa8b8', scrub: '#4c6234' },
];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapAngle = (a) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};
// Deterministic pseudo-random from an integer seed, so the canyon, the
// mesas and the scrub are the same on every flight and every screenshot.
export function seeded(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
