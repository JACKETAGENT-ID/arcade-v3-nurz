// Asteroid Apiary — staged scenes for screenshots: the same seed always
// deals the same field, so each shot is a real render of the game code.
import { VIEW } from './config.js';
import { makeRng, pickRange } from './random.js';

function scatterPollen(world, count, seed) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    world.pollen.push({
      x: pickRange(rng, 40, VIEW.width - 40),
      y: pickRange(rng, 70, VIEW.height - 130),
      vy: 40,
      sway: pickRange(rng, 0, Math.PI * 2),
      swaySpeed: 1.2,
      phase: rng() * Math.PI * 2,
    });
  }
}

function scatterRocks(world, count, seed) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const r = pickRange(rng, 18, 40);
    const verts = [];
    for (let j = 0; j < 8; j++) verts.push(pickRange(rng, 0.75, 1.15));
    world.rocks.push({
      x: pickRange(rng, 50, VIEW.width - 50),
      y: pickRange(rng, 60, VIEW.height - 140),
      r,
      vy: 50,
      vx: 0,
      rot: rng() * Math.PI * 2,
      spin: 0.4,
      verts,
      shade: Math.floor(rng() * 4),
    });
  }
}

function scatterWasps(world, count, seed) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    world.wasps.push({
      x: pickRange(rng, 120, VIEW.width - 120),
      y: pickRange(rng, 60, 260),
      vx: 0,
      vy: 0,
      r: 14,
      flap: rng() * Math.PI * 2,
    });
  }
}

function stagePlaying(world, { score, lives, wave, combo, multiplier, pollen, message }) {
  world.mode = 'playing';
  world.score = score;
  world.lives = lives;
  world.wave = wave;
  world.combo = combo;
  world.multiplier = multiplier;
  world.comboTimer = 1.8;
  world.pollenGrabbed = (wave - 1) * 20 + 7;
  world.pollenTotal = world.pollenGrabbed;
  world.waspsStung = Math.max(0, wave - 1) * 2;
  world.message = message;
  world.messageTimer = 2;
  world.bee.x = VIEW.width * 0.42;
  world.bee.y = VIEW.height * 0.62;
  world.bee.angle = -Math.PI / 3;
  world.bee.inv = 0;
}

// The cover: mid-flight, score on top, three hive lives, wave 4, a x5 chain.
export function stageCover(world) {
  stagePlaying(world, { score: 1840, lives: 3, wave: 4, combo: 17, multiplier: 5, pollen: 0, message: 'COMBO x5 — keep the chain alive!' });
  scatterPollen(world, 9, 101);
  scatterRocks(world, 6, 202);
  scatterWasps(world, 2, 303);
}

// A wasp swarm closing in while the bee is down to two lives.
export function stageSwarm(world) {
  stagePlaying(world, { score: 3210, lives: 2, wave: 6, combo: 9, multiplier: 3, pollen: 0, message: 'WAVE 6 — the wasps are hunting!' });
  scatterPollen(world, 6, 404);
  scatterRocks(world, 5, 505);
  scatterWasps(world, 5, 606);
  world.bee.x = VIEW.width * 0.5;
  world.bee.y = VIEW.height * 0.55;
  world.bee.stingAnim = 0.2;
  world.rings.push({ x: world.bee.x, y: world.bee.y, r: 46, max: 78, life: 0.2, total: 0.28 });
}

// The x8 chain at full bloom: pollen everywhere, score climbing fast.
export function stageCombo(world) {
  stagePlaying(world, { score: 5760, lives: 3, wave: 5, combo: 31, multiplier: 8, pollen: 0, message: 'COMBO x8 — MAXIMUM HARVEST!' });
  scatterPollen(world, 14, 707);
  scatterRocks(world, 4, 808);
  scatterWasps(world, 1, 909);
  world.bee.x = VIEW.width * 0.38;
  world.bee.y = VIEW.height * 0.58;
  world.bee.angle = -Math.PI / 2.4;
}

// The end of a long run: game over with the final score on show.
export function stageGameOver(world) {
  world.mode = 'over';
  world.score = 7420;
  world.best = 7420;
  world.lives = 0;
  world.wave = 7;
  world.pollenGrabbed = 118;
  world.pollenTotal = 118;
  world.waspsStung = 11;
  world.bee.x = VIEW.width * 0.5;
  world.bee.y = VIEW.height * 0.6;
  scatterPollen(world, 5, 111);
  scatterRocks(world, 3, 222);
}

export const SHOTS = { cover: stageCover, swarm: stageSwarm, combo: stageCombo, gameover: stageGameOver };
