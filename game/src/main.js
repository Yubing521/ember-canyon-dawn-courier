// Ember Canyon: Dawn Courier — game state, flight model, input, scoring.
// Fly the mail down a dawn canyon: thread each amber ring in order, mind
// fuel and hull, then set her down gently on the lantern-lit mesa strip.
import { VIEW, WORLD, PLANE, MISSIONS, PALETTES, clamp, lerp } from './config.js';
import { buildWorld, canyonCenter, groundHeight, runwayCenterX } from './world.js';
import { drawSky, drawWorld, drawSpeedStreaks, drawMinimap, drawDust } from './render.js';
import { drawPlaneChase, drawCockpitFrame } from './aircraft.js';
import { drawHud, drawTitle, drawEndCard } from './hud.js';
import { SoundDeck } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundDeck();
const keys = new Set();
const mouse = { x: VIEW.width / 2, y: VIEW.height / 2, down: false, seen: false };

const game = {
  mode: 'title',           // title | flying | paused | landed | crashed
  mission: 0,
  world: null,
  plane: null,
  score: 0,
  best: Number(localStorage.getItem('ember-canyon-best') || 0),
  nextRing: 0,
  message: '',
  messageUntil: 0,
  time: 0,
  cockpit: false,
  shake: 0,
};

function resetFlight(missionIndex) {
  const mission = MISSIONS[missionIndex];
  game.mission = missionIndex;
  game.world = buildWorld(missionIndex, mission.rings);
  game.plane = {
    x: canyonCenter(600), y: 240, z: 600,
    heading: 0, bank: 0, pitch: 0,
    speed: PLANE.cruiseSpeed, throttle: 0.62,
    fuel: mission.fuel, hull: 100, prop: 0, vy: 0,
  };
  game.score = 0;
  game.nextRing = 0;
  game.shake = 0;
  say(`${mission.name} — follow the amber rings`, 3.4);
}

function say(text, seconds) {
  game.message = text;
  game.messageUntil = game.time + seconds;
}

function startFlight() {
  sound.ensure();
  if (sound.ctx && sound.ctx.state === 'suspended') sound.ctx.resume();
  resetFlight(game.mission);
  game.mode = 'flying';
}

// Screenshot poses: #shot1..#shot4 park the plane at composed moments so
// the maker's screenshots are real renders of this same code.
function applyShotPose(n) {
  resetFlight(n === 4 ? 2 : 0);
  const p = game.plane;
  const ring = game.world.rings[Math.min(2, game.world.rings.length - 1)];
  if (n === 1) {
    Object.assign(p, { x: ring.x - 170, y: ring.y + 78, z: ring.z - 700, heading: 0.08, bank: -0.3, pitch: 0.06, speed: 118, throttle: 0.78 });
    game.nextRing = 2;
    game.world.rings[0].taken = true;
    game.world.rings[1].taken = true;
    game.score = 1250;
  } else if (n === 2) {
    const r3 = game.world.rings[3];
    Object.assign(p, { x: r3.x + 120, y: r3.y + 90, z: r3.z - 1050, heading: -0.14, bank: 0.42, pitch: -0.05, speed: 142, throttle: 0.9 });
    game.nextRing = 3;
    game.world.rings.forEach((r, i) => { r.taken = i < 3; });
    game.score = 2100;
  } else if (n === 3) {
    game.cockpit = true;
    Object.assign(p, { x: ring.x - 24, y: ring.y + 10, z: ring.z - 560, heading: 0.03, bank: 0.1, pitch: 0.02, speed: 108, throttle: 0.7 });
    game.nextRing = 2;
    game.score = 1250;
  } else {
    game.world.rings.forEach((r) => { r.taken = true; });
    game.nextRing = game.world.rings.length;
    Object.assign(p, {
      x: runwayCenterX() + 120, y: 150, z: WORLD.runwayZ - 1900,
      heading: 0.02, bank: -0.08, pitch: -0.1, speed: 86, throttle: 0.42, fuel: 31,
    });
    game.score = 3400;
  }
  game.mode = 'flying';
  game.message = '';
  game.frozen = true;
}

function stepFlight(dt) {
  const p = game.plane;
  const mission = MISSIONS[game.mission];
  // Steering: mouse position is the stick, keys add on top.
  let bankTarget = 0;
  let pitchTarget = 0;
  if (mouse.seen) {
    bankTarget = clamp((mouse.x - VIEW.width / 2) / (VIEW.width * 0.34), -1, 1);
    pitchTarget = clamp((VIEW.height / 2 - mouse.y) / (VIEW.height * 0.36), -1, 1);
  }
  if (keys.has('arrowleft') || keys.has('a')) bankTarget -= 0.9;
  if (keys.has('arrowright') || keys.has('d')) bankTarget += 0.9;
  if (keys.has('arrowup')) pitchTarget += 0.8;
  if (keys.has('arrowdown')) pitchTarget -= 0.8;
  bankTarget = clamp(bankTarget, -1, 1);
  pitchTarget = clamp(pitchTarget, -1, 1);
  p.bank = lerp(p.bank, bankTarget * 0.95, 1 - Math.exp(-dt * 4.2));
  p.pitch = lerp(p.pitch, pitchTarget, 1 - Math.exp(-dt * 3.6));
  if (keys.has('w')) p.throttle = clamp(p.throttle + dt * 0.55, 0, 1);
  if (keys.has('s')) p.throttle = clamp(p.throttle - dt * 0.55, 0, 1);

  const boost = mouse.down && p.fuel > 1;
  const targetSpeed = p.fuel > 0
    ? lerp(PLANE.minSpeed, boost ? PLANE.boostSpeed : PLANE.maxSpeed, p.throttle)
    : PLANE.minSpeed * 0.8;
  p.speed = lerp(p.speed, targetSpeed - p.pitch * 22, 1 - Math.exp(-dt * 0.9));
  p.heading += Math.sin(p.bank) * PLANE.turnRate * dt * clamp(p.speed / PLANE.cruiseSpeed, 0.5, 1.4);
  p.heading = clamp(p.heading, -0.85, 0.85);
  const stalling = p.speed < PLANE.minSpeed + 6;
  p.vy = p.pitch * PLANE.climbRate * clamp(p.speed / PLANE.cruiseSpeed, 0.35, 1.3)
    - (stalling ? 26 : 0) - (p.fuel <= 0 ? 9 : 0);
  if (mission.wind !== 0 && Math.sin(game.time * 0.23) > 0.985) {
    say(mission.wind > 0 ? 'Crosswind gust from the west' : 'Dusk thermal — she climbs', 1.8);
  }
  p.x += Math.sin(p.heading) * p.speed * dt + mission.wind * dt;
  p.z += Math.cos(p.heading) * p.speed * dt;
  p.y += p.vy * dt;
  p.prop += dt * (14 + p.throttle * 46);
  p.fuel = clamp(p.fuel - dt * (0.55 + p.throttle * 0.85 + (boost ? 1.5 : 0)), 0, 100);
  if (p.y > WORLD.ceilingY) { p.y = WORLD.ceilingY; say('Thin air up here — descend', 1.6); }
  if (Math.abs(p.x - canyonCenter(p.z)) > WORLD.halfWidth) {
    p.x = canyonCenter(p.z) + Math.sign(p.x - canyonCenter(p.z)) * WORLD.halfWidth;
    p.heading *= 0.6;
    scrape(4, 'Canyon wall! Hull scraped');
  }

  // Rings: cross the plane of the next ring near its centre to score;
  // a near miss still counts, a far miss costs the ring.
  const ring = game.world.rings[game.nextRing];
  if (ring && p.z >= ring.z) {
    const dist = Math.hypot(p.x - ring.x, p.y - ring.y);
    if (dist <= ring.r) {
      const centred = 1 - dist / ring.r;
      const points = Math.round(300 + centred * 350);
      game.score += points;
      ring.taken = true;
      sound.chime(game.nextRing);
      say(centred > 0.72 ? `Dead centre! +${points}` : `Ring threaded +${points}`, 2.2);
    } else if (dist <= ring.r * 1.7) {
      game.score += 120;
      ring.taken = true;
      sound.chime(game.nextRing);
      say('Clipped the ring +120', 2.2);
    } else {
      say('Ring missed — keep flying', 2.2);
    }
    game.nextRing += 1;
    if (game.nextRing >= game.world.rings.length) {
      say('All rings done — land on the lantern strip', 3.6);
    }
  }

  // Ground: gentle on the strip is a landing, anything else is a crash.
  const ground = groundHeight(p.x, p.z);
  const onStrip = Math.abs(p.z - WORLD.runwayZ) < 980
    && Math.abs(p.x - runwayCenterX()) < WORLD.runwayHalfWidth + 26;
  if (p.y <= Math.max(ground, onStrip ? 6 : 0) + 4) {
    const gentle = p.vy > -13 && Math.abs(p.bank) < 0.38 && p.speed < 118;
    if (onStrip && gentle && game.nextRing >= game.world.rings.length) {
      const fuelBonus = Math.round(p.fuel * 8);
      const hullBonus = Math.round(p.hull * 4);
      game.score += 800 + fuelBonus + hullBonus;
      game.mode = 'landed';
      sound.thud();
      saveBest();
    } else if (onStrip && gentle) {
      say('Too soon — the rings come first', 2.4);
      p.y = 60; p.vy = 18; p.speed = Math.max(p.speed, 92);
    } else {
      game.mode = 'crashed';
      game.shake = 16;
      sound.thud();
      saveBest();
    }
  }
  if (p.hull <= 0 && game.mode === 'flying') {
    game.mode = 'crashed';
    saveBest();
  }
  sound.update(p.throttle, p.speed, game.mode === 'flying');
}

function scrape(amount, text) {
  const p = game.plane;
  p.hull = clamp(p.hull - amount, 0, 100);
  game.shake = Math.max(game.shake, 7);
  say(text, 2.0);
}

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    localStorage.setItem('ember-canyon-best', String(game.best));
  }
}

function draw() {
  const mission = MISSIONS[game.mission];
  const pal = PALETTES[mission.palette];
  const p = game.plane;
  ctx.save();
  if (game.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    game.shake *= 0.88;
  }
  drawSky(ctx, pal, game.time, p.heading);
  const cam = game.cockpit
    ? { x: p.x, y: p.y + 6, z: p.z + 30, heading: p.heading, pitch: p.pitch }
    : { x: p.x, y: p.y + 46, z: p.z - 235, heading: p.heading, pitch: p.pitch };
  drawWorld(ctx, game.world, cam, pal, game.time, game.nextRing);
  drawDust(ctx, cam, game.time);
  if (game.cockpit) {
    drawCockpitFrame(ctx, VIEW.width, VIEW.height, p.bank);
  } else {
    const bob = Math.sin(game.time * 2.1) * 5;
    drawPlaneChase(ctx, VIEW.width / 2, VIEW.height * 0.63 + bob, 1.18,
      p.bank, p.pitch, p.prop, mouse.down && game.mode === 'flying');
    drawSpeedStreaks(ctx, p.speed, game.time);
  }
  ctx.restore();
  drawMinimap(ctx, game.world, p, game.nextRing);
  drawHud(ctx, VIEW.width, VIEW.height, {
    headingDeg: ((p.heading * 180 / Math.PI) % 360 + 360) % 360,
    speedKt: p.speed * 1.94,
    altFt: Math.max(0, p.y * 3.28),
    bank: p.bank, pitch: p.pitch,
    fuel: p.fuel, hull: p.hull, throttle: p.throttle,
    stalling: p.speed < PLANE.minSpeed + 6,
    score: game.score, best: game.best,
    ringsTaken: game.world.rings.filter((r) => r.taken).length,
    ringsTotal: game.world.rings.length,
    missionName: mission.name,
    message: game.time < game.messageUntil ? game.message : '',
  });
  if (game.mode === 'title') drawTitle(ctx, VIEW.width, VIEW.height, mission, game.best);
  if (game.mode === 'paused') {
    drawEndCard(ctx, VIEW.width, VIEW.height, 'Paused', ['The canyon waits. Press P to fly on.']);
  }
  if (game.mode === 'landed') {
    drawEndCard(ctx, VIEW.width, VIEW.height, 'Mail delivered!', [
      `${mission.name} complete`,
      `Score ${game.score} · Best ${game.best}`,
      `Fuel left ${Math.round(p.fuel)}% · Hull ${Math.round(p.hull)}%`,
    ]);
  }
  if (game.mode === 'crashed') {
    drawEndCard(ctx, VIEW.width, VIEW.height, 'Down in the canyon', [
      `Score ${game.score} · Best ${game.best}`,
      'Land slow, wings level, sinking gently on the strip.',
    ]);
  }
}

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!game.frozen) {
    game.time += dt;
    if (game.mode === 'flying') stepFlight(dt);
    else if (game.mode === 'title') {
      // A slow scenic drift behind the title card.
      game.plane.z += dt * 55;
      game.plane.x = canyonCenter(game.plane.z);
      game.plane.y = 270 + Math.sin(game.time * 0.4) * 36;
      game.plane.bank = Math.sin(game.time * 0.4) * 0.24;
      game.plane.prop += dt * 40;
      if (game.plane.z > 15000) resetFlight(game.mission);
    }
  }
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys.add(key);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'enter') {
    if (game.mode === 'title' || game.mode === 'crashed') startFlight();
    else if (game.mode === 'landed') {
      game.mission = (game.mission + 1) % MISSIONS.length;
      startFlight();
    }
  }
  if (key === 'p' && (game.mode === 'flying' || game.mode === 'paused')) {
    game.mode = game.mode === 'flying' ? 'paused' : 'flying';
  }
  if (key === 'r' && game.mode !== 'title') startFlight();
  if (key === 'c') game.cockpit = !game.cockpit;
  if (key === 'm') say(sound.toggleMute() ? 'Sound off' : 'Sound on', 1.4);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - rect.left) / rect.width * VIEW.width;
  mouse.y = (e.clientY - rect.top) / rect.height * VIEW.height;
  mouse.seen = true;
});
canvas.addEventListener('mousedown', () => {
  mouse.down = true;
  if (game.mode === 'title') startFlight();
});
window.addEventListener('mouseup', () => { mouse.down = false; });

resetFlight(0);
const shot = /^#shot([1-4])$/.exec(location.hash);
if (shot) applyShotPose(Number(shot[1]));
requestAnimationFrame(frame);
