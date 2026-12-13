import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES, SPOTS, GEAR } from '../game/src/config.js';
import { makeRng } from '../game/src/random.js';
import { newDay, feedingPool, rollBite, castLanding, recordCatch } from '../game/src/state.js';
import { makeFight, stepFight } from '../game/src/fight.js';
import { catchValue, dayWorth, dayGrade, buyGear, gearBonuses } from '../game/src/economy.js';

test('catalogue: 3 spots, 12 species, 6 gear, every species reachable', () => {
  assert.equal(SPOTS.length, 3);
  assert.equal(SPECIES.length, 12);
  assert.equal(GEAR.length, 6);
  for (const s of SPECIES) {
    assert.ok(SPOTS.some((x) => x.id === s.spot), s.id);
    assert.ok(s.kg[0] < s.kg[1] && s.price > 0 && s.hours[0] < s.hours[1], s.id);
  }
});
test('spots and times matter: pools differ by spot, depth and clock', () => {
  const st = newDay(1); st.minutes = 720;
  st.spot = 'sandflat'; st.baitDepth = 0;
  const shallow = feedingPool(st).map((s) => s.id);
  st.baitDepth = 1;
  const deep = feedingPool(st).map((s) => s.id);
  assert.notDeepEqual(shallow, deep);
  st.spot = 'dropoff'; st.baitDepth = 0; st.minutes = 900;
  assert.ok(feedingPool(st).some((s) => s.id === 'gold-arowana'));
  st.minutes = 420;
  assert.ok(!feedingPool(st).some((s) => s.id === 'gold-arowana'));
});
test('cast power chooses the spot you actually fish', () => {
  const none = gearBonuses([]);
  assert.equal(castLanding(0.1, none).spot, 'sandflat');
  assert.equal(castLanding(0.55, none).spot, 'reef');
  assert.equal(castLanding(0.95, none).spot, 'dropoff');
  assert.ok(castLanding(0.55, gearBonuses(['long-rod'])).x > castLanding(0.55, none).x);
});
test('mashing snaps the line; reading the run lands the fish', () => {
  const sp = SPECIES.find((s) => s.id === 'swordbill');
  const rng = makeRng(42);
  const masher = makeFight(sp, 8, gearBonuses([]));
  for (let i = 0; i < 60 * 30 && !masher.over; i++)
    stepFight(masher, { reeling: true, lean: 0 }, 1 / 60, rng, gearBonuses([]));
  assert.equal(masher.over, 'snapped');
  const reader = makeFight(sp, 8, gearBonuses([]));
  for (let i = 0; i < 60 * 60 && !reader.over; i++)
    stepFight(reader, { reeling: reader.phase === 'rest', lean: reader.runDir }, 1 / 60, rng, gearBonuses([]));
  assert.equal(reader.over, 'landed');
});
test('slack loses fish and braided line raises the snap cap', () => {
  const sp = SPECIES.find((s) => s.id === 'sunperch');
  const f = makeFight(sp, 1, gearBonuses([]));
  f.phase = 'rest'; f.phaseT = 99;
  for (let i = 0; i < 60 * 5 && !f.over; i++)
    stepFight(f, { reeling: false, lean: 0 }, 1 / 60, makeRng(7), gearBonuses([]));
  assert.equal(f.over, 'escaped');
  assert.ok(gearBonuses(['braid-line']).tensionCap > 1.3);
});
test('ledger counts, prices and grades the day; shop spends once', () => {
  const st = newDay(3);
  const sp = SPECIES.find((s) => s.id === 'bluefin-runner');
  const e = recordCatch(st, { species: sp, kg: 5, coins: catchValue(sp, 5) });
  assert.equal(e.n, 1);
  assert.equal(dayWorth(st.log), e.coins);
  assert.equal(st.coins, 40 + e.coins);
  assert.equal(dayGrade(1400), 'A');
  assert.equal(dayGrade(2000), 'S');
  st.coins = 200;
  assert.ok(buyGear(st, 'long-rod'));
  assert.ok(!buyGear(st, 'long-rod'));
  assert.equal(st.coins, 80);
});
test('the telegraph tells the truth about the surge direction', () => {
  const sp = SPECIES.find((s) => s.id === 'swordbill');
  for (let seed = 1; seed <= 30; seed++) {
    const rng = makeRng(seed);
    const f = makeFight(sp, 8, gearBonuses([]));
    let telegraphed = null;
    for (let i = 0; i < 60 * 20 && !f.over; i++) {
      stepFight(f, { reeling: f.phase === 'rest', lean: f.runDir }, 1 / 60, rng, gearBonuses([]));
      if (f.phase === 'telegraph') telegraphed = f.runDir;
      if (f.phase === 'surge' && telegraphed !== null) assert.equal(f.runDir, telegraphed);
    }
  }
});
test('no singleton pools at the drop-off in the afternoon', () => {
  const st = newDay(1); st.spot = 'dropoff'; st.minutes = 900;
  st.baitDepth = 0;
  assert.ok(feedingPool(st).length >= 3, feedingPool(st).map((s) => s.id).join());
  st.baitDepth = 1;
  assert.ok(feedingPool(st).length >= 2, feedingPool(st).map((s) => s.id).join());
});
test('bite roll is seeded and priced', () => {
  const st = newDay(9); st.spot = 'reef'; st.baitDepth = 1; st.minutes = 720;
  const a = rollBite(st, makeRng(5)), b = rollBite(st, makeRng(5));
  assert.deepEqual(a, b);
  assert.equal(a.coins, catchValue(a.species, a.kg));
});
