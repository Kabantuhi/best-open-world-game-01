// LANGIT MERAH — Atlas of the Red Meridian.
// You carry the dawn: drag the glowing Red Meridian east across a 4800x3600
// atlas of 9 districts. West of the line villages wake in colour; east of it
// blue dusk sleeps and wolves hunt. 36 errands, 18 villagers, 27 landmarks,
// 60 dawn shards, and 4 ways to cross: foot, horse cart, sail skiff, glider.
// Offline, desktop browser, canvas only. ?shot=cover|map|harbour|summit
// renders the four deterministic screenshot scenes.
import { DISTRICTS, SHARDS, WOLVES, WORLD, districtAt, isWater } from './world-data.js';
import { QUESTS } from './quests.js';
import { VILLAGERS } from './villagers.js';
import { PARKED, canEnter, vehicleById } from './vehicles.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { drawMinimap, drawFullMap } from './minimap.js';
import { initInput, keys, moveVector, mouse, pressed, sprinting } from './input.js';
import { sfx, toggleSound } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const s = {
  px: 2060, py: 1920, faceAngle: -Math.PI / 2, vehicle: 'foot', parkedRef: null,
  meridianX: 1750, questIdx: 0, coins: 40, shardsGot: 0,
  dawn: 82, stamina: 100, health: 100, clock: 5 * 60 + 42, weather: 'clear',
  t: 0, zoom: 0.58, mapOpen: false, dialogue: null, banner: '', bannerT: 0,
  waypoint: null, prompt: '', eastOfLine: false, view: { x: 0, y: 0, zoom: 0.58 },
  biteCd: 0, awakened: new Set(),
};
window.__game = s; // headless tests read the live state here

// --- Deterministic screenshot scenes (real game state, real rendering) ---
const SHOTS = {
  cover(s) { // Rice terraces: dawn line mid-frame, route east into the dusk.
    Object.assign(s, { px: 2070, py: 1620, meridianX: 2350, questIdx: 15, coins: 320,
      shardsGot: 14, dawn: 78, clock: 5 * 60 + 47, weather: 'clear', vehicle: 'foot',
      faceAngle: -0.4 });
    const ayu = VILLAGERS[8];
    s.dialogue = { name: ayu.name, role: ayu.role, text: ayu.lines[0] };
    s.banner = '★ Sawah Bertingkat sudah bangun!'; s.bannerT = 99;
  },
  map(s) { // Full atlas map over the bamboo grove, cart parked below.
    Object.assign(s, { px: 980, py: 1900, meridianX: 1500, questIdx: 5, coins: 460,
      shardsGot: 22, dawn: 86, clock: 6 * 60 + 5, weather: 'mist', vehicle: 'cart',
      mapOpen: true, faceAngle: 0.3 });
  },
  harbour(s) { // Sail skiff in the rain, route to the red lighthouse.
    Object.assign(s, { px: 4320, py: 1420, meridianX: 4100, questIdx: 17, coins: 780,
      shardsGot: 31, dawn: 64, clock: 6 * 60 + 12, weather: 'rain', vehicle: 'skiff',
      faceAngle: -0.9, eastOfLine: true });
    s.banner = '► Berlayar ke Mercusuar Karang Merah!'; s.bannerT = 99;
  },
  summit(s) { // Red glider over the snowfield, route crossing into pine dusk.
    Object.assign(s, { px: 900, py: 520, meridianX: 1750, questIdx: 12, coins: 1240,
      shardsGot: 52, dawn: 92, clock: 6 * 60 + 58, weather: 'clear', vehicle: 'glider',
      faceAngle: 0.15 });
    s.banner = '► Meluncur dari Menara Fajar Beku!'; s.bannerT = 99;
  },
};
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName && SHOTS[shotName]) {
  SHOTS[shotName](s);
  SHARDS.slice(0, s.shardsGot).forEach(sh => { sh.taken = true; });
}

initInput(canvas, (cx, cy) => {
  const r = canvas.getBoundingClientRect();
  const x = (cx - r.left) * W / r.width, y = (cy - r.top) * H / r.height;
  return { sx: x, sy: y, x: s.view.x + x / s.view.zoom, y: s.view.y + y / s.view.zoom };
});

function banner(msg) { s.banner = msg; s.bannerT = 4; }

function nearest(list, maxDist) {
  let best = null, bd = maxDist;
  for (const it of list) {
    const d = Math.hypot(it.x - s.px, it.y - s.py);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}

function interact() {
  const vil = nearest(VILLAGERS, 150);
  if (vil) {
    s.dialogue = { name: vil.name, role: vil.role, text: vil.lines[vil.line % vil.lines.length] };
    vil.line++; sfx.talk();
    status.textContent = `${vil.name}: ${s.dialogue.text}`;
  } else if (s.dialogue) s.dialogue = null;
}

function mountToggle() {
  if (s.vehicle !== 'foot') {
    if (s.vehicle === 'glider' && isWater(s.px, s.py)) { banner(' Jangan mendarat di air!'); return; }
    if (s.parkedRef) { s.parkedRef.x = s.px + 60; s.parkedRef.y = s.py + 40; s.parkedRef.taken = false; }
    banner(`${vehicleById(s.vehicle).icon} Turun. Jalan kaki lagi.`);
    s.vehicle = 'foot'; s.parkedRef = null; sfx.mount();
    return;
  }
  const p = nearest(PARKED.filter(v => !v.taken), 170);
  if (!p) { banner('Tidak ada kendaraan di dekat sini.'); return; }
  s.vehicle = p.kind; s.parkedRef = p; p.taken = true;
  if (p.kind === 'skiff') { s.px = p.x; s.py = p.y; }
  banner(`${vehicleById(p.kind).icon} Naik ${p.label}!`);
  sfx.mount();
}

function update(dt) {
  s.t += dt;
  if (shotName) return; // screenshot scenes: animate dashes/water, freeze state
  s.clock += dt * 2;
  if (s.bannerT > 0 && s.bannerT < 90) s.bannerT -= dt;
  s.biteCd = Math.max(0, s.biteCd - dt);

  // One-shot keys.
  while (pressed.length) {
    const k = pressed.shift();
    if (k === 'e') interact();
    else if (k === 'f') mountToggle();
    else if (k === 'm') { s.mapOpen = !s.mapOpen; sfx.click(); }
    else if (k === 't') {
      s.weather = { clear: 'rain', rain: 'mist', mist: 'clear' }[s.weather];
      banner({ clear: '★ Cuaca cerah', rain: ' Hujan turun', mist: ' Kabut datang' }[s.weather]);
    } else if (k === 'n') banner(toggleSound() ? 'suara:nyala Suara nyala' : 'suara:mati Suara mati');
  }
  if (mouse.clicked) {
    const c = mouse.clicked; mouse.clicked = null;
    if (c.sy < H - 50 && !(c.sx > W - 340 && c.sy < 290) && !s.mapOpen) {
      s.waypoint = { x: Math.max(30, Math.min(WORLD.w - 30, c.x)), y: Math.max(30, Math.min(WORLD.h - 30, c.y)) };
      banner('◎ Penanda dipasang. Ikuti rute merah!'); sfx.click();
    }
  }

  // Movement, with terrain rules per vehicle.
  const mv = moveVector();
  const veh = vehicleById(s.vehicle);
  const sprint = sprinting() && s.stamina > 1 && s.vehicle !== 'glider';
  const speed = sprint ? veh.sprint : veh.speed;
  if (mv.moving && !s.mapOpen) {
    s.faceAngle = Math.atan2(mv.y, mv.x);
    const nx = s.px + mv.x * speed * dt, ny = s.py + mv.y * speed * dt;
    if (canEnter(s.vehicle, nx, s.py)) s.px = Math.max(40, Math.min(WORLD.w - 40, nx));
    if (canEnter(s.vehicle, s.px, ny)) s.py = Math.max(40, Math.min(WORLD.h - 40, ny));
    if (s.dialogue && Math.hypot(mv.x, mv.y) > 0) { /* keep talking while strolling */ }
    s.stamina = sprint ? Math.max(0, s.stamina - dt * 22) : Math.min(100, s.stamina + dt * 9);
  } else s.stamina = Math.min(100, s.stamina + dt * 14);

  // The Meridian: you drag the dawn east; it follows, never retreats.
  if (s.px > s.meridianX) s.meridianX = Math.min(s.px, s.meridianX + dt * 150);
  s.eastOfLine = s.px > s.meridianX + 30;
  for (const d of DISTRICTS) {
    if (!s.awakened.has(d.id) && s.meridianX > d.x + d.w * 0.55 && d.x > 0) {
      s.awakened.add(d.id);
      banner(`★ ${d.name} sudah bangun!`); sfx.dawn();
    }
  }
  // Dawn charge / health.
  if (s.vehicle === 'glider') s.dawn -= dt * 3.2;
  else s.dawn += dt * (s.eastOfLine ? -2.4 : 6);
  s.dawn = Math.max(0, Math.min(100, s.dawn));
  if (s.vehicle === 'glider' && s.dawn <= 0 && !isWater(s.px, s.py)) mountToggle();
  if (!s.eastOfLine) s.health = Math.min(100, s.health + dt * 2.5);

  // Wolves hunt in the dusk, east of the line.
  for (const w of WOLVES) {
    const awake = w.x > s.meridianX;
    const dist = Math.hypot(s.px - w.x, s.py - w.y);
    if (awake && dist < 540 && dist > 46) {
      w.dir = s.px >= w.x ? 1 : -1;
      w.x += (s.px - w.x) / dist * dt * 185;
      w.y += (s.py - w.y) / dist * dt * 185;
    } else {
      w.x += Math.sin(s.t * 0.5 + w.phase) * dt * 26;
      w.y += Math.cos(s.t * 0.4 + w.phase) * dt * 20;
      w.dir = Math.sin(s.t * 0.5 + w.phase) >= 0 ? 1 : -1;
    }
    if (awake && dist <= 52 && s.biteCd === 0 && s.vehicle === 'foot') {
      s.health = Math.max(5, s.health - 9); s.biteCd = 1.4; sfx.hurt();
      banner(' Serigala senja menggigit! Mundur ke barat garis!');
    }
  }

  // Shards.
  for (const sh of SHARDS) {
    if (!sh.taken && Math.hypot(sh.x - s.px, sh.y - s.py) < 58) {
      sh.taken = true; s.shardsGot++; s.dawn = Math.min(100, s.dawn + 9);
      banner(`◆ Keping fajar ${s.shardsGot}/60 terkumpul!`); sfx.shard();
    }
  }
  // Waypoint reached.
  if (s.waypoint && Math.hypot(s.waypoint.x - s.px, s.waypoint.y - s.py) < 70) {
    s.waypoint = null; banner('◎ Sampai di penanda!'); sfx.click();
  }
  // Errand complete.
  const q = QUESTS[s.questIdx];
  if (q && Math.hypot(q.target.x - s.px, q.target.y - s.py) < 100) {
    s.coins += q.reward; s.dawn = 100; s.questIdx++;
    const next = QUESTS[s.questIdx];
    banner(next ? `★ Titipan ${q.n} selesai! +${q.reward} koin → ${next.title}`
      : '★ 36 titipan selesai! Fajar sampai ke laut timur!');
    sfx.quest();
    status.textContent = bannerText();
  }
  // Context prompt.
  const vil = nearest(VILLAGERS, 150);
  const parked = s.vehicle === 'foot' ? nearest(PARKED.filter(v => !v.taken), 170) : null;
  s.prompt = parked ? `F naik ${parked.label}`
    : vil ? `E bicara dengan ${vil.name}`
    : s.vehicle !== 'foot' ? 'F turun kendaraan' : 'F naik/turun · E bicara';
}
function bannerText() { return s.banner; }

function draw() {
  drawWorld(ctx, s, W, H);
  if (s.mapOpen) { drawFullMap(ctx, s, W, H); drawHud(ctx, s, W, H); }
  else { drawMinimap(ctx, s, W); drawHud(ctx, s, W, H); }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
draw();
requestAnimationFrame(frame);
status.textContent = `LANGIT MERAH: seret garis fajar ke timur. Distrik ${districtAt(s.px, s.py).name}.`;
