// Deterministic demo states for the four screenshots. One shared day:
// every clock sits on the game's 40-minute cast grid (06:00 + 40k),
// casts = (minutes - 360) / 40, and the log only ever grows.
import { SPECIES } from './config.js';
import { newDay } from './state.js';
import { makeFight } from './fight.js';
import { catchValue, gearBonuses } from './economy.js';

function entry(n, speciesId, kg, minutes, spot) {
  const s = SPECIES.find((x) => x.id === speciesId);
  return {
    n, name: s.name, shape: s.shape, kg, coins: catchValue(s, kg),
    minutes, spot, rarity: s.rarity, body: s.body, accent: s.accent,
  };
}
function baseDay(minutes, log, owned, spent) {
  const state = newDay(20261213);
  state.minutes = minutes;
  state.log = log;
  state.owned = owned;
  state.coins = 40 + log.reduce((a, e) => a + e.coins, 0) - spent;
  state.casts = (minutes - 360) / 40;
  return state;
}
// The day so far, in order. Times are when each cast resolved.
const MORNING = [
  entry(1, 'sunperch', 0.9, 440, 'sandflat'),
  entry(2, 'coral-grouper', 2.6, 520, 'reef'),
  entry(3, 'bannerfish', 0.7, 600, 'reef'),
];
const MIDDAY = [
  ...MORNING,
  entry(4, 'puffer', 1.2, 680, 'reef'),
  entry(5, 'bluefin-runner', 5.4, 760, 'dropoff'),
  entry(6, 'coral-grouper', 3.1, 800, 'reef'),
];
const AFTERNOON = [
  ...MIDDAY,
  entry(7, 'reef-shark', 6.8, 880, 'dropoff'),
  entry(8, 'gold-arowana', 3.2, 960, 'dropoff'),
];
export function stageShot(name) {
  if (name === 'cover') {
    // 14:00, six counted, fighting a swordbill that will get away —
    // the log's next entry is the 14:40 reef shark, not this fish.
    const state = baseDay(840, MIDDAY, ['long-rod'], 120);
    state.mode = 'fight';
    state.spot = 'dropoff';
    state.baitDepth = 0;
    const swordbill = SPECIES.find((s) => s.id === 'swordbill');
    state.hooked = { species: swordbill, kg: 7.6, coins: catchValue(swordbill, 7.6) };
    state.fight = makeFight(swordbill, 7.6, gearBonuses(state.owned));
    Object.assign(state.fight, { phase: 'surge', phaseT: 0.8, runDir: 1, tension: 0.8, distance: 0.5, stamina: 0.9 });
    return state;
  }
  if (name === 'bite') {
    const state = baseDay(640, MORNING, [], 0);
    state.mode = 'bite';
    state.spot = 'reef';
    state.baitDepth = 0;
    state.bobber = { x: 618 };
    const banner = SPECIES.find((s) => s.id === 'bannerfish');
    state.hooked = { species: banner, kg: 0.8, coins: catchValue(banner, 0.8) };
    state.approach = { species: banner, kg: 0.8, x: 545, y: 338, dir: 1 };
    return state;
  }
  if (name === 'shop') {
    // 16:40, eight counted; rod, braid, sinker and chart already bought,
    // the wide net is next. Purse = 40 + worth - 320 spent.
    const state = baseDay(1000, AFTERNOON, ['long-rod', 'braid-line', 'heavy-sinker', 'tide-chart'], 320);
    state.mode = 'shop';
    state.shopSel = 4;
    state.spot = 'dropoff';
    state.baitDepth = 0;
    return state;
  }
  const log = [...AFTERNOON, entry(9, 'swordbill', 8.4, 1040, 'dropoff')];
  const state = baseDay(1080, log, ['long-rod', 'braid-line', 'glow-bait', 'heavy-sinker', 'wide-net', 'tide-chart'], 500);
  state.mode = 'end';
  return state;
}
