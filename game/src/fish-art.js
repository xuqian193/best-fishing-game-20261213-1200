// Each species is drawn to read as itself: perch stripes, eel ribbon,
// puffer spikes, swordbill bill, arowana gold — silhouette first.
export function drawFish(c, sp, x, y, size, dir, t, opts = {}) {
  c.save();
  c.translate(x, y);
  c.scale(dir * size, size);
  if (opts.tilt) c.rotate(opts.tilt);
  const wag = Math.sin(t * 7 + x * 0.02) * 0.16;
  c.lineJoin = 'round';
  const body = sp.body, accent = sp.accent;
  const ellipse = (cx, cy, rx, ry, fill) => {
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  };
  const poly = (pts, fill) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  };
  if (sp.shape === 'eel') {
    c.strokeStyle = body; c.lineWidth = 0.34; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const px = 1.5 - i * 0.32, py = Math.sin(t * 6 - i * 0.8) * 0.22;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.stroke();
    c.strokeStyle = accent; c.lineWidth = 0.1;
    c.beginPath(); c.moveTo(1.4, 0.1); c.quadraticCurveTo(0, 0.42, -1.6, 0.15); c.stroke();
    ellipse(1.55, -0.02, 0.34, 0.26, body);
  } else if (sp.shape === 'puffer') {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      poly([[Math.cos(a) * 0.8, Math.sin(a) * 0.8],
        [Math.cos(a + 0.18) * 0.82, Math.sin(a + 0.18) * 0.82],
        [Math.cos(a + 0.09) * 1.22, Math.sin(a + 0.09) * 1.22]], accent);
    }
    ellipse(0, 0, 0.92, 0.88, body);
    ellipse(0.25, 0.32, 0.55, 0.42, '#fff8d6');
    poly([[-0.85, 0], [-1.45, -0.4 + wag], [-1.45, 0.4 + wag]], accent);
  } else if (sp.shape === 'flatfish') {
    ellipse(0, 0.08, 1.35, 0.42, body);
    poly([[-1.25, 0.05], [-1.95, -0.3 + wag], [-1.95, 0.38 + wag]], accent);
    for (const [sx, sy] of [[-0.5, -0.05], [0.1, 0.12], [0.6, -0.08], [-0.1, -0.16]])
      ellipse(sx, sy, 0.16, 0.1, accent);
    ellipse(0.95, -0.22, 0.13, 0.13, '#fff'); ellipse(0.72, -0.26, 0.13, 0.13, '#fff');
  } else {
    const long = ['tuna', 'swordfish', 'arowana', 'shark'].includes(sp.shape);
    const deep = ['perch', 'grouper', 'banner'].includes(sp.shape);
    const rx = long ? 1.55 : 1.25, ry = deep ? 0.72 : long ? 0.46 : 0.55;
    // tail (body-coloured: a pale accent here reads as a white flag)
    if (sp.shape === 'tuna' || sp.shape === 'shark' || sp.shape === 'swordfish') {
      poly([[-rx + 0.15, 0], [-rx - 0.68, -0.62 + wag], [-rx - 0.4, 0], [-rx - 0.68, 0.62 + wag]], body);
    } else {
      poly([[-rx + 0.2, 0], [-rx - 0.58, -0.5 + wag], [-rx - 0.58, 0.5 + wag]], accent);
    }
    // dorsal fin
    if (sp.shape === 'banner') {
      poly([[-0.2, -ry + 0.1], [0.5, -ry - 1.05], [0.62, -ry + 0.15]], accent);
      c.strokeStyle = accent; c.lineWidth = 0.09;
      c.beginPath(); c.moveTo(0.5, -ry - 1.0); c.quadraticCurveTo(-0.7, -ry - 1.25, -1.5, -ry - 0.7); c.stroke();
    } else if (sp.shape === 'perch') {
      poly([[-0.7, -ry + 0.12], [-0.35, -ry - 0.42], [0.15, -ry - 0.36], [0.45, -ry + 0.1]], accent);
    } else if (sp.shape === 'shark') {
      poly([[-0.35, -ry + 0.08], [0.05, -ry - 0.62], [0.42, -ry + 0.08]], body);
    } else {
      poly([[-0.55, -ry + 0.14], [0.05, -ry - 0.34], [0.5, -ry + 0.12]], accent);
    }
    ellipse(0, 0, rx, ry, body);
    ellipse(0.18, ry * 0.42, rx * 0.72, ry * 0.5, 'rgba(255,255,255,0.55)');
    // species markings, clipped to the body
    c.save();
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.clip();
    if (sp.shape === 'perch' || sp.shape === 'banner') {
      c.fillStyle = accent;
      for (const sx of [-0.62, -0.18, 0.28, 0.72]) c.fillRect(sx, -ry, 0.24, ry * 2);
    }
    if (sp.shape === 'grouper' || sp.shape === 'cod') {
      c.fillStyle = accent;
      for (let i = 0; i < 9; i++)
        ellipse(-0.9 + (i % 3) * 0.75, -0.3 + Math.floor(i / 3) * 0.34, 0.15, 0.12, accent);
    }
    if (sp.shape === 'arowana') {
      c.strokeStyle = accent; c.lineWidth = 0.07;
      for (let i = 0; i < 5; i++) {
        c.beginPath(); c.arc(-0.85 + i * 0.42, 0.05, 0.3, -1.1, 1.1); c.stroke();
      }
    }
    if (sp.shape === 'tuna') { c.fillStyle = accent; c.fillRect(-rx, -ry, rx * 2, ry * 0.72); }
    c.restore();
    // pectoral fin + gill
    poly([[0.35, 0.16], [0.02, 0.52 + wag * 0.5], [0.58, 0.42]], body);
    c.strokeStyle = 'rgba(20,40,50,0.35)'; c.lineWidth = 0.07;
    c.beginPath(); c.arc(rx * 0.52, 0, ry * 0.78, -1.15, 1.15); c.stroke();
    if (sp.shape === 'swordfish') poly([[rx - 0.1, -0.07], [rx + 1.5, 0.02], [rx - 0.1, 0.1]], accent);
    if (sp.shape === 'arowana') {
      c.strokeStyle = accent; c.lineWidth = 0.06;
      c.beginPath(); c.moveTo(rx - 0.05, 0.18); c.quadraticCurveTo(rx + 0.45, 0.4, rx + 0.7, 0.22); c.stroke();
    }
    if (sp.shape === 'cod') {
      c.strokeStyle = accent; c.lineWidth = 0.07;
      c.beginPath(); c.moveTo(rx * 0.55, -ry + 0.1); c.quadraticCurveTo(rx + 0.25, -ry - 0.55, rx + 0.55, -ry - 0.3); c.stroke();
      ellipse(rx + 0.58, -ry - 0.28, 0.17, 0.17, '#fff2a8');
    }
    if (sp.shape === 'grouper') ellipse(rx - 0.16, 0.16, 0.24, 0.15, accent);
  }
  // eye + mouth (flatfish already has two eyes)
  if (sp.shape !== 'flatfish') {
    const ex = sp.shape === 'puffer' ? 0.48 : sp.shape === 'eel' ? 1.62 : 0.92;
    const ey = sp.shape === 'puffer' ? -0.3 : -0.16;
    ellipse(ex, ey, 0.13, 0.13, '#ffffff');
    ellipse(ex + 0.04, ey, 0.07, 0.07, '#14202a');
  }
  c.restore();
}
export function drawSplash(c, x, y, t, scale = 1) {
  c.save();
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const r = ((t * 46 + i * 22) % 66) * scale;
    c.lineWidth = 3.5 - i * 0.7;
    c.beginPath(); c.ellipse(x, y, r * 1.5, r * 0.34, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = (26 + ((i * 37) % 40)) * scale * (0.7 + 0.3 * Math.sin(t * 9 + i));
    c.beginPath();
    c.arc(x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.85, 3.4 * scale, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
