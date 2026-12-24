// Keyboard + mouse. WASD/arrows walk, Shift sprints, E talks, F mounts,
// M opens the atlas map, T cycles weather, N toggles sound, click sets a
// waypoint. One-shot presses queue up for main.js to consume each frame.
export const keys = new Set();
export const pressed = [];
export let mouse = { x: 0, y: 0, clicked: null };

export function initInput(canvas, toWorld) {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.push(k);
    keys.add(k);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  canvas.addEventListener('pointerdown', e => {
    mouse.clicked = toWorld(e.clientX, e.clientY);
  });
}

export function moveVector() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
}
export const sprinting = () => keys.has('shift');
