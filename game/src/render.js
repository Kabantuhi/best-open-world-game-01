// World rendering: 9 biome districts split by the glowing Red Meridian —
// awakened colour west of the line, sleeping blue dusk east of it — plus
// roads, the red route ribbon, 27 landmarks, villagers, wolves, parked
// vehicles and the player in whichever vehicle they ride. All canvas shapes.
import { DISTRICTS, LANDMARKS, LAKES, ROADS, SHARDS, WOLVES, WORLD, rng } from './world-data.js';
import { VILLAGERS } from './villagers.js';
import { PARKED } from './vehicles.js';
import { QUESTS } from './quests.js';
import { text } from './hud.js';

// Deterministic scenery scatter, 110 pieces per district.
const SCATTER_KINDS = {
  snow: ['snowpine', 'snowpine', 'rock', 'snowman'], pine: ['pine', 'pine', 'tree', 'mushroom'],
  volcano: ['rock', 'lavacrack', 'ashtree', 'rock'], bamboo: ['bamboo', 'bamboo', 'tree', 'rock'],
  rice: ['terrace', 'terrace', 'scarecrow', 'tree'], harbour: ['palm', 'crate', 'rock', 'palm'],
  desert: ['dune', 'cactus', 'dune', 'bones'], ruins: ['pillar', 'pillar', 'rock', 'tree'],
  lake: ['reed', 'lily', 'palm', 'rock'],
};
const SCATTER = DISTRICTS.flatMap((d, di) => {
  const r = rng(777 + di * 131), kinds = SCATTER_KINDS[d.biome];
  return Array.from({ length: 110 }, () => ({
    x: d.x + 60 + r() * (d.w - 120), y: d.y + 60 + r() * (d.h - 120),
    kind: kinds[Math.floor(r() * kinds.length)], s: 0.7 + r() * 0.8, district: d,
  }));
});

export function viewOf(s, W, H) {
  const vw = W / s.zoom, vh = H / s.zoom;
  const x = Math.max(0, Math.min(WORLD.w - vw, s.px - vw / 2));
  const y = Math.max(0, Math.min(WORLD.h - vh, s.py - vh / 2));
  s.view = { x, y, zoom: s.zoom };
  return s.view;
}

export function drawWorld(ctx, s, W, H) {
  const v = viewOf(s, W, H);
  const X = wx => (wx - v.x) * v.zoom, Y = wy => (wy - v.y) * v.zoom, Z = v.zoom;
  const onScreen = (wx, wy, m = 220) =>
    wx > v.x - m && wx < v.x + W / Z + m && wy > v.y - m && wy < v.y + H / Z + m;

  // --- District ground, split by the Meridian ---
  for (const d of DISTRICTS) {
    if (!onScreen(d.x + d.w / 2, d.y + d.h / 2, 900)) continue;
    ctx.fillStyle = d.dusk; ctx.fillRect(X(d.x), Y(d.y), d.w * Z, d.h * Z);
    const litW = Math.max(0, Math.min(d.w, s.meridianX - d.x));
    if (litW > 0) { ctx.fillStyle = d.lit; ctx.fillRect(X(d.x), Y(d.y), litW * Z, d.h * Z); }
    // Chequer mowing / field texture.
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++)
      if ((i + j) % 2 === 0) ctx.fillRect(X(d.x + i * 200), Y(d.y + j * 200), 200 * Z, 200 * Z);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
    ctx.strokeRect(X(d.x), Y(d.y), d.w * Z, d.h * Z);
    text(ctx, `${d.name.toUpperCase()} · ${d.en}`, X(d.x + d.w / 2), Y(d.y + 64),
      23, 'rgba(255,255,255,0.55)', 'center');
  }
  // --- Water ---
  ctx.fillStyle = '#2e9db8'; ctx.fillRect(X(3980), Y(1180), (WORLD.w - 3980) * Z, 1240 * Z);
  ctx.fillStyle = '#57c4d8'; ctx.fillRect(X(3980), Y(1180), 26 * Z, 1240 * Z);
  ctx.fillStyle = '#3aa8c4'; ctx.fillRect(X(240), Y(1380), 520 * Z, 280 * Z);
  for (const l of LAKES) {
    ctx.fillStyle = '#35a8b8';
    ctx.beginPath(); ctx.ellipse(X(l.x), Y(l.y), l.rx * Z, l.ry * Z, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a8e0c8'; ctx.lineWidth = 5 * Z; ctx.stroke();
  }
  // Wave sparkles.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  const wr = rng(42);
  for (let i = 0; i < 90; i++) {
    const wx = 4000 + wr() * 760, wy = 1220 + wr() * 1160;
    if (!onScreen(wx, wy, 60)) continue;
    ctx.beginPath(); ctx.arc(X(wx), Y(wy), (14 + wr() * 16) * Z, 0.2, 2.6); ctx.stroke();
  }
  // --- Roads ---
  for (const road of ROADS) {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 34 * Z; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 3 * Z; ctx.setLineDash([26 * Z, 30 * Z]);
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke();
    ctx.setLineDash([]);
  }
  // --- Scenery scatter ---
  for (const it of SCATTER) if (onScreen(it.x, it.y)) drawScatter(ctx, it, X(it.x), Y(it.y), Z, it.x < s.meridianX);
  // --- Village houses beside every villager ---
  for (const vil of VILLAGERS) {
    if (!onScreen(vil.x, vil.y, 400)) continue;
    drawHouse(ctx, X(vil.x - 120), Y(vil.y - 60), Z, vil.colour);
    drawHouse(ctx, X(vil.x + 110), Y(vil.y + 30), Z * 0.8, '#8a5a3a');
  }
  // --- Dawn shards ---
  for (const sh of SHARDS) {
    if (sh.taken || !onScreen(sh.x, sh.y)) continue;
    const bob = Math.sin(s.t * 3 + sh.x) * 5, cx = X(sh.x), cy = Y(sh.y) + bob * Z;
    ctx.save(); ctx.shadowColor = '#ff2015'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath(); ctx.moveTo(cx, cy - 20 * Z); ctx.lineTo(cx + 13 * Z, cy);
    ctx.lineTo(cx, cy + 20 * Z); ctx.lineTo(cx - 13 * Z, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.moveTo(cx, cy - 10 * Z); ctx.lineTo(cx + 6 * Z, cy);
    ctx.lineTo(cx, cy + 10 * Z); ctx.lineTo(cx - 6 * Z, cy); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // --- Landmarks with name plates ---
  for (const lm of LANDMARKS) if (onScreen(lm.x, lm.y, 420)) drawLandmark(ctx, lm, X(lm.x), Y(lm.y), Z, s);
  // --- Parked vehicles ---
  for (const p of PARKED) {
    if (p.taken || !onScreen(p.x, p.y, 320)) continue;
    drawVehicle(ctx, p.kind, X(p.x), Y(p.y), Z, 0, s.t);
    plate(ctx, `F · ${p.label}`, X(p.x), Y(p.y) + 52 * Z, 13);
  }
  // --- Villagers ---
  for (const vil of VILLAGERS) {
    if (!onScreen(vil.x, vil.y, 320)) continue;
    drawPerson(ctx, X(vil.x), Y(vil.y + Math.sin(s.t * 2 + vil.x) * 4), Z, vil.colour, '#f2c79b');
    plate(ctx, vil.name, X(vil.x), Y(vil.y) - 58 * Z, 14, '#ffe9a8');
  }
  // --- Dusk wolves ---
  for (const w of WOLVES) {
    if (!onScreen(w.x, w.y, 320)) continue;
    drawWolf(ctx, X(w.x), Y(w.y), Z, w.dir, w.x > s.meridianX);
  }
  // --- Route ribbon: player -> errand beacon ---
  const q = QUESTS[s.questIdx];
  const tgt = s.waypoint || (q && q.target);
  if (tgt) drawRoute(ctx, s, X, Y, Z, tgt, q);
  // --- The Red Meridian dawn-line ---
  drawMeridian(ctx, s, X, Y, Z, H);
  // --- Player ---
  drawPlayer(ctx, s, X(s.px), Y(s.py), Z);
  // --- Weather + dusk tint ---
  if (s.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,220,255,0.55)'; ctx.lineWidth = 2;
    const rr = rng(Math.floor(s.t * 12));
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const rx = rr() * W, ry = rr() * H;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 22);
    }
    ctx.stroke();
  }
  if (s.weather === 'mist') {
    ctx.fillStyle = 'rgba(220,230,245,0.20)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(((i * 331 + s.t * 22) % (W + 420)) - 210, 90 + i * 92, 260, 44, 0, 0, 7); ctx.fill();
    }
  }
}

function plate(ctx, s, x, y, size = 13, colour = '#fff') {
  ctx.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
  const w = ctx.measureText(s).width + 16;
  ctx.fillStyle = 'rgba(24,10,18,0.78)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,81,71,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, s, x, y + 1, size, colour, 'center');
}

function drawMeridian(ctx, s, X, Y, Z, H) {
  const mx = X(s.meridianX);
  if (mx < -220 || mx > 1500) return;
  const grad = ctx.createLinearGradient(mx - 130 * Z, 0, mx + 130 * Z, 0);
  grad.addColorStop(0, 'rgba(255,90,40,0)');
  grad.addColorStop(0.5, 'rgba(255,60,35,0.42)');
  grad.addColorStop(1, 'rgba(255,60,35,0)');
  ctx.fillStyle = grad; ctx.fillRect(mx - 130 * Z, 0, 260 * Z, H);
  ctx.save(); ctx.shadowColor = '#ff2015'; ctx.shadowBlur = 22;
  ctx.strokeStyle = '#ff2015'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, H); ctx.stroke();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, H); ctx.stroke(); ctx.restore();
  // Sun disc riding the line at the player's height + labels.
  const sy = Y(s.py);
  ctx.save(); ctx.shadowColor = '#ffb340'; ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffb340'; ctx.beginPath(); ctx.arc(mx, sy, 30 * Z + 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a26'; ctx.beginPath(); ctx.arc(mx, sy, 19 * Z + 5, 0, 7); ctx.fill(); ctx.restore();
  for (let wy = 300; wy < WORLD.h; wy += 600) {
    const ly = Y(wy);
    if (ly > 60 && ly < H - 70) plate(ctx, '★ GARIS MERAH · fajar →', mx, ly, 14, '#ffd9d4');
  }
  plate(ctx, '★ SUDAH BANGUN', mx - 170 * Z - 40, 452, 13, '#ffe9a8');
  plate(ctx, '● SENJA BIRU', mx + 170 * Z + 40, 452, 13, '#a8c8ff');
}

function drawRoute(ctx, s, X, Y, Z, tgt, q) {
  const ax = X(s.px), ay = Y(s.py), bx = X(tgt.x), by = Y(tgt.y);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,32,21,0.85)'; ctx.lineWidth = 11 * Z + 3; ctx.lineCap = 'round';
  ctx.setLineDash([30 * Z + 8, 20 * Z + 6]); ctx.lineDashOffset = -s.t * 90;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = '#ffe600'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.setLineDash([]);
  // Beacon chain dots along the way.
  const dist = Math.hypot(tgt.x - s.px, tgt.y - s.py);
  for (let d = 220; d < dist; d += 220) {
    const f = d / dist;
    ctx.fillStyle = '#ffe600';
    ctx.beginPath(); ctx.arc(ax + (bx - ax) * f, ay + (by - ay) * f, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff2015'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Target pillar of light + pulsing ring + label.
  if (bx > -160 && bx < 1440 && by > -160 && by < 880) {
    const pulse = 1 + Math.sin(s.t * 4) * 0.15;
    ctx.fillStyle = 'rgba(255,230,0,0.30)';
    ctx.fillRect(bx - 16 * Z, by - 300 * Z, 32 * Z, 300 * Z);
    ctx.strokeStyle = '#ffe600'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(bx, by, 78 * Z * pulse, 34 * Z * pulse, 0, 0, 7); ctx.stroke();
    plate(ctx, q ? `◎ ${q.target.name}` : '◎ Penanda', bx, by - 120 * Z, 16, '#ffe600');
  }
  ctx.restore();
}

function drawScatter(ctx, it, x, y, Z, lit) {
  const u = Z * it.s, dim = lit ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha = dim;
  switch (it.kind) {
    case 'pine': case 'snowpine': case 'ashtree': {
      ctx.fillStyle = '#5a3d26'; ctx.fillRect(x - 4 * u, y, 8 * u, 22 * u);
      ctx.fillStyle = it.kind === 'snowpine' ? '#dfeaf5' : it.kind === 'ashtree' ? '#4a3a34' : '#1f5c33';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(x, y - (58 - i * 16) * u);
        ctx.lineTo(x + (30 - i * 7) * u, y + (8 - i * 15) * u);
        ctx.lineTo(x - (30 - i * 7) * u, y + (8 - i * 15) * u); ctx.closePath(); ctx.fill();
      } break; }
    case 'tree': case 'bamboo': {
      if (it.kind === 'bamboo') {
        ctx.strokeStyle = '#2e8c4a'; ctx.lineWidth = 6 * u;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(x + i * 13 * u, y + 26 * u);
          ctx.lineTo(x + i * 16 * u, y - 62 * u); ctx.stroke();
        }
        ctx.fillStyle = '#57b86a';
        ctx.beginPath(); ctx.ellipse(x, y - 66 * u, 44 * u, 18 * u, 0, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = '#5a3d26'; ctx.fillRect(x - 5 * u, y, 10 * u, 26 * u);
        ctx.fillStyle = '#2e7d46';
        for (const [ox, oy, r] of [[0, -34, 34], [-24, -14, 24], [24, -14, 24]]) {
          ctx.beginPath(); ctx.arc(x + ox * u, y + oy * u, r * u, 0, 7); ctx.fill();
        }
        ctx.fillStyle = '#ff5147';
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + (i * 17 - 32) * u, y - (18 + (i % 3) * 14) * u, 4.5 * u, 0, 7); ctx.fill(); }
      } break; }
    case 'palm': {
      ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 7 * u;
      ctx.beginPath(); ctx.moveTo(x, y + 24 * u); ctx.quadraticCurveTo(x + 8 * u, y - 20 * u, x + 20 * u, y - 44 * u); ctx.stroke();
      ctx.strokeStyle = '#2e9d5c'; ctx.lineWidth = 6 * u;
      for (let i = 0; i < 5; i++) {
        const a = -2.6 + i * 0.65;
        ctx.beginPath(); ctx.moveTo(x + 20 * u, y - 44 * u);
        ctx.quadraticCurveTo(x + (20 + Math.cos(a) * 34) * u, y + (-44 + Math.sin(a) * 22) * u,
          x + (20 + Math.cos(a) * 52) * u, y + (-30 + Math.sin(a) * 30) * u); ctx.stroke();
      } break; }
    case 'cactus': {
      ctx.fillStyle = '#2e8c5c';
      ctx.beginPath(); ctx.roundRect(x - 9 * u, y - 48 * u, 18 * u, 66 * u, 9 * u); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x + 12 * u, y - 34 * u, 12 * u, 30 * u, 6 * u); ctx.fill();
      ctx.fillStyle = '#ff8ab0'; ctx.beginPath(); ctx.arc(x, y - 52 * u, 7 * u, 0, 7); ctx.fill();
      break; }
    case 'terrace': case 'dune': {
      ctx.strokeStyle = it.kind === 'terrace' ? 'rgba(200,232,106,0.9)' : 'rgba(189,127,54,0.8)';
      ctx.lineWidth = 6 * u;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath(); ctx.ellipse(x, y, i * 34 * u, i * 15 * u, 0, 0.15, Math.PI - 0.15); ctx.stroke();
      } break; }
    case 'pillar': {
      ctx.fillStyle = '#b8b09a'; ctx.fillRect(x - 11 * u, y - 56 * u, 22 * u, 78 * u);
      ctx.fillStyle = '#8f8872'; ctx.fillRect(x - 16 * u, y - 64 * u, 32 * u, 10 * u);
      ctx.fillRect(x - 16 * u, y + 18 * u, 32 * u, 10 * u);
      break; }
    case 'lavacrack': {
      ctx.strokeStyle = '#ff5a26'; ctx.lineWidth = 5 * u;
      ctx.beginPath(); ctx.moveTo(x - 40 * u, y); ctx.lineTo(x - 10 * u, y - 12 * u);
      ctx.lineTo(x + 16 * u, y + 6 * u); ctx.lineTo(x + 44 * u, y - 8 * u); ctx.stroke();
      break; }
    case 'reed': case 'lily': {
      ctx.strokeStyle = '#2e8c6a'; ctx.lineWidth = 4 * u;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 10 * u, y + 14 * u);
        ctx.lineTo(x + i * 13 * u, y - 34 * u); ctx.stroke();
      }
      ctx.fillStyle = '#57b86a';
      ctx.beginPath(); ctx.ellipse(x + 26 * u, y + 10 * u, 20 * u, 8 * u, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff8ab0'; ctx.beginPath(); ctx.arc(x + 26 * u, y + 4 * u, 6 * u, 0, 7); ctx.fill();
      break; }
    case 'snowman': {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y + 8 * u, 20 * u, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 22 * u, 13 * u, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff7a26';
      ctx.beginPath(); ctx.moveTo(x, y - 22 * u); ctx.lineTo(x + 18 * u, y - 18 * u); ctx.lineTo(x, y - 16 * u); ctx.fill();
      break; }
    case 'crate': {
      ctx.fillStyle = '#a8763e'; ctx.fillRect(x - 20 * u, y - 20 * u, 40 * u, 40 * u);
      ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 4 * u; ctx.strokeRect(x - 20 * u, y - 20 * u, 40 * u, 40 * u);
      ctx.beginPath(); ctx.moveTo(x - 20 * u, y - 20 * u); ctx.lineTo(x + 20 * u, y + 20 * u); ctx.stroke();
      break; }
    case 'mushroom': {
      ctx.fillStyle = '#f2e3c8'; ctx.fillRect(x - 6 * u, y - 8 * u, 12 * u, 22 * u);
      ctx.fillStyle = '#e33'; ctx.beginPath(); ctx.arc(x, y - 8 * u, 22 * u, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff';
      for (const ox of [-11, 0, 11]) { ctx.beginPath(); ctx.arc(x + ox * u, y - 18 * u, 3.5 * u, 0, 7); ctx.fill(); }
      break; }
    case 'scarecrow': {
      ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 6 * u;
      ctx.beginPath(); ctx.moveTo(x, y + 26 * u); ctx.lineTo(x, y - 30 * u);
      ctx.moveTo(x - 30 * u, y - 14 * u); ctx.lineTo(x + 30 * u, y - 14 * u); ctx.stroke();
      ctx.fillStyle = '#e8c95a'; ctx.beginPath(); ctx.arc(x, y - 42 * u, 13 * u, 0, 7); ctx.fill();
      break; }
    case 'bones': {
      ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 6 * u;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(x + (i - 1) * 24 * u, y + 14 * u, 20 * u, Math.PI, 0); ctx.stroke();
      } break; }
    default: { // rock
      ctx.fillStyle = '#8d929e';
      ctx.beginPath(); ctx.moveTo(x - 30 * u, y + 16 * u); ctx.lineTo(x - 12 * u, y - 22 * u);
      ctx.lineTo(x + 16 * u, y - 28 * u); ctx.lineTo(x + 32 * u, y + 16 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(x - 12 * u, y - 22 * u); ctx.lineTo(x + 16 * u, y - 28 * u);
      ctx.lineTo(x + 8 * u, y - 2 * u); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawHouse(ctx, x, y, Z, roof) {
  const u = Z;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 44 * u, 62 * u, 15 * u, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2e3c8'; ctx.fillRect(x - 52 * u, y - 6 * u, 104 * u, 52 * u);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 64 * u, y - 4 * u); ctx.lineTo(x, y - 58 * u);
  ctx.lineTo(x + 64 * u, y - 4 * u); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a22'; ctx.fillRect(x - 13 * u, y + 12 * u, 26 * u, 34 * u);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 42 * u, y + 10 * u, 18 * u, 18 * u);
  ctx.fillRect(x + 24 * u, y + 10 * u, 18 * u, 18 * u);
}

const LM_ICON = { tower: '★', bridge: '★', shrine: '★', tree: '★', house: '★', stones: '★',
  crater: '★', gate: '★', falls: '★', stage: '★', barn: '★', terrace: '★', well: '★',
  lighthouse: '★', dock: '►', market: '★', oasis: '★', tomb: '★', temple: '★',
  library: '★', isle: '★' };

function drawLandmark(ctx, lm, x, y, Z, s) {
  const u = Z;
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.beginPath(); ctx.ellipse(x, y + 52 * u, 86 * u, 20 * u, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y);
  if (lm.kind === 'crater') {
    ctx.fillStyle = '#453029';
    ctx.beginPath(); ctx.moveTo(-150 * u, 50 * u); ctx.lineTo(-40 * u, -90 * u);
    ctx.lineTo(40 * u, -90 * u); ctx.lineTo(150 * u, 50 * u); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.shadowColor = '#ff5a26'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#ff5a26'; ctx.beginPath(); ctx.ellipse(0, -88 * u, 42 * u, 15 * u, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb340'; ctx.beginPath(); ctx.ellipse(0, -88 * u, 24 * u, 8 * u, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((i - 1) * 26 * u, (-130 - i * 26) * u, (17 + i * 6) * u, 0, 7); ctx.fill(); }
  } else if (lm.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff' : '#e8232a';
      const wTop = (30 - i * 3) * u, wBot = (33 - i * 3) * u, yy = (44 - i * 34) * u;
      ctx.beginPath(); ctx.moveTo(-wBot, yy); ctx.lineTo(-wTop, yy - 34 * u);
      ctx.lineTo(wTop, yy - 34 * u); ctx.lineTo(wBot, yy); ctx.closePath(); ctx.fill();
    }
    ctx.save(); ctx.shadowColor = '#ffe600'; ctx.shadowBlur = 34;
    ctx.fillStyle = '#ffe600'; ctx.beginPath(); ctx.arc(0, -140 * u, 15 * u, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,230,0,0.28)';
    ctx.beginPath(); ctx.moveTo(0, -140 * u); ctx.lineTo(-230 * u, -190 * u); ctx.lineTo(-230 * u, -96 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#333'; ctx.fillRect(-20 * u, -162 * u, 40 * u, 10 * u);
  } else if (lm.kind === 'tower') {
    ctx.fillStyle = '#c9c2ae'; ctx.fillRect(-30 * u, -120 * u, 60 * u, 168 * u);
    ctx.fillStyle = '#e8232a';
    ctx.beginPath(); ctx.moveTo(-44 * u, -118 * u); ctx.lineTo(0, -172 * u); ctx.lineTo(44 * u, -118 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-11 * u, -96 * u, 22 * u, 30 * u);
    ctx.fillStyle = '#6e4a22'; ctx.fillRect(-13 * u, 8 * u, 26 * u, 40 * u);
    if (lm.high) { ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.moveTo(0, -172 * u); ctx.lineTo(46 * u, -158 * u); ctx.lineTo(0, -144 * u); ctx.fill(); }
  } else if (lm.kind === 'gate') {
    ctx.fillStyle = '#c22';
    ctx.fillRect(-72 * u, -96 * u, 18 * u, 146 * u); ctx.fillRect(54 * u, -96 * u, 18 * u, 146 * u);
    ctx.fillRect(-96 * u, -122 * u, 192 * u, 20 * u); ctx.fillRect(-80 * u, -76 * u, 160 * u, 14 * u);
  } else if (lm.kind === 'falls') {
    ctx.fillStyle = '#6e7d8c';
    ctx.beginPath(); ctx.moveTo(-90 * u, 50 * u); ctx.lineTo(-50 * u, -110 * u);
    ctx.lineTo(60 * u, -110 * u); ctx.lineTo(96 * u, 50 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7fd4f2'; ctx.fillRect(-24 * u, -106 * u, 48 * u, 152 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) ctx.fillRect((-16 + i * 10) * u, -100 * u, 4 * u, 140 * u);
    ctx.beginPath(); ctx.ellipse(0, 52 * u, 74 * u, 16 * u, 0, 0, 7); ctx.fill();
  } else if (lm.kind === 'bridge') {
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 20 * u;
    ctx.beginPath(); ctx.arc(0, 66 * u, 104 * u, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.strokeStyle = '#c22'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.arc(0, 52 * u, 104 * u, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.fillStyle = '#8a5a3a';
    for (const ox of [-96, -48, 0, 48, 96]) ctx.fillRect((ox - 5) * u, (-6 - Math.abs(ox) * -0.28) * u, 10 * u, 58 * u);
  } else if (lm.kind === 'tree') {
    ctx.fillStyle = '#5a3d26'; ctx.fillRect(-13 * u, -30 * u, 26 * u, 82 * u);
    ctx.fillStyle = '#1f5c33';
    for (const [ox, oy, r] of [[0, -96, 66], [-52, -56, 44], [52, -56, 44], [0, -48, 48]]) {
      ctx.beginPath(); ctx.arc(ox * u, oy * u, r * u, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ff5147';
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(((i * 37) % 110 - 55) * u, (-110 + (i * 23) % 80) * u, 6 * u, 0, 7); ctx.fill(); }
  } else if (lm.kind === 'oasis' || lm.kind === 'isle') {
    ctx.fillStyle = '#35a8b8'; ctx.beginPath(); ctx.ellipse(0, 16 * u, 104 * u, 42 * u, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7ac74f'; ctx.beginPath(); ctx.ellipse(0, 2 * u, 62 * u, 26 * u, 0, 0, 7); ctx.fill();
    drawScatter(ctx, { kind: 'palm', s: 1.5 }, -26 * u, -6 * u, u, true);
    drawScatter(ctx, { kind: 'palm', s: 1.2 }, 34 * u, 2 * u, u, true);
    if (lm.kind === 'isle') text(ctx, '★', 66 * u, 34 * u, 30 * u + 8, '#fff', 'center');
  } else if (lm.kind === 'dock') {
    ctx.fillStyle = '#8a5a3a';
    for (let i = 0; i < 6; i++) ctx.fillRect((i * 30 - 20) * u, -14 * u, 26 * u, 62 * u);
    ctx.fillStyle = '#6e4a22'; ctx.fillRect(-30 * u, -22 * u, 196 * u, 12 * u);
    drawVehicle(ctx, 'skiff', 96 * u, 66 * u, u, 0, s.t);
  } else {
    // Temples, shrines, barns, markets, libraries, tombs, wells, stages, stones.
    const roof = { shrine: '#e8232a', barn: '#b33', market: '#e80', temple: '#c9a227',
      library: '#537', tomb: '#8a6f4a', stage: '#2e8c4a', well: '#38606e', stones: '#8d929e', house: '#8a5a3a' }[lm.kind] || '#b33';
    if (lm.kind === 'stones') {
      ctx.fillStyle = '#8d929e';
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2;
        ctx.save(); ctx.translate(Math.cos(a) * 72 * u, Math.sin(a) * 34 * u); ctx.rotate(a * 0.14);
        ctx.fillRect(-13 * u, -52 * u, 26 * u, 66 * u); ctx.restore();
      }
    } else if (lm.kind === 'well') {
      ctx.fillStyle = '#8d929e'; ctx.beginPath(); ctx.ellipse(0, 22 * u, 56 * u, 26 * u, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1d3a5c'; ctx.beginPath(); ctx.ellipse(0, 18 * u, 40 * u, 17 * u, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(((i * 29) % 64 - 32) * u, (12 + (i * 7) % 12) * u, 3 * u, 0, 7); ctx.fill(); }
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(-58 * u, -38 * u); ctx.lineTo(0, -84 * u); ctx.lineTo(58 * u, -38 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e4a22'; ctx.fillRect(-52 * u, -38 * u, 9 * u, 58 * u); ctx.fillRect(43 * u, -38 * u, 9 * u, 58 * u);
    } else {
      ctx.fillStyle = '#f2e3c8'; ctx.fillRect(-72 * u, -34 * u, 144 * u, 84 * u);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let i = 0; i < 4; i++) ctx.fillRect((-60 + i * 34) * u, -34 * u, 10 * u, 84 * u);
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(-90 * u, -32 * u); ctx.lineTo(0, -102 * u); ctx.lineTo(90 * u, -32 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e4a22'; ctx.fillRect(-16 * u, 2 * u, 32 * u, 48 * u);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(-56 * u, -8 * u, 24 * u, 24 * u); ctx.fillRect(32 * u, -8 * u, 24 * u, 24 * u);
      if (lm.kind === 'market') {
        ctx.fillStyle = '#e8232a';
        for (let i = 0; i < 4; i++) ctx.fillRect((-84 + i * 44) * u, 34 * u, 38 * u, 12 * u);
      }
    }
  }
  ctx.restore();
  plate(ctx, `${LM_ICON[lm.kind] || '◎'} ${lm.name}`, x, y + 84 * Z, 15, '#fff');
  if (lm.high) plate(ctx, '► titik glider · F', x, y - 196 * Z, 12.5, '#ffd9d4');
}

export function drawPerson(ctx, x, y, Z, cloak, skin, flip = 1) {
  const u = Z;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 30 * u, 22 * u, 7 * u, 0, 0, 7); ctx.fill();
  ctx.fillStyle = cloak;
  ctx.beginPath(); ctx.moveTo(x, y - 26 * u);
  ctx.quadraticCurveTo(x + 24 * u * flip, y + 6 * u, x + 18 * u, y + 30 * u);
  ctx.lineTo(x - 18 * u, y + 30 * u);
  ctx.quadraticCurveTo(x - 24 * u * flip, y + 6 * u, x, y - 26 * u); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 38 * u, 15 * u, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c95a'; // straw hat
  ctx.beginPath(); ctx.ellipse(x, y - 48 * u, 25 * u, 8 * u, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 48 * u, 13 * u, Math.PI, 0); ctx.fill();
}

function drawWolf(ctx, x, y, Z, dir, awake) {
  const u = Z;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 20 * u, 34 * u, 8 * u, 0, 0, 7); ctx.fill();
  ctx.fillStyle = awake ? '#3c4454' : '#7d8798';
  ctx.beginPath(); ctx.ellipse(0, 0, 36 * u, 17 * u, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(38 * u, -10 * u, 14 * u, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(46 * u, -8 * u); ctx.lineTo(64 * u, -2 * u); ctx.lineTo(46 * u, 4 * u); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28 * u, -20 * u); ctx.lineTo(34 * u, -36 * u); ctx.lineTo(42 * u, -20 * u); ctx.fill();
  ctx.strokeStyle = awake ? '#3c4454' : '#7d8798'; ctx.lineWidth = 8 * u;
  ctx.beginPath(); ctx.moveTo(-34 * u, -6 * u); ctx.quadraticCurveTo(-56 * u, -18 * u, -60 * u, 4 * u); ctx.stroke();
  ctx.lineWidth = 7 * u;
  for (const ox of [-24, -10, 16, 28]) {
    ctx.beginPath(); ctx.moveTo(ox * u, 12 * u); ctx.lineTo(ox * u, 30 * u); ctx.stroke();
  }
  ctx.fillStyle = awake ? '#ff3b30' : '#222';
  ctx.beginPath(); ctx.arc(42 * u, -13 * u, 3.4 * u, 0, 7); ctx.fill();
  ctx.restore();
  if (awake) plate(ctx, ' serigala senja', x, y - 52 * Z, 11.5, '#a8c8ff');
}

export function drawVehicle(ctx, kind, x, y, Z, dir = 1, t = 0) {
  const u = Z, flip = dir < 0 ? -1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  if (kind === 'cart') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 34 * u, 86 * u, 13 * u, 0, 0, 7); ctx.fill();
    // Horse.
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath(); ctx.ellipse(58 * u, -6 * u, 40 * u, 19 * u, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(92 * u, -22 * u); ctx.rotate(0.6);
    ctx.fillRect(-9 * u, -34 * u, 18 * u, 42 * u); ctx.restore();
    ctx.beginPath(); ctx.ellipse(112 * u, -38 * u, 17 * u, 10 * u, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3d26';
    ctx.beginPath(); ctx.moveTo(84 * u, -48 * u); ctx.lineTo(96 * u, -14 * u); ctx.lineTo(78 * u, -18 * u); ctx.fill();
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 8 * u;
    for (const ox of [34, 48, 72, 86]) {
      ctx.beginPath(); ctx.moveTo(ox * u, 8 * u); ctx.lineTo((ox + Math.sin(t * 9 + ox) * 7) * u, 34 * u); ctx.stroke();
    }
    ctx.strokeStyle = '#5a3d26'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.moveTo(20 * u, -14 * u); ctx.quadraticCurveTo(2 * u, 4 * u, 8 * u, 26 * u); ctx.stroke();
    // Shafts + cart with red canopy and rice sacks.
    ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.moveTo(24 * u, 2 * u); ctx.lineTo(-34 * u, 8 * u); ctx.stroke();
    ctx.fillStyle = '#a8763e'; ctx.fillRect(-104 * u, -22 * u, 76 * u, 40 * u);
    ctx.fillStyle = '#e8232a';
    ctx.beginPath(); ctx.arc(-66 * u, -20 * u, 42 * u, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f2e3c8';
    ctx.beginPath(); ctx.ellipse(-84 * u, -16 * u, 15 * u, 11 * u, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-52 * u, -14 * u, 13 * u, 10 * u, 0, 0, 7); ctx.fill();
    for (const ox of [-92, -42]) {
      ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 7 * u;
      ctx.beginPath(); ctx.arc(ox * u, 26 * u, 19 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo((ox - 19) * u, 26 * u); ctx.lineTo((ox + 19) * u, 26 * u);
      ctx.moveTo(ox * u, 7 * u); ctx.lineTo(ox * u, 45 * u); ctx.stroke();
    }
  } else if (kind === 'skiff') {
    const bob = Math.sin(t * 2.2) * 4 * u;
    ctx.translate(0, bob);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.ellipse(0, 34 * u, 92 * u, 15 * u, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath(); ctx.moveTo(-86 * u, 6 * u); ctx.lineTo(86 * u, 6 * u);
    ctx.lineTo(58 * u, 38 * u); ctx.lineTo(-58 * u, 38 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8232a'; ctx.fillRect(-86 * u, -2 * u, 172 * u, 10 * u);
    ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.moveTo(0, 4 * u); ctx.lineTo(0, -128 * u); ctx.stroke();
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath(); ctx.moveTo(6 * u, -124 * u); ctx.quadraticCurveTo(72 * u, -70 * u, 8 * u, -16 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8232a';
    ctx.beginPath(); ctx.moveTo(-6 * u, -112 * u); ctx.quadraticCurveTo(-52 * u, -66 * u, -8 * u, -18 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath(); ctx.moveTo(0, -128 * u); ctx.lineTo(40 * u, -118 * u); ctx.lineTo(0, -106 * u); ctx.fill();
    ctx.fillStyle = '#ffe600'; ctx.beginPath(); ctx.arc(66 * u, -8 * u, 8 * u, 0, 7); ctx.fill();
  } else if (kind === 'glider') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 118 * u, 74 * u, 14 * u, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8232a';
    ctx.beginPath(); ctx.moveTo(-118 * u, -34 * u); ctx.quadraticCurveTo(0, -78 * u, 118 * u, -34 * u);
    ctx.quadraticCurveTo(0, 8 * u, -118 * u, -34 * u); ctx.fill();
    ctx.fillStyle = '#ffb340';
    ctx.beginPath(); ctx.moveTo(-118 * u, -34 * u); ctx.quadraticCurveTo(0, -58 * u, 118 * u, -34 * u);
    ctx.quadraticCurveTo(0, -26 * u, -118 * u, -34 * u); ctx.fill();
    ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 5 * u;
    for (const ox of [-70, 0, 70]) {
      ctx.beginPath(); ctx.moveTo(ox * u, -40 * u); ctx.lineTo(0, 22 * u); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPlayer(ctx, s, x, y, Z) {
  const flip = Math.cos(s.faceAngle) < 0 ? -1 : 1;
  if (s.vehicle === 'foot') {
    drawPerson(ctx, x, y, Z * 1.15, '#e8232a', '#f2c79b', flip);
    // Dawn lantern in hand.
    ctx.save(); ctx.shadowColor = '#ffb340'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffb340';
    ctx.beginPath(); ctx.arc(x + 34 * Z * flip, y + 6 * Z, 11 * Z, 0, 7); ctx.fill(); ctx.restore();
    plate(ctx, '▲ KAMU · pembawa fajar', x, y - 86 * Z, 14, '#ffd9d4');
  } else {
    drawVehicle(ctx, s.vehicle, x, y, Z * (s.vehicle === 'glider' ? 1.5 : 1.12), flip, s.t);
    const lift = s.vehicle === 'glider' ? -6 : s.vehicle === 'skiff' ? -16 : -52;
    drawPerson(ctx, x + (s.vehicle === 'cart' ? -66 * Z * flip : 0), y + lift * Z, Z * 0.95, '#e8232a', '#f2c79b', flip);
    const names = { cart: '► KAMU · Kereta Kuda', skiff: '► KAMU · Perahu Layar', glider: '► KAMU · Glider Sayap Merah' };
    plate(ctx, names[s.vehicle], x, y - (s.vehicle === 'glider' ? 128 : 118) * Z, 14, '#ffd9d4');
  }
}
