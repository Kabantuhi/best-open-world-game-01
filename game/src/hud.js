// The HUD that must read in every screenshot: title banner, quest tracker,
// compass, dawn/stamina/health bars, shard + coin counts, vehicle plate,
// controls line and the scale footer with the real counts from the data.
import { DISTRICTS, LANDMARKS, SHARDS, TITLE, SUBTITLE, districtAt } from './world-data.js';
import { QUESTS } from './quests.js';
import { VILLAGERS } from './villagers.js';
import { VEHICLES, vehicleById } from './vehicles.js';
import { soundOn } from './audio.js';

export const FONT = '"Segoe UI", system-ui, sans-serif';
export function panel(ctx, x, y, w, h, r = 12) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(24,10,18,0.82)'; ctx.fill();
  ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 2; ctx.stroke();
}
export function text(ctx, s, x, y, size = 16, colour = '#fff', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(s, x + 1.5, y + 1.5);
  ctx.fillStyle = colour; ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, frac, colour, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x, y, w * Math.min(1, frac), 13, 6); ctx.fill(); }
  text(ctx, label, x + 6, y + 7, 10.5, '#fff');
}

export function drawHud(ctx, s, W, H) {
  const d = districtAt(s.px, s.py);
  const quest = QUESTS[s.questIdx];
  // Title banner, top-left.
  panel(ctx, 12, 10, 470, 66);
  text(ctx, `★ ${TITLE}`, 26, 32, 27, '#ff5147');
  text(ctx, `${SUBTITLE} · ${d.name}`, 26, 58, 15, '#ffd9d4');
  // Clock + weather + sound, top-centre.
  const hh = String(Math.floor(s.clock / 60) % 24).padStart(2, '0');
  const mm = String(Math.floor(s.clock % 60)).padStart(2, '0');
  panel(ctx, W / 2 - 150, 10, 300, 40);
  const wx = { clear: '★ Cerah', rain: ' Hujan', mist: ' Kabut' }[s.weather];
  text(ctx, ` ${hh}:${mm}   ${wx}   ${soundOn ? 'suara:nyala' : 'suara:mati'}`, W / 2, 31, 17, '#fff', 'center');
  // Compass under the clock.
  const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  const facing = dirs[Math.round(((s.faceAngle * 180 / Math.PI) + 90 + 360) % 360 / 45) % 8];
  panel(ctx, W / 2 - 175, 56, 350, 30);
  text(ctx, `Kompas ◆ ${facing} ◆ · U utara · T timur · S selatan · B barat`, W / 2, 72, 12.5, '#ffb3ab', 'center');
  // Quest tracker, left.
  panel(ctx, 12, 86, 330, 118);
  if (quest) {
    const dist = Math.round(Math.hypot(quest.target.x - s.px, quest.target.y - s.py) / 10);
    text(ctx, `► TITIPAN ${quest.n}/36`, 24, 104, 14, '#ff8a80');
    text(ctx, quest.title, 24, 126, 20, '#fff');
    text(ctx, `→ ${quest.target.name}`, 24, 150, 15, '#ffd9d4');
    text(ctx, `${dist} m · hadiah ${quest.reward} koin · dari ${quest.giver.name}`,
      24, 172, 14, '#ffe9a8');
    text(ctx, quest.story, 24, 192, 12.5, '#cfd8ff', 'left', 500);
  } else {
    text(ctx, '★ ATLAS SELESAI!', 24, 112, 20, '#ffe9a8');
    text(ctx, 'Fajar sudah sampai ke laut timur.', 24, 140, 15, '#fff');
    text(ctx, 'Jelajahi bebas, kumpulkan sisa keping.', 24, 164, 14, '#cfd8ff');
  }
  // Bars + counts, bottom-left.
  panel(ctx, 12, H - 158, 330, 104);
  bar(ctx, 24, H - 146, 220, s.dawn / 100, '#ff3b30', `MUATAN FAJAR ${Math.round(s.dawn)}`);
  bar(ctx, 24, H - 126, 220, s.stamina / 100, '#ffb340', `STAMINA ${Math.round(s.stamina)}`);
  bar(ctx, 24, H - 106, 220, s.health / 100, '#4ade80', `NYAWA ${Math.round(s.health)}`);
  text(ctx, `◆ ${s.shardsGot}/${SHARDS.length}`, 258, H - 139, 17, '#ff5147');
  text(ctx, `● ${s.coins}`, 258, H - 119, 16, '#ffe9a8');
  const v = vehicleById(s.vehicle);
  text(ctx, `${v.icon} ${v.name}`, 24, H - 80, 17, '#fff');
  text(ctx, s.prompt || 'F naik/turun · E bicara', 24, H - 62, 13, '#ffd9d4');
  // Controls line + scale footer, bottom strip.
  ctx.fillStyle = 'rgba(24,10,18,0.88)'; ctx.fillRect(0, H - 46, W, 46);
  ctx.fillStyle = '#ff3b30'; ctx.fillRect(0, H - 46, W, 2);
  text(ctx, 'WASD jalan · Shift lari · E bicara · F kendaraan · M peta atlas · T cuaca · N suara · Klik = penanda',
    14, H - 32, 14.5, '#fff');
  text(ctx, `${DISTRICTS.length} distrik · ${LANDMARKS.length} landmark · ${QUESTS.length} titipan · ` +
    `${VILLAGERS.length} warga · ${SHARDS.length} keping fajar · ${VEHICLES.length} cara menyeberang · dunia 4800×3600`,
    14, H - 13, 14.5, '#ffb3ab');
  text(ctx, s.eastOfLine ? '● Di timur garis: senja biru, serigala bangun!'
    : '★ Di barat garis: distrik sudah bangun!',
    W - 14, H - 32, 14.5, s.eastOfLine ? '#a8c8ff' : '#ffe9a8', 'right');
  // Centre banner (quest complete / district awakened).
  if (s.banner && s.bannerT > 0) {
    panel(ctx, W / 2 - 320, 96, 640, 54);
    text(ctx, s.banner, W / 2, 124, 22, '#ffe9a8', 'center');
  }
  // Dialogue box.
  if (s.dialogue) {
    panel(ctx, 356, H - 196, 640, 92);
    text(ctx, `► ${s.dialogue.name} — ${s.dialogue.role}`, 376, H - 176, 16, '#ff8a80');
    wrap(ctx, s.dialogue.text, 376, H - 148, 600, 19, 24);
    text(ctx, 'E lanjut · jalan untuk tutup', 976, H - 116, 12, '#cfd8ff', 'right', 500);
  }
}
function wrap(ctx, s, x, y, maxW, size, lh) {
  ctx.font = `600 ${size}px ${FONT}`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) {
      text(ctx, line, x, yy, size, '#fff', 'left', 600); line = ''; yy += lh;
    }
    line += w + ' ';
  }
  text(ctx, line.trim(), x, yy, size, '#fff', 'left', 600);
}
