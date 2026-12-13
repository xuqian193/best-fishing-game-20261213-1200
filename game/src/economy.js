// The ledger: every catch is counted, weighed, priced, and summed into
// what the day was worth. The shop spends coins; gear changes the cast.
import { DAY, GEAR } from './config.js';

export function catchValue(species, kg) {
  // price is the species' base rate; weight scales it gently so a heavy
  // rare fish is a jackpot, not a broken economy.
  return Math.max(2, Math.round(species.price * (0.55 + kg * 0.2)));
}
export function dayWorth(log) {
  return log.reduce((sum, e) => sum + e.coins, 0);
}
export function biggestCatch(log) {
  return log.reduce((best, e) => (!best || e.kg > best.kg ? e : best), null);
}
export function dayGrade(worth) {
  if (worth >= DAY.goalCoins * 1.25) return 'S';
  if (worth >= DAY.goalCoins) return 'A';
  if (worth >= DAY.goalCoins * 0.65) return 'B';
  if (worth >= DAY.goalCoins * 0.35) return 'C';
  return 'D';
}
export function buyGear(state, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item || state.owned.includes(gearId) || state.coins < item.price) return false;
  state.coins -= item.price;
  state.owned.push(gearId);
  return true;
}
export function gearBonuses(owned) {
  const b = { castBonus: 0, tensionSoft: 0, tensionCap: 1, rareBonus: 1, biteSpeed: 1, landRange: 1, chart: false };
  for (const id of owned) {
    const g = GEAR.find((x) => x.id === id);
    if (!g) continue;
    if (g.castBonus) b.castBonus += g.castBonus;
    if (g.tensionSoft) b.tensionSoft += g.tensionSoft;
    if (g.tensionCap) b.tensionCap *= g.tensionCap;
    if (g.rareBonus) b.rareBonus *= g.rareBonus;
    if (g.biteSpeed) b.biteSpeed *= g.biteSpeed;
    if (g.landRange) b.landRange *= g.landRange;
    if (g.chart) b.chart = true;
  }
  return b;
}
