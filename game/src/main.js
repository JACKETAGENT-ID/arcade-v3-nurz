// Asteroid Apiary — the loop: fixed-step updates, one render per frame,
// and the title / playing / game-over flow. A ?shot= name stages a frozen
// scene instead, for screenshots.
import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createWorld, startGame, updateWorld } from './world.js';
import { drawWorld } from './render.js';
import { ensureAudio, playGrab, playHurt, playSting, playWave, toggleMute } from './audio.js';
import { SHOTS } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const world = createWorld(20261201);

let lastScore = 0;
let lastLives = 3;
let lastWave = 1;
let lastMultiplier = 1;

if (shotName && SHOTS[shotName]) {
  // Frozen staged scene: render it once, no gameplay, no timers.
  world.time = 1.4;
  SHOTS[shotName](world);
  drawWorld(ctx, world);
  document.title = `Asteroid Apiary — ${shotName}`;
} else {
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      tick(STEP);
      input.endFrame();
      acc -= STEP;
    }
    drawWorld(ctx, world);
    requestAnimationFrame(frame);
  }

  function tick(dt) {
    if (world.mode === 'title') {
      world.time += dt;
      if (input.consume('enter') || input.consume(' ') || input.consumeClick()) {
        ensureAudio();
        startGame(world);
        status.textContent = 'Game started. Gather pollen, dodge rocks.';
      }
      return;
    }
    if (world.mode === 'over') {
      world.time += dt;
      if (input.consume('r') || input.consume('enter') || input.consume(' ')) {
        ensureAudio();
        startGame(world);
      }
      return;
    }
    // Playing: watch the world for events worth a sound or a status line.
    updateWorld(world, input, dt);
    if (world.score > lastScore && world.multiplier !== lastMultiplier) playGrab(world.multiplier);
    else if (world.score > lastScore) playGrab(1);
    if (world.lives < lastLives) playHurt();
    if (world.wave > lastWave) playWave();
    if (world.stingTimer > 0 && world.stingTimer + dt >= 0.55) playSting();
    if (input.consume('m')) {
      const muted = toggleMute();
      status.textContent = muted ? 'Sound muted.' : 'Sound on.';
    }
    lastScore = world.score;
    lastLives = world.lives;
    lastWave = world.wave;
    lastMultiplier = world.multiplier;
    if (world.mode === 'over') {
      status.textContent = `Game over. Final score ${world.score}, wave ${world.wave}. Press R to fly again.`;
    }
  }

  requestAnimationFrame(frame);
}
