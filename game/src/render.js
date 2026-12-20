// Painting the canyon: gradient dawn sky, sun and birds, layered mesas,
// a perspective river plain with scrub and cacti, glowing rings, the
// lantern-lit landing strip, and speed streaks when boosting.
import { VIEW, WORLD, clamp, lerp } from './config.js';
import { canyonCenter, runwayCenterX } from './world.js';

// Project a world point into the chase camera. The camera sits behind and
// above the plane, looking along its heading (the canyon runs +z, heading
// bends it sideways), so depth is mostly z-distance.
export function makeProjector(cam) {
  const f = 620;
  return (x, y, z) => {
    const dz = z - cam.z;
    if (dz < 8) return null;
    const dx = x - cam.x - Math.sin(cam.heading) * dz * 0.55;
    const dy = y - cam.y;
    const s = f / dz;
    return {
      x: VIEW.width / 2 + dx * s,
      y: VIEW.horizon + cam.pitch * 130 - dy * s,
      s, dz,
    };
  };
}

export function drawSky(ctx, pal, time, heading) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun low over the far end of the canyon, with a soft halo.
  const sunX = VIEW.width / 2 - Math.sin(heading) * 260;
  const sunY = VIEW.horizon - 118;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,227,163,.95)');
  halo.addColorStop(0.25, 'rgba(255,190,110,.45)');
  halo.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  // Dawn clouds: long lit bands.
  ctx.fillStyle = 'rgba(255,214,170,.5)';
  for (let i = 0; i < 7; i++) {
    const cy = 52 + i * 34;
    const cx = ((i * 337 + time * (4 + i)) % (VIEW.width + 420)) - 210;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150 + i * 22, 11 + (i % 3) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Birds crossing the light.
  ctx.strokeStyle = 'rgba(40,22,34,.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 191 + time * 26) % (VIEW.width + 160)) - 80;
    const by = 120 + Math.sin(time * 0.9 + i * 1.7) * 22 + i * 13;
    const flap = Math.sin(time * 7 + i * 2.1) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function mesaShape(ctx, p, wPx, hPx, pal, tone) {
  const topW = wPx * 0.62;
  ctx.fillStyle = tone > 0.5 ? pal.mesa : pal.mesaDark;
  ctx.beginPath();
  ctx.moveTo(p.x - wPx / 2, p.y);
  ctx.lineTo(p.x - topW / 2, p.y - hPx);
  ctx.lineTo(p.x + topW / 2, p.y - hPx);
  ctx.lineTo(p.x + wPx / 2, p.y);
  ctx.closePath(); ctx.fill();
  // Sunlit cap and strata lines, so the rock reads as layered stone.
  ctx.fillStyle = 'rgba(255,205,150,.55)';
  ctx.beginPath();
  ctx.moveTo(p.x - topW / 2, p.y - hPx);
  ctx.lineTo(p.x + topW / 2, p.y - hPx);
  ctx.lineTo(p.x + topW / 2 - wPx * 0.06, p.y - hPx + hPx * 0.16);
  ctx.lineTo(p.x - topW / 2 + wPx * 0.06, p.y - hPx + hPx * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,36,30,.35)';
  ctx.lineWidth = Math.max(1, hPx * 0.02);
  for (let i = 1; i <= 3; i++) {
    const yy = p.y - (hPx * i) / 4;
    const ww = lerp(wPx, topW, i / 4) / 2;
    ctx.beginPath(); ctx.moveTo(p.x - ww, yy); ctx.lineTo(p.x + ww, yy); ctx.stroke();
  }
}

export function drawWorld(ctx, world, cam, pal, time, nextRing) {
  const project = makeProjector(cam);
  // Canyon floor: horizontal bands marching toward the horizon, tinted
  // warmer near the camera, with the river ribbon down the middle.
  const bands = 46;
  for (let i = bands - 1; i >= 0; i--) {
    const zNear = cam.z + 30 + i * 190;
    const zFar = zNear + 210;
    const a = project(cam.x - 2600, 0, zFar);
    const b = project(cam.x + 2600, 0, zFar);
    const c = project(cam.x + 2600, 0, zNear);
    const d = project(cam.x - 2600, 0, zNear);
    if (!a || !b || !c || !d) continue;
    const t = i / bands;
    ctx.fillStyle = i % 2 ? pal.floor : pal.mesa;
    ctx.globalAlpha = 0.55 + t * 0.45;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // River segment for this band.
    const r1 = project(canyonCenter(zFar) - 64, 2, zFar);
    const r2 = project(canyonCenter(zFar) + 64, 2, zFar);
    const r3 = project(canyonCenter(zNear) + 64, 2, zNear);
    const r4 = project(canyonCenter(zNear) - 64, 2, zNear);
    if (r1 && r2 && r3 && r4) {
      ctx.fillStyle = pal.river;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(r1.x, r1.y); ctx.lineTo(r2.x, r2.y);
      ctx.lineTo(r3.x, r3.y); ctx.lineTo(r4.x, r4.y);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // Far rim silhouette behind the mesas.
  ctx.fillStyle = pal.far;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon + 26);
  for (let x = 0; x <= VIEW.width; x += 64) {
    const peak = 60 + Math.abs(Math.sin(x * 0.011 + cam.z * 0.0002)) * 95;
    ctx.lineTo(x, VIEW.horizon + 26 - peak);
  }
  ctx.lineTo(VIEW.width, VIEW.horizon + 26);
  ctx.closePath(); ctx.fill();

  // Mesas, far to near.
  const mesas = world.mesas
    .filter((m) => m.z > cam.z - 200 && m.z < cam.z + 9800)
    .sort((p, q) => q.z - p.z);
  for (const m of mesas) {
    const p = project(m.x, 0, m.z);
    if (!p) continue;
    mesaShape(ctx, p, m.w * p.s, m.h * p.s, pal, m.tone);
  }
  // Scrub and cacti whipping past low down sell the speed.
  for (const bush of world.scrub) {
    if (bush.z < cam.z + 20 || bush.z > cam.z + 5200) continue;
    const p = project(bush.x, 0, bush.z);
    if (!p || p.x < -60 || p.x > VIEW.width + 60) continue;
    ctx.fillStyle = pal.scrub;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, bush.s * p.s, bush.s * 0.55 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3f6b3a';
  ctx.lineCap = 'round';
  for (const cactus of world.cacti) {
    if (cactus.z < cam.z + 30 || cactus.z > cam.z + 4200) continue;
    const p = project(cactus.x, 0, cactus.z);
    if (!p || p.x < -40 || p.x > VIEW.width + 40) continue;
    const hPx = cactus.s * 2.4 * p.s;
    ctx.lineWidth = Math.max(2, cactus.s * 0.5 * p.s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - hPx); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - hPx * 0.55);
    ctx.lineTo(p.x - hPx * 0.3, p.y - hPx * 0.55);
    ctx.lineTo(p.x - hPx * 0.3, p.y - hPx * 0.82);
    ctx.stroke();
  }
  drawRunway(ctx, project, cam, pal, time);
  // Lantern posts flanking the strip.
  for (const lamp of world.lanterns) {
    if (lamp.z < cam.z + 20 || lamp.z > cam.z + 7000) continue;
    const p = project(lamp.x, 26, lamp.z);
    if (!p) continue;
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 26 * p.s + 6);
    glow.addColorStop(0, 'rgba(255,214,140,.95)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.x, p.y, 26 * p.s + 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe3a3';
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, 5 * p.s), 0, Math.PI * 2); ctx.fill();
  }
  // Rings: the next one burns amber, the rest wait pale; taken ones fade.
  world.rings.forEach((ring, idx) => {
    if (ring.z < cam.z - 60 || ring.z > cam.z + 9000) return;
    const p = project(ring.x, ring.y, ring.z);
    if (!p) return;
    const rPx = ring.r * p.s;
    if (rPx < 3) return;
    const isNext = idx === nextRing;
    ctx.save();
    if (isNext) {
      ctx.shadowColor = 'rgba(255,180,80,.95)';
      ctx.shadowBlur = 26;
    }
    ctx.strokeStyle = ring.taken
      ? 'rgba(160,220,190,.35)'
      : isNext ? '#ffb84d' : 'rgba(255,233,201,.75)';
    ctx.lineWidth = clamp(rPx * 0.13, 2, 15);
    ctx.beginPath(); ctx.arc(p.x, p.y, rPx, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = isNext ? 'rgba(255,240,200,.95)' : 'rgba(255,255,255,.35)';
    ctx.lineWidth = clamp(rPx * 0.045, 1, 5);
    ctx.beginPath(); ctx.arc(p.x, p.y, rPx * 0.9, 0, Math.PI * 2); ctx.stroke();
    if (isNext) {
      // A bobbing chevron marks the target even at a distance.
      const bob = Math.sin(time * 3.2) * 8;
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.moveTo(p.x - 16, p.y - rPx - 34 + bob);
      ctx.lineTo(p.x + 16, p.y - rPx - 34 + bob);
      ctx.lineTo(p.x, p.y - rPx - 14 + bob);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  });
  return project;
}

function drawRunway(ctx, project, cam, pal, time) {
  const cx = runwayCenterX();
  const z0 = WORLD.runwayZ - 950;
  const z1 = WORLD.runwayZ + 950;
  if (z1 < cam.z || z0 > cam.z + 11000) return;
  const a = project(cx - WORLD.runwayHalfWidth, 1, z1);
  const b = project(cx + WORLD.runwayHalfWidth, 1, z1);
  const c = project(cx + WORLD.runwayHalfWidth, 1, z0);
  const d = project(cx - WORLD.runwayHalfWidth, 1, z0);
  if (!a || !b || !c || !d) return;
  ctx.fillStyle = '#4a3438';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath(); ctx.fill();
  // Centreline dashes and threshold bars.
  ctx.fillStyle = '#ffe9c9';
  for (let i = 0; i < 9; i++) {
    const zz = z0 + 120 + i * 200;
    const p1 = project(cx - 4, 2, zz);
    const p2 = project(cx + 4, 2, zz);
    const p3 = project(cx + 4, 2, zz + 90);
    const p4 = project(cx - 4, 2, zz + 90);
    if (!p1 || !p2 || !p3 || !p4) continue;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
    ctx.closePath(); ctx.fill();
  }
  // Pulsing edge lights.
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.fillStyle = `rgba(255,205,120,${pulse})`;
  for (let i = 0; i <= 10; i++) {
    const zz = z0 + i * 190;
    for (const side of [-1, 1]) {
      const p = project(cx + side * (WORLD.runwayHalfWidth + 8), 4, zz);
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, clamp(6 * p.s, 1.6, 7), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  void pal;
}

export function drawSpeedStreaks(ctx, speed, time) {
  if (speed < 150) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,215,.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + time * 0.7;
    const r0 = 330 + ((i * 67 + time * 900) % 260);
    const x = VIEW.width / 2 + Math.cos(a) * r0 * 1.25;
    const y = VIEW.height / 2 + Math.sin(a) * r0 * 0.72;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.restore();
}

// Low dust drifting off the canyon floor, thicker near the ground, so a
// low pass feels fast even before the scrub starts to whip past.
export function drawDust(ctx, cam, time) {
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const seed = i * 173.3;
    const x = ((seed + time * (30 + (i % 5) * 14)) % (VIEW.width + 240)) - 120;
    const y = VIEW.height - 40 - ((i * 61) % 190) + Math.sin(time + i) * 7;
    const r = 26 + (i % 4) * 17;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const alpha = cam.y < 190 ? 0.16 : 0.07;
    g.addColorStop(0, `rgba(255,214,170,${alpha})`);
    g.addColorStop(1, 'rgba(255,214,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawMinimap(ctx, world, plane, nextRing) {
  const x0 = VIEW.width - 196;
  const y0 = 72;
  const w = 172;
  const h = 300;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,16,.62)';
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,106,.8)';
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('CANYON CHART', x0 + w / 2, y0 + 20);
  const mapX = (wx) => x0 + w / 2 + clamp(wx, -1400, 1400) / 1400 * (w / 2 - 12);
  const mapY = (wz) => y0 + h - 16 - clamp(wz / WORLD.length, 0, 1) * (h - 52);
  ctx.strokeStyle = 'rgba(87,200,192,.85)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let z = 0; z <= WORLD.length; z += 700) {
    const px = mapX(canyonCenter(z));
    const py = mapY(z);
    if (z === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  world.rings.forEach((ring, idx) => {
    ctx.fillStyle = ring.taken ? '#7fc98a' : idx === nextRing ? '#ffb84d' : '#ffe9c9';
    ctx.beginPath();
    ctx.arc(mapX(ring.x), mapY(ring.z), idx === nextRing ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(mapX(runwayCenterX()) - 10, mapY(WORLD.runwayZ) - 3, 20, 6);
  // The plane as a little arrow.
  ctx.translate(mapX(plane.x), mapY(plane.z));
  ctx.rotate(plane.heading);
  ctx.fillStyle = '#ff9d6b';
  ctx.beginPath();
  ctx.moveTo(0, -10); ctx.lineTo(6, 8); ctx.lineTo(0, 4); ctx.lineTo(-6, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
