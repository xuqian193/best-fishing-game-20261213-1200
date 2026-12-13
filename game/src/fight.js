// The fight is read, not mashed: the fish telegraphs a surge (arrow + red
// line), reeling into a surge spikes tension, easing off lets it run.
// Lean the rod (A/D) with the run to bleed tension; reel while it rests.
export function makeFight(species, kg, bonuses) {
  return {
    species, kg,
    distance: 1,                 // 1 = far out, 0 = in the net
    tension: 0.25,
    stamina: 0.55 + species.fight * 0.75 + kg * 0.05,
    phase: 'rest',               // rest | telegraph | surge
    phaseT: 0.7,                 // a breath after the strike before it turns
    runDir: 1,                   // -1 runs left, +1 runs right
    slackT: 0,
    over: null,                  // 'landed' | 'snapped' | 'escaped'
  };
}
const NEXT = { rest: 'telegraph', telegraph: 'surge', surge: 'rest' };
export function stepFight(f, input, dt, rng, bonuses) {
  if (f.over) return f;
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    f.phase = NEXT[f.phase];
    // The telegraph must tell the truth: direction is chosen when the
    // telegraph begins and held through the surge it announces.
    if (f.phase === 'telegraph') f.runDir = rng() < 0.5 ? -1 : 1;
    const base = f.phase === 'surge' ? 0.85 : f.phase === 'telegraph' ? 0.55 : 1.15;
    f.phaseT = base * (0.75 + rng() * 0.6) / (0.7 + f.species.fight * 0.45);
  }
  const leaningWithRun = input.lean === f.runDir;
  const soft = 1 - (bonuses ? bonuses.tensionSoft : 0);
  if (input.reeling) {
    const gain = f.phase === 'surge' ? 0.62 : f.phase === 'telegraph' ? 0.45 : 0.2;
    f.tension += gain * soft * (leaningWithRun ? 0.55 : 1) * dt;
    if (f.phase !== 'surge') {
      f.distance -= (0.2 + (1 - f.stamina) * 0.16) * dt;
      f.stamina -= 0.13 * dt;
    }
    f.slackT = 0;
  } else {
    f.tension -= 0.26 * dt;
    if (f.phase === 'surge') {
      f.distance += 0.07 * f.species.fight * dt;   // it takes line back
      f.stamina -= 0.05 * dt;
    } else if (f.phase === 'rest') {
      f.slackT += dt;
      f.stamina += 0.02 * dt;                        // resting fish recovers
    }
  }
  if (leaningWithRun && f.phase === 'surge') f.tension -= 0.22 * dt;
  f.tension = Math.max(0, Math.min(1.4, f.tension));
  f.distance = Math.max(0, Math.min(1.15, f.distance));
  f.stamina = Math.max(0, Math.min(1.6, f.stamina));
  const cap = bonuses ? bonuses.tensionCap : 1;
  const landAt = 0.02 * (bonuses ? bonuses.landRange : 1);
  if (f.tension >= cap) f.over = 'snapped';
  else if (f.slackT > 3.2) f.over = 'escaped';
  else if (f.distance <= landAt || (f.stamina <= 0 && f.distance < 0.3)) f.over = 'landed';
  return f;
}
export function tensionLabel(f) {
  if (f.phase === 'surge') return f.runDir < 0 ? '◀ IT RUNS LEFT — EASE OFF!' : 'IT RUNS RIGHT — EASE OFF! ▶';
  if (f.phase === 'telegraph') return f.runDir < 0 ? 'IT TURNS LEFT…' : 'IT TURNS RIGHT…';
  return 'REEL — IT RESTS';
}
