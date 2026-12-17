// Utilidades 2D comunes de las escenas de «El jurado pregunta – Nivel 2» (extraídas del video 1 para reutilizarlas en
// los videos 2–10): curvas de animación (eo, eio, golpe, sacudir, vida), la ficha del tesista en casa, y piezas de
// diapositiva (encabezado, chip, íconos de libro y barras, visto, flecha, caja).
import { clamp, lerp, spring, TAU } from '../../core.mjs';
import { FICHAS } from '../personas.mjs';
import { P, rr, halo } from './escenas.mjs';

export const eo = (k) => 1 - (1 - clamp(k)) ** 3;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const golpe = (t, t0, d = 0.4) => (t < t0 || t > t0 + d ? 0 : Math.sin(((t - t0) / d) * Math.PI) * Math.exp(-((t - t0) / d) * 1.5));
export const sacudir = (t, t0, d = 0.45, amp = 0.02) => (t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / d));
/** Entrada con resorte en tIn y salida suave en tOut. */
export const vida = (t, tIn, tOut = Infinity, f = 2.4, z = 0.55, dOut = 0.3) => (t < tIn ? 0 : spring(t - tIn, f, z) * (t < tOut ? 1 : 1 - eio((t - tOut) / dOut)));

export const TESISTA_CASA = { ...FICHAS.tesista, sueter: true, saco: '#35598F', sacoS: '#26446F', camisa: '#E9EFF8' };

// ------------------------------------------------------------------ diapositivas (2D)
export function encabezadoDiapo(ctx, r, texto) {
  ctx.fillStyle = P.navy;
  ctx.fillRect(r.x, r.y, r.w, r.h * 0.17);
  ctx.fillStyle = P.oro;
  ctx.fillRect(r.x, r.y + r.h * 0.17, r.w, 5);
  ctx.font = `800 ${Math.round(r.h * 0.075)}px M800`;
  ctx.letterSpacing = '4px';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(texto, r.x + r.w * 0.05, r.y + r.h * 0.088);
  ctx.letterSpacing = '0px';
}
export function chip(ctx, x, y, texto, k, { tam = 34, fondo = '#E6EEF9', tinta = P.navy, borde = 'rgba(11,46,89,0.25)', rot = 0 } = {}) {
  if (k <= 0.01) return 0;
  ctx.save();
  ctx.font = `700 ${tam}px M700`;
  const w = ctx.measureText(texto).width + tam * 1.1, h = tam * 1.7;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(Math.min(k, 1.15), Math.min(k, 1.15));
  ctx.globalAlpha *= clamp(k * 2);
  ctx.shadowColor = 'rgba(11,46,89,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = borde; ctx.stroke();
  ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 2);
  ctx.restore();
  return w;
}
export function iconoLibro(ctx, x, y, s, color = P.oroL) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-22, -26, -40, -20); ctx.lineTo(-40, 22); ctx.quadraticCurveTo(-22, 16, 0, 26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(22, -26, 40, -20); ctx.lineTo(40, 22); ctx.quadraticCurveTo(22, 16, 0, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function iconoBarras(ctx, x, y, s, color = P.navy) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color;
  [[-30, 18], [-8, 32], [14, 46]].forEach(([bx, h]) => { rr(ctx, bx, 24 - h, 16, h, 4); ctx.fill(); });
  ctx.fillRect(-38, 26, 76, 5);
  ctx.restore();
}
export function visto(ctx, x, y, r, k = 1, color = P.verde) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.min(1.15, k), Math.min(1.15, k));
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke();
  ctx.restore();
}
export function flecha(ctx, x0, y0, x1, y1, k, { color = P.oro, ancho = 10 } = {}) {
  if (k <= 0.01) return;
  const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(ancho * 2.4, 0); ctx.lineTo(-ancho * 0.6, -ancho * 2); ctx.lineTo(-ancho * 0.6, ancho * 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function caja(ctx, cx, cy, w, h, texto, k, { fondo = P.navy, tinta = '#FFFFFF', icono = null, tam = 40, brillo = 0 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  const s = Math.min(1.12, k);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(k * 2);
  if (brillo > 0) halo(ctx, 0, 0, w * 0.9, '242,201,106', 0.45 * brillo);
  ctx.shadowColor = 'rgba(11,27,51,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = P.oro; ctx.stroke();
  if (icono) icono(ctx, 0, -h * 0.16);
  ctx.font = `800 ${tam}px M800`;
  ctx.letterSpacing = '2px';
  ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, icono ? h * 0.24 : 2);
  ctx.restore();
}
