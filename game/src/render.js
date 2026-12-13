// Noonwater at midday: cream sky, turquoise cross-section water, the log
// panel parked on the right so the interface stays out of the water.
import { VIEW, SPOTS, GEAR, DAY, clockLabel, timeBand } from './config.js';
import { drawFish, drawSplash } from './fish-art.js';
import { dayWorth, biggestCatch, dayGrade } from './economy.js';
import { feedingPool } from './state.js';
import { tensionLabel } from './fight.js';

const INK = '#12333d', CREAM = '#fff6dd', GOLD = '#f2b705', RED = '#e63b2e', TEAL = '#0b4f5c';
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color = INK, align = 'left', weight = 800) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color;
  c.fillText(s, x, y);
}
function pill(c, s, x, y, size, bg, fg = '#fff') {
  c.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const w = c.measureText(s).width + 30;
  roundRect(c, x - w / 2, y - size * 0.78, w, size * 1.56, size * 0.78);
  c.fillStyle = bg; c.fill();
  text(c, s, x, y + 1, size, fg, 'center');
  return w;
}
function skyColors(minutes) {
  if (minutes < 540) return ['#ffe3b3', '#bfe8dd'];
  if (minutes < 780) return ['#aee3f2', '#eaf9e8'];
  if (minutes < 1020) return ['#9fd4ec', '#fdf0c8'];
  return ['#f7b267', '#f4845f'];
}
function drawScene(c, state, t) {
  const { panelX, surfaceY, floorY, hudH } = VIEW;
  const [top, horizon] = skyColors(state.minutes);
  const sky = c.createLinearGradient(0, hudH, 0, surfaceY);
  sky.addColorStop(0, top); sky.addColorStop(1, horizon);
  c.fillStyle = sky; c.fillRect(0, hudH, panelX, surfaceY - hudH);
  // sun on its arc: the clock you can see
  const dayFrac = (state.minutes - DAY.startMin) / (DAY.endMin - DAY.startMin);
  const sunX = 90 + dayFrac * (panelX - 180);
  const sunY = surfaceY - 34 - Math.sin(dayFrac * Math.PI) * 118;
  c.fillStyle = GOLD; c.beginPath(); c.arc(sunX, sunY, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd94d'; c.beginPath(); c.arc(sunX, sunY, 25, 0, Math.PI * 2); c.fill();
  // clouds + birds + far islands
  c.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[250, 118, 1], [560, 96, 0.75], [820, 132, 0.9]]) {
    const drift = ((t * 6 + cx) % (panelX + 220)) - 110;
    for (const [ox, oy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20]])
      { c.beginPath(); c.arc(drift + ox * s, cy + oy * s, r * s, 0, Math.PI * 2); c.fill(); }
  }
  c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const bx = 640 + i * 74 + Math.sin(t * 0.7 + i) * 12, by = 112 + i * 22;
    const flap = Math.sin(t * 6 + i * 2) * 7;
    c.beginPath(); c.moveTo(bx - 15, by + flap); c.quadraticCurveTo(bx, by - 7, bx + 15, by + flap); c.stroke();
  }
  c.fillStyle = '#5da88f';
  c.beginPath(); c.moveTo(690, surfaceY); c.quadraticCurveTo(790, surfaceY - 58, 900, surfaceY); c.fill();
  c.fillStyle = '#3f8a70';
  c.beginPath(); c.moveTo(60, surfaceY); c.quadraticCurveTo(150, surfaceY - 40, 250, surfaceY); c.fill();
  // water: three spot bands, deeper = darker, so depth reads at a glance
  for (const spot of SPOTS) {
    const g = c.createLinearGradient(0, surfaceY, 0, floorY);
    g.addColorStop(0, spot.tint); g.addColorStop(1, '#0a4a63');
    c.fillStyle = g; c.fillRect(spot.x0, surfaceY, spot.x1 - spot.x0, floorY - surfaceY);
  }
  const pierWater = c.createLinearGradient(0, surfaceY, 0, floorY);
  pierWater.addColorStop(0, '#3d9db4'); pierWater.addColorStop(1, '#0d546e');
  c.fillStyle = pierWater; c.fillRect(0, surfaceY, SPOTS[0].x0, floorY - surfaceY);
  // light rays + surface sparkle
  c.fillStyle = 'rgba(255,255,220,0.13)';
  for (let i = 0; i < 6; i++) {
    const rx = 300 + i * 115 + Math.sin(t * 0.5 + i) * 14;
    c.beginPath(); c.moveTo(rx, surfaceY); c.lineTo(rx + 42, surfaceY);
    c.lineTo(rx - 30, floorY); c.lineTo(rx - 72, floorY); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4;
  c.beginPath();
  for (let x = 0; x <= panelX; x += 16) {
    const y = surfaceY + Math.sin(x * 0.045 + t * 3.2) * 3.4;
    x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  // sand floor, coral, weed, rocks
  c.fillStyle = '#ecd28f';
  c.beginPath(); c.moveTo(0, floorY);
  for (let x = 0; x <= panelX; x += 60) c.lineTo(x, floorY + Math.sin(x * 0.02) * 7);
  c.lineTo(panelX, VIEW.h); c.lineTo(0, VIEW.h); c.fill();
  for (let i = 0; i < 26; i++) {
    const wx = 286 + ((i * 173) % 630), sway = Math.sin(t * 1.6 + i * 1.7) * 7;
    c.strokeStyle = i % 3 ? '#1e8a5f' : '#e2725b'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(wx, floorY + 16);
    c.quadraticCurveTo(wx + sway, floorY - 26, wx + sway * 1.7, floorY - 52 - (i % 4) * 11); c.stroke();
  }
  c.fillStyle = '#7d8b91';
  for (const [rx, rw] of [[520, 90], [770, 120], [350, 64]])
    { c.beginPath(); c.ellipse(rx, floorY + 14, rw / 2, 24, 0, Math.PI, Math.PI * 2); c.fill(); }
  // coral heads, bubbles and a lost anchor fill the deep half
  for (const [cx, cy, cr, col] of [[430, floorY - 6, 34, '#e2725b'], [612, floorY - 2, 44, '#d95f8e'], [700, floorY - 8, 28, '#e2725b'], [858, floorY - 4, 38, '#c95f4a']]) {
    c.fillStyle = col;
    for (const [ox, oy, r] of [[0, 0, cr], [-cr * 0.8, 8, cr * 0.62], [cr * 0.8, 10, cr * 0.55]])
      { c.beginPath(); c.arc(cx + ox, cy + oy, r, Math.PI, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx - cr + i * cr * 0.45, cy - cr * 0.42, 4.5, 0, Math.PI * 2); c.fill(); }
  }
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.6;
  for (let i = 0; i < 22; i++) {
    const bx = 300 + ((i * 211) % 610);
    const by = floorY - ((t * 26 + i * 67) % 330);
    c.beginPath(); c.arc(bx + Math.sin(t * 2 + i) * 5, by, 3 + (i % 4) * 1.8, 0, Math.PI * 2); c.stroke();
  }
  c.strokeStyle = '#4c5a60'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(896, floorY - 74); c.lineTo(896, floorY - 8); c.stroke();
  c.beginPath(); c.arc(896, floorY - 88, 15, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(858, floorY - 34); c.quadraticCurveTo(896, floorY + 4, 934, floorY - 34); c.stroke();
  // spot labels are drawn last (drawSpotLabels) so fish never cover them
  // ambient fish: the water is alive and species-shaped
  const pool = feedingPool(state);
  const swimmers = pool.length ? pool : [];
  for (let i = 0; i < Math.min(5, swimmers.length); i++) {
    const sp = swimmers[i];
    const lane = surfaceY + 120 + i * 62;
    const speed = 26 + i * 7;
    const home = SPOTS.find((s) => s.id === sp.spot);
    const span = Math.max(60, home.x1 - home.x0 - 150);
    const phase = ((t * speed + i * 260) % (span * 2));
    const fx = home.x0 + 75 + (phase < span ? phase : span * 2 - phase);
    const dir = phase < span ? 1 : -1;
    c.globalAlpha = 0.78;
    drawFish(c, sp, fx, lane + Math.sin(t * 2 + i * 2.4) * 9, 27 + i * 3, dir, t);
    c.globalAlpha = 1;
  }
}
function drawPierAndAngler(c, state, t) {
  const { surfaceY } = VIEW;
  const deckY = surfaceY - 16;
  c.fillStyle = '#8a5a33'; c.fillRect(0, deckY, 252, 16);
  c.fillStyle = '#a06a3c';
  for (let x = 4; x < 248; x += 34) c.fillRect(x, deckY, 28, 16);
  c.fillStyle = '#6e4525';
  for (const px of [26, 118, 216]) c.fillRect(px, deckY + 14, 15, 150);
  // crate + bucket of the day's catch
  c.fillStyle = '#b5793f'; c.fillRect(18, deckY - 42, 62, 42);
  c.strokeStyle = '#7c4f22'; c.lineWidth = 4; c.strokeRect(18, deckY - 42, 62, 42);
  text(c, String(state.log.length), 49, deckY - 20, 30, '#fff', 'center');
  // angler: straw hat, coral shirt, rod bends with tension
  const ax = 176, ay = deckY;
  const lean = state.fight ? (state.fight.runDir * 6) : Math.sin(t * 1.4) * 2;
  c.strokeStyle = '#2743c7'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax, ay - 52); c.lineTo(ax - 14, ay - 2); c.stroke();
  c.beginPath(); c.moveTo(ax, ay - 52); c.lineTo(ax + 20, ay - 2); c.stroke();
  c.strokeStyle = '#e2725b'; c.lineWidth = 24;
  c.beginPath(); c.moveTo(ax, ay - 54); c.lineTo(ax + 8 + lean, ay - 104); c.stroke();
  c.fillStyle = '#f2c29b'; c.beginPath(); c.arc(ax + 12 + lean, ay - 122, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = GOLD;
  c.beginPath(); c.ellipse(ax + 12 + lean, ay - 134, 31, 9, -0.12, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(ax + 12 + lean, ay - 136, 16, Math.PI, Math.PI * 2); c.fill();
  const bend = state.fight ? state.fight.tension * 46 : state.charging ? state.power * 26 : 8;
  const gripX = ax + 30 + lean, gripY = ay - 96;
  const tipX = gripX + 150 - bend * 0.7, tipY = Math.max(86, gripY - 118 + bend);
  c.strokeStyle = '#5b3a1e'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(gripX - 26, gripY + 18);
  c.quadraticCurveTo(gripX + 80, gripY - 92, tipX, tipY); c.stroke();
  c.strokeStyle = '#f2c29b'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(ax + 10 + lean, ay - 100); c.lineTo(gripX + 16, gripY - 8); c.stroke();
  return { tipX, tipY };
}
function drawLine(c, tip, end, tension, surge) {
  const sag = Math.max(0, 90 - tension * 130);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo((tip.tipX + end.x) / 2, Math.max(tip.tipY, end.y) + sag, end.x, end.y); c.stroke();
  c.strokeStyle = surge ? RED : INK; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo((tip.tipX + end.x) / 2, Math.max(tip.tipY, end.y) + sag, end.x, end.y); c.stroke();
}
function drawBobberAndBait(c, state, t) {
  const b = state.bobber; if (!b) return null;
  const dip = state.mode === 'bite' ? 15 : state.mode === 'wait' && state.nibbles > 0 ? Math.sin(t * 22) * 4 : Math.sin(t * 3.4) * 3;
  const by = VIEW.surfaceY + dip;
  drawSplash(c, b.x, VIEW.surfaceY + 4, t, state.mode === 'bite' ? 1.15 : 0.55);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, by, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = RED; c.beginPath(); c.arc(b.x, by, 15, Math.PI, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(b.x, by, 15, 0, Math.PI * 2); c.stroke();
  const baitY = by + (state.baitDepth ? 190 : 86);
  c.strokeStyle = 'rgba(18,51,61,0.75)'; c.lineWidth = 3; c.setLineDash([7, 7]);
  c.beginPath(); c.moveTo(b.x, by + 14); c.lineTo(b.x, baitY); c.stroke(); c.setLineDash([]);
  c.fillStyle = RED; c.beginPath(); c.arc(b.x, baitY, 9, 0, Math.PI * 2); c.fill();
  text(c, state.baitDepth ? 'DEEP BAIT' : 'SHALLOW BAIT', b.x, baitY + 46, 21, '#fff', 'center');
  return { x: b.x, y: by - 12 };
}
function drawHud(c, state) {
  c.fillStyle = TEAL; c.fillRect(0, 0, VIEW.w, VIEW.hudH);
  text(c, 'NOONWATER', 22, 33, 32, '#fff');
  text(c, `${clockLabel(state.minutes)} ${timeBand(state.minutes)}`, 252, 33, 24, '#ffe9a3');
  text(c, `CAUGHT ${state.log.length}`, 588, 33, 34, '#fff', 'center');
  text(c, `PURSE ${state.coins}c`, VIEW.panelX - 24, 33, 30, GOLD, 'right');
  text(c, 'DAY VALUE', VIEW.panelX + 26, 33, 24, '#bfe8dd');
  text(c, `${dayWorth(state.log)}c`, VIEW.w - 24, 33, 40, '#fff', 'right');
}
function drawPanel(c, state) {
  const x = VIEW.panelX, w = VIEW.w - x;
  c.fillStyle = CREAM; c.fillRect(x, VIEW.hudH, w, VIEW.h - VIEW.hudH);
  c.fillStyle = '#e8d9ae'; c.fillRect(x, VIEW.hudH, 5, VIEW.h - VIEW.hudH);
  const worth = dayWorth(state.log);
  if (state.mode === 'shop') {
    text(c, 'TACKLE SHOP', x + 24, 104, 36, INK);
    text(c, `purse ${state.coins}c · B back`, x + 24, 140, 23, '#6b5a2e');
    GEAR.forEach((g, i) => {
      const y = 176 + i * 76, owned = state.owned.includes(g.id);
      const sel = state.shopSel === i;
      roundRect(c, x + 16, y, w - 32, 66, 12);
      c.fillStyle = sel ? '#ffe9a3' : '#fffdf4'; c.fill();
      c.strokeStyle = sel ? GOLD : '#d8c690'; c.lineWidth = sel ? 4 : 2; c.stroke();
      text(c, g.name, x + 30, y + 20, 22, INK);
      text(c, owned ? 'OWNED' : `${g.price}c`, x + w - 30, y + 20, 23, owned ? '#1e8a5f' : RED, 'right');
      text(c, g.blurb, x + 30, y + 47, 20, '#5c4d26');
    });
    return;
  }
  text(c, "TODAY'S LOG", x + 24, 102, 33, INK);
  text(c, `goal ${DAY.goalCoins}c by 18:00`, x + 24, 136, 23, '#6b5a2e');
  // goal progress
  roundRect(c, x + 24, 154, w - 48, 20, 10); c.fillStyle = '#e3d3a2'; c.fill();
  roundRect(c, x + 24, 154, Math.min(1, worth / DAY.goalCoins) * (w - 48), 20, 10);
  c.fillStyle = '#1e8a5f'; c.fill();
  const rows = state.log.slice(-7);
  if (!rows.length) text(c, 'no fish yet — cast!', x + 24, 214, 25, '#6b5a2e');
  rows.forEach((e, i) => {
    const y = 206 + i * 47;
    drawFish(c, e, x + 58, y, 17, 1, i * 1.3);
    text(c, e.name, x + 84, y - 9, 21, INK);
    text(c, `${e.kg.toFixed(1)}kg · ${clockLabel(e.minutes)}`, x + 84, y + 15, 20, '#6b5a2e');
    text(c, `${e.coins}c`, x + w - 22, y, 24, '#1e8a5f', 'right');
  });
  const shopY = 556;
  c.fillStyle = TEAL; roundRect(c, x + 16, shopY, w - 32, 108, 14); c.fill();
  if (state.mode === 'aim') {
    text(c, 'SHOP — press B', x + 34, shopY + 28, 27, '#fff');
    const next = GEAR.find((g) => !state.owned.includes(g.id));
    if (next) {
      text(c, `${next.name} ${next.price}c`, x + 34, shopY + 62, 23, '#ffe9a3');
      text(c, next.blurb, x + 34, shopY + 90, 20, '#bfe8dd');
    } else text(c, 'every shelf is yours', x + 34, shopY + 66, 23, '#ffe9a3');
  } else {
    const big = biggestCatch(state.log);
    text(c, 'BIGGEST TODAY', x + 34, shopY + 28, 25, '#fff');
    text(c, big ? `${big.name} ${big.kg.toFixed(1)}kg` : 'nothing yet', x + 34, shopY + 64, 24, '#ffe9a3');
    text(c, `${state.owned.length}/6 gear owned`, x + 34, shopY + 92, 20, '#bfe8dd');
  }
}
function drawTicker(c, state) {
  c.fillStyle = INK; c.fillRect(0, VIEW.h - 42, VIEW.panelX, 42);
  const hints = {
    title: 'ENTER start · hold SPACE / mouse to cast',
    aim: '1/2/3 spot · W/S bait depth · HOLD space/mouse, release to cast · B shop',
    flight: 'the cast flies…',
    wait: 'watch the bobber — nibbles lie, the big dip is real',
    bite: 'STRIKE! SPACE or click NOW',
    fight: 'HOLD to reel · release on the run · A/D lean with it',
    catch: 'counted in the log · SPACE to fish on',
    shop: '↑/↓ choose · ENTER buy · B back to the pier',
    end: 'ENTER fish another day',
  };
  text(c, hints[state.mode] || '', VIEW.panelX / 2, VIEW.h - 20, 22, '#ffe9a3', 'center');
}
function drawFightUi(c, state, t) {
  const f = state.fight; if (!f) return;
  const x = 330, w = 450, y = 92;
  roundRect(c, x - 14, y - 34, w + 28, 96, 16);
  c.fillStyle = 'rgba(255,246,221,0.94)'; c.fill();
  text(c, tensionLabel(f), x + w / 2, y - 12, 31, f.phase === 'surge' ? RED : INK, 'center');
  // tension bar scaled to the line's real snap cap (braid stretches it)
  const cap = state.owned.includes('braid-line') ? 1.35 : 1;
  roundRect(c, x, y + 8, w, 26, 13); c.fillStyle = '#cfe3d8'; c.fill();
  const frac = Math.min(1, f.tension / cap);
  roundRect(c, x, y + 8, w * frac, 26, 13);
  c.fillStyle = frac > 0.78 ? RED : frac > 0.52 ? '#f4842c' : '#1e8a5f'; c.fill();
  c.fillStyle = 'rgba(230,59,46,0.35)'; c.fillRect(x + w * 0.85, y + 8, w * 0.15, 26);
  text(c, 'SNAP!', x + w * 0.925, y + 21, 20, '#fff', 'center');
  text(c, `LINE TENSION · ${f.species.name} ${f.kg.toFixed(1)}kg`, x + w / 2, y + 52, 21, INK, 'center');
  if (f.slackT > 0.4) {
    text(c, `SLACK ${(3.2 - f.slackT).toFixed(1)}s — REEL!`, x + w / 2, y + 78, 21, RED, 'center');
  }
  // direction lives in the tension label; no pill over the fish
}
function drawOverlays(c, state, t) {
  const cx = VIEW.panelX / 2;
  if (state.mode === 'title') {
    roundRect(c, cx - 360, 150, 720, 400, 26);
    c.fillStyle = 'rgba(255,246,221,0.96)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke();
    text(c, 'NOONWATER', cx, 228, 84, TEAL, 'center');
    text(c, '3 spots · 12 species · 1 pier-clock day', cx, 292, 32, INK, 'center');
    text(c, `Land ${DAY.goalCoins}c of fish before 18:00.`, cx, 350, 29, INK, 'center');
    text(c, 'Hold to cast · strike on the dip · read the run,', cx, 398, 27, '#5c4d26', 'center');
    text(c, 'never reel into a surge or the line snaps.', cx, 434, 27, '#5c4d26', 'center');
    pill(c, 'ENTER / CLICK — START THE DAY', cx, 500, 30, RED);
  }
  if (state.mode === 'bite') {
    const pulse = 1 + Math.sin(t * 16) * 0.06;
    c.save(); c.translate(cx, 168); c.scale(pulse, pulse);
    text(c, 'STRIKE!', 0, 0, 96, RED, 'center');
    c.restore();
  }
  if (state.mode === 'catch' && state.lastCatch) {
    const e = state.lastCatch;
    roundRect(c, cx - 300, 128, 600, 356, 26);
    c.fillStyle = 'rgba(255,246,221,0.97)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke();
    text(c, `CATCH #${e.n} — COUNTED!`, cx, 172, 38, TEAL, 'center');
    drawFish(c, e, cx, 272, 88, 1, t, { tilt: -0.14 });
    text(c, e.name, cx, 368, 44, INK, 'center');
    text(c, `${e.kg.toFixed(1)} kg · +${e.coins}c · day worth ${dayWorth(state.log)}c`, cx, 420, 31, '#1e8a5f', 'center');
  }
  if (state.mode === 'end') {
    const worth = dayWorth(state.log), big = biggestCatch(state.log);
    roundRect(c, 66, 96, VIEW.panelX - 132, 540, 26);
    c.fillStyle = 'rgba(255,246,221,0.97)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke();
    text(c, "THE DAY'S WORTH", cx, 152, 40, TEAL, 'center');
    text(c, `${worth}c`, cx - 86, 238, 104, INK, 'center');
    text(c, `GRADE ${dayGrade(worth)}`, cx + 252, 238, 50, worth >= DAY.goalCoins ? '#1e8a5f' : RED, 'center');
    text(c, worth >= DAY.goalCoins ? `goal ${DAY.goalCoins}c beaten — the pier eats well` : `goal was ${DAY.goalCoins}c — the fish keep the change`, cx, 318, 29, '#5c4d26', 'center');
    text(c, `${state.log.length} fish counted · ${state.casts} casts${big ? ` · biggest ${big.name} ${big.kg.toFixed(1)}kg` : ''}`, cx, 362, 29, INK, 'center');
    state.log.forEach((e, i) => {
      const col = i < 5 ? 0 : 1, row = i % 5;
      const x0 = cx - 330 + col * 360, y = 412 + row * 40;
      drawFish(c, e, x0 + 34, y, 17, 1, i);
      text(c, `${e.n}. ${e.name}`, x0 + 72, y - 8, 22, INK);
      text(c, `${e.kg.toFixed(1)}kg · ${e.coins}c`, x0 + 72, y + 14, 20, '#1e8a5f');
    });
  }
  if (state.message && state.mode !== 'catch') {
    pill(c, state.message, cx, 640, 28, INK, '#ffe9a3');
  }
}
function drawSpotLabels(c, state) {
  for (const spot of SPOTS) {
    const active = state.spot === spot.id;
    pill(c, `${spot.key} ${spot.name}`, (spot.x0 + spot.x1) / 2, VIEW.surfaceY + 30, 21,
      active ? RED : 'rgba(11,79,92,0.85)');
  }
}
export function renderGame(c, state, t) {
  c.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(c, state, t);
  const tip = drawPierAndAngler(c, state, t);
  // aim: power meter + predicted landing ring
  if (state.mode === 'aim' && state.aimMark) {
    const m = state.aimMark;
    c.strokeStyle = RED; c.lineWidth = 5;
    c.beginPath(); c.ellipse(m.x, VIEW.surfaceY + 6, 44, 13, 0, 0, Math.PI * 2); c.stroke();
    pill(c, m.label, m.x, VIEW.surfaceY - 34, 23, RED);
    roundRect(c, 96, 420, 30, 210, 15); c.fillStyle = 'rgba(18,51,61,0.55)'; c.fill();
    const ph = state.power * 198;
    roundRect(c, 101, 420 + 204 - ph, 20, ph, 10);
    c.fillStyle = state.power > 0.82 ? RED : GOLD; c.fill();
    text(c, 'POWER', 111, 656, 21, '#fff', 'center');
  }
  if (state.mode === 'flight' && state.flight) {
    const f = state.flight;
    drawLine(c, tip, { x: f.x, y: f.y }, 0.15, false);
    c.fillStyle = RED; c.beginPath(); c.arc(f.x, f.y, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y + 5, 11, 0, Math.PI); c.fill();
  }
  if (['wait', 'bite'].includes(state.mode)) {
    const end = drawBobberAndBait(c, state, t);
    if (end) drawLine(c, tip, end, state.mode === 'bite' ? 0.75 : 0.2, state.mode === 'bite');
    if (state.approach) {
      const a = state.approach;
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(a.x, a.y, 74, 40, 0, 0, Math.PI * 2); c.stroke();
      drawFish(c, a.species, a.x, a.y, 42 + a.kg * 8, a.dir, t);
      c.globalAlpha = 1;
    }
  }
  if (state.mode === 'fight' && state.fight) {
    const f = state.fight;
    const fx = 340 + f.distance * 470 + f.runDir * (f.phase === 'surge' ? 22 : 0);
    const leap = f.phase === 'surge' ? 0.55 + Math.abs(Math.sin(t * 5.2)) * 0.45 : 0.25 + Math.abs(Math.sin(t * 2.6)) * 0.3;
    const fy = VIEW.surfaceY + 36 - leap * 108;
    const size = Math.min(92, 46 + f.kg * 5.2);
    drawFish(c, f.species, fx, fy, size, f.runDir, t, { tilt: -0.5 * f.runDir * leap });
    drawSplash(c, fx - f.runDir * size * 0.7, VIEW.surfaceY + 6, t, 1.7);
    // red lure in its mouth: the line visibly ends on the fish
    const mouthReach = { eel: 1.8, puffer: 0.85, flatfish: 1.25 }[f.species.shape] || 1.42;
    const mouthX = fx + f.runDir * size * mouthReach, mouthY = fy + size * 0.14;
    c.fillStyle = RED; c.beginPath(); c.arc(mouthX, mouthY, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(mouthX, mouthY, 12, 0, Math.PI * 2); c.stroke();
    drawLine(c, tip, { x: mouthX, y: mouthY }, f.tension, f.phase === 'surge');
    drawFightUi(c, state, t);
  }
  if (['aim', 'shop'].includes(state.mode)) {
    // idle line hanging from the rod tip, bobber resting on the water
    const rest = { x: tip.tipX + 46, y: VIEW.surfaceY + Math.sin(t * 3.2) * 3 };
    drawLine(c, tip, rest, 0.05, false);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(rest.x, rest.y, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = RED; c.beginPath(); c.arc(rest.x, rest.y, 11, Math.PI, Math.PI * 2); c.fill();
  }
  drawSpotLabels(c, state);
  if (['aim', 'shop'].includes(state.mode) && state.owned.includes('tide-chart')) {
    const feeding = feedingPool(state).map((s) => s.name).join(' · ') || 'nothing here now';
    pill(c, `FEEDING NOW: ${feeding}`, VIEW.panelX / 2, 612, 22, TEAL, '#ffe9a3');
  }
  if (state.muted) pill(c, 'MUTED (M)', 92, 96, 20, INK, '#ffe9a3');
  drawHud(c, state);
  drawPanel(c, state);
  drawTicker(c, state);
  drawOverlays(c, state, t);
}
