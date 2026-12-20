// The canyon itself: a winding river, flat-topped mesas, scrub, lantern
// posts along the strips, and the ring course for each delivery.
import { WORLD, seeded, clamp } from './config.js';

// The river (and the safe line of the canyon) snakes as z grows.
export function canyonCenter(z) {
  return Math.sin(z * 0.00042) * 420 + Math.sin(z * 0.00113 + 1.7) * 180;
}
export function groundHeight(x, z) {
  const d = Math.abs(x - canyonCenter(z));
  const wall = clamp((d - 520) / 780, 0, 1);
  return wall * wall * 430 + Math.sin(z * 0.004 + x * 0.002) * 6 * wall;
}

export function buildWorld(missionIndex, ringCount) {
  const rnd = seeded(1400 + missionIndex * 977);
  const mesas = [];
  for (let i = 0; i < 90; i++) {
    const z = 500 + rnd() * (WORLD.length - 800);
    const side = rnd() < 0.5 ? -1 : 1;
    const x = canyonCenter(z) + side * (640 + rnd() * 980);
    mesas.push({ x, z, w: 260 + rnd() * 520, h: 150 + rnd() * 300, tone: rnd() });
  }
  const scrub = [];
  for (let i = 0; i < 420; i++) {
    const z = rnd() * WORLD.length;
    const x = canyonCenter(z) + (rnd() - 0.5) * 2100;
    scrub.push({ x, z, s: 6 + rnd() * 16, tone: rnd() });
  }
  const cacti = [];
  for (let i = 0; i < 130; i++) {
    const z = 300 + rnd() * (WORLD.length - 600);
    const x = canyonCenter(z) + (rnd() - 0.5) * 1500;
    cacti.push({ x, z, s: 10 + rnd() * 14 });
  }
  // Rings follow the river, alternating height so the pilot must work the
  // throttle and the stick, never just hold a straight line.
  const rings = [];
  for (let i = 0; i < ringCount; i++) {
    const z = 3200 + (i * (WORLD.runwayZ - 5600)) / Math.max(1, ringCount - 1);
    const sway = Math.sin(i * 1.9 + missionIndex) * 260;
    rings.push({
      x: canyonCenter(z) + sway,
      y: 150 + ((i * 137 + missionIndex * 61) % 230),
      z, r: 58 - missionIndex * 6, taken: false,
    });
  }
  const lanterns = [];
  for (let i = 0; i < 14; i++) {
    lanterns.push({ x: canyonCenter(WORLD.runwayZ) - 70, z: WORLD.runwayZ - 900 + i * 140 });
    lanterns.push({ x: canyonCenter(WORLD.runwayZ) + 70, z: WORLD.runwayZ - 900 + i * 140 });
  }
  return { mesas, scrub, cacti, rings, lanterns };
}

export function runwayCenterX() {
  return canyonCenter(WORLD.runwayZ);
}
