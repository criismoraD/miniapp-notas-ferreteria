// GROUP CEA · serie «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (TikTok / Reels, 9:16, 1080×1920).
// Base común: paleta (azul marino #0B2E59, dorado #C89B3C y blanco de la identidad de la serie), fuentes (Montserrat
// para la interfaz; Tinos —métrica de Times New Roman— para los documentos y las citas, con cursiva real para los
// títulos de las referencias), curvas de animación, texto e íconos vectoriales (sin emojis: las fuentes no los tienen).
import { GlobalFonts, createCanvas } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../../assets.mjs';
import { clamp, lerp, TAU, spring } from '../../core.mjs';
import { registerCeaFonts, loadCeaLogos } from '../brand.mjs';
import { loadBuho } from '../buho.mjs';

registerCeaFonts();
{
  const f = (pkg, file) => path.join(VIDEO, 'node_modules/@fontsource', pkg, 'files', file);
  GlobalFonts.registerFromPath(f('tinos', 'tinos-latin-400-normal.woff2'), 'T400');
  GlobalFonts.registerFromPath(f('tinos', 'tinos-latin-400-italic.woff2'), 'T400i');
  GlobalFonts.registerFromPath(f('tinos', 'tinos-latin-700-normal.woff2'), 'T700');
  GlobalFonts.registerFromPath(f('tinos', 'tinos-latin-700-italic.woff2'), 'T700i');
  for (const w of [600, 800]) GlobalFonts.registerFromPath(f('montserrat', `montserrat-latin-${w}-italic.woff2`), `M${w}i`);
}
await loadCeaLogos();
await loadBuho();

export const W = 1080, H = 1920;
export const A = {
  navy: '#0B2E59', navyD: '#061B3A', navyN: '#030E22', navyM: '#16477F', navyL: '#2A5BAA', azul: '#2F6BC4', celeste: '#9CC3FF',
  oro: '#C89B3C', oroL: '#F2C96A', oroD: '#8F6A22', oroP: '#FBEFD2',
  blanco: '#FFFFFF', papel: '#FFFDF8', tinta: '#0B1B33', tinta2: '#33415C', gris: '#A9B8D3', grisP: '#E6EBF3', linea: '#D9E0EB',
  rojo: '#E0312B', rojoD: '#A81E19', rojoP: '#FDE6E4', verde: '#1E9E5E', verdeD: '#137445', verdeP: '#DDF4E7', ambar: '#F2A424',
};

// ------------------------------------------------------------------ curvas
export const sstep = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const eo = (k) => 1 - (1 - clamp(k)) ** 3;
export const eo5 = (k) => 1 - (1 - clamp(k)) ** 5;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; };
export const eback = (k, s = 1.7) => { k = clamp(k); return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
/** 0 → 1 en d s desde a; 1 → 0 en dOut s desde b. */
export const ventana = (t, a, b = Infinity, d = 0.25, dOut = 0.25) => Math.min(sstep((t - a) / d), 1 - sstep((t - b) / dOut));
/** Entrada con resorte (sobrepasa un poco) y salida suave. */
export const resorte = (t, a, b = Infinity, f = 2.6, z = 0.55, dOut = 0.22) =>
  t < a ? 0 : Math.max(0, Math.min(spring(t - a, f, z), 1 - sstep((t - b) / dOut)));
/** Pulso breve 0 → 1 → 0 (sube en 0,05 s y baja en d). */
export const pulso = (t, t0, d = 0.35) => (t < t0 - 0.05 || t > t0 + d ? 0 : t < t0 ? (t - t0 + 0.05) / 0.05 : (1 - (t - t0) / d) ** 2);
/** Sacudida que se apaga: [dx, dy]. */
export function sacudida(t, t0, d = 0.32, amp = 12, semilla = 1) {
  if (t < t0 || t > t0 + d) return [0, 0];
  const k = (1 - (t - t0) / d) ** 1.6;
  return [amp * k * Math.sin((t - t0) * 71 + semilla), amp * 0.7 * k * Math.sin((t - t0) * 53 + semilla * 2.1)];
}
export const azar = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 0.5) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------ texto
const MED = createCanvas(8, 8).getContext('2d');
const CACHE = new Map();
export function medir(s, f = 'M800', size = 40, ls = 0) {
  const k = `${f}|${size}|${ls}|${s}`;
  let v = CACHE.get(k);
  if (v == null) {
    MED.font = `${size}px ${f}`;
    MED.letterSpacing = `${ls}px`;
    v = MED.measureText(s).width;
    CACHE.set(k, v);
  }
  return v;
}
/** Texto con opciones; si maxW, se comprime en horizontal para caber. Devuelve el ancho dibujado. */
export function texto(ctx, s, x, y, { f = 'M800', size = 40, color = A.blanco, align = 'left', base = 'middle', ls = 0, alpha = 1,
  maxW = null, sombra = null, trazo = null, grosor = 0 } = {}) {
  if (alpha <= 0.003 || !s) return 0;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.font = `${size}px ${f}`;
  ctx.letterSpacing = `${ls}px`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  let w = ctx.measureText(s).width;
  if (maxW && w > maxW) {
    const k = maxW / w;
    const ox = align === 'center' ? x : align === 'right' ? x : x;
    ctx.translate(ox, y); ctx.scale(k, 1); ctx.translate(-ox, -y);
    w = maxW;
  }
  if (sombra) { ctx.shadowColor = sombra[0]; ctx.shadowBlur = sombra[1]; ctx.shadowOffsetY = sombra[2] ?? 0; }
  if (trazo && grosor > 0) {
    ctx.lineJoin = 'round'; ctx.lineWidth = grosor; ctx.strokeStyle = trazo;
    ctx.strokeText(s, x, y);
    ctx.shadowColor = 'transparent';
  }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
  return w;
}
/** Parte un texto en renglones que no pasen de maxW. */
export function envolver(s, f, size, maxW, ls = 0) {
  const out = [];
  let cur = '';
  for (const p of String(s).split(/\s+/).filter(Boolean)) {
    const prueba = cur ? cur + ' ' + p : p;
    if (cur && medir(prueba, f, size, ls) > maxW) { out.push(cur); cur = p; } else cur = prueba;
  }
  if (cur) out.push(cur);
  return out;
}

// ------------------------------------------------------------------ formas
export function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export const oroGrad = (ctx, x0, y0, x1, y1) =>
  lin(ctx, x0, y0, x1, y1, [[0, '#B8892F'], [0.42, '#F3CD6E'], [0.62, '#E9BE5C'], [1, '#B07F28']]);
export function sombra(ctx, color = 'rgba(0,8,30,0.5)', blur = 30, y = 12, x = 0) {
  ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = y; ctx.shadowOffsetX = x;
}
export function sinSombra(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
/** Halo suave (degradado radial, sin filtros). */
export function halo(ctx, x, y, r, color = '242,201,106', a = 0.5) {
  if (a <= 0.003 || r <= 1) return;
  ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, `rgba(${color},${a})`], [0.4, `rgba(${color},${a * 0.42})`], [1, `rgba(${color},0)`]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
/** Aplica escala alrededor de (cx, cy). */
export function escalarEn(ctx, cx, cy, sx, sy = sx) { ctx.translate(cx, cy); ctx.scale(sx, sy); ctx.translate(-cx, -cy); }

// ------------------------------------------------------------------ íconos (centrados en x, y; s = tamaño en px)
function trazoIcono(ctx, x, y, s, color, lw, fn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.translate(-12, -12);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  fn(ctx);
  ctx.restore();
}
/** Visto que se traza (k 0..1). */
export function trazoVisto(ctx, x, y, s, k = 1, color = A.blanco, lw = null) {
  if (k <= 0) return;
  const pts = [[-0.42, 0.04], [-0.12, 0.34], [0.46, -0.3]];
  const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
  const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  const d = clamp(k) * (l1 + l2);
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  if (d <= l1) ctx.lineTo(lerp(pts[0][0], pts[1][0], d / l1), lerp(pts[0][1], pts[1][1], d / l1));
  else { ctx.lineTo(...pts[1]); const u = (d - l1) / l2; ctx.lineTo(lerp(pts[1][0], pts[2][0], u), lerp(pts[1][1], pts[2][1], u)); }
  ctx.strokeStyle = color; ctx.lineWidth = (lw ?? s * 0.17) / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}
export function trazoCruz(ctx, x, y, s, k = 1, color = A.blanco, lw = null) {
  if (k <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.lineWidth = lw ?? s * 0.17; ctx.lineCap = 'round';
  const a = clamp(k * 2), b = clamp(k * 2 - 1), r = s * 0.34;
  ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(lerp(-r, r, a), lerp(-r, r, a)); ctx.stroke();
  if (b > 0) { ctx.beginPath(); ctx.moveTo(r, -r); ctx.lineTo(lerp(r, -r, b), lerp(-r, r, b)); ctx.stroke(); }
  ctx.restore();
}
/** Círculo con visto (verde) o cruz (roja); k = escala de entrada; trazo = cuánto del signo se ve. */
export function insignia(ctx, x, y, r, tipo = 'bien', k = 1, trazo = 1, { borde = A.blanco } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = tipo === 'bien' ? A.verde : A.rojo; ctx.fill();
  if (borde) { ctx.lineWidth = r * 0.13; ctx.strokeStyle = borde; ctx.stroke(); }
  if (tipo === 'bien') trazoVisto(ctx, 0, 0, r * 1.6, trazo, A.blanco, r * 0.24);
  else trazoCruz(ctx, 0, 0, r * 1.35, trazo, A.blanco, r * 0.22);
  ctx.restore();
}
export const icoCandado = (ctx, x, y, s, color = A.oroL, abierto = 0) => trazoIcono(ctx, x, y, s, color, 2.4, (c) => {
  rr(c, 5, 10.5, 14, 11, 2.5); c.fill();
  c.beginPath(); c.moveTo(8, 10.5); c.lineTo(8, 7.5 - abierto * 2); c.arc(12, 7.5 - abierto * 2, 4, Math.PI, 0); c.lineTo(16, 10.5 - abierto * 4); c.stroke();
});
export const icoLibro = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 1.9, (c) => {
  c.beginPath(); c.moveTo(12, 6.5); c.bezierCurveTo(9.5, 4.8, 6, 4.6, 3, 5.4); c.lineTo(3, 19); c.bezierCurveTo(6, 18.2, 9.5, 18.4, 12, 20);
  c.bezierCurveTo(14.5, 18.4, 18, 18.2, 21, 19); c.lineTo(21, 5.4); c.bezierCurveTo(18, 4.6, 14.5, 4.8, 12, 6.5); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(12, 6.5); c.lineTo(12, 20); c.stroke();
});
export const icoReloj = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 2, (c) => {
  c.beginPath(); c.arc(12, 12, 8.5, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(12, 7.5); c.lineTo(12, 12); c.lineTo(15.2, 14); c.stroke();
});
export const icoWeb = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 1.8, (c) => {
  rr(c, 3, 4.5, 18, 15, 2.5); c.stroke();
  c.beginPath(); c.moveTo(3, 8.5); c.lineTo(21, 8.5); c.stroke();
  for (const xx of [5.6, 7.8, 10]) { c.beginPath(); c.arc(xx, 6.5, 0.7, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(6, 12); c.lineTo(18, 12); c.moveTo(6, 15); c.lineTo(14, 15); c.stroke();
});
export const icoDoc = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 1.8, (c) => {
  c.beginPath(); c.moveTo(6, 3); c.lineTo(14.5, 3); c.lineTo(19, 7.5); c.lineTo(19, 21); c.lineTo(6, 21); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(14.5, 3); c.lineTo(14.5, 7.5); c.lineTo(19, 7.5); c.stroke();
  c.beginPath(); c.moveTo(9, 11.5); c.lineTo(16, 11.5); c.moveTo(9, 14.5); c.lineTo(16, 14.5); c.moveTo(9, 17.5); c.lineTo(13.5, 17.5); c.stroke();
});
export const icoPin = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 2, (c) => {
  c.beginPath(); c.moveTo(12, 21.5); c.bezierCurveTo(7, 15.5, 5, 12.5, 5, 9.5); c.arc(12, 9.5, 7, Math.PI, 0); c.bezierCurveTo(19, 12.5, 17, 15.5, 12, 21.5); c.closePath(); c.stroke();
  c.beginPath(); c.arc(12, 9.5, 2.6, 0, TAU); c.fill();
});
export const icoEtiqueta = (ctx, x, y, s, color = A.oroL) => trazoIcono(ctx, x, y, s, color, 2, (c) => {
  c.beginPath(); c.moveTo(3.5, 4); c.lineTo(11.5, 4); c.lineTo(20.5, 13); c.lineTo(12.5, 21); c.lineTo(3.5, 12); c.closePath(); c.stroke();
  c.beginPath(); c.arc(8, 8.5, 1.6, 0, TAU); c.fill();
});
export const icoAlerta = (ctx, x, y, s, color = A.ambar, tinta = A.navyN) => trazoIcono(ctx, x, y, s, color, 1.5, (c) => {
  c.beginPath(); c.moveTo(12, 2.8); c.lineTo(22, 20.5); c.lineTo(2, 20.5); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2.6; c.stroke(); c.fill();
  c.fillStyle = tinta; rr(c, 10.8, 8.2, 2.4, 7, 1.2); c.fill(); c.beginPath(); c.arc(12, 17.6, 1.35, 0, TAU); c.fill();
});
export const icoCompartir = (ctx, x, y, s, color = A.blanco) => trazoIcono(ctx, x, y, s, color, 2, (c) => {
  c.beginPath(); c.moveTo(13.5, 4); c.lineTo(21, 11); c.lineTo(13.5, 18); c.lineTo(13.5, 14); c.bezierCurveTo(8.5, 14, 5, 15.5, 3, 20);
  c.bezierCurveTo(3.5, 13, 7, 8.8, 13.5, 8); c.closePath(); c.fill();
});
export const icoMas = (ctx, x, y, s, color = A.blanco) => trazoIcono(ctx, x, y, s, color, 3.2, (c) => {
  c.beginPath(); c.moveTo(12, 5); c.lineTo(12, 19); c.moveTo(5, 12); c.lineTo(19, 12); c.stroke();
});
export const icoCorazon = (ctx, x, y, s, color = '#FF3B5C') => trazoIcono(ctx, x, y, s, color, 1, (c) => {
  c.beginPath(); c.moveTo(12, 20.5); c.bezierCurveTo(4, 15, 2, 11, 2.5, 7.8); c.bezierCurveTo(3, 4.6, 7.5, 3, 12, 7.2);
  c.bezierCurveTo(16.5, 3, 21, 4.6, 21.5, 7.8); c.bezierCurveTo(22, 11, 20, 15, 12, 20.5); c.closePath(); c.fill();
});
export const icoChat = (ctx, x, y, s, color = A.blanco) => trazoIcono(ctx, x, y, s, color, 1, (c) => {
  c.beginPath(); c.ellipse(12, 11, 9.5, 7.8, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(6, 16); c.lineTo(4, 21.5); c.lineTo(10.5, 18); c.closePath(); c.fill();
});
export const icoEnlace = (ctx, x, y, s, color = A.blanco) => trazoIcono(ctx, x, y, s, color, 2.4, (c) => {
  c.beginPath(); c.moveTo(10, 14); c.lineTo(14, 10); c.stroke();
  rr(c, 3.2, 11.2, 9.5, 6.5, 3.25); c.save(); c.translate(8, 14.5); c.rotate(-Math.PI / 4); c.translate(-8, -14.5); c.restore();
  c.beginPath(); c.moveTo(9.2, 17.6); c.lineTo(7.6, 19.2); c.arc(5.8, 17.4, 2.5, Math.PI * 0.25, Math.PI * 1.25); c.lineTo(6.4, 12.8); c.stroke();
  c.beginPath(); c.moveTo(14.8, 6.4); c.lineTo(16.4, 4.8); c.arc(18.2, 6.6, 2.5, Math.PI * 1.25, Math.PI * 0.25); c.lineTo(17.6, 11.2); c.stroke();
});

/** Lupa (lente con brillo y mango). (x, y) = centro del lente; r = radio del lente. */
export function lupa(ctx, x, y, r, { ang = 0.8, alpha = 1, aro = '#1D2B44' } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.save();
  ctx.rotate(ang);
  sombra(ctx, 'rgba(0,8,30,0.45)', 16, 6);
  rr(ctx, r * 0.92, -r * 0.16, r * 1.15, r * 0.32, r * 0.16);
  ctx.fillStyle = lin(ctx, 0, -r * 0.16, 0, r * 0.16, [[0, '#8B5E34'], [1, '#5A3A1E']]); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = 'rgba(190,225,255,0.16)'; ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = r * 0.17; ctx.strokeStyle = aro; ctx.stroke();
  ctx.lineWidth = r * 0.06; ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.93, -2.6, -1.6); ctx.stroke();
  ctx.restore();
}

/** Bombilla (idea) con brillo; k = escala, luz = 0..1. */
export function bombilla(ctx, x, y, s, { k = 1, luz = 1, rot = 0 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * s / 100, k * s / 100);
  if (luz > 0) halo(ctx, 0, -10, 120, '255,224,140', 0.55 * luz);
  ctx.beginPath();
  ctx.moveTo(-22, 26); ctx.bezierCurveTo(-24, 12, -42, 2, -42, -22); ctx.arc(0, -22, 42, Math.PI, 0); ctx.bezierCurveTo(42, 2, 24, 12, 22, 26); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -64, 0, 26, [[0, '#FFF6C9'], [0.6, '#FFD95A'], [1, '#F2B630']]); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#C8901E'; ctx.stroke();
  ctx.strokeStyle = 'rgba(200,120,20,0.8)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-9, 22); ctx.lineTo(-9, 2); ctx.lineTo(0, -8); ctx.lineTo(9, 2); ctx.lineTo(9, 22); ctx.stroke();
  for (const [yy, ww] of [[30, 46], [40, 42], [50, 34]]) { rr(ctx, -ww / 2, yy - 4, ww, 9, 4.5); ctx.fillStyle = '#7C8AA3'; ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-18, -36, 8, 14, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Flecha curva con punta que se dibuja de 0 a k. */
export function flecha(ctx, x0, y0, x1, y1, k, { color = A.oroL, ancho = 8, curva = 0, punta = 26, alpha = 1, guion = null } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return;
  const mx = (x0 + x1) / 2 + (y1 - y0) * curva, my = (y0 + y1) / 2 - (x1 - x0) * curva;
  const P = (u) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1];
  const n = 28, u1 = clamp(k);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (guion) ctx.setLineDash(guion);
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const [x, y] = P((i / n) * u1); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.setLineDash([]);
  if (punta > 0 && u1 > 0.15) {
    const [ax, ay] = P(u1), [bx, by] = P(Math.max(0, u1 - 0.04));
    const a = Math.atan2(ay - by, ax - bx);
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(a) * punta * 0.35, ay + Math.sin(a) * punta * 0.35);
    ctx.lineTo(ax + Math.cos(a + 2.5) * punta, ay + Math.sin(a + 2.5) * punta);
    ctx.lineTo(ax + Math.cos(a - 2.5) * punta, ay + Math.sin(a - 2.5) * punta);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Mano de tutorial (punta del índice en x, y); press 0..1. */
export function mano(ctx, x, y, { press = 0, alpha = 1, s = 1, rot = -0.3 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.rotate(rot);
  const k = s * (1 - 0.1 * press);
  ctx.scale(k, k);
  const forma = () => {
    ctx.beginPath();
    ctx.roundRect(-13, 0, 26, 92, 13);
    ctx.roundRect(-15, 58, 76, 92, 26);
    ctx.roundRect(12, 46, 24, 54, 12);
    ctx.roundRect(33, 54, 22, 50, 11);
    ctx.roundRect(51, 66, 19, 44, 9.5);
  };
  const pulgar = () => { ctx.save(); ctx.translate(-14, 108); ctx.rotate(-0.75); ctx.beginPath(); ctx.roundRect(-14, -46, 28, 60, 14); ctx.restore(); };
  ctx.save(); ctx.translate(8, 14); ctx.fillStyle = 'rgba(0,8,30,0.3)'; forma(); ctx.fill(); pulgar(); ctx.fill(); ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = A.navyN; ctx.lineWidth = 9;
  forma(); ctx.stroke(); pulgar(); ctx.stroke();
  ctx.fillStyle = A.blanco; forma(); ctx.fill(); pulgar(); ctx.fill();
  ctx.strokeStyle = 'rgba(3,14,34,0.3)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x0, y0, y1] of [[35, 64, 84], [53, 74, 92]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke(); }
  ctx.restore();
}
/** Onda de toque. */
export function toque(ctx, x, y, t, t0, { color = '255,255,255', r1 = 90, d = 0.45 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${color},${0.85 * (1 - u)})`;
  ctx.lineWidth = 8 * (1 - u) + 1.5;
  ctx.beginPath(); ctx.arc(x, y, 16 + r1 * eo(u), 0, TAU); ctx.stroke();
  ctx.fillStyle = `rgba(${color},${0.35 * (1 - u)})`;
  ctx.beginPath(); ctx.arc(x, y, 22 * (1 - u * 0.5), 0, TAU); ctx.fill();
  ctx.restore();
}
