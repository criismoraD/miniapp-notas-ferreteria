// «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda): efectos «meme» y dramáticos, todos deterministas (función de t).
// El cliente pidió exagerar el gancho «tipo meme» y que todo sea más dramático, así que aquí sí hay golpes de zoom,
// temblores y sellos, pero concentrados en los momentos clave (la pregunta, el pánico, la respuesta floja, la pausa del
// búho y el rebobinado); entre esos golpes la imagen queda quieta y legible (nada titila ni late sin parar).
//
//  · zoomGolpes / zoomPunch / temblor — cámara: escalones de zoom («zoom dramático»), golpe que vuelve, sacudida en sx/sy
//  · lineasVelocidad, vinetaColor, flash — líneas de foco tipo anime, viñeta roja, destello breve
//  · textoMeme, sello, signos, grillos — texto grande con borde, sello «ASÍ NO / ASÍ SÍ», «!?», «cri… cri…»
//  · congelar, chipEstado, vhs — la pausa del búho (escena en gris azulado) y el rebobinado (líneas, franjas corridas)
//  · cartelAlto, iconoVisto, iconoCruz, burbujaComentario, marcador — íconos vectoriales (sin emojis)
//  · panelDosFilas — formato meme de dos filas («esto no / esto sí») con el búho reaccionando en cada fila
//  · alertaInicio (cintaPrecaucion, sirena) — la apertura «¡ATENCIÓN!» / «¡CUIDADO!»: velo rojo, sirena y cinta amarilla
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU } from '../../core.mjs';
import { P, rr } from '../jurado2/escenas.mjs';

export const W = 1080, H = 1920;
const sstep = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const eo = (k) => 1 - (1 - clamp(k)) ** 3;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
/** Aparece en d s desde t0 y se va en dOut s desde t1 (0..1). */
export const ventana = (t, t0, t1 = Infinity, d = 0.18, dOut = 0.2) => Math.min(sstep((t - t0) / d), 1 - sstep((t - t1) / dOut));
/** Entrada con «golpe»: 0 → 1 con un leve sobrepaso (para sellos y textos de meme). */
export function golpeEntrada(t, t0, d = 0.16) {
  const u = (t - t0) / d;
  if (u <= 0) return 0;
  if (u >= 2) return 1;
  return u < 1 ? sstep(u) * 1.06 : 1.06 - 0.06 * sstep(u - 1);
}

// ------------------------------------------------------------------ cámara
/** Escalones de zoom: [[t0, a, dur?]] → factor (cada golpe sube de 1 a 1+a en ~0,07 s y se queda). */
export function zoomGolpes(t, golpes) {
  let z = 1;
  for (const [t0, a, dur = 0.07] of golpes) z *= 1 + a * sstep((t - t0) / dur);
  return z;
}
/** Golpe de zoom que vuelve: sube en 0,06 s y regresa suave en d s. */
export function zoomPunch(t, t0, a = 0.12, d = 0.55) {
  if (t < t0 || t > t0 + d) return 1;
  const u = (t - t0) / d;
  return 1 + a * (u < 0.11 ? sstep(u / 0.11) : (1 - (u - 0.11) / 0.89) ** 2);
}
/** Sacudida que se apaga (en sx/sy: no dispara el desenfoque de movimiento de los barridos). */
export function temblor(t, t0, d = 0.35, amp = 14, semilla = 1) {
  if (t < t0 || t > t0 + d) return { sx: 0, sy: 0 };
  const k = (1 - (t - t0) / d) ** 1.5;
  return { sx: amp * k * Math.sin((t - t0) * 63 + semilla), sy: amp * 0.75 * k * Math.sin((t - t0) * 49 + semilla * 2.3) };
}
export function sumarTemblores(...ts) {
  return ts.reduce((a, b) => ({ sx: a.sx + b.sx, sy: a.sy + b.sy }), { sx: 0, sy: 0 });
}

// ------------------------------------------------------------------ pantalla
/** Líneas de foco tipo anime: trazos radiales desde los bordes hacia (cx, cy); quietas (no titilan). */
export function lineasVelocidad(ctx, { cx = 540, cy = 960, k = 1, n = 70, semilla = 3, color = '255,255,255', r0 = 420, a = 0.55 } = {}) {
  if (k <= 0.01) return;
  let s = semilla * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + rnd() * 0.08;
    const ri = r0 * (0.85 + rnd() * 0.5) + (1 - k) * 160;
    const re = 1500;
    const w = 3 + rnd() * 9;
    const c = Math.cos(ang), sn = Math.sin(ang);
    ctx.beginPath();
    ctx.moveTo(cx + c * re - sn * w, cy + sn * re + c * w);
    ctx.lineTo(cx + c * ri, cy + sn * ri);
    ctx.lineTo(cx + c * re + sn * w, cy + sn * re - c * w);
    ctx.closePath();
    ctx.fillStyle = `rgba(${color},${a * (0.45 + rnd() * 0.55)})`;
    ctx.fill();
  }
  ctx.restore();
}
/** Viñeta de color (roja para el pánico). */
export function vinetaColor(ctx, a, color = '200,24,20', r0 = 330, r1 = 1180, cx = 540, cy = 960) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(0.6, `rgba(${color},${0.35 * a})`);
  g.addColorStop(1, `rgba(${color},${0.85 * a})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
/** Golpe que se apaga en d s desde t0 (0 antes de t0). */
export const pulso = (t, t0, d) => (t < t0 ? 0 : 1 - clamp((t - t0) / d));
/** Destello breve de color (golpes). */
export function flash(ctx, a, color = '255,255,255') {
  if (a <= 0.005) return;
  ctx.save();
  ctx.fillStyle = `rgba(${color},${clamp(a)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
/** Foco de interrogatorio: oscurece todo menos un círculo. */
export function foco(ctx, a, { x = 540, y = 960, r = 420 } = {}) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r * 1.9);
  g.addColorStop(0, 'rgba(2,8,20,0)');
  g.addColorStop(1, `rgba(2,8,20,${0.78 * a})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ------------------------------------------------------------------ textos
/** Texto de meme: mayúsculas gruesas con borde oscuro y sombra; k = entrada (escala). Devuelve el ancho dibujado. */
export function textoMeme(ctx, txt, x, y, { tam = 84, color = '#FFFFFF', trazo = '#07101F', grosor = 16, rot = 0, k = 1, alpha = 1,
  fuente = 'M900', maxW = 1000, fondo = null, padX = 34, padY = 18, radio = 18, ls = 1 } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return 0;
  ctx.save();
  ctx.font = `${tam}px ${fuente}`;
  ctx.letterSpacing = `${ls}px`;
  let w = ctx.measureText(txt).width;
  let esc = 1;
  if (w > maxW) { esc = maxW / w; }
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k * esc, k * esc);
  ctx.globalAlpha *= clamp(alpha) * clamp(k * 1.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (fondo) {
    ctx.shadowColor = 'rgba(0,6,20,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    rr(ctx, -w / 2 - padX, -tam / 2 - padY, w + padX * 2, tam + padY * 2, radio);
    ctx.fillStyle = fondo; ctx.fill();
    ctx.shadowColor = 'transparent';
  }
  ctx.lineJoin = 'round';
  if (grosor > 0) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.lineWidth = grosor; ctx.strokeStyle = trazo;
    ctx.strokeText(txt, 0, 4);
    ctx.shadowColor = 'transparent';
  }
  ctx.fillStyle = color;
  ctx.fillText(txt, 0, 4);
  ctx.restore();
  return w * esc;
}
/** Visto ✓ en un círculo verde (vectorial). */
export function iconoVisto(ctx, x, y, r, k = 1, { color = '#2FB36B', borde = '#FFFFFF' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = borde; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, r * 0.02); ctx.lineTo(-r * 0.12, r * 0.34); ctx.lineTo(r * 0.5, -r * 0.33);
  ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  ctx.restore();
}
/** Cruz ✗ en un círculo rojo (vectorial). */
export function iconoCruz(ctx, x, y, r, k = 1, { color = '#E0312B', borde = '#FFFFFF' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = borde; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.36, -r * 0.36); ctx.lineTo(r * 0.36, r * 0.36);
  ctx.moveTo(r * 0.36, -r * 0.36); ctx.lineTo(-r * 0.36, r * 0.36);
  ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  ctx.restore();
}
/** Sello que cae con golpe («ASÍ NO» rojo con ✗ / «ASÍ SÍ» verde con ✓) y un subtítulo chico debajo. */
export function sello(ctx, txt, x, y, t, t0, { tipo = 'no', rot = -0.1, tam = 118, sub = null, tOut = Infinity, ancho = null } = {}) {
  const u = (t - t0) / 0.13;
  if (u <= 0) return;
  const kOut = 1 - sstep((t - tOut) / 0.22);
  if (kOut <= 0.01) return;
  const esc = u < 1 ? lerp(1.9, 1, eo(u)) : 1 + 0.035 * Math.exp(-(u - 1) * 2.2) * Math.sin((u - 1) * 5);
  const color = tipo === 'no' ? '#E0312B' : '#25A85F';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(esc, esc);
  ctx.globalAlpha *= clamp(u * 2) * kOut;
  ctx.font = `${tam}px M900`;
  ctx.letterSpacing = '4px';
  const r0 = tam * 0.42;
  const w = ancho ?? ctx.measureText(txt).width + 2 * r0 + 118;
  const h = tam * 1.32;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 14; ctx.strokeStyle = color; ctx.stroke();
  rr(ctx, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 16);
  ctx.lineWidth = 4; ctx.stroke();
  const r = tam * 0.42;
  const xi = -w / 2 + 34 + r;
  if (tipo === 'no') iconoCruz(ctx, xi, 0, r, 1, { borde: color }); else iconoVisto(ctx, xi, 0, r, 1, { color, borde: color });
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, xi + r + 26, 6);
  ctx.restore();
  if (sub) {
    const ks = sstep((t - t0 - 0.12) / 0.16) * kOut;
    textoMeme(ctx, sub, x, y + h * 0.5 + 54, { tam: 40, k: 1, alpha: ks, grosor: 0, color: '#FFFFFF', fondo: color, fuente: 'M800', padX: 26, padY: 12, radio: 30, ls: 2 });
  }
}
/** Destello en los lentes (el clásico «brillo» antes de una pregunta difícil): una estrella de cuatro puntas. */
export function destelloLentes(ctx, x, y, t, t0, { tam = 60, d = 0.45 } = {}) {
  const u = (t - t0) / d;
  if (u <= 0 || u >= 1) return;
  const k = Math.sin(u * Math.PI);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(u * 0.9);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, tam * 1.2 * k);
  g.addColorStop(0, `rgba(255,255,255,${0.95 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, tam * 1.2 * k, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${k})`;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -tam * 1.6 * k); ctx.lineTo(tam * 0.12, 0); ctx.lineTo(-tam * 0.12, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/** Signos «!?» que saltan sobre una cabeza (oscilan despacio). */
export function signos(ctx, x, y, t, t0, { txt = '!?', tam = 150, color = '#FF4A3D', tOut = Infinity } = {}) {
  const k = golpeEntrada(t, t0, 0.12) * (1 - sstep((t - tOut) / 0.2));
  if (k <= 0.01) return;
  textoMeme(ctx, txt, x, y - 30 * (1 - Math.min(1, k)), { tam, color, k, rot: 0.1 * Math.sin((t - t0) * 3.2), grosor: 18, trazo: '#FFFFFF' });
}
/** «cri… cri…» (silencio incómodo), en cursiva simulada. */
export function grillos(ctx, t, t0, t1, { x = 540, y = 700, tam = 54, sub = 'silencio incómodo' } = {}) {
  const partes = [['cri…', t0], ['cri…', t0 + 0.42]];
  ctx.save();
  ctx.font = `${tam}px M800`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  partes.forEach(([txt, ta], i) => {
    const k = ventana(t, ta, t1, 0.12, 0.2);
    if (k <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= k;
    ctx.translate(x + (i ? 120 : -120), y + (i ? -16 : 10));
    ctx.transform(1, 0, -0.22, 1, 0, 0);
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(4,10,24,0.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = '#E9F1FF';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  });
  if (sub) {
    const k = ventana(t, t0 + 0.2, t1, 0.2, 0.2);
    textoMeme(ctx, `*${sub}*`, x, y + 74, { tam: 36, alpha: k, grosor: 8, color: '#BFD3F2', fuente: 'M700', ls: 1 });
  }
  ctx.restore();
}

// ------------------------------------------------------------------ pausa y rebobinado
/** Congela la escena: la deja en gris azulado (k = intensidad). Se aplica sobre la escena, antes del búho. */
export function congelar(ctx, k, { tinte = '64,120,214' } = {}) {
  if (k <= 0.005) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(k);
  ctx.globalCompositeOperation = 'saturation';
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${tinte})`;
  ctx.globalAlpha = 0.32 * clamp(k);
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.18 * clamp(k);
  ctx.fillStyle = '#030E22';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
/** Chip de estado arriba a la izquierda: «PAUSA» (dos barras) o «REBOBINANDO» (dos triángulos hacia atrás). */
export function chipEstado(ctx, txt, k, { x = 60, y = 596, icono = 'pausa', color = '#FFFFFF', fondo = 'rgba(3,14,34,0.82)' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.font = '34px M900'; ctx.letterSpacing = '4px';
  const w = ctx.measureText(txt).width + 110, h = 66;
  ctx.translate(x, y);
  rr(ctx, 0, -h / 2, w, h, 14);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
  ctx.fillStyle = color;
  if (icono === 'pausa') {
    ctx.fillRect(26, -16, 11, 32); ctx.fillRect(44, -16, 11, 32);
  } else {
    for (const dx of [22, 44]) { ctx.beginPath(); ctx.moveTo(dx + 20, -16); ctx.lineTo(dx, 0); ctx.lineTo(dx + 20, 16); ctx.closePath(); ctx.fill(); }
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 82, 2);
  ctx.restore();
}
let VHS = null;
/** Rebobinado VHS: franjas corridas que bajan, líneas de barrido, ruido y velo (k = intensidad). */
export function vhs(ctx, t, k, { semilla = 7 } = {}) {
  if (k <= 0.01) return;
  if (!VHS) VHS = createCanvas(W, H);
  const g = VHS.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, W, H);
  g.drawImage(ctx.canvas, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // franjas desplazadas (seguimiento de cinta)
  for (let i = 0; i < 4; i++) {
    const hb = 40 + ((i * 37 + semilla * 11) % 70);
    const yb = ((t * (900 + i * 210) + i * 520 + semilla * 97) % (H + hb)) - hb;
    const dx = (i % 2 ? 1 : -1) * (28 + i * 14) * k;
    ctx.drawImage(VHS, 0, yb, W, hb, dx, yb, W, hb);
    ctx.fillStyle = `rgba(255,255,255,${0.08 * k})`;
    ctx.fillRect(0, yb, W, 3);
  }
  // corrimiento de color leve (rojo a la derecha, azul a la izquierda)
  ctx.globalAlpha = 0.2 * k;
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(VHS, 7 * k, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  // líneas de barrido
  ctx.fillStyle = `rgba(0,0,0,${0.16 * k})`;
  for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);
  // ruido (puntos blancos) y velo frío
  let s = Math.floor(t * 30) * 7919 + semilla;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  ctx.fillStyle = `rgba(255,255,255,${0.5 * k})`;
  for (let i = 0; i < 160; i++) ctx.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 5, 1 + rnd() * 2);
  ctx.fillStyle = `rgba(40,70,140,${0.16 * k})`;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ------------------------------------------------------------------ íconos
/** Cartel «¡ALTO!»: mano abierta blanca en un círculo rojo, con el texto debajo. */
export function cartelAlto(ctx, x, y, k, { r = 92, txt = '¡ALTO!' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08 + 0.08 * clamp(k));
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = '#E0312B'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  // mano: palma + cuatro dedos + pulgar
  ctx.fillStyle = '#FFFFFF';
  const s = r / 92;
  rr(ctx, -30 * s, -6 * s, 60 * s, 52 * s, 18 * s); ctx.fill();
  [[-27, -48, 13], [-11, -60, 13], [5, -58, 13], [20, -46, 12]].forEach(([dx, dy, w]) => { rr(ctx, dx * s, dy * s, w * s, 60 * s, 6.5 * s); ctx.fill(); });
  ctx.save(); ctx.translate(30 * s, 12 * s); ctx.rotate(-0.7); rr(ctx, -6 * s, -30 * s, 13 * s, 40 * s, 6.5 * s); ctx.fill(); ctx.restore();
  ctx.restore();
  textoMeme(ctx, txt, x, y + r * k + 46, { tam: 58, k, color: '#FFFFFF', trazo: '#B3150F', grosor: 14 });
}
/** Burbuja de comentario (invita a comentar). */
export function burbujaComentario(ctx, x, y, k, { r = 70, color = '#FFFFFF', tinta = P.navy } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.78, 0, 0, TAU);
  ctx.moveTo(-r * 0.35, r * 0.6); ctx.lineTo(-r * 0.62, r * 1.08); ctx.lineTo(-r * 0.02, r * 0.74);
  ctx.fillStyle = color; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = tinta;
  for (const dx of [-0.38, 0, 0.38]) { ctx.beginPath(); ctx.arc(dx * r, 0, r * 0.11, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** Marcador (guardar). */
export function marcador(ctx, x, y, k, { w = 84, h = 110, color = '#F2C96A', borde = P.navy } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 10); ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 10, -h / 2);
  ctx.lineTo(w / 2 - 10, -h / 2); ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + 10);
  ctx.lineTo(w / 2, h / 2); ctx.lineTo(0, h / 2 - w * 0.36); ctx.lineTo(-w / 2, h / 2); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = borde; ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ tarjetas
/** Tarjeta de texto (una o dos líneas) con ícono opcional ✓/✗; k = entrada (sube y aparece). */
export function tarjeta(ctx, x, y, w, h, texto, k, { estilo = 'navy', icono = null, tam = 44, tachada = 0, brillo = 0 } = {}) {
  if (k <= 0.01) return;
  const E = {
    navy: ['rgba(8,32,70,0.95)', '#F2C96A', '#FFFFFF'],
    oro: ['#F2C96A', '#0B2E59', '#0B2E59'],
    blanco: ['rgba(255,255,255,0.97)', '#0B2E59', '#0B2E59'],
    rojo: ['rgba(120,18,18,0.94)', '#FF6A5A', '#FFFFFF'],
    verde: ['rgba(14,92,58,0.95)', '#5FE3A1', '#FFFFFF'],
  }[estilo];
  const lineas = Array.isArray(texto) ? texto : [texto];
  ctx.save();
  ctx.translate(x, y + (1 - eo(k)) * 50);
  ctx.globalAlpha *= clamp(k * 1.3);
  if (brillo > 0) {
    ctx.shadowColor = `rgba(242,201,106,${0.8 * brillo})`; ctx.shadowBlur = 40 * brillo;
  } else {
    ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  }
  rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fillStyle = E[0]; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = E[1]; ctx.stroke();
  let xt = 0, wt = w - 56;
  if (icono) {
    const r = Math.min(h * 0.3, 30);
    const xi = -w / 2 + 26 + r;
    if (icono === 'si') iconoVisto(ctx, xi, 0, r); else if (icono === 'no') iconoCruz(ctx, xi, 0, r);
    xt = r + 14; wt = w - (2 * r + 26) - 46;
  }
  ctx.fillStyle = E[2];
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tm = tam;
  ctx.font = `${tm}px M900`; ctx.letterSpacing = '1px';
  const maxL = Math.max(...lineas.map((l) => ctx.measureText(l).width));
  if (maxL > wt) { tm = Math.floor(tam * wt / maxL); ctx.font = `${tm}px M900`; }
  const lh = tm * 1.12;
  lineas.forEach((l, i) => ctx.fillText(l, xt, (i - (lineas.length - 1) / 2) * lh + 3));
  if (tachada > 0.01) {
    const lw = Math.min(wt, maxL * tm / tam) + 30;
    ctx.strokeStyle = '#FF4A3D'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xt - lw / 2, 4); ctx.lineTo(xt - lw / 2 + lw * eo(tachada), 4); ctx.stroke();
  }
  ctx.restore();
}
/** Flecha gruesa que se dibuja de (x0, y0) a (x1, y1) (k = progreso). */
export function flechaGruesa(ctx, x0, y0, x1, y1, k, { color = '#F2C96A', ancho = 12 } = {}) {
  if (k <= 0.01) return;
  const x = lerp(x0, x1, eo(k)), y = lerp(y0, y1, eo(k));
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x - Math.cos(ang) * ancho, y - Math.sin(ang) * ancho); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(ancho * 1.6, 0); ctx.lineTo(-ancho * 1.2, -ancho * 1.5); ctx.lineTo(-ancho * 1.2, ancho * 1.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/** Signo «≠» grande (acceso ≠ justificación). */
export function distinto(ctx, x, y, k, { tam = 90, color = '#FF4A3D' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = tam * 0.3; ctx.lineCap = 'round';
  const seg = () => { ctx.beginPath(); ctx.moveTo(-tam * 0.42, -tam * 0.2); ctx.lineTo(tam * 0.42, -tam * 0.2); ctx.moveTo(-tam * 0.42, tam * 0.2); ctx.lineTo(tam * 0.42, tam * 0.2); ctx.moveTo(tam * 0.22, -tam * 0.5); ctx.lineTo(-tam * 0.22, tam * 0.5); ctx.stroke(); };
  seg();
  ctx.strokeStyle = color; ctx.lineWidth = tam * 0.16;
  seg();
  ctx.restore();
}

/**
 * Panel meme de dos filas («esto no / esto sí»): a la izquierda el búho reacciona (buhoFn(ctx, x, y, w, expr, t)),
 * a la derecha el texto. filas: [{ txt (texto o [líneas]), t0, tipo: 'no' | 'si', expr }].
 */
export function panelDosFilas(ctx, t, { filas, x = 70, y = 610, w = 940, hFila = 300, buhoFn, kPanel = 1, tOut = Infinity }) {
  const kp = kPanel * (1 - sstep((t - tOut) / 0.25));
  if (kp <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(kp);
  filas.forEach((f, i) => {
    const yf = y + i * (hFila + 24);
    const k = golpeEntrada(t, f.t0, 0.16);
    if (k <= 0.01) return;           // cada fila entra con su palabra
    const no = f.tipo === 'no';
    // fondo de la fila
    ctx.save();
    ctx.globalAlpha *= clamp(k * 1.4);
    ctx.translate(x + w / 2, yf + hFila / 2);
    ctx.scale(lerp(0.9, 1, Math.min(1, k)), lerp(0.9, 1, Math.min(1, k)));
    ctx.translate(-(x + w / 2), -(yf + hFila / 2));
    ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
    rr(ctx, x, yf, w, hFila, 26);
    ctx.fillStyle = no ? 'rgba(70,12,14,0.92)' : 'rgba(10,70,44,0.92)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5; ctx.strokeStyle = no ? '#FF6A5A' : '#5FE3A1'; ctx.stroke();
    // recuadro del búho
    const cw = hFila - 36;
    rr(ctx, x + 18, yf + 18, cw, cw, 20);
    ctx.fillStyle = no ? 'rgba(255,106,90,0.16)' : 'rgba(95,227,161,0.16)';
    ctx.fill();
    ctx.restore();
    if (buhoFn) {
      ctx.save();
      rr(ctx, x + 18, yf + 18, cw, cw, 20); ctx.clip();
      buhoFn(ctx, x + 18 + cw / 2, yf + 18 + cw * 0.97, cw * 0.98, f.expr, t, no ? -1 : 1, k);
      ctx.restore();
    }
    // texto
    const xt = x + 18 + cw + 30, wt = w - cw - 18 - 30 - 30;
    const lineas = Array.isArray(f.txt) ? f.txt : [f.txt];
    ctx.save();
    ctx.globalAlpha *= clamp(k * 1.3);
    ctx.font = '50px M900'; ctx.letterSpacing = '1px';
    const maxL = Math.max(...lineas.map((l) => ctx.measureText(l).width));
    const tm = maxL > wt - 70 ? Math.floor(50 * (wt - 70) / maxL) : 50;
    ctx.font = `${tm}px M900`;
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const lh = tm * 1.15;
    const yc = yf + hFila / 2;
    lineas.forEach((l, j) => ctx.fillText(l, xt, yc + (j - (lineas.length - 1) / 2) * lh + 3));
    ctx.restore();
    const r = 34;
    if (no) iconoCruz(ctx, x + w - r - 22, yf + 22 + r, r, k); else iconoVisto(ctx, x + w - r - 22, yf + 22 + r, r, k);
    if (no && k > 0.5) {   // tachado de cada renglón
      ctx.save();
      ctx.font = `${tm}px M900`;
      ctx.strokeStyle = '#FF4A3D'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      lineas.forEach((l, j) => {
        const kt = clamp((t - f.t0 - 0.35 - j * 0.12) / 0.22);
        if (kt <= 0) return;
        const wl = ctx.measureText(l).width, yl = yc + (j - (lineas.length - 1) / 2) * tm * 1.15 + 3;
        ctx.beginPath(); ctx.moveTo(xt - 8, yl); ctx.lineTo(xt - 8 + (wl + 16) * eo(kt), yl); ctx.stroke();
      });
      ctx.restore();
    }
  });
  ctx.restore();
}


// ------------------------------------------------------------------ apertura de alerta («¡ATENCIÓN!» / «¡CUIDADO!»)
/** Cinta de precaución amarilla que cruza la pantalla: con texto impreso (franjas negras en los bordes) o solo franjas.
 *  fase: corrimiento de las franjas (px) · dx: desplazamiento horizontal (entrada / salida). */
export function cintaPrecaucion(ctx, { y = 960, rot = -0.07, h = 190, dx = 0, txt = null, tam = 124, franja = 24, a = 1, fase = 0,
  maxW = 860 } = {}) {
  if (a <= 0.01) return;
  const L = 1800;                                   // más larga que la pantalla, aun girada
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(540 + dx, y);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFD21F';
  ctx.fillRect(-L / 2, -h / 2, L, h);
  ctx.shadowColor = 'transparent';
  const zonas = txt ? [[-h / 2, franja], [h / 2 - franja, franja]] : [[-h / 2, h]];
  const paso = 64, ancho = 32;
  const off = ((fase % paso) + paso) % paso;
  for (const [y0, hh] of zonas) {
    ctx.save();
    ctx.beginPath(); ctx.rect(-L / 2, y0, L, hh); ctx.clip();
    ctx.fillStyle = '#121418';
    for (let x = -L / 2 - hh - paso + off; x < L / 2 + paso; x += paso) {
      ctx.beginPath();
      ctx.moveTo(x, y0 + hh); ctx.lineTo(x + ancho, y0 + hh); ctx.lineTo(x + ancho + hh, y0); ctx.lineTo(x + hh, y0);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // brillo plástico de la cinta
  const gb = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  gb.addColorStop(0, 'rgba(255,255,255,0.22)'); gb.addColorStop(0.45, 'rgba(255,255,255,0)'); gb.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = gb; ctx.fillRect(-L / 2, -h / 2, L, h);
  if (txt) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${tam}px M900`; ctx.letterSpacing = '4px';
    const w = ctx.measureText(txt).width;
    const esc = Math.min(1, maxW / w);
    ctx.scale(esc, esc);
    ctx.fillStyle = '#121418';
    ctx.fillText(txt, 0, 8);
  }
  ctx.restore();
}

/** Sirena de alarma (como el emoji de la sirena, en vectores): cúpula roja con brillo, base gris y dos rayos que giran. */
export function sirena(ctx, x, y, t, k, { tam = 170, luz = 1 } = {}) {
  if (k <= 0.01) return;
  const s = tam / 150;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * k, s * k);
  ctx.rotate(0.07 * Math.sin(t * TAU * 2.1));     // tiembla con el sonido
  // rayos de luz giratorios (detrás de la cúpula)
  const ang = t * 7.5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2; i++) {
    const a0 = ang + i * Math.PI;
    const g = ctx.createRadialGradient(0, -40, 20, 0, -40, 560);
    g.addColorStop(0, `rgba(255,80,60,${0.5 * luz})`); g.addColorStop(1, 'rgba(255,40,30,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.arc(0, -40, 560, a0 - 0.3, a0 + 0.3); ctx.closePath(); ctx.fill();
  }
  const hl = ctx.createRadialGradient(0, -45, 20, 0, -45, 190);
  hl.addColorStop(0, `rgba(255,96,76,${0.75 * luz})`); hl.addColorStop(1, 'rgba(255,40,30,0)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(0, -45, 190, 0, TAU); ctx.fill();
  ctx.restore();
  // base
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  rr(ctx, -84, 16, 168, 40, 10); ctx.fillStyle = '#3F4553'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, -72, 16, 144, 12, 6); ctx.fillStyle = '#69717F'; ctx.fill();
  // cúpula
  ctx.beginPath();
  ctx.moveTo(-60, 18); ctx.lineTo(-60, -40); ctx.arc(0, -40, 60, Math.PI, 0); ctx.lineTo(60, 18); ctx.closePath();
  const gd = ctx.createLinearGradient(-60, 0, 60, 0);
  gd.addColorStop(0, '#A8130D'); gd.addColorStop(0.42, '#FF4434'); gd.addColorStop(1, '#BC1A11');
  ctx.fillStyle = gd; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#6E0A06'; ctx.stroke();
  // bombilla encendida dentro y brillo
  const gl = ctx.createRadialGradient(0, -22, 4, 0, -22, 46);
  gl.addColorStop(0, `rgba(255,236,200,${0.9 * luz})`); gl.addColorStop(1, 'rgba(255,120,90,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -22, 46, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-26, -54, 11, 24, -0.25, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  ctx.restore();
}

/** Apertura de alerta, ya completa en el primer fotograma (el que se ve al pasar el dedo): velo rojo oscuro con viñeta
 *  que late con la sirena, la sirena arriba y la cinta de precaución con la palabra, más otra cinta cruzada detrás.
 *  tGolpe: golpe (escala + temblor) con la voz · t1: salen las cintas (barrido) y se levanta el velo · periodo: latido. */
export function alertaInicio(ctx, t, { txt, t1, tGolpe = 0.14, periodo = 0.47, ySirena = 560, yCinta = 880 } = {}) {
  const kOut = sstep((t - t1) / 0.24);
  if (kOut >= 1) return;
  const vis = 1 - kOut;
  const lat = 0.5 - 0.5 * Math.cos((Math.max(0, t) * TAU) / periodo);     // 0 → 1 → 0 con cada «wiu» de la sirena
  ctx.save();
  ctx.fillStyle = `rgba(58,0,8,${0.58 * vis})`;
  ctx.fillRect(0, 0, W, H);
  vinetaColor(ctx, (0.55 + 0.35 * lat) * vis, '210,22,16');
  // golpe con la voz: escala que vuelve + temblor (en pantalla)
  const g = zoomPunch(t, tGolpe, 0.09, 0.34);
  const sh = temblor(t, tGolpe, 0.3, 12, 9);
  ctx.translate(540 + sh.sx, 960 + sh.sy);
  ctx.scale(g, g);
  ctx.translate(-540, -960);
  const kIn = golpeEntrada(t, -0.3, 0.12);                                // (ya quieta en el fotograma 0)
  const ex = eio(kOut);
  cintaPrecaucion(ctx, { y: yCinta + 70, rot: 0.14, h: 84, dx: -1400 * (1 - kIn) - 1500 * ex, fase: -t * 140, a: vis });
  sirena(ctx, 540, ySirena, t, kIn * (1 - 0.6 * ex), { luz: (0.55 + 0.45 * lat) * vis });
  cintaPrecaucion(ctx, { y: yCinta, rot: -0.07, h: 200, dx: 1400 * (1 - kIn) + 1500 * ex, txt, fase: t * 140, a: vis });
  ctx.restore();
}
