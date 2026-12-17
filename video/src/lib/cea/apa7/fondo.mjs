// Fondo de la serie APA 7: azul marino profundo con un resplandor detrás del escenario, una retícula de puntos dorados
// que sube muy despacio y signos de cita flotando en tres profundidades («“ ”», «( )», «p.», «et al.», «¶», «2023»…),
// desenfocados según su distancia (sprites precalculados: nada se desenfoca fotograma a fotograma). Más efectos de
// pantalla deterministas: viñeta, polvo dorado, destellos, ondas, rayos y confeti.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU } from '../../core.mjs';
import { W, H, A, azar, eo, halo, lin, rad, medir } from './base.mjs';

// ------------------------------------------------------------------ capas fijas
let BASE = null, PUNTOS = null, VINETA = null;
function capas() {
  if (BASE) return;
  BASE = createCanvas(W, H);
  let g = BASE.getContext('2d');
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#0D3466'], [0.45, A.navyD], [1, A.navyN]]);
  g.fillRect(0, 0, W, H);
  g.fillStyle = rad(g, 540, 760, 40, 980, [[0, 'rgba(47,107,196,0.42)'], [0.55, 'rgba(22,71,127,0.16)'], [1, 'rgba(22,71,127,0)']]);
  g.fillRect(0, 0, W, H);
  // retícula de puntos (dos alturas para poder desplazarla en bucle)
  PUNTOS = createCanvas(W, H + 60);
  g = PUNTOS.getContext('2d');
  for (let y = 0; y < H + 60; y += 60) {
    for (let x = 30; x < W; x += 60) {
      const d = Math.hypot(x - 540, y - 800) / 1100;
      g.fillStyle = `rgba(242,201,106,${0.12 * clamp(1.15 - d)})`;
      g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill();
    }
  }
  VINETA = createCanvas(W, H);
  g = VINETA.getContext('2d');
  g.fillStyle = rad(g, 540, 900, 520, 1250, [[0, 'rgba(1,6,18,0)'], [1, 'rgba(1,6,18,0.72)']]);
  g.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ signos flotantes
const SIGNOS = ['“ ”', '( )', 'p. 25', 'et al.', '¶', '2023', '« »', 'APA', '&', 'pp.', '( , )', 'párr.', 'cita', 'DOI'];
let FLOT = null;
function sprite(txt, size, blur, alpha, color) {
  const w = Math.ceil(medir(txt, 'T700', size) + size + blur * 4), h = Math.ceil(size * 1.6 + blur * 4);
  const c = createCanvas(w, h);
  const g = c.getContext('2d');
  if (blur > 0.3) g.filter = `blur(${blur}px)`;
  g.font = `${size}px T700`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = color; g.globalAlpha = alpha;
  g.fillText(txt, w / 2, h / 2);
  return c;
}
function flotantes() {
  if (FLOT) return FLOT;
  FLOT = [];
  for (let i = 0; i < 20; i++) {
    const prof = [0.35, 0.6, 1][i % 3];                    // 1 = cerca (grande, desenfocado), 0.35 = lejos (nítido, tenue)
    const txt = SIGNOS[Math.floor(azar(i, 3) * SIGNOS.length)];
    const size = Math.round(lerp(34, 120, prof) * lerp(0.8, 1.2, azar(i, 5)));
    const blur = prof === 1 ? 7 : prof === 0.6 ? 2.2 : 0;
    const color = azar(i, 8) > 0.55 ? '#F2C96A' : '#9CC3FF';
    FLOT.push({
      img: sprite(txt, size, blur, lerp(0.07, 0.15, prof), color),
      x: azar(i, 11) * W, y: azar(i, 13) * (H + 400) - 200, prof,
      vel: lerp(10, 34, prof), fase: azar(i, 17) * TAU, rot: (azar(i, 19) - 0.5) * 0.5,
    });
  }
  return FLOT;
}

/**
 * Fondo completo. o: { cam: [dx, dy] (paralaje según la cámara), brillo, rojo (0..1 velo de alerta), signos (0..1) }
 */
export function fondo(ctx, t, { cam = [0, 0], brillo = 1, rojo = 0, signos = 1, puntos = 1 } = {}) {
  capas();
  ctx.save();
  ctx.drawImage(BASE, 0, 0);
  if (brillo !== 1) { ctx.fillStyle = brillo < 1 ? `rgba(1,6,18,${1 - brillo})` : `rgba(47,107,196,${(brillo - 1) * 0.3})`; ctx.fillRect(0, 0, W, H); }
  if (puntos > 0) {
    ctx.globalAlpha = puntos;
    const dy = -((t * 9 + cam[1] * 0.15) % 60);
    ctx.drawImage(PUNTOS, cam[0] * 0.12, dy);
    ctx.globalAlpha = 1;
  }
  if (signos > 0) {
    for (const s of flotantes()) {
      const y = ((s.y - t * s.vel - cam[1] * s.prof * 0.3) % (H + 400) + H + 400) % (H + 400) - 200;
      const x = s.x + Math.sin(t * 0.35 + s.fase) * 26 * s.prof + cam[0] * s.prof * 0.3;
      ctx.save();
      ctx.globalAlpha = signos;
      ctx.translate(x, y); ctx.rotate(s.rot + Math.sin(t * 0.3 + s.fase) * 0.08);
      ctx.drawImage(s.img, -s.img.width / 2, -s.img.height / 2);
      ctx.restore();
    }
  }
  if (rojo > 0.003) {
    ctx.fillStyle = rad(ctx, 540, 820, 200, 1300, [[0, `rgba(224,49,43,${0.35 * rojo})`], [1, `rgba(120,10,10,${0.75 * rojo})`]]);
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
export function vineta(ctx, a = 1) {
  capas();
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(VINETA, 0, 0); ctx.restore();
}

/** Polvo dorado que flota (determinista). */
export function polvo(ctx, t, { n = 34, semilla = 2, a = 1, zona = [0, 0, W, H] } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = zona[0] + ((azar(i, semilla) * zona[2] + Math.sin(t * 0.4 + i) * 30) % zona[2]);
    const y = zona[1] + (((azar(i, semilla + 1) * zona[3] - t * (14 + 20 * azar(i, semilla + 2))) % zona[3]) + zona[3]) % zona[3];
    const r = 1.2 + 2.6 * azar(i, semilla + 3);
    const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + azar(i, semilla + 4) * 2) + i * 2.1);
    ctx.fillStyle = `rgba(242,201,106,${a * (0.18 + 0.4 * tw)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** Onda circular que se expande desde (x, y) en t0. */
export function onda(ctx, x, y, t, t0, { r0 = 30, r1 = 380, d = 0.55, color = '242,201,106', ancho = 12, a = 1, achata = 1 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${color},${a * (1 - u) ** 1.2})`;
  ctx.lineWidth = ancho * (1 - u) + 1;
  ctx.beginPath(); ctx.ellipse(x, y, lerp(r0, r1, eo(u)), lerp(r0, r1, eo(u)) * achata, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
/** Ráfaga de trazos radiales (impacto). */
export function rafaga(ctx, x, y, t, t0, { n = 14, r0 = 90, r1 = 420, d = 0.4, color = '255,232,170', ancho = 9, semilla = 1, a = 1 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + azar(i, semilla) * 0.3;
    const ra = lerp(r0, r1, eo(u)) * lerp(0.75, 1.1, azar(i, semilla + 1));
    const rb = ra + lerp(70, 10, u) * lerp(0.6, 1.3, azar(i, semilla + 2));
    ctx.strokeStyle = `rgba(${color},${a * (1 - u)})`;
    ctx.lineWidth = ancho * (1 - u * 0.7);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * ra, y + Math.sin(ang) * ra); ctx.lineTo(x + Math.cos(ang) * rb, y + Math.sin(ang) * rb); ctx.stroke();
  }
  ctx.restore();
}
/** Brillitos (estrellas de cuatro puntas) alrededor de (x, y). */
export function brillitos(ctx, x, y, t, t0, { n = 8, r = 170, d = 1.0, tam = 18, semilla = 2, a = 1, color = '#FFE7A8' } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + azar(i, semilla) * 0.8;
    const rr = r * lerp(0.6, 1.15, azar(i, semilla + 1)) * eo(u);
    const s = tam * lerp(0.6, 1.2, azar(i, semilla + 2)) * Math.sin(Math.min(1, u * 1.3) * Math.PI);
    if (s <= 0.3) continue;
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
    ctx.globalAlpha = a * (1 - u * 0.5);
    ctx.beginPath();
    ctx.moveTo(px, py - s); ctx.quadraticCurveTo(px, py, px + s, py); ctx.quadraticCurveTo(px, py, px, py + s);
    ctx.quadraticCurveTo(px, py, px - s, py); ctx.quadraticCurveTo(px, py, px, py - s); ctx.fill();
  }
  ctx.restore();
}
/** Rayos de luz girando detrás de algo (x, y). */
export function rayos(ctx, x, y, t, a = 1, { n = 14, r = 820, ancho = 0.11, vel = 0.22, color = '255,214,140' } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(t * vel);
  ctx.fillStyle = rad(ctx, 0, 0, 0, r, [[0, `rgba(${color},${0.32 * a})`], [1, `rgba(${color},0)`]]);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0 - ancho, a0 + ancho); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/** Confeti con física simple desde arriba o desde un punto. */
export function confeti(ctx, t, t0, { n = 80, d = 3.0, desde = null, fuerza = 1, semilla = 9, a = 1 } = {}) {
  const u = t - t0;
  if (u <= 0 || u >= d) return;
  const cols = ['#F2C96A', '#FFFFFF', '#2F6BC4', '#1E9E5E', '#E0564B', '#9CC3FF'];
  ctx.save();
  for (let i = 0; i < n; i++) {
    let x, y;
    if (desde) {
      const ang = -Math.PI / 2 + (azar(i, semilla) - 0.5) * 2.4;
      const v = (700 + 900 * azar(i, semilla + 1)) * fuerza;
      x = desde[0] + Math.cos(ang) * v * u * 0.85 + Math.sin(u * 6 + i) * 14;
      y = desde[1] + Math.sin(ang) * v * u + 1100 * u * u;
    } else {
      x = azar(i, semilla) * W + Math.sin(u * 3 + i) * 40;
      y = -40 - azar(i, semilla + 1) * 500 + (500 + 380 * azar(i, semilla + 2)) * u;
    }
    const s = 9 + 9 * azar(i, semilla + 3);
    ctx.globalAlpha = a * clamp((d - u) / 0.6);
    ctx.fillStyle = cols[i % cols.length];
    ctx.save();
    ctx.translate(x, y); ctx.rotate(u * (4 + 6 * azar(i, semilla + 4)) + i);
    ctx.scale(1, Math.abs(Math.cos(u * 7 + i)));
    ctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6);
    ctx.restore();
  }
  ctx.restore();
}
/** Destello que cubre la pantalla (a 0..1). */
export function destello(ctx, a, color = '255,246,220') {
  if (a <= 0.01) return;
  ctx.save();
  ctx.fillStyle = `rgba(${color},${clamp(a)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
/** Halo dorado reutilizable (re-exportado para las escenas). */
export { halo };
