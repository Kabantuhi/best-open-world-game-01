// LANGIT MERAH — Atlas of the Red Meridian: the static world.
// One 4800x3600 top-down continent, 9 districts in a 3x3 atlas grid, 27 named
// landmarks (3 per district), 60 dawn shards and the road net that ties the
// villages together. Everything here is plain data; render.js draws it and
// main.js walks it. No images, no fonts, no network: every shape is canvas.

export const WORLD = { w: 4800, h: 3600 };
export const TITLE = 'LANGIT MERAH';
export const SUBTITLE = 'Atlas of the Red Meridian';

// District grid: col/row in the 3x3 atlas. `lit` is the awakened palette west
// of the Red Meridian; `dusk` is the sleeping blue palette ahead of the line.
export const DISTRICTS = [
  { id: 'snow',    name: 'Puncak Salju',    en: 'Snowfield',     col: 0, row: 0, biome: 'snow',
    lit: '#eef4fb', dusk: '#5d6f96', accent: '#ffffff', deep: '#b9cfe8' },
  { id: 'pine',    name: 'Hutan Pinus',     en: 'Pinewood',      col: 1, row: 0, biome: 'pine',
    lit: '#3e7d4e', dusk: '#27435e', accent: '#2c5f3a', deep: '#1f4a2c' },
  { id: 'volcano', name: 'Abu Gunung Api',  en: 'Volcano Ash',   col: 2, row: 0, biome: 'volcano',
    lit: '#6b4a3f', dusk: '#3c3550', accent: '#ff5a26', deep: '#453029' },
  { id: 'bamboo',  name: 'Rumpun Bambu',    en: 'Bamboo Grove',  col: 0, row: 1, biome: 'bamboo',
    lit: '#57a75a', dusk: '#2e5468', accent: '#8fd07a', deep: '#35703d' },
  { id: 'rice',    name: 'Sawah Bertingkat', en: 'Rice Terraces', col: 1, row: 1, biome: 'rice',
    lit: '#79c25e', dusk: '#38606e', accent: '#c8e86a', deep: '#4c9440' },
  { id: 'harbour', name: 'Pelabuhan Karang', en: 'Harbour Coast', col: 2, row: 1, biome: 'harbour',
    lit: '#e8d29a', dusk: '#7a7a8e', accent: '#2e9db8', deep: '#1d6f8c' },
  { id: 'desert',  name: 'Gurun Pasir',     en: 'Desert Dunes',  col: 0, row: 2, biome: 'desert',
    lit: '#eec27a', dusk: '#8a6f7e', accent: '#d99b4a', deep: '#bd7f36' },
  { id: 'ruins',   name: 'Reruntuhan Kuno', en: 'Sunken Ruins',  col: 1, row: 2, biome: 'ruins',
    lit: '#9a9a7a', dusk: '#4c5570', accent: '#c9b458', deep: '#6e6e52' },
  { id: 'lake',    name: 'Danau Seribu Pulau', en: 'Lake Isles', col: 2, row: 2, biome: 'lake',
    lit: '#5fb8a6', dusk: '#33506e', accent: '#a8e0c8', deep: '#2e7d8c' },
];
for (const d of DISTRICTS) { d.x = d.col * 1600; d.y = d.row * 1200; d.w = 1600; d.h = 1200; }
export const districtAt = (x, y) =>
  DISTRICTS.find(d => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h) || DISTRICTS[4];

// 27 landmarks, 3 per district. kind picks the drawing; high:true = glider pad.
const L = (name, en, district, dx, dy, kind, high = false) => {
  const d = DISTRICTS.find(v => v.id === district);
  return { name, en, district, x: d.x + dx, y: d.y + dy, kind, high };
};
export const LANDMARKS = [
  L('Menara Fajar Beku', 'Frozen Dawn Tower', 'snow', 420, 330, 'tower', true),
  L('Jembatan Es Retak', 'Cracked Ice Bridge', 'snow', 980, 640, 'bridge'),
  L('Kuil Salju Sunyi', 'Silent Snow Shrine', 'snow', 1260, 300, 'shrine'),
  L('Pohon Ibu Pinus', 'Mother Pine', 'pine', 520, 430, 'tree'),
  L('Pondok Penebang', 'Woodcutter Lodge', 'pine', 1040, 760, 'house'),
  L('Lingkaran Batu Lumut', 'Moss Stone Circle', 'pine', 1250, 330, 'stones'),
  L('Kawah Merah Menyala', 'Burning Red Crater', 'volcano', 800, 470, 'crater', true),
  L('Jembatan Lava Kering', 'Dry Lava Bridge', 'volcano', 430, 820, 'bridge'),
  L('Kuil Abu Terakhir', 'Last Ash Shrine', 'volcano', 1220, 850, 'shrine'),
  L('Gerbang Bambu Raksasa', 'Giant Bamboo Gate', 'bamboo', 480, 520, 'gate'),
  L('Air Terjun Sembunyi', 'Hidden Falls', 'bamboo', 1080, 360, 'falls'),
  L('Panggung Angin', 'Wind Stage', 'bamboo', 900, 900, 'stage', true),
  L('Lumbung Padi Merah', 'Red Rice Barn', 'rice', 460, 560, 'barn'),
  L('Teras Cermin Langit', 'Sky Mirror Terrace', 'rice', 1020, 420, 'terrace'),
  L('Sumur Seribu Bintang', 'Thousand Star Well', 'rice', 820, 920, 'well'),
  L('Mercusuar Karang Merah', 'Red Reef Lighthouse', 'harbour', 1240, 420, 'lighthouse'),
  L('Dermaga Perahu Layar', 'Sail Skiff Dock', 'harbour', 620, 700, 'dock'),
  L('Pasar Ikan Pagi', 'Morning Fish Market', 'harbour', 380, 380, 'market'),
  L('Oasis Bulan Sabit', 'Crescent Oasis', 'desert', 640, 560, 'oasis'),
  L('Kubur Raja Pasir', 'Sand King Tomb', 'desert', 1150, 380, 'tomb'),
  L('Menara Angin Gurun', 'Desert Wind Tower', 'desert', 420, 900, 'tower', true),
  L('Kuil Matahari Terbenam', 'Sunset Temple', 'ruins', 560, 480, 'temple'),
  L('Perpustakaan Batu', 'Stone Library', 'ruins', 1080, 720, 'library'),
  L('Menara Jam Retak', 'Cracked Clock Tower', 'ruins', 860, 300, 'tower', true),
  L('Pulau Kura-Kura', 'Turtle Isle', 'lake', 560, 520, 'isle'),
  L('Jembatan Akar Danau', 'Lake Root Bridge', 'lake', 1020, 800, 'bridge'),
  L('Kuil Air Tenang', 'Still Water Shrine', 'lake', 1240, 340, 'shrine'),
];

// Water you can only cross by sail skiff (or over it, by glider).
export const LAKES = [
  { x: 3760, y: 2920, rx: 430, ry: 300 }, { x: 4360, y: 3260, rx: 380, ry: 260 },
  { x: 3460, y: 3340, rx: 260, ry: 190 },
];
export function isWater(x, y) {
  if (x > 3980 && y > 1180 && y < 2420) return true;               // harbour sea
  if (x > 240 && x < 760 && y > 1380 && y < 1660) return true;     // bamboo falls pool
  return LAKES.some(l => ((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 1);
}

// The red road net: village-to-village polylines the route ribbon follows.
export const ROADS = [
  [[420, 330], [900, 520], [2120, 430], [2680, 760], [3620, 700], [3820, 1900]],
  [[480, 1720], [1200, 1800], [2060, 1760], [2820, 1620], [3580, 1580], [3820, 1900]],
  [[640, 2960], [1400, 2900], [2160, 2680], [2940, 2800], [3760, 2920]],
  [[800, 600], [820, 1500], [900, 2400], [860, 3000]],
  [[2400, 600], [2380, 1500], [2400, 2400], [2420, 3000]],
  [[4000, 470], [4000, 1200], [3820, 1900], [3900, 2600], [4360, 3260]],
  [[2060, 1760], [2160, 2680]], [[2820, 1620], [2940, 2800]],
];

// Deterministic scatter so every load (and every screenshot) is identical.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// 60 dawn shards: ringed around landmarks and strung along the roads.
export const SHARDS = (() => {
  const out = [], r = rng(20261224);
  LANDMARKS.forEach((lm, i) => {
    if (i % 2 === 0) out.push({ x: lm.x + 130, y: lm.y - 90, taken: false });
    out.push({ x: lm.x - 150 + r() * 60, y: lm.y + 120, taken: false });
  });
  for (const road of ROADS) for (let i = 0; i < road.length - 1 && out.length < 60; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    out.push({ x: (ax + bx) / 2 + 40, y: (ay + by) / 2 - 40, taken: false });
  }
  return out.slice(0, 60);
})();

// 12 dusk wolves: they hunt east of the Meridian, in the sleeping blue.
export const WOLVES = [
  [2350, 500], [2600, 900], [1050, 420], [700, 800], [3950, 500], [4300, 900],
  [500, 2750], [1000, 3150], [2300, 3050], [2750, 2600], [1200, 2050], [3350, 2050],
].map(([x, y], i) => ({ x, y, homeX: x, homeY: y, phase: i * 1.7, dir: 1 }));
