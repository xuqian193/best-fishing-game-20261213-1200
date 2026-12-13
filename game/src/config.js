// Noonwater — every number in the game lives here:
// 3 spots, 12 species, 6 shop items, one pier-clock day (06:00-18:00).
export const VIEW = { w: 1280, h: 720, hudH: 64, panelX: 952, surfaceY: 252, floorY: 664 };
export const DAY = { startMin: 360, endMin: 1080, castMinutes: 40, goalCoins: 1400 };
export const SPOTS = [
  { id: 'sandflat', name: 'SANDFLAT', key: '1', x0: 268, x1: 500, depth: 'SHALLOW', tint: '#7fe3d2', note: 'small fish, fast bites' },
  { id: 'reef', name: 'CORAL REEF', key: '2', x0: 500, x1: 736, depth: 'MID-WATER', tint: '#2fb9c9', note: 'striped hunters at noon' },
  { id: 'dropoff', name: 'DROP-OFF', key: '3', x0: 736, x1: 940, depth: 'DEEP', tint: '#14708f', note: 'heavy fish, hard fights' },
];
// shape: how render.js draws the species so it reads as itself at a glance.
// hours: [from,to] in clock minutes when it feeds; depth: 0 shallow, 1 deep, 2 either.
export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', shape: 'minnow', spot: 'sandflat', depth: 0, hours: [360, 1080], kg: [0.1, 0.4], price: 14, fight: 0.15, body: '#cfeef2', accent: '#5fb8c9', rarity: 'common' },
  { id: 'sunperch', name: 'Sunperch', shape: 'perch', spot: 'sandflat', depth: 0, hours: [420, 960], kg: [0.4, 1.2], price: 34, fight: 0.3, body: '#ffb340', accent: '#c75b12', rarity: 'common' },
  { id: 'sand-sole', name: 'Sand Sole', shape: 'flatfish', spot: 'sandflat', depth: 1, hours: [360, 720], kg: [0.6, 1.8], price: 48, fight: 0.35, body: '#d9b878', accent: '#8a6a34', rarity: 'common' },
  { id: 'ribbon-eel', name: 'Ribbon Eel', shape: 'eel', spot: 'sandflat', depth: 1, hours: [900, 1080], kg: [0.8, 2.4], price: 86, fight: 0.55, body: '#3f7fd9', accent: '#ffd94d', rarity: 'uncommon' },
  { id: 'coral-grouper', name: 'Coral Grouper', shape: 'grouper', spot: 'reef', depth: 1, hours: [480, 1020], kg: [1.2, 3.6], price: 72, fight: 0.6, body: '#c95f4a', accent: '#7c2d1e', rarity: 'common' },
  { id: 'bannerfish', name: 'Bannerfish', shape: 'banner', spot: 'reef', depth: 0, hours: [540, 900], kg: [0.3, 0.9], price: 58, fight: 0.4, body: '#f4f1e4', accent: '#22252b', rarity: 'uncommon' },
  { id: 'puffer', name: 'Spike Puffer', shape: 'puffer', spot: 'reef', depth: 2, hours: [420, 1080], kg: [0.5, 1.5], price: 66, fight: 0.45, body: '#e8d44d', accent: '#7a6a1c', rarity: 'uncommon' },
  { id: 'reef-shark', name: 'Reef Shark', shape: 'shark', spot: 'dropoff', depth: 1, hours: [780, 1080], kg: [4, 11], price: 150, fight: 0.95, body: '#8fa3ad', accent: '#5d737e', rarity: 'rare' },
  { id: 'lantern-cod', name: 'Lantern Cod', shape: 'cod', spot: 'dropoff', depth: 1, hours: [360, 1080], kg: [1.6, 4.4], price: 96, fight: 0.65, body: '#5d7a68', accent: '#ffe9a3', rarity: 'uncommon' },
  { id: 'bluefin-runner', name: 'Bluefin Runner', shape: 'tuna', spot: 'dropoff', depth: 0, hours: [600, 960], kg: [3, 8.5], price: 130, fight: 0.9, body: '#2b5ea7', accent: '#cfe3f5', rarity: 'rare' },
  { id: 'swordbill', name: 'Swordbill', shape: 'swordfish', spot: 'dropoff', depth: 0, hours: [720, 1080], kg: [5, 14], price: 170, fight: 1.1, body: '#4a4e8f', accent: '#2c2f5e', rarity: 'rare' },
  { id: 'gold-arowana', name: 'Gold Arowana', shape: 'arowana', spot: 'dropoff', depth: 0, hours: [840, 1020], kg: [1.8, 4.2], price: 320, fight: 0.8, body: '#f2b705', accent: '#b57f04', rarity: 'legend' },
];
export const GEAR = [
  { id: 'long-rod', name: 'Long Glass Rod', price: 120, slot: 'rod', blurb: '+30% cast, softer spikes', castBonus: 0.3, tensionSoft: 0.18 },
  { id: 'braid-line', name: 'Braided Line', price: 90, slot: 'line', blurb: '+35% tension before snap', tensionCap: 1.35 },
  { id: 'glow-bait', name: 'Glow Bait', price: 70, slot: 'bait', blurb: 'rare fish bite 2x often', rareBonus: 2 },
  { id: 'heavy-sinker', name: 'Heavy Sinker', price: 50, slot: 'sinker', blurb: 'deep bites 40% faster', biteSpeed: 1.4 },
  { id: 'wide-net', name: 'Wide Landing Net', price: 110, slot: 'net', blurb: 'land tired fish farther out', landRange: 2.4 },
  { id: 'tide-chart', name: 'Tide Chart', price: 60, slot: 'chart', blurb: 'shows who feeds right now', chart: true },
];
export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export function timeBand(minutes) {
  if (minutes < 540) return 'MORNING';
  if (minutes < 780) return 'NOON';
  if (minutes < 1020) return 'AFTERNOON';
  return 'DUSK';
}
