// Minimap (always on, top-right) and the full atlas map (M). Both draw the
// same truth: 9 districts split by the Red Meridian, 27 landmark dots, the
// red route ribbon to the current errand, villagers, shards and the player.
import { DISTRICTS, LANDMARKS, SHARDS, WORLD, isWater } from './world-data.js';
import { QUESTS } from './quests.js';
import { VILLAGERS } from './villagers.js';
import { panel, text } from './hud.js';

function drawAtlas(ctx, s, x, y, w, h, labels) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const X = wx => x + wx * sx, Y = wy => y + wy * sy;
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.dusk; ctx.fillRect(X(d.x), Y(d.y), d.w * sx, d.h * sy);
    const litW = Math.max(0, Math.min(d.w, s.meridianX - d.x));
    if (litW > 0) { ctx.fillStyle = d.lit; ctx.fillRect(X(d.x), Y(d.y), litW * sx, d.h * sy); }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(X(d.x), Y(d.y), d.w * sx, d.h * sy);
    if (labels) {
      text(ctx, d.name, X(d.x + d.w / 2), Y(d.y) + 17, 16, '#fff', 'center');
      text(ctx, d.en, X(d.x + d.w / 2), Y(d.y) + 35, 11.5, '#ffe9a8', 'center', 500);
    }
  }
  // Sea + lakes.
  ctx.fillStyle = 'rgba(46,157,184,0.85)';
  ctx.fillRect(X(3980), Y(1180), (WORLD.w - 3980) * sx, 1240 * sy);
  for (const [lx, ly] of [[3760, 2920], [4360, 3260], [3460, 3340]]) {
    ctx.beginPath(); ctx.ellipse(X(lx), Y(ly), 300 * sx, 200 * sy, 0, 0, 7); ctx.fill();
  }
  // The Red Meridian itself.
  ctx.strokeStyle = '#ff2015'; ctx.lineWidth = labels ? 5 : 3;
  ctx.shadowColor = '#ff2015'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(X(s.meridianX), y); ctx.lineTo(X(s.meridianX), y + h); ctx.stroke();
  ctx.shadowBlur = 0;
  // Route ribbon to the errand (or the clicked waypoint).
  const q = QUESTS[s.questIdx];
  const tgt = s.waypoint || (q && q.target);
  if (tgt) {
    ctx.strokeStyle = '#ff2015'; ctx.lineWidth = labels ? 5 : 3.5;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -s.t * 40;
    ctx.beginPath(); ctx.moveTo(X(s.px), Y(s.py)); ctx.lineTo(X(tgt.x), Y(tgt.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffe600';
    ctx.beginPath(); ctx.arc(X(tgt.x), Y(tgt.y), labels ? 10 : 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff2015'; ctx.lineWidth = 2.5; ctx.stroke();
    if (labels && q) text(ctx, `◎ ${q.target.name}`, X(tgt.x), Y(tgt.y) - 22, 16, '#ffe600', 'center');
  }
  // Landmarks, villagers, shards.
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(lm.x), Y(lm.y), labels ? 5 : 3, 0, 7); ctx.fill();
    if (labels) text(ctx, lm.name, X(lm.x), Y(lm.y) + 20, 11.5, '#fff', 'center', 600);
  }
  ctx.fillStyle = '#ffd166';
  for (const v of VILLAGERS) { ctx.beginPath(); ctx.arc(X(v.x), Y(v.y), labels ? 5 : 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ff5147';
  for (const sh of SHARDS) if (!sh.taken) ctx.fillRect(X(sh.x) - 2, Y(sh.y) - 2, 4, 4);
  // Player arrow.
  ctx.save(); ctx.translate(X(s.px), Y(s.py)); ctx.rotate(s.faceAngle + Math.PI / 2);
  ctx.fillStyle = '#ff2015'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 9); ctx.lineTo(-8, 9); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  if (labels) text(ctx, '▲ KAMU', X(s.px), Y(s.py) - 24, 14, '#ff5147', 'center');
}

export function drawMinimap(ctx, s, W) {
  const w = 308, h = 232, x = W - w - 12, y = 10;
  panel(ctx, x - 6, y - 6, w + 12, h + 40);
  text(ctx, '★ PETA ATLAS — garis merah = fajar', x + w / 2, y + 12, 13.5, '#ffb3ab', 'center');
  drawAtlas(ctx, s, x, y + 24, w, h - 24, false);
  const q = QUESTS[s.questIdx];
  text(ctx, q ? `◎ ${q.target.name}` : '★ semua titipan selesai',
    x + w / 2, y + h + 22, 13, '#ffe600', 'center');
}

export function drawFullMap(ctx, s, W, H) {
  ctx.fillStyle = 'rgba(10,6,20,0.78)'; ctx.fillRect(0, 0, W, H);
  const w = 770, h = 520, x = 462, y = 118;
  panel(ctx, x - 10, y - 44, w + 20, h + 86);
  text(ctx, '★ ATLAS GARIS MERAH — 9 distrik, 27 landmark, rute titipanmu',
    x + w / 2, y - 22, 19, '#ff5147', 'center');
  drawAtlas(ctx, s, x, y, w, h, true);
  text(ctx, 'Barat garis = sudah bangun ★ · Timur garis = senja biru ● · M tutup peta · Klik dunia = penanda',
    x + w / 2, y + h + 24, 14.5, '#ffd9d4', 'center');
}
export { isWater };
