// One day on the pier: clock, spot, bait depth, coins, log, owned gear.
// Spots and times matter because the feeding pool is filtered by all three.
import { DAY, SPOTS, SPECIES } from './config.js';
import { pickWeighted, range } from './random.js';
import { catchValue, gearBonuses } from './economy.js';

export function newDay(seed) {
  return {
    seed, mode: 'aim',            // aim|flight|wait|bite|fight|catch|shop|end
    minutes: DAY.startMin, casts: 0,
    spot: 'reef', baitDepth: 1,   // 0 shallow, 1 deep
    coins: 40, owned: [], log: [],
    power: 0, charging: false,
    bobber: null, flight: null, waitT: 0, nibbles: 0, biteT: 0,
    hooked: null, fight: null, lastCatch: null, message: '',
    muted: false, shopSel: 0,
  };
}
export function feedingPool(state) {
  return SPECIES.filter((s) =>
    s.spot === state.spot &&
    (s.depth === 2 || s.depth === state.baitDepth) &&
    state.minutes >= s.hours[0] && state.minutes <= s.hours[1]);
}
export function rarityWeight(species, bonuses) {
  const base = { common: 10, uncommon: 5, rare: 2, legend: 0.7 }[species.rarity];
  const glows = species.rarity === 'rare' || species.rarity === 'legend';
  return glows ? base * bonuses.rareBonus : base;
}
export function rollBite(state, rng) {
  const pool = feedingPool(state);
  if (!pool.length) return null;
  const bonuses = gearBonuses(state.owned);
  const species = pickWeighted(rng, pool, (s) => rarityWeight(s, bonuses));
  const kg = Math.round(range(rng, species.kg[0], species.kg[1]) * 10) / 10;
  return { species, kg, coins: catchValue(species, kg) };
}
// Where the bobber lands decides the spot you actually fish: a weak cast
// falls short into the sandflat, a hero cast overshoots past the drop-off.
export function castLanding(power, bonuses) {
  const reach = 0.25 + power * 0.85 * (1 + bonuses.castBonus);
  const x = 210 + reach * 730;
  const spot = SPOTS.find((s) => x >= s.x0 && x < s.x1) || (x < SPOTS[0].x0 ? SPOTS[0] : SPOTS[2]);
  return { x: Math.min(936, x), spot: spot.id, overshot: x >= SPOTS[2].x1 };
}
export function advanceClock(state) {
  state.casts += 1;
  state.minutes += DAY.castMinutes;
  return state.minutes >= DAY.endMin;
}
export function recordCatch(state, hooked) {
  const entry = {
    n: state.log.length + 1, name: hooked.species.name, shape: hooked.species.shape,
    kg: hooked.kg, coins: hooked.coins, minutes: state.minutes, spot: state.spot,
    rarity: hooked.species.rarity, body: hooked.species.body, accent: hooked.species.accent,
  };
  state.log.push(entry);
  state.coins += hooked.coins;
  state.lastCatch = entry;
  return entry;
}
