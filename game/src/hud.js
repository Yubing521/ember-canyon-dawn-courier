// Lit brass-and-glass instruments: airspeed, altimeter, compass strip,
// artificial horizon, fuel and hull gauges, plus the mission banner.
import { clamp } from './config.js';

function dial(ctx, x, y, r, label, valueText, frac, warn) {
  ctx.save();
  ctx.translate(x, y);
  const face = ctx.createRadialGradient(0, -r * 0.3, r * 0.2, 0, 0, r);
  face.addColorStop(0, '#3d2c33'); face.addColorStop(1, '#191014');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = warn ? '#ff7a5c' : '#e8b36a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,201,.75)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12));
    ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
    ctx.stroke();
  }
  const na = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(na) * (r - 16), Math.sin(na) * (r - 16)); ctx.stroke();
  ctx.fillStyle = '#e8b36a';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  ctx.font = `bold ${Math.round(r * 0.34)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(valueText, 0, r * 0.62);
  ctx.font = `${Math.round(r * 0.22)}px Georgia, serif`;
  ctx.fillStyle = 'rgba(255,233,201,.8)';
  ctx.fillText(label, 0, -r * 0.42);
  ctx.restore();
}

function bar(ctx, x, y, w, label, frac, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,16,.72)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,106,.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 8); ctx.stroke();
  ctx.fillStyle = color;
  const fw = Math.max(0, (w - 64) * clamp(frac, 0, 1));
  if (fw > 2) { ctx.beginPath(); ctx.roundRect(x + 58, y + 5, fw, 16, 5); ctx.fill(); }
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 9, y + 18);
  ctx.restore();
}

export function drawHud(ctx, w, h, s) {
  // Compass strip across the top, heading in the middle.
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,16,.66)';
  ctx.beginPath(); ctx.roundRect(w / 2 - 230, 14, 460, 44, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,106,.85)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(w / 2 - 230, 14, 460, 44, 12); ctx.stroke();
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let abs = 0; abs < 360; abs += 15) {
    let d = abs - s.headingDeg;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    if (Math.abs(d) > 62) continue;
    const x = w / 2 + d * 2.35;
    ctx.fillStyle = abs % 45 === 0 ? '#ffd98a' : 'rgba(255,233,201,.65)';
    ctx.fillText(abs % 45 === 0 ? names[Math.round(abs / 45) % 8] : '|', x, 42);
  }
  ctx.fillStyle = '#ff9d6b';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 8, 58); ctx.lineTo(w / 2 + 8, 58); ctx.lineTo(w / 2, 68);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`HDG ${String(Math.round(s.headingDeg)).padStart(3, '0')}°`, w / 2 + 176, 42);
  ctx.restore();

  // Instrument cluster, bottom left: speed, altitude, horizon.
  dial(ctx, 92, h - 92, 66, 'SPEED kt', String(Math.round(s.speedKt)), s.speedKt / 420, s.stalling);
  dial(ctx, 238, h - 92, 66, 'ALT ft', String(Math.round(s.altFt)), (s.altFt % 1000) / 1000, s.altFt < 260);
  ctx.save();
  ctx.translate(384, h - 92);
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.clip();
  ctx.rotate(-s.bank);
  ctx.fillStyle = '#7fb0c9'; ctx.fillRect(-80, -80 + s.pitch * 60, 160, 80);
  ctx.fillStyle = '#b06a3e'; ctx.fillRect(-80, s.pitch * 60, 160, 80);
  ctx.strokeStyle = '#ffe9c9'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-80, s.pitch * 60); ctx.lineTo(80, s.pitch * 60); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(384, h - 92);
  ctx.strokeStyle = '#e8b36a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 64, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(-12, 0); ctx.moveTo(12, 0); ctx.lineTo(34, 0);
  ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke();
  ctx.fillStyle = 'rgba(255,233,201,.9)';
  ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HORIZON', 0, 52);
  ctx.restore();

  // Fuel, hull, throttle, bottom right.
  bar(ctx, w - 316, h - 128, 292, 'FUEL', s.fuel / 100, s.fuel < 22 ? '#ff7a5c' : '#e8b36a');
  bar(ctx, w - 316, h - 94, 292, 'HULL', s.hull / 100, s.hull < 35 ? '#ff7a5c' : '#7fc98a');
  bar(ctx, w - 316, h - 60, 292, 'THR', s.throttle, '#57c8c0');

  // Score and ring progress, top left; mission name top right.
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,16,.66)';
  ctx.beginPath(); ctx.roundRect(18, 14, 252, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,106,.8)';
  ctx.beginPath(); ctx.roundRect(18, 14, 252, 74, 12); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(`Score ${s.score}`, 34, 48);
  ctx.fillStyle = '#ffe9c9'; ctx.font = '17px Georgia, serif';
  ctx.fillText(`Rings ${s.ringsTaken}/${s.ringsTotal}   Best ${s.best}`, 34, 74);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(20,12,16,.55)';
  const label = s.missionName;
  ctx.font = 'bold 18px Georgia, serif';
  const tw = ctx.measureText(label).width + 32;
  ctx.beginPath(); ctx.roundRect(w - tw - 18, 14, tw, 40, 12); ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  ctx.fillText(label, w - 34, 40);
  if (s.message) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = 'rgba(20,12,16,.55)';
    const mw = ctx.measureText(s.message).width + 48;
    ctx.beginPath(); ctx.roundRect(w / 2 - mw / 2, 92, mw, 54, 14); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(s.message, w / 2, 129);
  }
  ctx.restore();
}

export function drawTitle(ctx, w, h, mission, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,10,20,.45)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('EMBER CANYON', w / 2, 190);
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText('· Dawn Courier ·', w / 2, 238);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(mission.name, w / 2, 306);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = 'rgba(255,233,201,.92)';
  ctx.fillText(mission.brief, w / 2, 340);
  ctx.fillText('Mouse steers · hold mouse to boost · W/S throttle · arrows or A/D bank', w / 2, 398);
  ctx.fillText('C cockpit / chase · P pause · R restart · M mute', w / 2, 430);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Press ENTER or click to take off', w / 2, 506);
  if (best > 0) {
    ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#ffe9c9';
    ctx.fillText(`Best score ${best}`, w / 2, 548);
  }
  ctx.restore();
}

export function drawEndCard(ctx, w, h, title, lines) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,10,20,.58)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(title, w / 2, 250);
  ctx.fillStyle = '#ffe9c9';
  ctx.font = '24px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, w / 2, 316 + i * 40));
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Press ENTER for the next flight', w / 2, 316 + lines.length * 40 + 44);
  ctx.restore();
}
