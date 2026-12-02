// Asteroid Apiary — tuning constants: one place for every number the
// game balances on, so a wave or a pickup can be retuned without hunting.
export const VIEW = { width: 960, height: 540 };

export const BEE = {
  radius: 15,
  accel: 1500,          // px/s^2 while a direction key is held
  mouseAccel: 2200,     // pull toward the pointer
  drag: 2.6,            // velocity damping per second
  maxSpeed: 420,
  stingCooldown: 0.55,  // seconds between stings
  stingRange: 78,       // wasps caught by one sting
  invulnerable: 2.0,    // seconds of mercy after a hit
};

export const POLLEN = {
  radius: 11,
  value: 10,            // base points per orb
  fallSpeed: 34,        // base drift, + wave * 3
  comboWindow: 2.5,     // seconds between grabs to keep the chain alive
  comboStep: 4,         // grabs per multiplier step
  maxMultiplier: 8,
  perWave: 20,          // pollen grabs that open the next wave
};

export const ROCK = {
  minRadius: 16,
  maxRadius: 42,
  baseSpeed: 46,
  speedPerWave: 9,
  spawnInterval: 1.15,  // seconds at wave 1, shrinking with the wave
  spawnFloor: 0.42,
};

export const WASP = {
  radius: 14,
  speed: 96,            // chase speed, + wave * 6
  stingValue: 50,       // points for stinging one
  firstWave: 2,         // wasps join from wave 2
  spawnInterval: 4.2,   // seconds, shrinking with the wave
  spawnFloor: 1.6,
};

export const GAME = {
  lives: 3,
  shakeTime: 0.35,      // screen shake after a hit, seconds
  starCount: 130,
  nebulaCount: 7,
};
