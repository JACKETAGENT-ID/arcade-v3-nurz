// Asteroid Apiary — keyboard and pointer input, kept apart from the world
// so the bee can be steered by either without the rules caring which.
//
// One-shot actions (start, restart, sting) read edges, not held state: a
// key tapped between two frames must still register, so keydown records the
// press in `justPressed` and the game clears it once per tick with
// endFrame(). Held movement reads `keys` directly.
export function createInput(canvas) {
  const keys = new Set();
  const justPressed = new Set();
  const pointer = { x: null, y: null, down: false, active: false, clicked: false };

  function keyName(e) {
    // Lowercase every key name so 'Enter', 'ArrowUp' and 'a' all match the
    // lowercase names the world checks ('enter', 'arrowup', 'a', ' ').
    return e.key.toLowerCase();
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const name = keyName(e);
    keys.add(name);
    if (!e.repeat) justPressed.add(name);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => { keys.clear(); pointer.down = false; });

  function track(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    pointer.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    pointer.active = true;
  }
  canvas.addEventListener('pointermove', track);
  canvas.addEventListener('pointerdown', (e) => { track(e); pointer.down = true; pointer.clicked = true; });
  canvas.addEventListener('pointerup', () => { pointer.down = false; });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; });

  return {
    keys,
    pointer,
    pressed(name) { return keys.has(name); },
    // A one-shot key: true once per physical press, then consumed.
    consume(name) {
      if (!justPressed.has(name)) return false;
      justPressed.delete(name);
      return true;
    },
    // A one-shot click: true once per pointer press, then consumed.
    consumeClick() {
      if (!pointer.clicked) return false;
      pointer.clicked = false;
      return true;
    },
    // Called by the game loop after each tick: edges live for one tick.
    endFrame() {
      justPressed.clear();
      pointer.clicked = false;
    },
  };
}
