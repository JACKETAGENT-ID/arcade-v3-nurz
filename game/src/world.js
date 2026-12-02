// Asteroid Apiary — the world: the bee, the pollen, the rocks, the wasps,
// and the rules that move them. No drawing here; render.js reads this.
import { BEE, GAME, POLLEN, ROCK, VIEW, WASP } from './config.js';
import { makeRng, pickInt, pickRange } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < GAME.starCount; i++) {
    stars.push({ x: rng() * VIEW.width, y: rng() * VIEW.height, r: pickRange(rng, 0.6, 2.1), tw: pickRange(rng, 0, Math.PI * 2) });
  }
  const nebulae = [];
  for (let i = 0; i < GAME.nebulaCount; i++) {
    nebulae.push({ x: rng() * VIEW.width, y: rng() * VIEW.height, r: pickRange(rng, 90, 210), hue: pickInt(rng, 0, 2) });
  }
  return {
    rng,
    stars,
    nebulae,
    mode: 'title', // 'title' | 'playing' | 'over'
    time: 0,
    score: 0,
    best: 0,
    lives: GAME.lives,
    wave: 1,
    pollenGrabbed: 0,
    pollenTotal: 0,
    waspsStung: 0,
    combo: 0,
    comboTimer: 0,
    multiplier: 1,
    shake: 0,
    flash: 0,
    rockTimer: 0.6,
    waspTimer: 3.0,
    pollenTimer: 0.2,
    stingTimer: 0,
    bee: { x: VIEW.width / 2, y: VIEW.height - 110, vx: 0, vy: 0, angle: -Math.PI / 2, inv: 0, stingAnim: 0 },
    pollen: [],
    rocks: [],
    wasps: [],
    motes: [], // pollen sparkle particles
    rings: [], // sting shockwave rings
    message: '',
    messageTimer: 0,
  };
}

export function startGame(world) {
  world.mode = 'playing';
  world.time = 0;
  world.score = 0;
  world.lives = GAME.lives;
  world.wave = 1;
  world.pollenGrabbed = 0;
  world.pollenTotal = 0;
  world.waspsStung = 0;
  world.combo = 0;
  world.comboTimer = 0;
  world.multiplier = 1;
  world.shake = 0;
  world.flash = 0;
  world.rockTimer = 0.6;
  world.waspTimer = 3.0;
  world.pollenTimer = 0.2;
  world.stingTimer = 0;
  world.bee.x = VIEW.width / 2;
  world.bee.y = VIEW.height - 110;
  world.bee.vx = 0;
  world.bee.vy = 0;
  world.bee.inv = 0;
  world.pollen = [];
  world.rocks = [];
  world.wasps = [];
  world.motes = [];
  world.rings = [];
  world.message = 'WAVE 1 — gather pollen!';
  world.messageTimer = 2.2;
}

function spawnPollen(world) {
  world.pollen.push({
    x: pickRange(world.rng, 30, VIEW.width - 30),
    y: -16,
    vy: POLLEN.fallSpeed + world.wave * 3 + pickRange(world.rng, 0, 22),
    sway: pickRange(world.rng, 0, Math.PI * 2),
    swaySpeed: pickRange(world.rng, 0.8, 2.0),
    phase: world.rng() * Math.PI * 2,
  });
}

function spawnRock(world) {
  const r = pickRange(world.rng, ROCK.minRadius, ROCK.maxRadius);
  const verts = [];
  const n = pickInt(world.rng, 7, 10);
  for (let i = 0; i < n; i++) verts.push(pickRange(world.rng, 0.72, 1.18));
  world.rocks.push({
    x: pickRange(world.rng, 30, VIEW.width - 30),
    y: -r - 10,
    r,
    vy: ROCK.baseSpeed + world.wave * ROCK.speedPerWave + pickRange(world.rng, 0, 30),
    vx: pickRange(world.rng, -24, 24),
    rot: world.rng() * Math.PI * 2,
    spin: pickRange(world.rng, -1.2, 1.2),
    verts,
    shade: pickInt(world.rng, 0, 3),
  });
}

function spawnWasp(world) {
  const fromLeft = world.rng() < 0.5;
  world.wasps.push({
    x: fromLeft ? -20 : VIEW.width + 20,
    y: pickRange(world.rng, 40, VIEW.height * 0.55),
    vx: 0,
    vy: 0,
    r: WASP.radius,
    flap: world.rng() * Math.PI * 2,
  });
}

function burstMotes(world, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = world.rng() * Math.PI * 2;
    const s = pickRange(world.rng, 40, 170);
    world.motes.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: pickRange(world.rng, 0.35, 0.7), max: 0.7, color, r: pickRange(world.rng, 1.5, 3.5) });
  }
}

function hurtBee(world, cause) {
  if (world.bee.inv > 0 || world.mode !== 'playing') return;
  world.lives -= 1;
  world.combo = 0;
  world.multiplier = 1;
  world.comboTimer = 0;
  world.bee.inv = BEE.invulnerable;
  world.shake = GAME.shakeTime;
  world.flash = 0.35;
  burstMotes(world, world.bee.x, world.bee.y, '#ffb020', 22);
  world.message = cause === 'wasp' ? 'STUNG BY A WASP!' : 'ROCK HIT!';
  world.messageTimer = 1.4;
  if (world.lives <= 0) {
    world.mode = 'over';
    world.best = Math.max(world.best, world.score);
    burstMotes(world, world.bee.x, world.bee.y, '#ffd94a', 46);
  }
}

export function sting(world) {
  if (world.mode !== 'playing' || world.stingTimer > 0) return;
  world.stingTimer = BEE.stingCooldown;
  world.bee.stingAnim = 0.22;
  world.rings.push({ x: world.bee.x, y: world.bee.y, r: 10, max: BEE.stingRange, life: 0.28, total: 0.28 });
  let caught = 0;
  for (let i = world.wasps.length - 1; i >= 0; i--) {
    const w = world.wasps[i];
    const dx = w.x - world.bee.x;
    const dy = w.y - world.bee.y;
    if (Math.hypot(dx, dy) <= BEE.stingRange + w.r) {
      world.wasps.splice(i, 1);
      caught++;
      burstMotes(world, w.x, w.y, '#e8e8e8', 12);
    }
  }
  if (caught > 0) {
    world.waspsStung += caught;
    world.score += WASP.stingValue * world.multiplier * caught;
    world.message = caught > 1 ? `DOUBLE STING! +${WASP.stingValue * world.multiplier * caught}` : `WASP STUNG! +${WASP.stingValue * world.multiplier}`;
    world.messageTimer = 1.2;
  }
}

function waveOf(pollenGrabbed) {
  return 1 + Math.floor(pollenGrabbed / POLLEN.perWave);
}

export function updateWorld(world, input, dt) {
  world.time += dt;
  if (world.mode !== 'playing') {
    // Idle drift behind the title / game-over screens.
    for (const s of world.stars) s.tw += dt * 0.6;
    updateParticles(world, dt);
    return;
  }

  const bee = world.bee;
  let ax = 0;
  let ay = 0;
  if (input.pressed('arrowleft') || input.pressed('a')) ax -= 1;
  if (input.pressed('arrowright') || input.pressed('d')) ax += 1;
  if (input.pressed('arrowup') || input.pressed('w')) ay -= 1;
  if (input.pressed('arrowdown') || input.pressed('s')) ay += 1;
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    bee.vx += (ax / len) * BEE.accel * dt;
    bee.vy += (ay / len) * BEE.accel * dt;
  } else if (input.pointer.active && input.pointer.x !== null) {
    const dx = input.pointer.x - bee.x;
    const dy = input.pointer.y - bee.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      bee.vx += (dx / d) * BEE.mouseAccel * dt;
      bee.vy += (dy / d) * BEE.mouseAccel * dt;
    }
  }
  const damp = Math.max(0, 1 - BEE.drag * dt);
  bee.vx *= damp;
  bee.vy *= damp;
  const speed = Math.hypot(bee.vx, bee.vy);
  if (speed > BEE.maxSpeed) {
    bee.vx = (bee.vx / speed) * BEE.maxSpeed;
    bee.vy = (bee.vy / speed) * BEE.maxSpeed;
  }
  bee.x = Math.min(VIEW.width - BEE.radius, Math.max(BEE.radius, bee.x + bee.vx * dt));
  bee.y = Math.min(VIEW.height - BEE.radius, Math.max(BEE.radius, bee.y + bee.vy * dt));
  if (speed > 40) bee.angle = Math.atan2(bee.vy, bee.vx);
  if (bee.inv > 0) bee.inv -= dt;
  if (bee.stingAnim > 0) bee.stingAnim -= dt;
  if (world.stingTimer > 0) world.stingTimer -= dt;
  if (input.pressed(' ') || input.pointer.down) sting(world);

  // Combo clock: the chain dies if the bee goes quiet.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
      world.multiplier = 1;
    }
  }

  // Spawners, all paced by the wave.
  world.pollenTimer -= dt;
  if (world.pollenTimer <= 0) {
    spawnPollen(world);
    world.pollenTimer = Math.max(0.28, 0.62 - world.wave * 0.03);
  }
  world.rockTimer -= dt;
  if (world.rockTimer <= 0) {
    spawnRock(world);
    world.rockTimer = Math.max(ROCK.spawnFloor, ROCK.spawnInterval - world.wave * 0.09);
  }
  if (world.wave >= WASP.firstWave) {
    world.waspTimer -= dt;
    if (world.waspTimer <= 0) {
      spawnWasp(world);
      world.waspTimer = Math.max(WASP.spawnFloor, WASP.spawnInterval - world.wave * 0.22);
    }
  }

  // Pollen drift and grabs.
  for (let i = world.pollen.length - 1; i >= 0; i--) {
    const p = world.pollen[i];
    p.y += p.vy * dt;
    p.sway += p.swaySpeed * dt;
    p.x += Math.sin(p.sway) * 18 * dt;
    if (p.y > VIEW.height + 20) { world.pollen.splice(i, 1); continue; }
    const dx = p.x - bee.x;
    const dy = p.y - bee.y;
    if (Math.hypot(dx, dy) < POLLEN.radius + BEE.radius + 4) {
      world.pollen.splice(i, 1);
      world.combo += 1;
      world.comboTimer = POLLEN.comboWindow;
      world.multiplier = Math.min(POLLEN.maxMultiplier, 1 + Math.floor(world.combo / POLLEN.comboStep));
      const gained = POLLEN.value * world.multiplier;
      world.score += gained;
      world.pollenGrabbed += 1;
      world.pollenTotal += 1;
      burstMotes(world, p.x, p.y, '#ffd94a', 8);
      const nextWave = waveOf(world.pollenGrabbed);
      if (nextWave > world.wave) {
        world.wave = nextWave;
        world.message = `WAVE ${world.wave} — the field thickens!`;
        world.messageTimer = 2.0;
      }
    }
  }

  // Rocks tumble down; a touch costs a life.
  for (let i = world.rocks.length - 1; i >= 0; i--) {
    const r = world.rocks[i];
    r.y += r.vy * dt;
    r.x += r.vx * dt;
    r.rot += r.spin * dt;
    if (r.y > VIEW.height + r.r + 20 || r.x < -r.r - 40 || r.x > VIEW.width + r.r + 40) { world.rocks.splice(i, 1); continue; }
    if (bee.inv <= 0 && Math.hypot(r.x - bee.x, r.y - bee.y) < r.r * 0.82 + BEE.radius * 0.8) {
      world.rocks.splice(i, 1);
      hurtBee(world, 'rock');
    }
  }

  // Wasps hunt the bee; a sting swats them.
  for (let i = world.wasps.length - 1; i >= 0; i--) {
    const w = world.wasps[i];
    const dx = bee.x - w.x;
    const dy = bee.y - w.y;
    const d = Math.hypot(dx, dy) || 1;
    const chase = WASP.speed + world.wave * WASP.speed * 0.06;
    w.vx += (dx / d) * chase * 1.6 * dt;
    w.vy += (dy / d) * chase * 1.6 * dt;
    const ws = Math.hypot(w.vx, w.vy);
    const cap = chase * 1.35;
    if (ws > cap) { w.vx = (w.vx / ws) * cap; w.vy = (w.vy / ws) * cap; }
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.flap += dt * 18;
    if (bee.inv <= 0 && d < w.r + BEE.radius * 0.8) {
      world.wasps.splice(i, 1);
      hurtBee(world, 'wasp');
    }
  }

  if (world.shake > 0) world.shake -= dt;
  if (world.flash > 0) world.flash -= dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  for (const s of world.stars) s.tw += dt * 0.6;
  updateParticles(world, dt);
}

function updateParticles(world, dt) {
  for (let i = world.motes.length - 1; i >= 0; i--) {
    const m = world.motes[i];
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.vx *= 0.96;
    m.vy *= 0.96;
    m.life -= dt;
    if (m.life <= 0) world.motes.splice(i, 1);
  }
  for (let i = world.rings.length - 1; i >= 0; i--) {
    const r = world.rings[i];
    r.life -= dt;
    r.r += (r.max - r.r) * 10 * dt;
    if (r.life <= 0) world.rings.splice(i, 1);
  }
}
