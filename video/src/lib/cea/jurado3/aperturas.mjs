// «EL JURADO PREGUNTA – NIVEL 3» · aperturas: el gancho de los primeros segundos, distinto en cada video.
// Pedido del cliente (videos 3 a 10): «varía las intros, que diga CUIDADO TESIS, o … LA TESIS PERO, o CUIDADO CUANDO
// SUSTENTES; que sea muy juicy; añade otras opciones, textos extensos, y usa más elementos gráficos (vectoriales o 3D)».
// Después: «en lugar de jalar usa otra palabra, desaprobar, etc.» (ningún texto ni voz con esa palabra).
//
// Todas están completas en el primer fotograma (lo que se ve al pasar el dedo y en la portada), golpean (zoom + temblor)
// cuando empieza la voz y salen con su propio remate justo antes de la pregunta. Son vectores con volumen simulado
// (degradados, biseles, letras extruidas, sombras de contacto), todos deterministas (función de t):
//
//   cinta      cinta de precaución + sirena («¡ATENCIÓN!», video 1)
//   fantasma   fantasma de caricatura que flota entre niebla, «ALERTA PARANORMAL» y «¿TU PROBLEMA EXISTE… O ES UN
//              FANTASMA?» (video 2: el cliente pidió que no se pareciera a la del 1); se esfuma girando al salir
//   piso       letrero amarillo de «piso mojado» (A) con el muñeco que se resbala, sobre un charco; al salir se cae
//   error      ventana de error tipo Windows que deja estela (la ventana «colgada»), más avisos; sale como TV que se apaga
//   noticia    noticiero «ÚLTIMA HORA / EN VIVO» con globo terráqueo girando, titular largo y cintillo que corre
//   desaprobado  la tesis (tapa con grosor de hojas) con el sello rojo «DESAPROBADO» recién estampado y «DESAPROBÉ LA
//              TESIS, PERO…» (2 o 3 líneas: la última, en 3D)
//   bomba      bomba de caricatura con la mecha encendida (chispas) que se consume con la voz y explota al salir
//   trampa     ratonera de madera con una tesis de carnada que se dispara («¡CLAC!») al final de la frase
//   millon     concurso de TV: recuadros hexagonales dorados, reflectores y monedas de sol (S/) cayendo
//   prohibido  señal de prohibido con bisel sobre un globo de diálogo, «NUNCA DIGAS ESTO»
//
// apertura(ctx, t, { estilo, lineas, t1, tGolpe, tVoz1 }) dibuja · sfxApertura(estilo, tiempos) da sus efectos de sonido.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU } from '../../core.mjs';
import { P, rr, halo } from '../jurado2/escenas.mjs';
import * as D from './drama.mjs';

const W = 1080, H = 1920;
const sstep = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const eIn = (k) => clamp(k) ** 2;
const hash = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// ==================================================================== piezas comunes
/** Velo de color sobre toda la pantalla. */
function velo(ctx, a, color = '6,12,28') {
  if (a <= 0.003) return;
  ctx.fillStyle = `rgba(${color},${a})`;
  ctx.fillRect(0, 0, W, H);
}
/** Golpe con la voz: escala que vuelve + temblor, alrededor de (cx, cy). */
function golpe(ctx, t, tG, cx = 540, cy = 960, { a = 0.08, d = 0.34, amp = 12 } = {}) {
  const g = D.zoomPunch(t, tG, a, d);
  const sh = D.temblor(t, tG, 0.3, amp, 7);
  ctx.translate(cx + sh.sx, cy + sh.sy);
  ctx.scale(g, g);
  ctx.translate(-cx, -cy);
}
/** Rayos de sol que giran lento detrás del gráfico. */
function rayos(ctx, cx, cy, t, { n = 14, color = '255,210,31', a = 0.1, vel = 0.22, r = 1500 } = {}) {
  if (a <= 0.003) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * vel);
  ctx.fillStyle = `rgba(${color},${a})`;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a0 + TAU / n / 2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/** Ajusta el tamaño de letra para que txt quepa en maxW; deja la fuente puesta y devuelve el tamaño. */
function ajustar(ctx, txt, tam, maxW, fuente = 'M900') {
  ctx.font = `${tam}px ${fuente}`;
  const w = ctx.measureText(txt).width;
  if (w > maxW) { tam = Math.floor((tam * maxW) / w); ctx.font = `${tam}px ${fuente}`; }
  return tam;
}

/** Letras con volumen: extrusión hacia abajo a la derecha (color `lado`), contorno oscuro y cara con degradado. */
export function texto3D(ctx, txt, x, y, { tam = 110, color = ['#FFFFFF', '#DDE6F5'], lado = '#7A1410', trazo = '#07101F', prof = 12,
  maxW = 860, fuente = 'M900', ls = 2, k = 1, alpha = 1, rot = 0, grosor = 12 } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return 0;
  ctx.save();
  ctx.font = `${tam}px ${fuente}`;
  ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(txt).width;
  const esc = Math.min(1, maxW / w);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(esc * k, esc * k);
  ctx.globalAlpha *= clamp(alpha) * clamp(k * 1.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const dx = 0.45, dy = 1;
  // contorno de todo el bloque (la extrusión más profunda, con sombra)
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
  ctx.lineWidth = grosor + 8; ctx.strokeStyle = trazo;
  ctx.strokeText(txt, prof * dx, prof * dy);
  ctx.shadowColor = 'transparent';
  for (let i = prof; i >= 1; i--) {
    ctx.lineWidth = grosor; ctx.strokeStyle = trazo;
    if (i === prof) ctx.strokeText(txt, i * dx, i * dy);
    ctx.fillStyle = lado;
    ctx.fillText(txt, i * dx, i * dy);
  }
  ctx.lineWidth = grosor; ctx.strokeStyle = trazo;
  ctx.strokeText(txt, 0, 0);
  if (Array.isArray(color)) {
    const g = ctx.createLinearGradient(0, -tam * 0.45, 0, tam * 0.45);
    g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
    ctx.fillStyle = g;
  } else ctx.fillStyle = color;
  ctx.fillText(txt, 0, 0);
  ctx.restore();
  return w * esc;
}

/** Triángulo de advertencia con volumen (amarillo, borde negro, «!»). */
function trianguloAviso(ctx, x, y, s, { k = 1 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * k, s * k);
  const tri = () => { ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(56, 44); ctx.lineTo(-56, 44); ctx.closePath(); };
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  tri(); ctx.lineWidth = 16; ctx.strokeStyle = '#151515'; ctx.stroke();
  ctx.shadowColor = 'transparent';
  const g = ctx.createLinearGradient(0, -52, 0, 44);
  g.addColorStop(0, '#FFE680'); g.addColorStop(1, '#F5B800');
  tri(); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#151515';
  rr(ctx, -6, -24, 12, 42, 5); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 30, 7, 0, TAU); ctx.fill();
  ctx.restore();
}

// ==================================================================== 1 · cinta (videos 1 y 2)
function estiloCinta(ctx, t, o) {
  D.alertaInicio(ctx, t, { txt: o.lineas[0], t1: o.t1, tGolpe: o.tGolpe, periodo: (o.tVoz1 + 0.12) / 2 });
}

// ==================================================================== 2 · piso mojado
/** Contorno del panel del letrero (trapecio con esquinas redondeadas). */
function trapecio(ctx, xl0, xr0, y0, xl1, xr1, y1, r = 26) {
  ctx.beginPath();
  ctx.moveTo(xl0 + r, y0);
  ctx.arcTo(xr0, y0, xr1, y1, r);
  ctx.arcTo(xr1, y1, xl1, y1, r);
  ctx.arcTo(xl1, y1, xl0, y0, r);
  ctx.arcTo(xl0, y0, xr0, y0, r);
  ctx.closePath();
}
function letreroPiso(ctx, lineas, t) {
  const yT = 330, yB = 1330;
  const xl = (y) => lerp(300, 236, (y - yT) / (yB - yT)), xr = (y) => lerp(780, 844, (y - yT) / (yB - yT));
  // panel lateral (se ve el costado del letrero «A»: volumen)
  ctx.beginPath();
  ctx.moveTo(772, yT + 6); ctx.lineTo(812, yT + 30); ctx.lineTo(894, yB - 26); ctx.lineTo(842, yB); ctx.closePath();
  const gl = ctx.createLinearGradient(780, 0, 890, 0);
  gl.addColorStop(0, '#B98D05'); gl.addColorStop(1, '#8A6800');
  ctx.fillStyle = gl; ctx.fill();
  // patas de goma
  ctx.fillStyle = '#23262C';
  rr(ctx, 226, yB - 8, 92, 30, 10); ctx.fill();
  rr(ctx, 762, yB - 8, 92, 30, 10); ctx.fill();
  rr(ctx, 852, yB - 30, 54, 26, 10); ctx.fill();
  // panel frontal
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  trapecio(ctx, 300, 780, yT, 236, 844, yB);
  const gf = ctx.createLinearGradient(236, 0, 844, 0);
  gf.addColorStop(0, '#FFE04F'); gf.addColorStop(0.55, '#FFD21F'); gf.addColorStop(1, '#F3BC06');
  ctx.fillStyle = gf; ctx.fill();
  ctx.restore();
  trapecio(ctx, 300, 780, yT, 236, 844, yB);
  ctx.lineWidth = 9; ctx.strokeStyle = '#C99A00'; ctx.stroke();
  // brillo plástico
  ctx.save();
  trapecio(ctx, 300, 780, yT, 236, 844, yB); ctx.clip();
  const gb = ctx.createLinearGradient(0, yT, 0, yB);
  gb.addColorStop(0, 'rgba(255,255,255,0.35)'); gb.addColorStop(0.18, 'rgba(255,255,255,0)'); gb.addColorStop(1, 'rgba(120,80,0,0.12)');
  ctx.fillStyle = gb; ctx.fillRect(200, yT, 700, yB - yT);
  ctx.beginPath(); ctx.moveTo(330, yT); ctx.lineTo(420, yT); ctx.lineTo(300, yB); ctx.lineTo(236, yB); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill();
  ctx.restore();
  // asa (agujero)
  rr(ctx, 470, yT + 26, 140, 46, 23); ctx.fillStyle = '#2B2410'; ctx.fill();
  rr(ctx, 474, yT + 30, 132, 14, 7); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  // franja negra con «¡CUIDADO!»
  const y0 = 425, y1 = 565;
  ctx.beginPath();
  ctx.moveTo(xl(y0) + 26, y0); ctx.lineTo(xr(y0) - 26, y0); ctx.lineTo(xr(y1) - 26, y1); ctx.lineTo(xl(y1) + 26, y1); ctx.closePath();
  ctx.fillStyle = '#16171B'; ctx.fill();
  ctx.save();
  ctx.fillStyle = '#FFD21F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = '3px';
  ajustar(ctx, lineas[0], 104, xr(y0) - xl(y0) - 90);
  ctx.fillText(lineas[0], 540, (y0 + y1) / 2 + 5);
  ctx.restore();
  // pictograma: triángulo con el muñeco que se resbala (y una tesis que sale volando)
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(540, 618); ctx.lineTo(712, 905); ctx.lineTo(368, 905); ctx.closePath();
  ctx.lineWidth = 24; ctx.strokeStyle = '#16171B'; ctx.stroke();
  ctx.translate(540, 790);
  ctx.rotate(0.04 * Math.sin(t * 3.1));
  ctx.translate(-540, -790);
  ctx.strokeStyle = '#16171B'; ctx.fillStyle = '#16171B'; ctx.lineWidth = 19;
  ctx.beginPath(); ctx.arc(582, 712, 22, 0, TAU); ctx.fill();               // cabeza
  ctx.beginPath(); ctx.moveTo(566, 740); ctx.lineTo(528, 806); ctx.stroke(); // cuerpo (hacia atrás)
  ctx.beginPath(); ctx.moveTo(556, 756); ctx.lineTo(604, 734); ctx.lineTo(618, 704); ctx.stroke();   // brazo arriba
  ctx.beginPath(); ctx.moveTo(556, 756); ctx.lineTo(508, 744); ctx.lineTo(486, 716); ctx.stroke();   // brazo atrás
  ctx.beginPath(); ctx.moveTo(528, 806); ctx.lineTo(584, 824); ctx.lineTo(626, 800); ctx.stroke();   // pierna al aire
  ctx.beginPath(); ctx.moveTo(528, 806); ctx.lineTo(494, 852); ctx.lineTo(462, 858); ctx.stroke();   // pierna que resbala
  ctx.lineWidth = 9;
  for (const [x, w] of [[455, 70], [545, 92]]) { ctx.beginPath(); ctx.moveTo(x, 880); ctx.quadraticCurveTo(x + w / 2, 868, x + w, 880); ctx.stroke(); }
  ctx.save();
  ctx.translate(452, 668); ctx.rotate(-0.5 + 0.15 * Math.sin(t * 4));
  rr(ctx, -20, -26, 40, 52, 4); ctx.fill();
  ctx.fillStyle = '#FFD21F'; ctx.fillRect(-12, -14, 24, 5); ctx.fillRect(-12, -4, 16, 4);
  ctx.restore();
  ctx.restore();
  // texto del letrero
  ctx.save();
  ctx.fillStyle = '#16171B'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = '2px';
  const filas = lineas.slice(1);
  filas.forEach((l, i) => {
    const y = 1010 + i * 118;
    ajustar(ctx, l, i === filas.length - 1 ? 116 : 100, xr(y) - xl(y) - 70);
    ctx.fillText(l, 540, y);
  });
  ctx.font = '30px M800'; ctx.letterSpacing = '4px'; ctx.fillStyle = 'rgba(22,23,27,0.75)';
  ctx.fillText('ZONA DE SUSTENTACIÓN', 540, 1262);
  ctx.restore();
}
function estiloPiso(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.3);
  if (kOut >= 1) return;
  const vis = 1 - sstep((kOut - 0.35) / 0.65);
  ctx.save();
  velo(ctx, 0.76 * vis, '8,12,26');
  ctx.globalAlpha = vis;
  rayos(ctx, 540, 840, t, { color: '255,210,31', a: 0.09 });
  halo(ctx, 540, 860, 700, '255,196,40', 0.3);
  D.vinetaColor(ctx, 0.45, '30,14,0');
  // charco (no se cae con el letrero)
  ctx.save();
  ctx.translate(540, 1356);
  ctx.beginPath(); ctx.ellipse(0, 0, 430, 58, 0, 0, TAU);
  const gc = ctx.createRadialGradient(0, 0, 40, 0, 0, 430);
  gc.addColorStop(0, 'rgba(150,205,255,0.5)'); gc.addColorStop(1, 'rgba(120,180,255,0.12)');
  ctx.fillStyle = gc; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(210,235,255,0.55)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [x, y, w] of [[-300, -14, 70], [210, 10, 90], [-60, 26, 50]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y - 4); ctx.stroke(); }
  // ondas que se abren en el charco
  for (let i = 0; i < 2; i++) {
    const u = ((t * 0.9 + i * 0.5) % 1);
    ctx.beginPath(); ctx.ellipse(-250 + i * 520, 6, 30 + 90 * u, (30 + 90 * u) * 0.2, 0, 0, TAU);
    ctx.strokeStyle = `rgba(220,240,255,${0.6 * (1 - u)})`; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(560, 1342, 360, 26, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  // letrero: vaivén, bamboleo con la voz y, al salir, se resbala y cae
  const tg = o.tGolpe;
  let rot = 0.012 * Math.sin(t * 2.3) + (t > tg ? 0.07 * Math.sin((t - tg) * 16) * Math.exp(-(t - tg) * 4.2) : 0);
  let dx = 0, dy = 0;
  if (kOut > 0) { const e = eIn(kOut); rot -= 1.55 * e; dx = -420 * e; dy = 220 * e; }
  ctx.translate(540 + dx, 1340 + dy);
  ctx.rotate(rot);
  const g = D.zoomPunch(t, tg, 0.07, 0.34);
  ctx.scale(g, g);
  ctx.translate(-540, -1340);
  letreroPiso(ctx, o.lineas, t);
  ctx.restore();
}

// ==================================================================== 3 · ventanas de error
function ventana(ctx, x, y, w, h, { titulo = 'ERROR', lineas = [], sub = null, botones = ['ACEPTAR'], foco = -1, tamT = 70, cursor = null } = {}) {
  const x0 = x - w / 2, y0 = y - h / 2, hb = 64;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  rr(ctx, x0, y0, w, h, 12);
  ctx.fillStyle = '#0B3E9E'; ctx.fill();
  ctx.shadowColor = 'transparent';
  // barra de título
  ctx.save();
  rr(ctx, x0, y0, w, h, 12); ctx.clip();
  const gt = ctx.createLinearGradient(0, y0, 0, y0 + hb);
  gt.addColorStop(0, '#3D86F2'); gt.addColorStop(0.45, '#1F5FD6'); gt.addColorStop(1, '#0B3E9E');
  ctx.fillStyle = gt; ctx.fillRect(x0, y0, w, hb);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x0, y0, w, 8);
  ctx.restore();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '30px M800'; ctx.letterSpacing = '1px';
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowOffsetY = 2; ctx.shadowBlur = 2;
  ctx.fillText(titulo, x0 + 24, y0 + hb / 2 + 1);
  ctx.shadowColor = 'transparent';
  // botón cerrar
  const gx = ctx.createLinearGradient(0, y0 + 12, 0, y0 + 52);
  gx.addColorStop(0, '#F07A62'); gx.addColorStop(1, '#C0321C');
  rr(ctx, x0 + w - 62, y0 + 12, 46, 40, 8); ctx.fillStyle = gx; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0 + w - 49, y0 + 22); ctx.lineTo(x0 + w - 29, y0 + 42); ctx.moveTo(x0 + w - 29, y0 + 22); ctx.lineTo(x0 + w - 49, y0 + 42); ctx.stroke();
  // cuerpo
  rr(ctx, x0 + 6, y0 + hb, w - 12, h - hb - 6, 6); ctx.fillStyle = '#ECE9D8'; ctx.fill();
  const yC = y0 + hb + (h - hb - (botones.length ? 96 : 0)) / 2;
  trianguloAviso(ctx, x0 + 96, yC - 4, 1.25);
  const xt = x0 + 180, wt = w - 220;
  ctx.fillStyle = '#10151F'; ctx.textAlign = 'left';
  const n = lineas.length;
  const tam = Math.min(...lineas.map((l) => ajustar(ctx, l, tamT, wt)));
  ctx.font = `${tam}px M900`; ctx.letterSpacing = '1px';
  const hl = tam * 1.08, yl0 = yC - ((n - 1) * hl) / 2 - (sub ? 22 : 0);
  lineas.forEach((l, i) => ctx.fillText(l, xt, yl0 + i * hl));
  if (sub) { ctx.font = '30px M600'; ctx.fillStyle = '#3A3F4A'; ctx.letterSpacing = '0px'; ctx.fillText(sub, xt, yl0 + (n - 1) * hl + tam * 0.5 + 34); }
  // botones
  const bw = botones.length > 1 ? (w - 100) / botones.length - 20 : 220, bh = 64;
  botones.forEach((b, i) => {
    const bx = botones.length > 1 ? x0 + 50 + i * (bw + 40) : x + w / 2 - 50 - bw, by = y0 + h - 100;
    const gbn = ctx.createLinearGradient(0, by, 0, by + bh);
    gbn.addColorStop(0, '#FFFFFF'); gbn.addColorStop(1, '#D9D5C4');
    rr(ctx, bx, by, bw, bh, 8); ctx.fillStyle = gbn; ctx.fill();
    ctx.lineWidth = i === foco ? 4 : 2; ctx.strokeStyle = i === foco ? '#3C7FB1' : '#7A7A7A'; ctx.stroke();
    ctx.fillStyle = '#111'; ctx.textAlign = 'center';
    ajustar(ctx, b, 28, bw - 24, 'M800');
    ctx.fillText(b, bx + bw / 2, by + bh / 2 + 1);
    if (i === foco && cursor) cursor(bx + bw * 0.62, by + bh * 0.62);
  });
  ctx.restore();
}
function cursorFlecha(ctx, x, y, s = 1.3) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 44); ctx.lineTo(11, 33); ctx.lineTo(19, 51); ctx.lineTo(27, 47); ctx.lineTo(19, 30); ctx.lineTo(34, 30); ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.restore();
}
function estiloError(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.3);
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  ctx.save();
  velo(ctx, 0.8 * (1 - sstep((kOut - 0.5) / 0.5)), '3,12,38');
  // apagado de TV: primero se aplasta en una línea, luego en un punto
  const cx = 540, cy = 900;
  const sy = kOut > 0 ? Math.max(0.012, 1 - sstep(kOut / 0.55)) : 1;
  const sx = kOut > 0.55 ? 1 - sstep((kOut - 0.55) / 0.45) : 1;
  ctx.translate(cx, cy); ctx.scale(sx, sy); ctx.translate(-cx, -cy);
  golpe(ctx, t, tg, cx, cy, { a: 0.06, amp: 10 });
  const principal = { titulo: o.titulo ?? 'SUSTENTACIÓN.EXE', lineas: o.lineas, sub: o.sub ?? null, botones: o.botones ?? ['ACEPTAR', 'ENTRAR EN PÁNICO'], foco: 1, tamT: 74 };
  // estela de la ventana «colgada» (crece mientras habla)
  const n = Math.min(9, 2 + Math.floor(Math.max(0, t - tg) / 0.085));
  for (let i = n; i >= 1; i--) ventana(ctx, cx - 24 * i, cy - 24 * i, 880, 560, principal);
  // avisos que saltan
  for (const [i, av] of (o.avisos || []).entries()) {
    const k = D.golpeEntrada(t, tg + 0.42 + i * 0.26, 0.14);
    if (k <= 0.01) continue;
    ctx.save();
    ctx.translate(av.x, av.y); ctx.rotate(av.rot ?? 0); ctx.scale(k, k);
    ventana(ctx, 0, 0, 600, 250, { titulo: av.titulo, lineas: av.lineas, botones: [], tamT: 40 });
    ctx.restore();
  }
  const cx2 = Math.sin(t * 2.2) * 6;
  ventana(ctx, cx, cy, 880, 560, { ...principal, cursor: (x, y) => cursorFlecha(ctx, x + cx2, y + 4) });
  ctx.restore();
  if (kOut > 0.4) {   // la línea / el punto de luz del apagado
    const a = 1 - sstep((kOut - 0.85) / 0.15);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    halo(ctx, cx, cy, 120 + 300 * sx, '200,225,255', 0.7 * a);
    ctx.fillStyle = `rgba(235,245,255,${0.9 * a})`;
    ctx.fillRect(cx - 450 * sx, cy - 3, 900 * sx, 6);
    ctx.restore();
  }
}

// ==================================================================== 4 · noticiero «ÚLTIMA HORA»
function globo(ctx, cx, cy, R, t, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  const gf = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  gf.addColorStop(0, 'rgba(70,140,255,0.42)'); gf.addColorStop(1, 'rgba(10,40,110,0.18)');
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = gf; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(150,200,255,0.55)'; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {           // meridianos que giran (elipses de ancho variable)
    const ang = (i / 12) * Math.PI + t * 0.45;
    const c = Math.cos(ang), s = Math.sin(ang);
    if (Math.abs(c) < 0.02) continue;
    ctx.strokeStyle = `rgba(150,200,255,${s > 0 ? 0.42 : 0.14})`;
    ctx.beginPath(); ctx.ellipse(cx, cy, R * Math.abs(c), R, 0, s > 0 === c > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 === c > 0 ? Math.PI / 2 : Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,200,255,0.35)';
  for (const lat of [-0.9, -0.5, 0, 0.5, 0.9]) {
    const y = cy + R * Math.sin(lat), rx = R * Math.cos(lat);
    ctx.beginPath(); ctx.ellipse(cx, y, rx, rx * 0.1, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}
function estiloNoticia(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.4);
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  ctx.save();
  velo(ctx, 0.8 * (1 - sstep((kOut - 0.3) / 0.7)), '4,10,30');
  globo(ctx, 540, 520, 300, t, 1 - sstep(kOut / 0.6));
  // destellos diagonales que cruzan
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.55 + i * 0.37) % 1.4) - 0.2;
    const x = -300 + u * 1700;
    const g = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
    g.addColorStop(0, 'rgba(80,140,255,0)'); g.addColorStop(0.5, `rgba(120,170,255,${0.16 * (1 - kOut)})`); g.addColorStop(1, 'rgba(80,140,255,0)');
    ctx.fillStyle = g;
    ctx.save(); ctx.translate(x, 960); ctx.rotate(0.35); ctx.fillRect(-90, -1200, 180, 2400); ctx.restore();
  }
  ctx.restore();
  golpe(ctx, t, tg, 540, 1080, { a: 0.06, amp: 9 });
  const sale = (d) => -1300 * eIn((kOut - d) / 0.6);
  const [l1, l2, l3] = o.lineas;
  // etiqueta «ÚLTIMA HORA» (paralelogramo rojo con brillo que pasa) + «EN VIVO»
  ctx.save();
  ctx.translate(sale(0), 0);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.moveTo(110, 790); ctx.lineTo(650, 790); ctx.lineTo(620, 900); ctx.lineTo(80, 900); ctx.closePath();
  const gr = ctx.createLinearGradient(0, 790, 0, 900);
  gr.addColorStop(0, '#F2392E'); gr.addColorStop(1, '#A8130D');
  ctx.fillStyle = gr; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save(); ctx.clip();
  const ub = ((t + 0.3) % 1.5) / 1.5;
  const xb = lerp(0, 760, ub);
  const gb = ctx.createLinearGradient(xb - 60, 0, xb + 60, 0);
  gb.addColorStop(0, 'rgba(255,255,255,0)'); gb.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gb.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gb; ctx.fillRect(xb - 60, 780, 120, 130);
  ctx.restore();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px';
  ajustar(ctx, o.etiqueta ?? 'ÚLTIMA HORA', 64, 500);
  ctx.fillText(o.etiqueta ?? 'ÚLTIMA HORA', 365, 848);
  // «EN VIVO»
  ctx.font = '36px M900'; ctx.letterSpacing = '2px';
  const wVivo = ctx.measureText('EN VIVO').width;
  const xP = 676, wP = 36 + 30 + 18 + wVivo + 34;      // margen · punto · aire · texto · margen
  rr(ctx, xP, 808, wP, 74, 37); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  const lat = 0.55 + 0.45 * Math.cos(t * TAU * 1.1);
  halo(ctx, xP + 51, 845, 40, '255,40,30', 0.5 * lat);
  ctx.beginPath(); ctx.arc(xP + 51, 845, 15, 0, TAU); ctx.fillStyle = `rgba(224,30,22,${0.55 + 0.45 * lat})`; ctx.fill();
  ctx.fillStyle = '#C0140C'; ctx.textAlign = 'left';
  ctx.fillText('EN VIVO', xP + 84, 847);
  ctx.textAlign = 'center';
  ctx.restore();
  // titular blanco (dos líneas) y franja roja
  ctx.save();
  ctx.translate(sale(0.08), 0);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(80, 912, 920, 270);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#0B2E59'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  const tam = Math.min(ajustar(ctx, l1, 92, 860), ajustar(ctx, l2, 92, 860));
  ctx.font = `${tam}px M900`;
  ctx.fillText(l1, 540, 990); ctx.fillText(l2, 540, 1104);
  ctx.restore();
  ctx.save();
  ctx.translate(sale(0.16), 0);
  const gr2 = ctx.createLinearGradient(0, 1182, 0, 1300);
  gr2.addColorStop(0, '#E8291F'); gr2.addColorStop(1, '#B3150E');
  ctx.fillStyle = gr2; ctx.fillRect(80, 1182, 920, 118);
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  ajustar(ctx, l3, 84, 860);
  ctx.fillText(l3, 540, 1244);
  ctx.restore();
  // cintillo que corre
  ctx.save();
  ctx.translate(sale(0.24), 0);
  ctx.fillStyle = '#061B3A'; ctx.fillRect(80, 1300, 920, 70);
  ctx.fillStyle = '#F2C96A'; ctx.fillRect(80, 1300, 230, 70);
  ctx.fillStyle = '#0B2E59'; ctx.font = '30px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ctx.fillText('GROUP CEA', 195, 1336);
  ctx.save();
  ctx.beginPath(); ctx.rect(318, 1300, 682, 70); ctx.clip();
  const cinta = o.cintillo ?? 'TESISTA EN APUROS   •   EL JURADO PREGUNTA   •   ¿SABRÍAS RESPONDER?   •   ';
  ctx.font = '32px M700'; ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.letterSpacing = '1px';
  const wc = ctx.measureText(cinta).width;
  const off = (t * 230) % wc;
  for (let x = 330 - off; x < 1000; x += wc) ctx.fillText(cinta, x, 1337);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ==================================================================== 5 · sello «DESAPROBADO» sobre la tesis
let SELLO = null;
// sello de goma: el ancho se adapta a la palabra (720 px para una corta; hasta 900 px para «DESAPROBADO», con la letra
// algo menor y el sello más bajo para que conserve la proporción)
function selloRojo(txt) {
  if (SELLO && SELLO.txt === txt) return SELLO;
  const m = createCanvas(10, 10).getContext('2d');
  m.font = '150px M900'; m.letterSpacing = '8px';
  const w150 = m.measureText(txt).width;
  const CW = Math.round(clamp(w150 + 120, 720, 900));
  let tam = 150, ls = 8;
  if (w150 > CW - 120) {                       // palabra larga: menos espacio entre letras y letra más chica
    ls = 4;
    m.font = '150px M900'; m.letterSpacing = `${ls}px`;
    tam = Math.floor(150 * (CW - 120) / m.measureText(txt).width);
  }
  const CH = Math.round(clamp(tam * 2 + 40, 220, 300));
  const c = createCanvas(CW, CH);
  const g = c.getContext('2d');
  g.strokeStyle = '#D3201A'; g.fillStyle = '#D3201A';
  g.lineWidth = 14; rr(g, 14, 14, CW - 28, CH - 28, 26); g.stroke();
  g.lineWidth = 5; rr(g, 34, 34, CW - 68, CH - 68, 16); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = `${ls}px`;
  g.font = `${tam}px M900`;
  g.fillText(txt, CW / 2, CH / 2 + 8);
  // tinta gastada: huecos deterministas (tantos como en el sello de 720 × 300, por superficie)
  g.globalCompositeOperation = 'destination-out';
  const nHuecos = Math.round(520 * (CW * CH) / (720 * 300));
  for (let i = 0; i < nHuecos; i++) {
    const x = hash(i, 3) * CW, y = hash(i, 5) * CH, r = 0.8 + hash(i, 7) ** 3 * 7;
    g.globalAlpha = 0.35 + 0.65 * hash(i, 9);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  SELLO = { txt, c, w: CW, h: CH };
  return SELLO;
}
function tapaTesis(ctx, cx, cy, w, h, rot, titulo = 'TESIS') {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot);
  // hojas (grosor)
  for (let i = 4; i >= 1; i--) {
    rr(ctx, -w / 2 + i * 5, -h / 2 + i * 6, w, h, 10);
    ctx.fillStyle = i % 2 ? '#F4EFE4' : '#E2DCCD'; ctx.fill();
  }
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  rr(ctx, -w / 2, -h / 2, w, h, 12);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#1A4E8E'); g.addColorStop(1, '#0A2A52');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2, -h / 2, 26, h);     // lomo
  ctx.lineWidth = 3; ctx.strokeStyle = '#C89B3C';
  rr(ctx, -w / 2 + 40, -h / 2 + 26, w - 66, h - 52, 8); ctx.stroke();
  ctx.fillStyle = '#F2C96A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '96px M900'; ctx.letterSpacing = '10px';
  ctx.fillText(titulo, 12, -h / 2 + 150);
  ctx.fillStyle = 'rgba(242,201,106,0.85)';
  for (let i = 0; i < 4; i++) ctx.fillRect(-150 + 12, -h / 2 + 230 + i * 30, i === 3 ? 160 : 300, 9);
  ctx.beginPath(); ctx.arc(12, h / 2 - 120, 48, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#C89B3C'; ctx.stroke();
  ctx.beginPath(); ctx.arc(12, h / 2 - 120, 34, 0, TAU); ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function estiloDesaprobado(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.24);       // sale rápido: la tesis cae y el titular sube
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  const vis = 1 - sstep(kOut / 0.8);
  const e = eIn(kOut);
  const tres = o.lineas.length >= 3;            // 3 líneas («DESAPROBÉ / LA TESIS, / PERO…»): titular y tesis más abajo
  const dy = tres ? 110 : 0;
  ctx.save();
  velo(ctx, 0.8 * vis, '22,6,12');
  D.vinetaColor(ctx, 0.55 * vis, '170,14,14');
  ctx.globalAlpha = 1 - sstep((kOut - 0.3) / 0.7);
  halo(ctx, 540, 1060 + dy, 620, '255,90,70', 0.22 * vis);
  // la tesis y el sello recién estampado
  ctx.save();
  ctx.translate(540, 1080 + dy + 1000 * e); ctx.rotate(0.3 * e); ctx.translate(-540, -1080 - dy);
  golpe(ctx, t, tg, 540, 1060 + dy, { a: 0.05, amp: 9 });
  tapaTesis(ctx, 540, 1080 + dy, 560, 700, -0.06, o.titulo ?? 'TESIS');
  // onda del golpe del sello (empieza justo antes del fotograma 0) y salpicaduras de tinta
  const eo = clamp((t + 0.08) / 0.5);
  if (eo < 1) {
    ctx.beginPath(); ctx.ellipse(540, 1110 + dy, 220 + 520 * D.eo(eo), (220 + 520 * D.eo(eo)) * 0.55, -0.2, 0, TAU);
    ctx.lineWidth = 26 * (1 - eo) + 2; ctx.strokeStyle = `rgba(255,120,100,${0.6 * (1 - eo)})`; ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const ang = hash(i, 2) * TAU, dist = 250 + hash(i, 4) * 120;
    const x = 540 + Math.cos(ang) * dist * 1.25, y = 1110 + dy + Math.sin(ang) * dist * 0.7;
    ctx.beginPath(); ctx.arc(x, y, 4 + hash(i, 6) * 9, 0, TAU);
    ctx.fillStyle = `rgba(211,32,26,${0.75 * (0.6 + 0.4 * hash(i, 8))})`; ctx.fill();
  }
  const ks = D.zoomPunch(t, -0.02, 0.18, 0.3) * D.zoomPunch(t, tg, 0.1, 0.3);
  ctx.save();
  ctx.translate(540, 1110 + dy); ctx.rotate(-0.2); ctx.scale(ks, ks);
  ctx.globalAlpha *= 0.94;
  const se = selloRojo(o.sello ?? 'DESAPROBADO');
  ctx.drawImage(se.c, -se.w / 2, -se.h / 2, se.w, se.h);
  ctx.restore();
  ctx.restore();
  // «STORYTIME» + titular
  const l2 = o.lineas[o.lineas.length - 1];
  ctx.translate(0, -700 * e);
  ctx.save();
  ctx.font = '30px M800'; ctx.letterSpacing = '5px';
  const wt = ctx.measureText('STORYTIME').width;
  const ws = 26 + 20 + 18 + wt + 22;           // margen · ▶ · aire · texto · margen
  const x0 = 540 - ws / 2;
  rr(ctx, x0, 286, ws, 58, 29); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.fillStyle = '#E0241B'; ctx.beginPath(); ctx.moveTo(x0 + 26, 302); ctx.lineTo(x0 + 46, 315); ctx.lineTo(x0 + 26, 328); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0B1B33'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('STORYTIME', x0 + 64, 317);
  ctx.restore();
  if (tres) {
    D.textoMeme(ctx, o.lineas[0], 540, 440, { tam: 104, maxW: 860, grosor: 16 });
    D.textoMeme(ctx, o.lineas[1], 540, 548, { tam: 104, maxW: 860, grosor: 16 });
  } else {
    D.textoMeme(ctx, o.lineas[0], 540, 448, { tam: 104, maxW: 860, grosor: 16 });
  }
  texto3D(ctx, l2, 540, tres ? 716 : 600, { tam: 168, color: ['#FFF3A0', '#FFC81F'], lado: '#8A4E00', prof: 14, rot: -0.04 + 0.025 * Math.sin(t * 4.2) });
  ctx.restore();
}

// ==================================================================== 6 · bomba con mecha
const MECHA = [[648, 508], [690, 400], [790, 450], [812, 330]];
function bez(u) {
  const [p0, p1, p2, p3] = MECHA, v = 1 - u;
  return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]);
}
function bomba(ctx, t, uMecha, tg) {
  const cx = 540, cy = 760, R = 228;
  // sombra
  ctx.beginPath(); ctx.ellipse(cx + 20, cy + R + 26, R * 0.95, 34, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
  // cuerpo (esfera)
  const g = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.08, cx, cy, R);
  g.addColorStop(0, '#5C6372'); g.addColorStop(0.35, '#272B34'); g.addColorStop(1, '#07080B');
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  // borde iluminado por la chispa
  const gr = ctx.createRadialGradient(cx + R * 0.7, cy - R * 0.7, R * 0.2, cx + R * 0.7, cy - R * 0.7, R * 1.3);
  gr.addColorStop(0, 'rgba(255,150,60,0.35)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - R * 0.42, cy - R * 0.45, R * 0.24, R * 0.13, -0.7, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - R * 0.6, cy - R * 0.12, R * 0.06, R * 0.04, -0.7, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  // casquillo metálico
  ctx.save();
  ctx.translate(cx + 96, cy - 205); ctx.rotate(0.42);
  const gm = ctx.createLinearGradient(-60, 0, 60, 0);
  gm.addColorStop(0, '#5D6470'); gm.addColorStop(0.45, '#D6DBE3'); gm.addColorStop(1, '#4A505B');
  rr(ctx, -62, -38, 124, 76, 12); ctx.fillStyle = gm; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2A2E36'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -38, 62, 14, 0, 0, TAU); ctx.fillStyle = '#9AA1AD'; ctx.fill(); ctx.stroke();
  ctx.restore();
  // mecha trenzada (lo que queda sin quemar)
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  const N = 40;
  for (let i = 0; i <= N; i++) { const [x, y] = bez((i / N) * uMecha); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.lineWidth = 20; ctx.strokeStyle = '#3A2614'; ctx.stroke();
  ctx.lineWidth = 13; ctx.strokeStyle = '#B7895A'; ctx.stroke();
  ctx.setLineDash([9, 9]); ctx.lineWidth = 13; ctx.strokeStyle = '#8A6038'; ctx.stroke();
  ctx.restore();
  // chispa
  const [sx, sy] = bez(uMecha);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  halo(ctx, sx, sy, 150, '255,170,60', 0.8);
  halo(ctx, sx, sy, 60, '255,240,200', 0.9);
  const f = Math.floor(t * 30);
  for (let i = 0; i < 12; i++) {
    const ang = hash(i + f * 13, 1) * TAU, L = 40 + hash(i + f * 7, 2) * 70;
    ctx.strokeStyle = `rgba(255,${200 + Math.floor(55 * hash(i, 3))},120,0.9)`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(ang) * L, sy + Math.sin(ang) * L); ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {               // chispas que saltan
    const u = ((t * 1.7 + hash(i, 4)) % 1);
    const ang = hash(i, 5) * TAU;
    const x = sx + Math.cos(ang) * 160 * u, y = sy + Math.sin(ang) * 160 * u + 120 * u * u;
    ctx.beginPath(); ctx.arc(x, y, 5 * (1 - u) + 1, 0, TAU); ctx.fillStyle = `rgba(255,220,140,${1 - u})`; ctx.fill();
  }
  ctx.restore();
}
function estiloBomba(ctx, t, o) {
  const tB = o.t1 - 0.03;                                    // explota
  const e = (t - tB) / 0.36;
  if (e >= 1) return;
  const tg = o.tGolpe;
  ctx.save();
  if (t < tB) {
    velo(ctx, 0.8, '20,8,4');
    D.vinetaColor(ctx, 0.6, '200,70,10');
    rayos(ctx, 540, 760, t, { color: '255,140,40', a: 0.07, n: 16 });
    const u = lerp(1, 0.22, clamp(t / Math.max(0.5, tB)));
    ctx.save();
    golpe(ctx, t, tg, 540, 900, { a: 0.07, amp: 12 });
    const tiembla = Math.max(0, (t - (tB - 0.5)) / 0.5);   // tiembla antes de explotar
    ctx.translate(Math.sin(t * 70) * 6 * tiembla, Math.cos(t * 60) * 4 * tiembla);
    bomba(ctx, t, u, tg);
    const [l1, l2, l3] = o.lineas;
    D.textoMeme(ctx, l1, 540, 1112, { tam: 90, maxW: 860, grosor: 16 });
    texto3D(ctx, l2, 540, 1232, { tam: 118, color: ['#FFF3A0', '#FFB21F'], lado: '#7A3A00', prof: 12 });
    texto3D(ctx, l3, 540, 1362, { tam: 118, color: ['#FFFFFF', '#E3E9F5'], lado: '#7A1410', prof: 12 });
    ctx.restore();
  } else {
    // explosión: destello, anillo y trozos; la escena aparece detrás
    const k = clamp(e);
    velo(ctx, 0.8 * (1 - k) ** 2, '20,8,4');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    halo(ctx, 540, 760, 400 + 1200 * D.eo(k), '255,190,90', 0.95 * (1 - k));
    ctx.restore();
    ctx.beginPath(); ctx.arc(540, 760, 120 + 1300 * D.eo(k), 0, TAU);
    ctx.lineWidth = 90 * (1 - k) + 2; ctx.strokeStyle = `rgba(255,236,190,${0.85 * (1 - k)})`; ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const ang = hash(i, 11) * TAU, d = (200 + hash(i, 12) * 900) * D.eo(k);
      ctx.save();
      ctx.translate(540 + Math.cos(ang) * d, 760 + Math.sin(ang) * d);
      ctx.rotate(k * 6 * (hash(i, 13) - 0.5));
      ctx.fillStyle = `rgba(30,32,38,${1 - k})`;
      ctx.fillRect(-14, -9, 28, 18);
      ctx.restore();
    }
    velo(ctx, 0.9 * (1 - k) ** 3, '255,246,225');
  }
  ctx.restore();
}

// ==================================================================== 7 · ratonera
function ratonera(ctx, t, fi, k = 1) {
  // base de madera en perspectiva (cara superior + frente)
  const yb0 = 1010, yb1 = 1190, yh = 1100;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(560, 1262, 420, 34, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(220, yb1); ctx.lineTo(860, yb1); ctx.lineTo(860, yb1 + 52); ctx.lineTo(220, yb1 + 52); ctx.closePath();
  const gfr = ctx.createLinearGradient(0, yb1, 0, yb1 + 52);
  gfr.addColorStop(0, '#B07A40'); gfr.addColorStop(1, '#7E5226');
  ctx.fillStyle = gfr; ctx.fill();
  ctx.beginPath(); ctx.moveTo(300, yb0); ctx.lineTo(780, yb0); ctx.lineTo(860, yb1); ctx.lineTo(220, yb1); ctx.closePath();
  const gtop = ctx.createLinearGradient(0, yb0, 0, yb1);
  gtop.addColorStop(0, '#E8BE82'); gtop.addColorStop(1, '#D5A266');
  ctx.fillStyle = gtop; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(140,90,40,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = yb0 + 14 + i * 25;
    ctx.beginPath(); ctx.moveTo(200, y); ctx.bezierCurveTo(400, y - 8, 640, y + 10, 880, y - 4); ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#8A5A2A'; ctx.stroke();
  // carnada: una tesis sobre la paleta de cobre
  ctx.save();
  ctx.translate(540, 1150);
  ctx.beginPath(); ctx.moveTo(-70, -20); ctx.lineTo(70, -20); ctx.lineTo(80, 24); ctx.lineTo(-80, 24); ctx.closePath();
  ctx.fillStyle = '#C8874A'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#8A5426'; ctx.stroke();
  ctx.rotate(-0.08);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  rr(ctx, -52, -64, 104, 76, 6); ctx.fillStyle = '#0F3A70'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#F2C96A'; ctx.font = '24px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  ctx.fillText('TESIS', 0, -38);
  ctx.fillRect(-30, -20, 60, 5); ctx.fillRect(-30, -10, 40, 5);
  ctx.restore();
  // resortes
  for (const xs of [395, 685]) {
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(xs - 25 + i * 10, yh, 9, 20, 0, 0, TAU);
      ctx.lineWidth = 7; ctx.strokeStyle = '#3E4550'; ctx.stroke();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#DDE2EA'; ctx.stroke();
    }
  }
  // barra en U (fi = 0 armada hacia atrás · π disparada hacia adelante)
  const L = 82, Hh = 150;
  const yf = yh - L * Math.cos(fi) - Hh * Math.sin(fi) * 0.9;
  const sc = lerp(0.9, 1.06, clamp((yf - yb0) / (yb1 - yb0)));
  const xL = 540 - 210 * sc, xR = 540 + 210 * sc;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const u = () => { ctx.beginPath(); ctx.moveTo(330, yh); ctx.lineTo(xL, yf); ctx.lineTo(xR, yf); ctx.lineTo(750, yh); };
  u(); ctx.lineWidth = 22; ctx.strokeStyle = '#3E4550'; ctx.stroke();
  u(); const gs = ctx.createLinearGradient(0, yf - 20, 0, yh + 20);
  gs.addColorStop(0, '#F4F6FA'); gs.addColorStop(1, '#9AA3B2');
  ctx.lineWidth = 12; ctx.strokeStyle = gs; ctx.stroke();
  // el brazo que la sostiene (solo armada)
  if (fi < 0.25) {
    ctx.beginPath(); ctx.moveTo(540, yf); ctx.lineTo(540, 1128);
    ctx.lineWidth = 9; ctx.strokeStyle = '#3E4550'; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#DDE2EA'; ctx.stroke();
  }
  ctx.restore();
}
function estiloTrampa(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.22);       // sale rápido: todo cae
  if (kOut >= 1) return;
  const tg = o.tGolpe, tSnap = o.t1 - 0.16;
  const fi = Math.PI * sstep((t - tSnap) / 0.09);
  const vis = 1 - sstep(kOut / 0.8);
  ctx.save();
  velo(ctx, 0.8 * vis, '8,12,26');
  D.vinetaColor(ctx, 0.5 * vis, '0,0,0');
  ctx.globalAlpha = 1 - sstep((kOut - 0.3) / 0.7);
  halo(ctx, 540, 1180, 600, '255,214,140', 0.26);
  ctx.translate(0, 700 * eIn(kOut));
  ctx.save();
  golpe(ctx, t, tg, 540, 900, { a: 0.06, amp: 10 });
  const sh = D.temblor(t, tSnap + 0.06, 0.32, 16, 4);
  ctx.translate(sh.sx, sh.sy);
  // franja «¡CUIDADO, TESISTA!»
  const [l1, l2, l3] = o.lineas;
  ctx.save();
  ctx.translate(540, 470); ctx.rotate(-0.035);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFD21F'; ctx.fillRect(-470, -66, 940, 132);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#16171B';
  for (const yy of [-66, 52]) for (let x = -470; x < 470; x += 52) {
    ctx.beginPath(); ctx.moveTo(x, yy + 14); ctx.lineTo(x + 26, yy + 14); ctx.lineTo(x + 40, yy); ctx.lineTo(x + 14, yy); ctx.closePath(); ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px';
  ajustar(ctx, l1, 84, 860);
  ctx.fillText(l1, 0, 4);
  ctx.restore();
  D.textoMeme(ctx, l2, 540, 650, { tam: 96, maxW: 860, grosor: 16 });
  texto3D(ctx, l3, 540, 786, { tam: 128, color: ['#FF8A7A', '#FF3B2E'], lado: '#5A0A06', prof: 13 });
  // la ratonera, más grande y centrada en la mitad baja (escala 1,25 alrededor de su centro)
  ctx.save();
  ctx.translate(540, 1200); ctx.scale(1.25, 1.25); ctx.translate(-540, -1130);
  ratonera(ctx, t, fi);
  ctx.restore();
  // «¡CLAC!»
  const kc = D.golpeEntrada(t, tSnap + 0.05, 0.1);
  if (kc > 0.01) {
    ctx.save();
    ctx.translate(810, 990); ctx.rotate(0.12); ctx.scale(kc, kc);
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 ? 92 : 150, a = (i / 24) * TAU;
      i ? ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8) : ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8);
    }
    ctx.closePath();
    ctx.fillStyle = '#FFE45C'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#16171B'; ctx.stroke();
    ctx.fillStyle = '#E0241B'; ctx.font = '76px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
    ctx.fillText('¡CLAC!', 0, 4);
    ctx.restore();
    // arcos de movimiento de la barra
    ctx.save();
    ctx.globalAlpha *= clamp(1 - (t - tSnap - 0.08) / 0.3);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const r of [150, 200]) { ctx.beginPath(); ctx.ellipse(540, 1162, 325, r, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

// ==================================================================== 8 · concurso de TV («la pregunta del millón»)
function hexagono(ctx, cx, cy, w, h, p = 70) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx - w / 2 + p, cy - h / 2); ctx.lineTo(cx + w / 2 - p, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy); ctx.lineTo(cx + w / 2 - p, cy + h / 2); ctx.lineTo(cx - w / 2 + p, cy + h / 2); ctx.closePath();
}
function recuadroConcurso(ctx, cx, cy, w, h, t, { brillo = true } = {}) {
  // rieles dorados hacia los bordes
  ctx.save();
  ctx.fillStyle = '#C89B3C';
  ctx.fillRect(-20, cy - 3, cx - w / 2 + 20, 6); ctx.fillRect(cx + w / 2, cy - 3, 1100 - cx - w / 2, 6);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  hexagono(ctx, cx, cy, w, h);
  const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  g.addColorStop(0, '#1B3C9A'); g.addColorStop(0.5, '#071645'); g.addColorStop(1, '#10297A');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  const gb = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gb.addColorStop(0, '#FFE7A0'); gb.addColorStop(0.5, '#C89B3C'); gb.addColorStop(1, '#FFE7A0');
  ctx.lineWidth = 8; ctx.strokeStyle = gb; ctx.stroke();
  hexagono(ctx, cx, cy, w - 26, h - 22, 64);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,231,160,0.55)'; ctx.stroke();
  if (brillo) {   // un brillo recorre el borde
    const u = (t * 0.6) % 1;
    const bx = cx - w / 2 + u * w;
    ctx.save();
    hexagono(ctx, cx, cy, w + 8, h + 8); ctx.lineWidth = 12; ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(bx, cy - h / 2, 0, bx, cy - h / 2, 160);
    gl.addColorStop(0, 'rgba(255,250,220,0.9)'); gl.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.strokeStyle = gl; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function moneda(ctx, x, y, r, giro) {
  const c = Math.cos(giro), ancho = Math.max(0.08, Math.abs(c));
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(r * 0.12 * Math.sign(c || 1), 0, r * ancho, r, 0, 0, TAU); ctx.fillStyle = '#8F6A22'; ctx.fill();   // canto
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#FFF0B0'); g.addColorStop(0.5, '#E7B84A'); g.addColorStop(1, '#B98A2A');
  ctx.beginPath(); ctx.ellipse(0, 0, r * ancho, r, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(140,100,30,0.8)'; ctx.stroke();
  if (ancho > 0.45) {
    ctx.scale(ancho, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(150,105,30,0.7)'; ctx.stroke();
    ctx.fillStyle = '#9A6E1E'; ctx.font = `${Math.round(r * 0.8)}px M900`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('S/', 0, 2);
  }
  ctx.restore();
}
function estiloMillon(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.36);
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  ctx.save();
  const vis = 1 - sstep((kOut - 0.3) / 0.7);
  const gv = ctx.createLinearGradient(0, 0, 0, H);
  gv.addColorStop(0, `rgba(26,10,70,${0.9 * vis})`); gv.addColorStop(1, `rgba(6,4,26,${0.9 * vis})`);
  ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = vis;
  // reflectores que barren
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  [[-60, 1980, -0.62], [1140, 1980, -2.52], [140, -80, 1.1], [940, -80, 2.04]].forEach(([x, y, a0], i) => {
    const ang = a0 + 0.22 * Math.sin(t * 1.4 + i * 1.7);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 1900, 0);
    g.addColorStop(0, 'rgba(190,170,255,0.3)'); g.addColorStop(1, 'rgba(190,170,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1900, -190); ctx.lineTo(1900, 190); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  ctx.restore();
  // monedas que caen girando (detrás de los recuadros)
  for (let i = 0; i < 14; i++) {
    const v = 300 + hash(i, 3) * 260 + 1200 * eIn(kOut);
    const y = ((hash(i, 2) * 2300 + (t + 2) * v) % 2300) - 200;
    moneda(ctx, 70 + hash(i, 1) * 940, y, 34 + hash(i, 4) * 26, t * (2.6 + hash(i, 5) * 3) + i);
  }
  golpe(ctx, t, tg, 540, 900, { a: 0.07, amp: 10 });
  const [l1, l2, l3] = o.lineas;
  ctx.save();
  ctx.translate(-1300 * eIn(kOut / 0.8), 0);
  recuadroConcurso(ctx, 540, 860, 980, 280, t);
  D.textoMeme(ctx, l1, 540, 800, { tam: 70, maxW: 760, grosor: 0, color: '#FFFFFF' });
  texto3D(ctx, l2, 540, 902, { tam: 104, color: ['#FFF4C2', '#E7B84A'], lado: '#6E4C10', prof: 9, maxW: 780, grosor: 9 });
  ctx.restore();
  ctx.save();
  ctx.translate(1300 * eIn((kOut - 0.1) / 0.8), 0);
  recuadroConcurso(ctx, 540, 1140, 820, 132, t + 0.5, { brillo: false });
  D.textoMeme(ctx, l3, 540, 1142, { tam: 50, maxW: 640, grosor: 0, color: '#FFFFFF', fuente: 'M800' });
  ctx.restore();
  ctx.restore();
}

// ==================================================================== 9 · señal de prohibido
function senalProhibido(ctx, cx, cy, R, t) {
  const ar = 58;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx + 16, cy + R + 50, R * 0.8, 30, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  // fondo blanco y el globo de diálogo «censurado»
  ctx.beginPath(); ctx.arc(cx, cy, R - ar / 2, 0, TAU);
  const gw = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 10, cx, cy, R);
  gw.addColorStop(0, '#FFFFFF'); gw.addColorStop(1, '#DCE3EE');
  ctx.fillStyle = gw; ctx.fill();
  ctx.save();
  ctx.translate(cx, cy - 10);
  ctx.beginPath(); rr(ctx, -150, -100, 300, 180, 36);
  ctx.moveTo(-60, 78); ctx.lineTo(-100, 140); ctx.lineTo(-10, 80);
  ctx.fillStyle = '#0B2E59'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [y, w] of [[-52, 210], [-8, 236], [36, 150]]) { rr(ctx, -118, y - 12, w, 24, 12); ctx.fill(); }
  ctx.restore();
  // aro y barra (rojo con bisel)
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.arc(cx, cy, R - ar, 0, TAU, true);
  const ga = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05);
  ga.addColorStop(0, '#FF6A5A'); ga.addColorStop(0.6, '#E2231A'); ga.addColorStop(1, '#8E100B');
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  ctx.fillStyle = ga; ctx.fill('evenodd');
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R - ar + 2, 0, TAU); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
  const gbarra = ctx.createLinearGradient(0, -ar / 2, 0, ar / 2);
  gbarra.addColorStop(0, '#FF5446'); gbarra.addColorStop(1, '#B3170F');
  ctx.fillStyle = gbarra; ctx.fillRect(-R, -ar / 2, 2 * R, ar);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R - 10, Math.PI * 1.05, Math.PI * 1.55);
  ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#6E0A06'; ctx.stroke();
  ctx.restore();
}
function estiloProhibido(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.24);       // sale rápido: la señal «vuela» hacia la cámara
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  const vis = (1 - kOut) ** 1.5;
  ctx.save();
  velo(ctx, 0.8 * (1 - sstep(kOut / 0.8)), '24,4,8');
  D.vinetaColor(ctx, 0.6 * (1 - sstep(kOut / 0.8)), '190,16,16');
  rayos(ctx, 540, 700, t, { color: '255,70,60', a: 0.08 * vis, n: 16 });
  golpe(ctx, t, tg, 540, 820, { a: 0.08, amp: 13 });
  // «no-no»: cada 0,9 s la señal se sacude un instante mientras habla el búho
  const fase = (t - tg) % 0.9;
  const nono = t > tg + 0.25 && t < o.t1 ? Math.sin(fase * 34) * 0.075 * Math.max(0, 1 - fase / 0.32) : 0;
  ctx.save();
  ctx.globalAlpha *= vis;
  ctx.translate(540, 700);
  ctx.rotate(0.03 * Math.sin(t * 2.6) + nono + 0.35 * eIn(kOut));
  const s = 1 + 1.7 * eIn(kOut);
  ctx.scale(s, s);
  ctx.translate(-540, -700);
  senalProhibido(ctx, 540, 700, 262, t);
  ctx.restore();
  const [l1, l2] = o.lineas;
  ctx.globalAlpha *= 1 - sstep(kOut / 0.6);
  ctx.translate(0, 420 * eIn(kOut));
  texto3D(ctx, l1, 540, 1092, { tam: 108, color: ['#FFFFFF', '#E3E9F5'], lado: '#6E0A06', prof: 12 });
  D.textoMeme(ctx, l2, 540, 1222, { tam: 86, maxW: 860, color: '#FFE45C', grosor: 16 });
  ctx.restore();
}

// ==================================================================== registro
// ==================================================================== 10 · fantasma («¿tu problema existe… o es un fantasma?»)
/** Fantasma de caricatura con volumen (sábana con degradado y sombreado, borde ondulado que se mece, bracitos, ojos
 *  grandes con brillo, cejas traviesas y boca de «¡buu!»), centrado en (0, 0); R = radio de la cabeza. */
function fantasmaDibujo(ctx, t, R, { boca = 1, mini = false } = {}) {
  const top = -R * 0.35;                       // centro del domo
  const base = R * 1.2;                        // donde empieza el borde ondulado
  const cuerpo = () => {
    ctx.beginPath();
    ctx.moveTo(-R, top);
    ctx.arc(0, top, R, Math.PI, TAU);
    ctx.bezierCurveTo(R * 1.03, top + R * 0.7, R * 1.1, base - R * 0.45, R * 1.04, base);
    const n = 4, x0 = R * 1.04, ancho = R * 2.08;
    for (let i = 0; i < n; i++) {
      const xa = x0 - ancho * (i / n), xb = x0 - ancho * ((i + 1) / n);
      const prof = R * (0.3 + (mini ? 0 : 0.07 * Math.sin(t * 5.2 + i * 1.9)));
      const yb = base + (i < n - 1 && !mini ? R * 0.04 * Math.sin(t * 5.2 + i * 1.9 + 1.2) : 0);
      ctx.quadraticCurveTo((xa + xb) / 2, base + prof * 2, xb, yb);
    }
    ctx.bezierCurveTo(-R * 1.1, base - R * 0.45, -R * 1.03, top + R * 0.7, -R, top);
    ctx.closePath();
  };
  const gr = ctx.createRadialGradient(-R * 0.4, top - R * 0.45, R * 0.08, 0, top + R * 0.4, R * 2.0);
  gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.5, '#F3F3FF'); gr.addColorStop(1, '#B9BBE8');
  const trazo = '#0B1430';
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!mini) {
    // bracitos (detrás del cuerpo), saludando
    for (const lado of [-1, 1]) {
      ctx.save();
      ctx.translate(lado * R * 0.9, top + R * 0.8);
      ctx.rotate(lado * (0.5 + 0.24 * Math.sin(t * 6.3 + (lado > 0 ? 0 : 1.6))));
      ctx.beginPath(); ctx.ellipse(lado * R * 0.24, 0, R * 0.34, R * 0.17, 0, 0, TAU);
      ctx.fillStyle = gr; ctx.fill();
      ctx.lineWidth = R * 0.06; ctx.strokeStyle = trazo; ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = 'rgba(120,255,225,0.7)'; ctx.shadowBlur = 70;
    cuerpo(); ctx.fillStyle = gr; ctx.fill();
    ctx.restore();
    // volumen: lado derecho e inferior en sombra, brillo en el domo
    ctx.save();
    cuerpo(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(R * 0.62, base * 0.55, R * 0.9, R * 1.7, -0.2, 0, TAU);
    ctx.fillStyle = 'rgba(88,80,170,0.17)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-R * 0.46, top - R * 0.52, R * 0.3, R * 0.15, -0.6, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.restore();
  } else {
    cuerpo(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }
  cuerpo(); ctx.lineWidth = R * (mini ? 0.1 : 0.06); ctx.strokeStyle = trazo; ctx.stroke();
  // ojos
  for (const lado of [-1, 1]) {
    const x = lado * R * 0.36, y = top + R * 0.02;
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.13, R * 0.19, 0, 0, TAU); ctx.fillStyle = trazo; ctx.fill();
    if (mini) continue;
    ctx.beginPath(); ctx.arc(x - R * 0.04, y - R * 0.07, R * 0.045, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + R * 0.035, y + R * 0.06, R * 0.02, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + lado * R * 0.16, y - R * 0.33); ctx.lineTo(x - lado * R * 0.1, y - R * 0.23);
    ctx.lineWidth = R * 0.055; ctx.strokeStyle = trazo; ctx.stroke();
  }
  if (!mini) {
    // boca de «¡buu!» con lengua y mejillas
    const by = top + R * 0.5, rx = R * 0.15 * boca, ry = R * 0.21 * boca;
    ctx.beginPath(); ctx.ellipse(0, by, rx, ry, 0, 0, TAU); ctx.fillStyle = trazo; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0, by + ry * 0.75, rx * 0.8, ry * 0.5, 0, 0, TAU); ctx.fillStyle = '#FF6F91'; ctx.fill();
    ctx.restore();
    for (const lado of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(lado * R * 0.6, top + R * 0.36, R * 0.12, R * 0.07, 0, 0, TAU);
      ctx.fillStyle = 'rgba(255,120,160,0.35)'; ctx.fill();
    }
  }
  ctx.restore();
}
/** Niebla baja que se desplaza (manchas suaves en tres franjas). */
function niebla(ctx, t, a) {
  if (a <= 0.01) return;
  for (let j = 0; j < 3; j++) {
    const y0 = 1420 + j * 95, dir = j % 2 ? 1 : -1;
    for (let i = 0; i < 6; i++) {
      const x = ((((i * 290 + dir * t * (36 + j * 10) + j * 120) % 1740) + 1740) % 1740) - 330;
      halo(ctx, x, y0 + Math.sin(t * 0.9 + i * 1.3 + j) * 12, 210, '205,195,255', 0.09 * a);
    }
  }
}
/** Motas que suben despacio (sin parpadeo). */
function motas(ctx, t, a) {
  if (a <= 0.01) return;
  for (let i = 0; i < 26; i++) {
    const y = 1720 - ((t * (26 + hash(i, 4) * 30) + hash(i, 5) * 1500) % 1500);
    const x = hash(i, 6) * 1080 + Math.sin(t * 1.3 + i) * 14;
    ctx.beginPath(); ctx.arc(x, y, 2 + hash(i, 7) * 4, 0, TAU);
    ctx.fillStyle = `rgba(150,255,225,${(0.25 + 0.35 * hash(i, 8)) * a})`; ctx.fill();
  }
}
function estiloFantasma(ctx, t, o) {
  const kOut = clamp((t - o.t1) / 0.26);       // sale rápido: el fantasma se esfuma girando hacia arriba (¡puf!)
  if (kOut >= 1) return;
  const tg = o.tGolpe;
  const vis = 1 - sstep(kOut / 0.8);
  const e = D.eo(kOut);                        // arranca rápido: nada queda «flotando» sobre la pregunta
  ctx.save();
  velo(ctx, 0.84 * vis, '10,8,34');
  D.vinetaColor(ctx, 0.55 * vis, '76,34,160');
  ctx.globalAlpha = 1 - sstep((kOut - 0.3) / 0.7);
  halo(ctx, 540, 520, 640, '150,90,255', 0.16 * vis);
  halo(ctx, 540, 1080, 560, '110,255,220', 0.2 * vis);
  niebla(ctx, t, vis);
  motas(ctx, t, vis);
  // el fantasma flota y se mece; con la voz se lanza hacia la cámara («¡buu!»)
  const sube = Math.sin(t * 2.4);
  const cy = 1100 + sube * 18;
  ctx.beginPath(); ctx.ellipse(540, 1470, 150 * (1 - 0.12 * sube) * (1 - 0.8 * e), 22 * (1 - 0.8 * e), 0, 0, TAU);
  ctx.fillStyle = `rgba(0,0,0,${0.35 * vis})`; ctx.fill();
  const eo = clamp((t + 0.1) / 0.6);           // onda al aparecer (empieza justo antes del fotograma 0)
  if (eo < 1) {
    const r = 200 + 420 * D.eo(eo);
    ctx.beginPath(); ctx.ellipse(540, cy + 40, r, r * 0.8, 0, 0, TAU);
    ctx.lineWidth = 22 * (1 - eo) + 2; ctx.strokeStyle = `rgba(140,255,225,${0.5 * (1 - eo)})`; ctx.stroke();
  }
  ctx.save();
  ctx.globalAlpha *= 1 - sstep(kOut / 0.55);  // se esfuma en ~0,14 s, tapado por el «¡puf!»
  golpe(ctx, t, tg, 540, cy, { a: 0.1, amp: 10 });
  ctx.translate(540, cy - 300 * e);
  ctx.rotate(Math.sin(t * 1.7) * 0.05 + 1.2 * e);
  const s = 1 - 0.9 * e;
  ctx.scale(s, s);
  fantasmaDibujo(ctx, t, 180, { boca: 1 + 0.4 * clamp(1 - Math.abs(t - tg - 0.12) / 0.3) });
  ctx.restore();
  if (kOut > 0) {                              // ¡puf!: humo que se abre donde estaba
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * TAU + 0.3, d = 40 + 300 * D.eo(kOut);
      halo(ctx, 540 + Math.cos(ang) * d, cy - 120 + Math.sin(ang) * d * 0.7, 90 + 60 * kOut, '235,235,255', 0.5 * (1 - kOut));
    }
  }
  // «ALERTA PARANORMAL» + titular (las primeras líneas en blanco; la última, grande y en 3D); sale disparado hacia arriba
  ctx.globalAlpha *= 1 - sstep(kOut / 0.6);
  ctx.translate(0, -760 * e);
  const etq = o.etiqueta ?? 'ALERTA PARANORMAL';
  ctx.save();
  ctx.font = '30px M800'; ctx.letterSpacing = '5px';
  const wt = ctx.measureText(etq).width;
  const ws = 24 + 40 + 16 + wt + 26;
  const x0 = 540 - ws / 2;
  rr(ctx, x0, 290, ws, 62, 31); ctx.fillStyle = '#25104F'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#7CFFD9'; ctx.stroke();
  ctx.save(); ctx.translate(x0 + 24 + 20, 318); fantasmaDibujo(ctx, t, 13, { mini: true }); ctx.restore();
  ctx.fillStyle = '#A6FFE9'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(etq, x0 + 24 + 40 + 16, 322);
  ctx.restore();
  const ls = o.lineas, memes = ls.slice(0, -1);
  memes.forEach((l, i) => D.textoMeme(ctx, l, 540, 440 + i * 102, { tam: 86, maxW: 860, grosor: 16 }));
  texto3D(ctx, ls[ls.length - 1], 540, 440 + memes.length * 102 + 46, { tam: 150, color: ['#FFFFFF', '#A8FFE6'], lado: '#4B1D8F',
    prof: 14, rot: -0.03 + 0.02 * Math.sin(t * 3.6) });
  ctx.restore();
}

const ESTILOS = { cinta: estiloCinta, piso: estiloPiso, error: estiloError, noticia: estiloNoticia, desaprobado: estiloDesaprobado, fantasma: estiloFantasma,
  bomba: estiloBomba, trampa: estiloTrampa, millon: estiloMillon, prohibido: estiloProhibido };
export const ESTILOS_APERTURA = Object.keys(ESTILOS);

/** Dibuja la apertura. o: { estilo, lineas, t1 (sale), tGolpe (empieza la voz), tVoz1 (termina la voz), …extras }. */
export function apertura(ctx, t, o) {
  const f = ESTILOS[o.estilo || 'cinta'];
  if (!f) throw new Error(`Apertura desconocida: ${o.estilo}`);
  ctx.save();
  f(ctx, t, o);
  ctx.restore();
}
/** Hasta cuándo puede verse la apertura (para no dibujarla de más). */
export const finApertura = (o) => o.t1 + 0.6;

/** Efectos de sonido de cada apertura (t en s del video). */
export function sfxApertura(estilo, { t1, tGolpe, tVoz1 }) {
  switch (estilo) {
    case 'piso': return [
      { type: 'impact', t: 0, gain: 0.42 },
      { type: 'boing', t: t1 + 0.02, gain: 0.34, pitch: 0.7 },
      { type: 'whoosh', t: t1 + 0.04, dur: 0.4, gain: 0.16 },
    ];
    case 'error': return [
      { type: 'error', t: 0, gain: 0.42 },
      { type: 'error', t: tGolpe + 0.42, gain: 0.26 },
      { type: 'error', t: tGolpe + 0.68, gain: 0.22 },
      { type: 'tv_off', t: t1, gain: 0.3 },
    ];
    case 'noticia': return [
      { type: 'noticia', t: 0, gain: 0.46 },
      { type: 'typing', t: tGolpe + 0.1, gain: 0.07 },
      { type: 'whoosh', t: t1 + 0.02, dur: 0.45, gain: 0.2 },
    ];
    case 'desaprobado': return [
      { type: 'impact', t: 0, gain: 0.5 },
      { type: 'paper', t: 0.02, gain: 0.3 },
      { type: 'whoosh', t: t1, dur: 0.4, gain: 0.18 },
    ];
    case 'fantasma': return [
      { type: 'impact', t: 0, gain: 0.3 },
      { type: 'fantasma', t: 0, gain: 0.4, dur: t1 + 0.12, duck: [tGolpe - 0.03, tVoz1], duck_g: 0.32 },
      { type: 'shimmer', t: 0.02, gain: 0.14 },
      { type: 'swoosh_up', t: t1 - 0.02, gain: 0.22 },
    ];
    case 'bomba': return [
      { type: 'mecha', t: 0, gain: 0.3, dur: t1, duck: [tGolpe - 0.03, tVoz1] },
      { type: 'boom', t: t1 - 0.04, gain: 0.5, dur: 1.0 },
    ];
    case 'trampa': return [
      { type: 'impact', t: 0, gain: 0.34 },
      { type: 'snap', t: t1 - 0.12, gain: 0.55 },
      { type: 'whoosh', t: t1 + 0.04, dur: 0.4, gain: 0.14 },
    ];
    case 'millon': return [
      { type: 'millon', t: 0, gain: 0.5 },
      { type: 'coins', t: 0.25, gain: 0.32 },
      { type: 'swipe', t: t1 + 0.02, gain: 0.24 },
    ];
    case 'prohibido': return [
      { type: 'impact', t: 0, gain: 0.46 },
      { type: 'error', t: 0.04, gain: 0.3 },
      { type: 'whoosh', t: t1 + 0.02, dur: 0.4, gain: 0.18 },
    ];
    default: return [   // cinta: impacto, sirena «wiu-wiu» que se agacha bajo la voz y barrido de salida
      { type: 'impact', t: 0, gain: 0.45 },
      { type: 'sirena', t: 0, gain: 0.3, dur: tVoz1 + 0.12, n: 2, duck: [tGolpe - 0.03, tVoz1] },
      { type: 'whoosh', t: t1 - 0.06, dur: 0.42, gain: 0.2 },
    ];
  }
}
