// Efectos 2D «con jugo» de «El jurado pregunta – Nivel 2» (desde el video 2): golpes y temblores de cámara, ráfagas
// de impacto, chispas, confeti, ondas de choque, barridos de luz, rayos giratorios, sellos que caen y golpean, palabras
// cinéticas con resaltador, insignia «VS», líneas de foco (manga), eslabones que se cierran y destello blanco.
// Todo es determinista (depende solo de t): el render por fotogramas es reproducible y se puede pedir cualquier cuadro.
import { clamp, lerp, spring, TAU } from '../../core.mjs';
import { P, rr, halo } from './escenas.mjs';

const fr = (x) => x - Math.floor(x);
/** Pseudoazar estable en [0, 1) para el índice i y la semilla s. */
export const azar = (i, s = 0) => fr(Math.sin(i * 127.1 + s * 311.7 + 0.5) * 43758.5453);
const eo = (k) => 1 - (1 - clamp(k)) ** 3;
const ei = (k) => clamp(k) ** 3;
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

// ---------------------------------------------------------------- cámara
/** Golpe de zoom (punch-in) en t0: sube en ~0,07 s y vuelve suave. Devuelve el zoom extra (sumar a cam.z). */
export function golpeZoom(t, t0, amp = 0.07, pico = 0.07) {
  const tau = t - t0;
  if (tau <= 0 || tau > pico * 9) return 0;
  const u = tau / pico;
  return amp * u * Math.exp(1 - u);
}
/** Temblor de cámara que se apaga (px de pantalla): { dx, dy, rot }. */
export function temblor(t, t0, d = 0.42, amp = 14) {
  const tau = t - t0;
  if (tau <= 0 || tau > d) return { dx: 0, dy: 0, rot: 0 };
  const a = amp * (1 - tau / d) ** 2;
  return { dx: a * Math.sin(tau * 83 + 1.3), dy: a * 0.8 * Math.sin(tau * 71 + 0.4), rot: a * 0.0011 * Math.sin(tau * 57) };
}
/**
 * Suma varios golpes/temblores a una cámara { x, y, z, rot }. golpes: [[t0, amp]], temblores: [[t0, amp, d]].
 * El temblor va en sx, sy (no en dx, dy) para que no dispare el desenfoque de movimiento de los barridos.
 */
export function conJugo(cam, t, { golpes = [], temblores = [] } = {}) {
  const c = { dx: 0, dy: 0, sx: 0, sy: 0, rot: 0, ...cam };
  for (const [t0, amp = 0.07] of golpes) c.z += golpeZoom(t, t0, amp);
  for (const [t0, amp = 14, d = 0.42] of temblores) {
    const s = temblor(t, t0, d, amp);
    c.sx += s.dx; c.sy += s.dy; c.rot += s.rot;
  }
  return c;
}

// ---------------------------------------------------------------- partículas y destellos
/** Ráfaga radial de líneas de impacto desde (x, y): nace en t0 y dura d. */
export function rafaga(ctx, x, y, t, t0, { n = 16, r0 = 60, r1 = 360, d = 0.42, color = '255,232,170', ancho = 8, semilla = 1, a = 1, rot = 0 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const al = a * (1 - u) ** 1.1;
  for (let i = 0; i < n; i++) {
    const ang = rot + (i / n) * TAU + (azar(i, semilla) - 0.5) * 0.3;
    const L = 0.6 + 0.4 * azar(i + 31, semilla);
    const head = lerp(r0, r1 * L, eo(u));
    const tail = lerp(r0, r1 * L, ei(u) * 0.92 + 0.08 * u);
    if (head - tail < 2) continue;
    const c = Math.cos(ang), s = Math.sin(ang);
    ctx.strokeStyle = `rgba(${color},${al})`;
    ctx.lineWidth = ancho * (1 - u * 0.6) * (0.6 + 0.4 * azar(i + 7, semilla));
    ctx.beginPath(); ctx.moveTo(x + c * tail, y + s * tail); ctx.lineTo(x + c * head, y + s * head); ctx.stroke();
  }
  ctx.restore();
}

/** Chispas con gravedad y estela (estallido) desde (x, y). */
export function chispas(ctx, x, y, t, t0, { n = 22, v = 620, g = 1300, d = 0.85, semilla = 3, tam = 5, a = 1, cono = TAU, dir = -Math.PI / 2,
  colores = ['255,226,150', '255,255,255', '242,201,106'] } = {}) {
  const tau = t - t0;
  if (tau <= 0 || tau >= d) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const vida = d * (0.55 + 0.45 * azar(i + 5, semilla));
    const life = 1 - tau / vida;
    if (life <= 0) continue;
    const ang = dir + (azar(i, semilla) - 0.5) * cono;
    const vi = v * (0.4 + 0.6 * azar(i + 11, semilla));
    const vx = Math.cos(ang) * vi, vy = Math.sin(ang) * vi;
    const px = x + vx * tau, py = y + vy * tau + 0.5 * g * tau * tau;
    const qx = px - vx * 0.03, qy = py - (vy + g * tau) * 0.03;
    ctx.strokeStyle = `rgba(${colores[i % colores.length]},${a * life})`;
    ctx.lineWidth = tam * (0.45 + 0.55 * life);
    ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke();
  }
  ctx.restore();
}

/** Destellos en estrella (✦) que titilan alrededor de un punto durante [t0, t0 + d]. */
export function brillitos(ctx, x, y, t, t0, { n = 7, r = 150, d = 1.2, tam = 16, semilla = 2, a = 1 } = {}) {
  const tau = t - t0;
  if (tau <= 0 || tau >= d) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const del = azar(i, semilla) * d * 0.5;
    const u = (tau - del) / (d * 0.5);
    if (u <= 0 || u >= 1) continue;
    const k = Math.sin(u * Math.PI);
    const ang = azar(i + 3, semilla) * TAU, rr0 = r * (0.35 + 0.65 * azar(i + 9, semilla));
    const sx = x + Math.cos(ang) * rr0, sy = y + Math.sin(ang) * rr0 - u * 20;
    const s = tam * k * (0.6 + 0.6 * azar(i + 13, semilla));
    ctx.fillStyle = `rgba(255,240,200,${a * k})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s); ctx.quadraticCurveTo(sx, sy, sx + s, sy); ctx.quadraticCurveTo(sx, sy, sx, sy + s);
    ctx.quadraticCurveTo(sx, sy, sx - s, sy); ctx.quadraticCurveTo(sx, sy, sx, sy - s);
    ctx.fill();
    halo(ctx, sx, sy, s * 2.6, '255,226,150', 0.35 * a * k);
  }
  ctx.restore();
}

/** Confeti: lluvia desde arriba (zona [x0, x1]) o cañón desde un punto (desde: [x, y]). */
export function confeti(ctx, t, t0, { n = 70, d = 3.2, zona = [0, 1080], y0 = -40, semilla = 9, a = 1, desde = null, fuerza = 1 } = {}) {
  const tau = t - t0;
  if (tau <= 0 || tau > d) return;
  const cols = [P.oroL, P.oro, '#FFFFFF', '#8DC2FF', '#2F6BC4', '#F7E1A6'];
  const fade = clamp((d - tau) / 0.6);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const del = azar(i, semilla) * (desde ? 0.12 : 0.6);
    const tt = tau - del;
    if (tt <= 0) continue;
    let x, y;
    if (desde) {
      const ang = -Math.PI / 2 + (azar(i + 3, semilla) - 0.5) * 1.9;
      const v = (850 + 900 * azar(i + 5, semilla)) * fuerza;
      const fren = (1 - Math.exp(-tt * 2.6)) / 2.6;
      x = desde[0] + Math.cos(ang) * v * fren + Math.sin(tt * 3 + i) * 26 * tt;
      y = desde[1] + Math.sin(ang) * v * fren + 210 * tt * tt;
    } else {
      x = zona[0] + azar(i + 1, semilla) * (zona[1] - zona[0]) + Math.sin(tt * (2 + azar(i + 2, semilla) * 2) + i) * 42;
      y = y0 + tt * (330 + 260 * azar(i + 4, semilla));
    }
    if (y > 2000 || x < -60 || x > 1140) continue;
    const giro = tt * (4 + 6 * azar(i + 6, semilla)) + i;
    const flip = Math.cos(tt * (5 + 6 * azar(i + 7, semilla)) + i);
    const w = 13 + 9 * azar(i + 8, semilla), h = 7 + 4 * azar(i + 10, semilla);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(giro); ctx.scale(1, flip);
    ctx.globalAlpha = a * fade * (0.75 + 0.25 * Math.abs(flip));
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

/** Onda de choque: aro que se expande y se apaga. achata < 1 → elipse (en el piso). */
export function onda(ctx, x, y, t, t0, { r0 = 20, r1 = 260, d = 0.5, color = '242,201,106', ancho = 10, a = 1, achata = 1 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  const r = lerp(r0, r1, eo(u));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${color},${a * (1 - u) ** 1.4})`;
  ctx.lineWidth = ancho * (1 - u) + 1;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * achata, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}

/** Barrido de luz especular que cruza un rectángulo redondeado (brillo de «producto»). */
export function barridoLuz(ctx, x, y, w, h, t, t0, { d = 0.6, r = 16, ancho = 0.32, a = 0.55, inc = 0.38 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  ctx.save();
  rr(ctx, x, y, w, h, r); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  const bw = Math.max(40, w * ancho);
  const cx = lerp(x - bw - h * inc, x + w + bw + h * inc, eio(u));
  ctx.translate(cx, y + h / 2);
  ctx.transform(1, 0, -inc, 1, 0, 0);
  const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,250,232,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-bw / 2, -h, bw, h * 2);
  ctx.restore();
}

/** Rayos de luz que giran detrás de algo importante (abanico dorado aditivo). */
export function rayos(ctx, x, y, t, a = 1, { n = 14, r = 760, ancho = 0.11, vel = 0.25, color = '255,214,140' } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.rotate(t * vel);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${color},${0.2 * a})`); g.addColorStop(0.5, `rgba(${color},${0.07 * a})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, ang - ancho, ang + ancho);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Líneas de foco (manga) desde los bordes hacia (cx, cy); cambian 12 veces por segundo. */
export function lineasFoco(ctx, t, a = 1, { cx = 540, cy = 900, n = 72, r0 = 420, semilla = 4, color = '255,255,255' } = {}) {
  if (a <= 0.01) return;
  const cuadro = Math.floor(t * 12);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(${color},${0.1 * a})`;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + (azar(i + cuadro * 13, semilla) - 0.5) * 0.07;
    const r1 = r0 + azar(i + cuadro * 7, semilla) * 300;
    const w = 0.004 + azar(i * 3 + cuadro, semilla) * 0.011;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.lineTo(cx + Math.cos(ang - w) * 1700, cy + Math.sin(ang - w) * 1700);
    ctx.lineTo(cx + Math.cos(ang + w) * 1700, cy + Math.sin(ang + w) * 1700);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Destello de pantalla completa (blanco por defecto). */
export function flash(ctx, a, color = '255,255,255') {
  if (a <= 0.003) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(${color},${Math.min(1, a)})`;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
/** Intensidad de un destello corto alrededor de t0 (sube en `sube` y baja en `baja`). */
export const pico = (t, t0, sube = 0.03, baja = 0.22) => (t < t0 - sube || t > t0 + baja ? 0 : t < t0 ? (t - (t0 - sube)) / sube : 1 - (t - t0) / baja);

// ---------------------------------------------------------------- tipografía y sellos
/** Escala de un «golpe»: entra grande (desde) y se asienta con un rebote. */
export function escalaGolpe(tau, desde = 1.9, dur = 0.12) {
  if (tau <= 0) return desde;
  if (tau < dur) return lerp(desde, 0.93, (tau / dur) ** 2);   // cae acelerando hacia la pantalla
  const v = tau - dur;
  return 1 - 0.07 * Math.exp(-v * 9) * Math.cos(v * 26);
}

/**
 * Palabra cinética que golpea la pantalla: entra grande, se asienta con rebote, destella al impactar y un resaltador
 * la subraya. fondo: color de la píldora (o null); borde: color del borde; tinta: color del texto.
 */
export function palabraGolpe(ctx, texto, x, y, t, t0, { tam = 88, fondo = null, tinta = '#FFFFFF', borde = null, rot = -0.05, tOut = Infinity,
  resalte = null, peso = 900, desde = 1.5, padX = 0.55, padY = 0.36 } = {}) {
  const tau = t - t0;
  if (tau <= 0) return;
  const kOut = 1 - eio((t - tOut) / 0.22);
  if (kOut <= 0) return;
  const s = escalaGolpe(tau, desde) * lerp(0.6, 1, kOut);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * (1 + 0.6 * Math.exp(-tau * 7)));
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(tau / 0.07) * kOut;
  ctx.font = `${peso} ${tam}px M${peso}`;
  ctx.letterSpacing = `${Math.round(tam * 0.05)}px`;
  const tw = ctx.measureText(texto).width;
  const w = tw + tam * padX * 2, h = tam * (1 + padY * 2);
  if (fondo || resalte) {
    ctx.shadowColor = 'rgba(0,6,22,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  }
  if (fondo) {
    rr(ctx, -w / 2, -h / 2, w, h, h * 0.28);
    ctx.fillStyle = fondo; ctx.fill();
    ctx.shadowColor = 'transparent';
    if (borde) { ctx.lineWidth = Math.max(3, tam * 0.06); ctx.strokeStyle = borde; ctx.stroke(); }
  }
  if (resalte) {
    // resaltador que barre de izquierda a derecha detrás del texto
    const k = eo(clamp((tau - 0.12) / 0.28));
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = resalte;
    ctx.save();
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.fillRect(-w / 2, -h * 0.12, w * k, h * 0.5);
    ctx.restore();
  }
  ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = tinta;
  ctx.fillText(texto, tam * 0.03, tam * 0.04);
  const kf = 1 - clamp(tau / 0.16);
  if (kf > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= kf;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(texto, tam * 0.03, tam * 0.04);
  }
  ctx.restore();
}

/** Sello que cae desde arriba y golpea (con polvo y onda). */
export function sello(ctx, x, y, texto, t, t0, { rot = -0.13, color = P.oroL, tam = 58, a = 1, tOut = Infinity } = {}) {
  const tau = t - t0;
  if (tau <= 0) return;
  const kOut = 1 - clamp((t - tOut) / 0.25);
  if (kOut <= 0) return;
  const caida = 0.13;
  const s = tau < caida ? lerp(1.8, 1, (tau / caida) ** 2) : 1 + 0.03 * Math.exp(-(tau - caida) * 10) * Math.sin((tau - caida) * 32);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot + (tau < caida ? 0.18 * (1 - tau / caida) : 0));
  ctx.scale(s, s);
  ctx.globalAlpha *= a * kOut * (tau < caida ? 0.3 + 0.7 * (tau / caida) : 0.95);
  ctx.font = `900 ${tam}px M900`;
  ctx.letterSpacing = `${Math.round(tam * 0.14)}px`;
  const tw = ctx.measureText(texto).width;
  const w = tw + tam * 1.15, h = tam * 1.7;
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = tam * 0.1;
  rr(ctx, -w / 2, -h / 2, w, h, tam * 0.22); ctx.stroke();
  ctx.lineWidth = tam * 0.035;
  rr(ctx, -w / 2 + tam * 0.18, -h / 2 + tam * 0.18, w - tam * 0.36, h - tam * 0.36, tam * 0.12); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, tam * 0.07, tam * 0.05);
  ctx.restore();
  if (tau > caida) {
    onda(ctx, x, y, t, t0 + caida, { r0: 60, r1: 280, d: 0.45, ancho: 7, achata: 0.42, a: 0.6 });
    chispas(ctx, x, y + 20, t, t0 + caida, { n: 8, v: 360, g: 900, d: 0.6, semilla: 17, tam: 4, a: 0.7, colores: ['255,255,255', '242,201,106'] });
  }
}

/** Insignia «VS» que golpea girando, con ráfaga. */
export function insigniaVS(ctx, x, y, t, t0, { r = 66, tOut = Infinity } = {}) {
  const tau = t - t0;
  if (tau <= 0) return;
  const kOut = 1 - clamp((t - tOut) / 0.2);
  if (kOut <= 0) return;
  rafaga(ctx, x, y, t, t0 + 0.06, { n: 10, r0: r * 0.9, r1: r * 3.0, d: 0.42, ancho: 6, semilla: 23, a: 0.5 });
  const s = escalaGolpe(tau, 1.5, 0.12) * kOut;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35 * Math.exp(-tau * 9) - 0.06);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(tau / 0.06);
  halo(ctx, 0, 0, r * 2.4, '242,201,106', 0.35);
  ctx.shadowColor = 'rgba(0,6,22,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#FFE39A'); g.addColorStop(0.5, P.oro); g.addColorStop(1, P.oroD);
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU);
  ctx.fillStyle = P.navy; ctx.fill();
  ctx.font = `900 ${Math.round(r * 0.78)}px M900`;
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save();
  ctx.transform(1, 0, -0.2, 1, 0, 0);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('VS', 4, 3);
  ctx.restore();
  ctx.restore();
}

/** Eslabón de cadena que se cierra (dos mitades que se juntan) en (x, y); k 0…1. Devuelve si ya cerró. */
export function eslabon(ctx, x, y, k, { s = 1, color = P.oroL, vertical = true } = {}) {
  if (k <= 0.01) return false;
  const sep = (1 - eo(k)) * 40 * s;
  ctx.save();
  ctx.translate(x, y);
  if (!vertical) ctx.rotate(Math.PI / 2);
  ctx.globalAlpha *= clamp(k * 3);
  ctx.lineWidth = 9 * s; ctx.strokeStyle = color;
  rr(ctx, -15 * s, -40 * s - sep, 30 * s, 50 * s, 15 * s); ctx.stroke();
  rr(ctx, -15 * s, -10 * s + sep, 30 * s, 50 * s, 15 * s); ctx.stroke();
  ctx.restore();
  return k >= 1;
}

/** Signo de visto en círculo que aparece con rebote (k 0…1). */
export function vistoPop(ctx, x, y, r, k, { color = '#3FC07E' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  const s = Math.min(1.2, k);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.shadowColor = 'rgba(0,6,22,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const kv = clamp((k - 0.3) / 0.5);
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, 0);
  if (kv < 0.4) ctx.lineTo(lerp(-r * 0.45, -r * 0.1, kv / 0.4), lerp(0, r * 0.35, kv / 0.4));
  else { ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(lerp(-r * 0.1, r * 0.5, (kv - 0.4) / 0.6), lerp(r * 0.35, -r * 0.35, (kv - 0.4) / 0.6)); }
  ctx.stroke();
  ctx.restore();
}

/** Resorte con retardo (0 antes de t0). */
export const salta = (t, t0, f = 2.6, z = 0.48) => (t < t0 ? 0 : spring(t - t0, f, z));
