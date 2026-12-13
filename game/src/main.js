// Noonwater game loop: aim a cast, read the bobber, strike, then fight
// the fish by its telegraphed runs until it is counted in the log.
import { VIEW, SPOTS, GEAR, DAY } from './config.js';
import { makeRng } from './random.js';
import { newDay, rollBite, castLanding, advanceClock, recordCatch, feedingPool } from './state.js';
import { makeFight, stepFight } from './fight.js';
import { gearBonuses, buyGear } from './economy.js';
import { renderGame } from './render.js';
import { ensureAudio, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const rng = makeRng(seed);
let state = newDay(seed);
state.mode = 'title';
const keys = new Set();
let pointerDown = false;
let messageT = 0, reelClickT = 0;

function say(msg, seconds = 2.6) { state.message = msg; messageT = seconds; status.textContent = msg; }
function bonuses() { return gearBonuses(state.owned); }
function updateAimMark() {
  if (!state.power) state.power = powerForSpot(SPOTS.find((s) => s.id === state.spot));
  const land = castLanding(state.power, bonuses());
  const spot = SPOTS.find((s) => s.id === land.spot);
  state.aimMark = { x: land.x, label: land.overshot ? 'OVERSHOT!' : `${spot.name} · ${state.baitDepth ? 'DEEP' : 'SHALLOW'}` };
}
// Power that drops the bobber in the middle of a spot, rod bonus included,
// so keys 1/2/3 keep meaning the same spots after buying the long rod.
function powerForSpot(spot) {
  const centre = (spot.x0 + spot.x1) / 2;
  const reach = (centre - 210) / 730;
  return Math.max(0.05, Math.min(1, (reach - 0.25) / (0.85 * (1 + bonuses().castBonus))));
}
function startCast() {
  const land = castLanding(state.power, bonuses());
  state.spot = land.spot;
  state.flight = { x: 330, y: 120, tx: land.x, t: 0, dur: 0.75, overshot: land.overshot };
  state.mode = 'flight';
  state.power = 0; state.charging = false; state.powerLocked = false;
  sfx.cast();
}
function landBobber() {
  state.bobber = { x: state.flight.tx };
  const overshot = state.flight.overshot;
  state.flight = null;
  state.mode = 'wait';
  const speed = (state.baitDepth ? bonuses().biteSpeed : 1.15);
  state.waitT = (2.2 + rng() * 3.4) / speed;
  state.nibbles = 0;
  state.hooked = overshot ? null : rollBite(state, rng);
  if (overshot) say('overshot into the shipping lane — ease off');
  else if (!state.hooked) { state.waitT = Math.min(state.waitT, 1.2); say('nothing feeds here now — move spot or depth'); }
  state.approach = null;
  sfx.plip();
}
function strike() {
  if (state.mode !== 'bite' || !state.hooked) return;
  state.fight = makeFight(state.hooked.species, state.hooked.kg, bonuses());
  state.mode = 'fight';
  state.approach = null;
  sfx.splash();
  say(`hooked a ${state.hooked.species.name}!`, 1.6);
}
function endFight() {
  const f = state.fight;
  const dayOver = advanceClock(state);
  if (f.over === 'landed') {
    const entry = recordCatch(state, state.hooked);
    state.mode = 'catch';
    sfx.coin();
    say(`catch #${entry.n} counted: ${entry.name} ${entry.kg.toFixed(1)}kg +${entry.coins}c`, 3);
  } else {
    state.mode = dayOver ? 'end' : 'aim';
    if (f.over === 'snapped') { sfx.snap(); say('SNAP! reeled into the surge'); }
    else say('it slipped the hook — too much slack');
  }
  state.fight = null; state.bobber = null; state.hooked = null;
  if (dayOver && state.mode === 'catch') state.pendingEnd = true;
  updateAimMark();
}
function pressAction() {
  ensureAudio();
  if (state.mode === 'title') { state.mode = 'aim'; updateAimMark(); return; }
  if (state.mode === 'end') {
    const wasMuted = state.muted;
    state = newDay(seed + state.casts + 7);
    state.muted = wasMuted; setMuted(wasMuted);
    state.mode = 'aim'; updateAimMark(); return;
  }
  if (state.mode === 'catch') {
    state.mode = state.pendingEnd ? 'end' : 'aim'; state.pendingEnd = false; updateAimMark(); return;
  }
  if (state.mode === 'bite') { strike(); return; }
  if (state.mode === 'aim') { state.charging = true; if (!state.powerLocked) state.power = 0.02; }
}
function releaseAction() {
  if (state.mode === 'aim' && state.charging) startCast();
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys.add(e.code);
  ensureAudio();
  if (e.code === 'KeyM') { state.muted = !state.muted; setMuted(state.muted); say(state.muted ? 'sound off' : 'sound on'); }
  if (e.code === 'KeyB' && ['aim', 'shop'].includes(state.mode)) {
    state.mode = state.mode === 'shop' ? 'aim' : 'shop'; return;
  }
  if (state.mode === 'shop') {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') state.shopSel = Math.min(GEAR.length - 1, state.shopSel + 1);
    if (e.code === 'ArrowUp' || e.code === 'KeyW') state.shopSel = Math.max(0, state.shopSel - 1);
    if (e.code === 'Enter' || e.code === 'Space') {
      const item = GEAR[state.shopSel];
      if (buyGear(state, item.id)) { sfx.buy(); say(`bought ${item.name}`); }
      else { sfx.denied(); say(state.owned.includes(item.id) ? 'already owned' : 'not enough coins'); }
    }
    return;
  }
  if (state.mode === 'aim') {
    const spot = SPOTS.find((s) => 'Digit' + s.key === e.code);
    if (spot) { state.spot = spot.id; state.power = powerForSpot(spot); state.powerLocked = true; updateAimMark(); }
    if (e.code === 'KeyW' || e.code === 'ArrowUp') { state.baitDepth = 0; updateAimMark(); }
    if (e.code === 'KeyS' || e.code === 'ArrowDown') { state.baitDepth = 1; updateAimMark(); }
  }
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); pressAction(); }
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Space' || e.code === 'Enter') releaseAction();
});
canvas.addEventListener('pointerdown', (e) => {
  pointerDown = true;
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) / rect.width * VIEW.w;
  const my = (e.clientY - rect.top) / rect.height * VIEW.h;
  if (state.mode === 'shop' && mx > VIEW.panelX) {
    const i = Math.floor((my - 176) / 76);
    if (i >= 0 && i < GEAR.length) {
      state.shopSel = i;
      const item = GEAR[i];
      if (buyGear(state, item.id)) { sfx.buy(); say(`bought ${item.name}`); }
      else sfx.denied();
    }
    return;
  }
  if (state.mode === 'aim' && mx > VIEW.panelX && my > 540) { state.mode = 'shop'; return; }
  pressAction();
});
addEventListener('pointerup', () => { pointerDown = false; releaseAction(); });
addEventListener('blur', () => { keys.clear(); pointerDown = false; });

function step(dt, t) {
  if (messageT > 0) { messageT -= dt; if (messageT <= 0) state.message = ''; }
  if (state.mode === 'aim' && state.charging && !state.powerLocked) {
    state.power = Math.min(1, state.power + dt * 0.85);
    updateAimMark();
  }
  if (state.mode === 'flight' && state.flight) {
    const f = state.flight;
    f.t += dt / f.dur;
    const k = Math.min(1, f.t);
    f.x = 330 + (f.tx - 330) * k;
    f.y = 120 + (VIEW.surfaceY - 120) * k * k - Math.sin(k * Math.PI) * 120;
    if (k >= 1) landBobber();
  }
  if (state.mode === 'wait') {
    state.waitT -= dt;
    if (state.hooked && state.waitT < 1.6 && !state.approach) {
      const fromLeft = rng() < 0.5;
      state.approach = {
        species: state.hooked.species, kg: state.hooked.kg,
        x: state.bobber.x + (fromLeft ? -260 : 260),
        y: VIEW.surfaceY + (state.baitDepth ? 190 : 86),
        dir: fromLeft ? 1 : -1,
      };
    }
    if (state.approach) {
      const a = state.approach;
      a.x += a.dir * 150 * dt;
      if (Math.abs(a.x - state.bobber.x) < 46) a.x = state.bobber.x - a.dir * 46;
    }
    if (state.hooked && state.waitT < 1.1 && state.nibbles === 0) { state.nibbles = 1; sfx.nibble(); }
    if (state.waitT <= 0) {
      if (state.hooked) { state.mode = 'bite'; state.biteT = 0.95; sfx.bite(); }
      else {
        state.bobber = null;
        state.mode = advanceClock(state) ? 'end' : 'aim';
        updateAimMark();
      }
    }
  }
  if (state.mode === 'bite') {
    state.biteT -= dt;
    if (state.biteT <= 0) {
      state.bobber = null; state.hooked = null; state.approach = null;
      state.mode = advanceClock(state) ? 'end' : 'aim';
      say('too slow — it spat the bait');
      updateAimMark();
    }
  }
  if (state.mode === 'fight' && state.fight) {
    const reeling = pointerDown || keys.has('Space');
    const lean = (keys.has('KeyA') || keys.has('ArrowLeft')) ? -1
      : (keys.has('KeyD') || keys.has('ArrowRight')) ? 1 : 0;
    stepFight(state.fight, { reeling, lean }, dt, rng, bonuses());
    reelClickT -= dt;
    if (reeling && reelClickT <= 0) { sfx.reelClick(); reelClickT = 0.14; }
    if (state.fight.over) endFight();
  }
}
function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.width = VIEW.w; canvas.height = VIEW.h;
  canvas.style.width = `${VIEW.w * scale}px`;
  canvas.style.height = `${VIEW.h * scale}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();
window.__noonwater = () => state; // playtest hook: read the live day state
const shot = params.get('shot');
if (shot) {
  state = stageShot(shot, seed);
  renderGame(ctx, state, 2.35);
  window.__shotReady = true;
} else {
  updateAimMark();
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt, now / 1000);
    renderGame(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
