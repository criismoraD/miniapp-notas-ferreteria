// Fondos animados, partículas, confeti, destellos y transiciones.
import { C, IMG } from './assets.mjs';
import { clamp, E, lerp, prog, rgba, rng, TAU, noise } from './core.mjs';
import { sparkle, circle, ring, rr } from './draw.mjs';

export const W = 1080;
export const H = 1920;

function drawPattern(ctx, img, alpha, t, speed = 14, scale = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const size = 520 * scale;
  const ox = ((-t * speed) % size + size) % size - size;
  const oy = ((-t * speed * 0.6) % size + size) % size - size;
  for (let y = oy; y < H; y += size) for (let x = ox; x < W; x += size) ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

function blob(ctx, cx, cy, r, color, a) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

export function bgCream(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FBF7F2');
  g.addColorStop(1, '#F3EBE3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  blob(ctx, 860 + Math.sin(t * 0.5) * 80, 520 + Math.cos(t * 0.4) * 60, 620, C.peach, 0.32);
  blob(ctx, 180 + Math.cos(t * 0.45) * 70, 1500 + Math.sin(t * 0.35) * 80, 680, C.peachSoft, 0.55);
  drawPattern(ctx, IMG.patTerra, 0.085, t, 12, 1.15);
}

export function bgTerra(ctx, t, cx = W / 2, cy = H * 0.42) {
  const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, 1300);
  g.addColorStop(0, '#D97349');
  g.addColorStop(0.55, C.terra);
  g.addColorStop(1, '#8F3E22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // rayos de luz giratorios
  ctx.save();
  const cg = ctx.createConicGradient(t * 0.12, cx, cy);
  const n = 18;
  for (let i = 0; i < n; i++) {
    cg.addColorStop(i / n, 'rgba(255,240,228,0.07)');
    cg.addColorStop((i + 0.5) / n, 'rgba(255,240,228,0)');
  }
  cg.addColorStop(1, 'rgba(255,240,228,0.07)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawPattern(ctx, IMG.patCream, 0.07, t, 14, 1.15);
}

export function bgCocoa(ctx, t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, 1250);
  g.addColorStop(0, '#5E4639');
  g.addColorStop(0.6, '#3A2A23');
  g.addColorStop(1, '#1E1612');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  blob(ctx, 820 + Math.sin(t * 0.6) * 60, 600, 520, C.terra, 0.22);
  blob(ctx, 200, 1450 + Math.cos(t * 0.5) * 60, 560, C.peach, 0.10);
  drawPattern(ctx, IMG.patPeach, 0.05, t, 12, 1.15);
}

/** Partículas tipo bokeh que flotan hacia arriba. */
const P = (() => {
  const r = rng(7);
  return Array.from({ length: 26 }, () => ({ x: r() * W, y: r() * H, s: 4 + r() * 12, v: 18 + r() * 40, ph: r() * TAU, a: 0.15 + r() * 0.35 }));
})();
export function particles(ctx, t, color = '#FFFFFF', alpha = 1) {
  ctx.save();
  for (const p of P) {
    const y = ((p.y - t * p.v) % (H + 100) + H + 100) % (H + 100) - 50;
    const x = p.x + Math.sin(t * 0.8 + p.ph) * 24;
    circle(ctx, x, y, p.s, rgba(color, p.a * alpha));
  }
  ctx.restore();
}

/** Confeti físico: explosión en (x, y) en el instante t0. */
export function confetti(ctx, t, t0, x, y, { n = 70, seed = 3, power = 1, colors } = {}) {
  const dt = t - t0;
  if (dt < 0 || dt > 2.6) return;
  const r = rng(seed);
  const cols = colors || [C.terra, C.peach, C.cocoa, '#E8B54A', C.success, '#FFFFFF'];
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.25;
    const sp = (700 + r() * 900) * power;
    const vx = Math.cos(ang) * sp;
    const vy = Math.sin(ang) * sp;
    const drag = 2.2;
    const k = (1 - Math.exp(-drag * dt)) / drag;
    const px = x + vx * k + Math.sin(dt * 6 + i) * 14;
    const py = y + vy * k + 900 * dt * dt * 0.5;
    const rot = r() * TAU + dt * (r() - 0.5) * 16;
    const w = 12 + r() * 14;
    const h = 7 + r() * 8;
    const col = cols[Math.floor(r() * cols.length)];
    const a = clamp(1 - (dt - 1.6) / 1.0);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(1, Math.cos(dt * 10 + i));
    ctx.fillStyle = col;
    if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, h * 0.7, 0, TAU); ctx.fill(); }
    else ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

/** Anillos concéntricos que se expanden (impacto). */
export function burstRings(ctx, t, t0, x, y, { color = '#FFFFFF', n = 3, maxR = 420, dur = 0.9, lw = 10 } = {}) {
  for (let i = 0; i < n; i++) {
    const p = prog(t, t0 + i * 0.09, dur);
    if (p <= 0 || p >= 1) continue;
    ring(ctx, x, y, maxR * E.outCubic(p), rgba(color, (1 - p) * 0.8), lw * (1 - p) + 1);
  }
}

/** Destellos que salen disparados alrededor de un punto. */
export function sparkBurst(ctx, t, t0, x, y, { n = 10, dist = 260, color = '#FFFFFF', seed = 5, size = 26, dur = 0.9 } = {}) {
  const p = prog(t, t0, dur);
  if (p <= 0 || p >= 1) return;
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.5;
    const d = dist * (0.6 + r() * 0.5) * E.outCubic(p);
    const s = size * (0.6 + r() * 0.6) * Math.sin(Math.PI * clamp(p * 1.15));
    sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, s, color, p * 2);
  }
}

/** Destellos titilando en posiciones fijas (magia de IA). */
export function twinkles(ctx, t, pts, color = '#FFFFFF', alpha = 1) {
  for (const [x, y, s, ph] of pts) {
    const k = Math.max(0, Math.sin(t * 5 + ph));
    sparkle(ctx, x, y, s * k, rgba(color, alpha), t + ph);
  }
}

/** Revelado circular: dibuja `drawNew` dentro de un círculo creciente con borde de color. */
export function circleReveal(ctx, p, cx, cy, drawNew, { band = 0, bandColor = C.peach, maxR = 2300 } = {}) {
  if (p <= 0) return false;
  const r = maxR * p;
  if (band > 0) circle(ctx, cx, cy, r + band, bandColor);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, r), 0, TAU);
  ctx.clip();
  drawNew();
  ctx.restore();
  return true;
}

/** Barrido diagonal con franjas de color delante del nuevo cuadro. */
export function stripeWipe(ctx, p, drawNew, { colors = [C.peach, C.terra, C.cocoa], angle = -0.35, gap = 150 } = {}) {
  if (p <= 0) return;
  const span = H + W * 1.2;
  const lead = span * E.inOutCubic(p) * 1.25 - gap * colors.length;
  const poly = (offset) => {
    const off = lead - offset;
    ctx.beginPath();
    ctx.moveTo(-200, H + 200);
    ctx.lineTo(-200, H + 200 - off);
    ctx.lineTo(W + 200, H + 200 - off + Math.tan(angle) * (W + 400));
    ctx.lineTo(W + 200, H + 200);
    ctx.closePath();
  };
  colors.forEach((c, i) => {
    poly(-gap * (colors.length - i));
    ctx.fillStyle = c;
    ctx.fill();
  });
  ctx.save();
  poly(0);
  ctx.clip();
  drawNew();
  ctx.restore();
}

/** Cámara: pequeña sacudida (desplazamiento) para impactos. */
export function shake(t, t0, amp = 14, dur = 0.35) {
  const p = prog(t, t0, dur);
  if (p <= 0 || p >= 1) return [0, 0];
  const a = amp * (1 - p) * (1 - p);
  return [noise(t * 40, 1) * a, noise(t * 40, 2) * a];
}

/** Viñeta suave para dar profundidad. */
export function vignette(ctx, a = 0.22) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(30,18,12,0)');
  g.addColorStop(1, `rgba(30,18,12,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Grano de película muy sutil (ruido determinista por fotograma). */
let grainTiles = null;
export function grain(ctx, frame, alpha = 0.035) {
  if (!grainTiles) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const tile = grainTiles[frame % grainTiles.length];
  for (let y = 0; y < H; y += tile.height) for (let x = 0; x < W; x += tile.width) ctx.drawImage(tile, x, y);
  ctx.restore();
}
export function setGrain(tiles) { grainTiles = tiles; }

/** Etiqueta flotante tipo "pill" con ícono. */
export function pillTag(ctx, x, y, label, { iconFn, bg = '#FFFFFF', color = C.ink, size = 34, scale = 1, alpha = 1, rot = 0, font = 'P600' } = {}) {
  if (scale <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = `${size}px ${font}`;
  const tw = ctx.measureText(label).width;
  const h = size * 2.1;
  const iw = iconFn ? h * 0.78 : 0;
  const w = tw + size * 1.4 + iw;
  ctx.save();
  ctx.shadowColor = 'rgba(46,38,34,0.25)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
  if (iconFn) iconFn(-w / 2 + h * 0.5 + 4, 0, h * 0.72);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, -w / 2 + size * 0.7 + iw, size * 0.06);
  ctx.restore();
}
