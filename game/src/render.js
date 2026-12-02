// Asteroid Apiary — every pixel the player sees: the field, the bee, the
// hazards, and the HUD (score on top, lives in a corner, the wave number).
import { BEE, POLLEN, VIEW } from './config.js';

const NEBULA_COLORS = ['rgba(255, 190, 60, 0.10)', 'rgba(150, 90, 255, 0.10)', 'rgba(60, 200, 255, 0.09)'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBee(ctx, x, y, angle, scale, inv, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (inv > 0 && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  // Wings, fluttering.
  const flap = Math.sin(t * 26) * 0.25;
  ctx.fillStyle = 'rgba(210, 235, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-2, -11 - flap * 8, 9, 5.5, -0.5 - flap, 0, Math.PI * 2);
  ctx.ellipse(-2, 11 + flap * 8, 9, 5.5, 0.5 + flap, 0, Math.PI * 2);
  ctx.fill();
  // Body: golden abdomen with dark bands.
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.beginPath();
  ctx.ellipse(-4, 0, 3.4, 10.2, 0, 0, Math.PI * 2);
  ctx.ellipse(-10, 0, 2.8, 8.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head and stinger.
  ctx.fillStyle = '#2b1d05';
  ctx.beginPath();
  ctx.arc(13, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(15, -2.5, 1.8, 0, Math.PI * 2);
  ctx.arc(15, 2.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1d05';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(12, -5); ctx.quadraticCurveTo(16, -11, 19, -12);
  ctx.moveTo(12, 5); ctx.quadraticCurveTo(16, 11, 19, 12);
  ctx.stroke();
  ctx.fillStyle = '#241a08';
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(-21, -3.4); ctx.lineTo(-21, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPollen(ctx, p, t) {
  const pulse = 1 + Math.sin(t * 5 + p.phase) * 0.12;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 20);
  glow.addColorStop(0, 'rgba(255, 217, 74, 0.55)');
  glow.addColorStop(1, 'rgba(255, 217, 74, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  // Five pale petals around a golden heart.
  ctx.fillStyle = '#fff3c4';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + p.phase;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 5, 3.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb020';
  ctx.beginPath();
  ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8d0';
  ctx.beginPath();
  ctx.arc(-1.6, -1.6, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, r) {
  ctx.save();
  ctx.translate(r.x, r.y);
  ctx.rotate(r.rot);
  const shades = ['#8d7f74', '#7a6c62', '#9a887a', '#6d6156'];
  ctx.fillStyle = shades[r.shade];
  ctx.beginPath();
  for (let i = 0; i < r.verts.length; i++) {
    const a = (i / r.verts.length) * Math.PI * 2;
    const rad = r.r * r.verts[i];
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 28, 20, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Craters catch the light.
  ctx.fillStyle = 'rgba(40, 28, 20, 0.35)';
  ctx.beginPath();
  ctx.arc(-r.r * 0.3, -r.r * 0.15, r.r * 0.22, 0, Math.PI * 2);
  ctx.arc(r.r * 0.35, r.r * 0.3, r.r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWasp(ctx, w, t) {
  ctx.save();
  ctx.translate(w.x, w.y);
  const flap = Math.sin(w.flap) * 0.3;
  ctx.fillStyle = 'rgba(200, 220, 255, 0.7)';
  ctx.beginPath();
  ctx.ellipse(-3, -10 - flap * 6, 8, 4.5, -0.6, 0, Math.PI * 2);
  ctx.ellipse(-3, 10 + flap * 6, 8, 4.5, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c05';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(-3, 0, 3, 8.6, 0, 0, Math.PI * 2);
  ctx.ellipse(-9, 0, 2.4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(12, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(4, -3, 1.7, 0, Math.PI * 2);
  ctx.arc(4, 3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  const pad = 16;
  // Score, dead centre at the top.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '700 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, VIEW.width / 2 + 2, pad + 2);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, VIEW.width / 2, pad);
  // Combo chain under the score.
  if (world.multiplier > 1) {
    ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffb020';
    ctx.fillText(`COMBO x${world.multiplier}  •  ${world.combo} in a row`, VIEW.width / 2, pad + 36);
    const frac = world.comboTimer / POLLEN.comboWindow;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(VIEW.width / 2 - 60, pad + 58, 120, 5);
    ctx.fillStyle = '#ffb020';
    ctx.fillRect(VIEW.width / 2 - 60, pad + 58, 120 * Math.max(0, frac), 5);
  }
  // Lives: little bees in the top-left corner.
  ctx.textAlign = 'left';
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText('HIVE', pad, pad + 2);
  for (let i = 0; i < world.lives; i++) {
    drawBee(ctx, pad + 26 + i * 30, pad + 34, -Math.PI / 2, 0.85, 0, world.time);
  }
  // Wave number, top-right corner.
  ctx.textAlign = 'right';
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText(`WAVE ${world.wave}`, VIEW.width - pad, pad);
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText(`${world.pollenGrabbed} pollen  •  ${world.waspsStung} wasps stung`, VIEW.width - pad, pad + 28);
  // Sting readiness meter, bottom-left.
  const ready = 1 - Math.max(0, world.stingTimer) / BEE.stingCooldown;
  ctx.textAlign = 'left';
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = ready >= 1 ? '#ffd94a' : '#8fa3c8';
  ctx.fillText(ready >= 1 ? 'STING READY — SPACE' : 'STING CHARGING…', pad, VIEW.height - 26);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(pad, VIEW.height - 12, 130, 5);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(pad, VIEW.height - 12, 130 * ready, 5);
  // Centre announcements.
  if (world.messageTimer > 0) {
    ctx.textAlign = 'center';
    ctx.font = '700 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.globalAlpha = Math.min(1, world.messageTimer);
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(world.message, VIEW.width / 2, 96);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, world) {
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(8, 4, 20, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = '700 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('ASTEROID APIARY', VIEW.width / 2, 118);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('a space-beekeeper arcade', VIEW.width / 2, 186);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '400 18px "Trebuchet MS", Verdana, sans-serif';
  const lines = [
    'Steer the bee-ship with ARROWS / WASD or the mouse.',
    'Gather golden pollen — chain grabs to grow your combo up to x8.',
    'Dodge the tumbling asteroids. From WAVE 2, wasps hunt you —',
    'press SPACE to sting them before they reach you.',
    'Three bees in the hive. Lose them all and the harvest ends.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 238 + i * 28));
  ctx.fillStyle = '#ffd94a';
  ctx.font = '700 24px "Trebuchet MS", Verdana, sans-serif';
  const blink = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = blink;
  ctx.fillText('PRESS ENTER OR CLICK TO FLY', VIEW.width / 2, 420);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = '#cfe3ff';
    ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`BEST HARVEST: ${world.best}`, VIEW.width / 2, 462);
  }
}

function drawGameOver(ctx, world) {
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(8, 4, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9d5c';
  ctx.font = '700 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('GAME OVER', VIEW.width / 2, 108);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('The hive has fallen silent…', VIEW.width / 2, 176);
  // Final score panel.
  ctx.fillStyle = 'rgba(255, 217, 74, 0.12)';
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW.width / 2 - 210, 208, 420, 158, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd94a';
  ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 226);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 52px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.score), VIEW.width / 2, 252);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '400 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Wave ${world.wave}  •  ${world.pollenGrabbed} pollen gathered  •  ${world.waspsStung} wasps stung`, VIEW.width / 2, 322);
  ctx.fillStyle = '#ffd94a';
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  const blink = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = blink;
  ctx.fillText('PRESS R OR ENTER TO FLY AGAIN', VIEW.width / 2, 412);
  ctx.globalAlpha = 1;
  if (world.score >= world.best && world.score > 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('★ NEW BEST HARVEST ★', VIEW.width / 2, 452);
  }
}

export function drawWorld(ctx, world) {
  const t = world.time;
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 22;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  // Deep-space backdrop.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#0b0618');
  bg.addColorStop(0.6, '#160b2e');
  bg.addColorStop(1, '#241232');
  ctx.fillStyle = bg;
  ctx.fillRect(-30, -30, VIEW.width + 60, VIEW.height + 60);
  for (const n of world.nebulae) {
    ctx.fillStyle = NEBULA_COLORS[n.hue];
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of world.stars) {
    ctx.globalAlpha = 0.4 + Math.abs(Math.sin(s.tw)) * 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A distant hive moon in the corner.
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(VIEW.width - 78, VIEW.height - 66, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(36, 26, 8, 0.55)';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(VIEW.width - 78 + Math.cos(a) * 16, VIEW.height - 66 + Math.sin(a) * 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of world.pollen) drawPollen(ctx, p, t);
  for (const r of world.rocks) drawRock(ctx, r);
  for (const w of world.wasps) drawWasp(ctx, w, t);
  for (const ring of world.rings) {
    ctx.globalAlpha = Math.max(0, ring.life / ring.total);
    ctx.strokeStyle = '#ffe9a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const m of world.motes) {
    ctx.globalAlpha = Math.max(0, m.life / m.max);
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (world.mode !== 'over') {
    drawBee(ctx, world.bee.x, world.bee.y, world.bee.angle, world.bee.stingAnim > 0 ? 1.15 : 1, world.bee.inv, t);
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 80, 40, ${world.flash * 0.5})`;
    ctx.fillRect(-30, -30, VIEW.width + 60, VIEW.height + 60);
  }
  ctx.restore();

  if (world.mode === 'playing') drawHud(ctx, world);
  else if (world.mode === 'title') drawTitle(ctx, world);
  else drawGameOver(ctx, world);
}
