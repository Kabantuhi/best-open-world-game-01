// Four ways to cross the atlas. Each vehicle is parked somewhere real in the
// world (carts by the villages, skiffs at the dock and the lake, gliders on
// the high pads); press F beside one to mount, F again to step off. Speeds,
// terrain rules and HUD names all live here so render/main agree.
import { isWater } from './world-data.js';

export const VEHICLES = [
  { id: 'foot',   name: 'Jalan Kaki',      en: 'On foot',     speed: 265, sprint: 400, icon: '►' },
  { id: 'cart',   name: 'Kereta Kuda',     en: 'Horse cart',  speed: 470, sprint: 560, icon: '►' },
  { id: 'skiff',  name: 'Perahu Layar',    en: 'Sail skiff',  speed: 430, sprint: 540, icon: '►' },
  { id: 'glider', name: 'Glider Sayap Merah', en: 'Red glider', speed: 640, sprint: 760, icon: '►' },
];
export const vehicleById = id => VEHICLES.find(v => v.id === id);

// Parked vehicles waiting in the world. Glider pads sit on high landmarks.
export const PARKED = [
  { kind: 'cart',   x: 2140, y: 1820, label: 'Kereta Kuda Sawah' },
  { kind: 'cart',   x: 980,  y: 1900, label: 'Kereta Kuda Bambu' },
  { kind: 'cart',   x: 3560, y: 1660, label: 'Kereta Kuda Pelabuhan' },
  { kind: 'cart',   x: 800,  y: 3060, label: 'Kereta Kuda Gurun' },
  { kind: 'skiff',  x: 4040, y: 1960, label: 'Perahu Layar Dermaga' },
  { kind: 'skiff',  x: 3760, y: 2920, label: 'Perahu Layar Danau' },
  { kind: 'skiff',  x: 640,  y: 1520, label: 'Perahu Kolam Air Terjun' },
  { kind: 'glider', x: 420,  y: 330,  label: 'Glider Menara Beku' },
  { kind: 'glider', x: 4000, y: 470,  label: 'Glider Bibir Kawah' },
  { kind: 'glider', x: 900,  y: 2100, label: 'Glider Panggung Angin' },
  { kind: 'glider', x: 420,  y: 3300, label: 'Glider Menara Gurun' },
  { kind: 'glider', x: 2460, y: 300,  label: 'Glider Menara Jam' },
];

// Can this vehicle enter point (x,y)? Feet and hooves stay dry, sails stay
// wet, and the glider crosses everything while its dawn charge lasts.
export function canEnter(vehicleId, x, y) {
  const wet = isWater(x, y);
  if (vehicleId === 'glider') return true;
  if (vehicleId === 'skiff') return wet;
  return !wet;
}
