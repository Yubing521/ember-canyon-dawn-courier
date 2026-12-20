// The courier plane, drawn as a built little machine: riveted fuselage,
// striped wings, spinning prop, glass canopy with the pilot inside, and a
// mail satchel strapped behind the seat. Chase view and cockpit view.
export function drawPlaneChase(ctx, cx, cy, scale, bank, pitch, propAngle, boost) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank * 0.85);
  ctx.scale(scale, scale * (1 - Math.abs(pitch) * 0.18));
  // Tail feathers first, behind everything.
  ctx.fillStyle = '#b8433a';
  ctx.beginPath();
  ctx.moveTo(-14, 26); ctx.lineTo(14, 26); ctx.lineTo(52, 58); ctx.lineTo(30, 66);
  ctx.lineTo(0, 44); ctx.lineTo(-30, 66); ctx.lineTo(-52, 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8f2f2a';
  ctx.beginPath();
  ctx.moveTo(-6, 20); ctx.lineTo(6, 20); ctx.lineTo(4, -6); ctx.lineTo(-4, -6);
  ctx.closePath(); ctx.fill();
  // Main wing with cream stripes and roundels.
  const wing = ctx.createLinearGradient(-190, 0, 190, 0);
  wing.addColorStop(0, '#d95f43'); wing.addColorStop(0.5, '#f07a4e');
  wing.addColorStop(1, '#d95f43');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-196, 6); ctx.lineTo(-40, -14); ctx.lineTo(40, -14); ctx.lineTo(196, 6);
  ctx.lineTo(188, 26); ctx.lineTo(36, 12); ctx.lineTo(-36, 12); ctx.lineTo(-188, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  for (const sx of [-168, -128, 112, 152]) ctx.fillRect(sx, 2, 16, 16);
  for (const sx of [-92, 92]) {
    ctx.beginPath(); ctx.arc(sx, 8, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#2e6f73'; ctx.fill();
    ctx.beginPath(); ctx.arc(sx, 8, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd98a'; ctx.fill();
  }
  // Fuselage: a tapered, riveted tube with a cream belly.
  const body = ctx.createLinearGradient(0, -70, 0, 60);
  body.addColorStop(0, '#f4a259'); body.addColorStop(0.55, '#e76f51');
  body.addColorStop(1, '#c14e3d');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(26, -70, 30, -30, 24, 8);
  ctx.bezierCurveTo(20, 38, 12, 58, 0, 66);
  ctx.bezierCurveTo(-12, 58, -20, 38, -24, 8);
  ctx.bezierCurveTo(-30, -30, -26, -70, 0, -78);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,201,.85)';
  ctx.beginPath(); ctx.ellipse(0, 34, 13, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(90,40,30,.55)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(-19, -44 + i * 15, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, -44 + i * 15, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Mail satchel behind the seat, flap and brass buckle.
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath(); ctx.roundRect(-17, 12, 34, 26, 6); ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.beginPath(); ctx.roundRect(-17, 12, 34, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(-4, 20, 8, 7);
  // Canopy glass, pilot's helmet and scarf.
  const glass = ctx.createLinearGradient(-16, -52, 16, -8);
  glass.addColorStop(0, 'rgba(190,240,255,.95)');
  glass.addColorStop(0.5, 'rgba(110,190,220,.75)');
  glass.addColorStop(1, 'rgba(60,120,160,.85)');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -30, 17, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4b32';
  ctx.beginPath(); ctx.arc(0, -34, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -31, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e6f73';
  ctx.beginPath(); ctx.ellipse(0, -38, 11, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(6, -24);
  ctx.quadraticCurveTo(22, -16 + Math.sin(propAngle * 3) * 3, 30, -4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-6, -40, 6, 13, -0.4, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  // Propeller: blurred disc, two blades, brass spinner.
  ctx.fillStyle = 'rgba(40,26,24,.13)';
  ctx.beginPath(); ctx.ellipse(0, -80, 62, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(0, -80);
  ctx.rotate(Math.sin(propAngle) * 0.12);
  ctx.fillStyle = 'rgba(70,44,32,.9)';
  ctx.beginPath(); ctx.ellipse(-38, 0, 38, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(38, 0, 38, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(0, -80, 9, 0, Math.PI * 2); ctx.fill();
  if (boost) {
    const flame = ctx.createLinearGradient(0, 60, 0, 130);
    flame.addColorStop(0, 'rgba(255,220,140,.95)');
    flame.addColorStop(0.5, 'rgba(255,130,60,.75)');
    flame.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-10, 58); ctx.lineTo(10, 58);
    ctx.lineTo(0, 118 + Math.sin(propAngle * 7) * 14); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawCockpitFrame(ctx, w, h, bank) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(bank * 0.35);
  ctx.translate(-w / 2, -h / 2);
  // Nose and cowling low in the frame.
  const cowl = ctx.createLinearGradient(0, h - 240, 0, h);
  cowl.addColorStop(0, '#e76f51'); cowl.addColorStop(1, '#8f2f2a');
  ctx.fillStyle = cowl;
  ctx.beginPath();
  ctx.moveTo(w * 0.30, h); ctx.quadraticCurveTo(w * 0.42, h - 190, w / 2, h - 205);
  ctx.quadraticCurveTo(w * 0.58, h - 190, w * 0.70, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,201,.9)';
  ctx.beginPath(); ctx.ellipse(w / 2, h - 150, 46, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Wing roots at the lower corners.
  ctx.fillStyle = '#d95f43';
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, h - 92); ctx.lineTo(w * 0.30, h - 40);
  ctx.lineTo(w * 0.34, h); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, h); ctx.lineTo(w, h - 92); ctx.lineTo(w * 0.70, h - 40);
  ctx.lineTo(w * 0.66, h); ctx.closePath(); ctx.fill();
  // Canopy pillars.
  ctx.strokeStyle = 'rgba(52,30,34,.92)'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(w * 0.06, h); ctx.quadraticCurveTo(w * 0.10, h * 0.4, w * 0.24, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.94, h); ctx.quadraticCurveTo(w * 0.90, h * 0.4, w * 0.76, 0); ctx.stroke();
  ctx.restore();
}
