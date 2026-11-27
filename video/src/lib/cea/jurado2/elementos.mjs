// Elementos 2D declarativos para la plantilla de «El jurado pregunta – Nivel 2» (videos 3 a 10).
// Cada video describe sus visuales como listas de elementos { tipo, …, en, sale?, luz? } (ver plantilla.mjs); aquí se
// dibujan con ritmo tranquilo: entran deslizándose y fundiéndose (sin resortes ni rebotes) y los realces suben despacio.
// Tipos: tarjeta, chip, flecha, arco, visto, cruz, personas, circulo, tabla, barras, curva, dispersion, regla, valor,
// texto, leyenda, documento, datos, candado, alerta, pregunta, lupa, eslabon, sello, fn (dibujo libre).
import { clamp, lerp, TAU } from '../../core.mjs';
import { P, rr, lin, halo } from './escenas.mjs';
import { eslabon as eslabonFx, sello as selloFx } from './efectos.mjs';
import { entra, enciende } from './calma.mjs';

const eo = (k) => 1 - (1 - clamp(k)) ** 3;
const eio2 = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const ESTILOS = {
  navy: { fondo: P.navy, borde: P.oroL, tinta: '#FFFFFF', sub: P.oroL },
  oro: { fondo: 'oro', borde: P.navy, tinta: P.navy, sub: P.navy },
  blanco: { fondo: '#FFFFFF', borde: P.oro, tinta: P.navy, sub: P.oroD },
  rojo: { fondo: '#5B1A24', borde: '#FF7468', tinta: '#FFFFFF', sub: '#FFB3AB' },
  verde: { fondo: '#0E4A36', borde: '#4FD08E', tinta: '#FFFFFF', sub: '#9BEBC0' },
  azul: { fondo: '#1F5FB8', borde: '#BFDBFF', tinta: '#FFFFFF', sub: '#D7E8FF' },
  gris: { fondo: '#26324C', borde: 'rgba(255,255,255,0.28)', tinta: 'rgba(255,255,255,0.78)', sub: 'rgba(255,255,255,0.6)' },
};
const relleno = (ctx, est, x, y, w, h) => (est.fondo === 'oro' ? lin(ctx, x, y, x + w, y + h, [[0, '#FFE39A'], [0.5, P.oroL], [1, P.oro]]) : est.fondo);

/** Ajusta el tamaño de letra para que `texto` quepa en maxW. */
export function ajustar(ctx, texto, maxW, tam, peso = 800, ls = 0) {
  let s = tam;
  for (; s > 12; s -= 1) {
    ctx.font = `${peso} ${s}px M${peso}`;
    ctx.letterSpacing = `${ls}px`;
    if (ctx.measureText(texto).width <= maxW) break;
  }
  return s;
}

/** Entrada tranquila alrededor del origen actual: fundido, sube 22 px y crece de 0,94 a 1. */
function entrada(ctx, k, dy = 22) {
  ctx.globalAlpha *= clamp(k);
  ctx.translate(0, (1 - k) * dy);
  const s = 0.94 + 0.06 * k;
  ctx.scale(s, s);
}

// ------------------------------------------------------------------ íconos (centrados en 0,0; s = 1 ≈ 64 px)
export function icono(ctx, nombre, x, y, s = 1, color = P.oroL) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const b = (px, py, w, h, r) => { rr(ctx, px, py, w, h, r); };
  switch (nombre) {
    case 'libro':
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(-18, -28, -32, -22); ctx.lineTo(-32, 22); ctx.quadraticCurveTo(-18, 16, 0, 26); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(18, -28, 32, -22); ctx.lineTo(32, 22); ctx.quadraticCurveTo(18, 16, 0, 26); ctx.closePath(); ctx.fill();
      break;
    case 'lupa':
      ctx.beginPath(); ctx.arc(-6, -6, 18, 0, TAU); ctx.stroke();
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(24, 24); ctx.stroke();
      break;
    case 'candado':
      ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -8, 14, Math.PI, 0); ctx.lineTo(14, 2); ctx.moveTo(-14, 2); ctx.lineTo(-14, -8); ctx.stroke();
      b(-22, 0, 44, 32, 7); ctx.fill();
      break;
    case 'datos':
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, -18 + i * 16, 24, 8, 0, 0, TAU); ctx.fill(); }
      ctx.fillRect(-24, -18, 48, 32);
      break;
    case 'doc':
      b(-20, -26, 40, 52, 6); ctx.fill();
      ctx.fillStyle = 'rgba(11,46,89,0.55)';
      for (let i = 0; i < 4; i++) ctx.fillRect(-12, -14 + i * 10, i === 3 ? 14 : 24, 4);
      break;
    case 'grafico':
      [[-24, 14], [-6, 26], [12, 40]].forEach(([bx, h]) => { b(bx, 20 - h, 13, h, 3); ctx.fill(); });
      ctx.fillRect(-28, 21, 56, 4);
      break;
    case 'persona':
      ctx.beginPath(); ctx.arc(0, -12, 11, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-20, 24); ctx.quadraticCurveTo(-20, 2, 0, 2); ctx.quadraticCurveTo(20, 2, 20, 24); ctx.closePath(); ctx.fill();
      break;
    case 'objetivo':
      ctx.lineWidth = 5;
      for (const r of [24, 15]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill();
      break;
    case 'alerta':
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(24, 20); ctx.lineTo(-24, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.navy; ctx.fillRect(-3, -8, 6, 16); ctx.beginPath(); ctx.arc(0, 14, 3.5, 0, TAU); ctx.fill();
      break;
    case 'visto':
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-5, 13); ctx.lineTo(19, -12); ctx.stroke();
      break;
    case 'cruz':
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); ctx.stroke();
      break;
    case 'pregunta':
      ctx.font = '900 56px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 3);
      break;
    case 'escudo':
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(14, -18, 24, -18); ctx.quadraticCurveTo(24, 12, 0, 28);
      ctx.quadraticCurveTo(-24, 12, -24, -18); ctx.quadraticCurveTo(-14, -18, 0, -26); ctx.closePath(); ctx.fill();
      break;
    case 'tabla':
      ctx.lineWidth = 4; b(-26, -20, 52, 40, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(26, -6); ctx.moveTo(-26, 7); ctx.lineTo(26, 7); ctx.moveTo(-8, -20); ctx.lineTo(-8, 20); ctx.stroke();
      break;
    case 'curva':
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-28, 18);
      for (let i = 0; i <= 20; i++) { const u = i / 20; ctx.lineTo(-28 + 56 * u, 18 - 40 * Math.exp(-((u - 0.5) ** 2) / 0.03)); }
      ctx.stroke();
      break;
    case 'pluma':
      ctx.save(); ctx.rotate(0.7); b(-5, -26, 10, 44, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(-5, 18); ctx.lineTo(0, 28); ctx.lineTo(5, 18); ctx.fill(); ctx.restore();
      break;
    case 'institucion':
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(28, -12); ctx.lineTo(-28, -12); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) ctx.fillRect(-22 + i * 13, -8, 6, 26);
      ctx.fillRect(-28, 20, 56, 5);
      break;
    case 'conclusion':
      b(-22, -24, 44, 48, 6); ctx.fill();
      ctx.strokeStyle = P.navy; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-2, 8); ctx.lineTo(12, -8); ctx.stroke();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ piezas de dibujo
/** Tarjeta (bloque) con texto en una o dos líneas, ícono opcional y subtítulo pequeño; luz 0…1 = realce dorado. */
export function tarjeta(ctx, { x, y, w = 420, h = 140, texto, sub = null, estilo = 'navy', icono: ic = null, tam = null, rot = 0 }, k, luz = 0, apagado = 0) {
  if (k <= 0.01) return;
  const est = ESTILOS[estilo] || ESTILOS.navy;
  const lineas = Array.isArray(texto) ? texto : String(texto).split('\n');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  entrada(ctx, k);
  ctx.globalAlpha *= 1 - 0.55 * apagado;
  if (luz > 0.01) halo(ctx, 0, 0, Math.max(w, h) * 0.85, '242,201,106', 0.42 * luz);
  ctx.shadowColor = 'rgba(0,6,22,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, Math.min(24, h * 0.22));
  ctx.fillStyle = relleno(ctx, est, -w / 2, -h / 2, w, h); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5 + 3 * luz; ctx.strokeStyle = luz > 0.01 ? P.oroL : est.borde; ctx.stroke();
  let x0 = -w / 2 + 26;
  if (ic) { icono(ctx, ic, -w / 2 + 26 + 34, 0, Math.min(1, h / 120), est.sub); x0 = -w / 2 + 26 + 76; }
  const x1 = w / 2 - 24, cx = (x0 + x1) / 2, maxW = x1 - x0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const n = lineas.length + (sub ? 0.7 : 0);
  let tm = tam || Math.min(52, (h - 30) / (n * 1.18));
  for (const l of lineas) tm = Math.min(tm, ajustar(ctx, l, maxW, tm, 900, 1));
  let yy = -((lineas.length - 1) * tm * 1.12) / 2 + (sub ? tm * 0.38 : 0);
  if (sub) {
    const ts = ajustar(ctx, sub, maxW, Math.round(tm * 0.52), 800, 3);
    ctx.fillStyle = est.sub; ctx.fillText(sub, cx, yy - tm * 0.92);
    void ts;
  }
  ctx.font = `900 ${tm}px M900`; ctx.letterSpacing = '1px';
  ctx.fillStyle = est.tinta;
  for (const l of lineas) { ctx.fillText(l, cx, yy + 2); yy += tm * 1.12; }
  ctx.letterSpacing = '0px';
  ctx.restore();
}

/** Píldora con texto (blanca con borde dorado por defecto). Devuelve el ancho. */
export function pildora(ctx, { x, y, texto, estilo = 'blanco', tam = 32 }, k, luz = 0) {
  if (k <= 0.01) return 0;
  const est = ESTILOS[estilo] || ESTILOS.blanco;
  ctx.save();
  ctx.font = `800 ${tam}px M800`; ctx.letterSpacing = '1px';
  const w = ctx.measureText(texto).width + tam * 1.3, h = tam * 1.75;
  ctx.translate(x, y);
  entrada(ctx, k, 14);
  if (luz > 0.01) halo(ctx, 0, 0, w * 0.8, '242,201,106', 0.4 * luz);
  ctx.shadowColor = 'rgba(0,6,22,0.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = relleno(ctx, est, -w / 2, -h / 2, w, h); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3 + 2 * luz; ctx.strokeStyle = est.borde; ctx.stroke();
  ctx.fillStyle = est.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 2);
  ctx.restore();
  return w;
}

/** Flecha que se dibuja de (x0,y0) a (x1,y1); curva > 0 la arquea (px). */
export function flecha(ctx, x0, y0, x1, y1, k, { color = P.oroL, ancho = 9, curva = 0, punta = true } = {}) {
  if (k <= 0.01) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
  const cx = mx + (nx / nl) * curva, cy = my + (ny / nl) * curva;
  const pt = (u) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,6,22,0.35)'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  const N = 40;
  for (let i = 1; i <= N * k; i++) ctx.lineTo(...pt(i / N));
  const [ex, ey] = pt(k);
  ctx.lineTo(ex, ey); ctx.stroke();
  if (punta) {
    const [px, py] = pt(Math.max(0, k - 0.02));
    ctx.translate(ex, ey); ctx.rotate(Math.atan2(ey - py, ex - px));
    ctx.beginPath(); ctx.moveTo(ancho * 2.3, 0); ctx.lineTo(-ancho * 0.7, -ancho * 1.9); ctx.lineTo(-ancho * 0.7, ancho * 1.9); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Círculo con signo (visto verde o cruz roja). */
function signo(ctx, x, y, r, k, tipo) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  entrada(ctx, k, 10);
  ctx.shadowColor = 'rgba(0,6,22,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = tipo === 'visto' ? P.verde : P.rojo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  icono(ctx, tipo, 0, 0, r / 30, '#FFFFFF');
  ctx.restore();
}

/** Silueta de participante (cabeza y hombros). */
function silueta(ctx, x, y, s, color, a = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= a;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -46, 21, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-36, 18); ctx.bezierCurveTo(-36, -16, -20, -20, 0, -20); ctx.bezierCurveTo(20, -20, 36, -16, 36, 18); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Tabla con cabecera azul y filas que entran una a una; resalta una celda (o fila) con un marco dorado. */
function tabla(ctx, el, t, R, k) {
  const { x, y, cols, filas, alto = 62, tam = 26, cabecera = true } = el;
  const W = cols.reduce((a, b) => a + b, 0);
  const t0 = R(el.en), dt = el.dt ?? 0.18;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 1.5);
  filas.forEach((fila, i) => {
    const kf = entra(t, t0 + i * dt, 0.4);
    if (kf <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= kf;
    const yy = y + i * alto + (1 - kf) * 12;
    const cab = cabecera && i === 0;
    ctx.fillStyle = cab ? P.navy : i % 2 ? '#F4F7FB' : '#FFFFFF';
    ctx.fillRect(x, yy, W, alto);
    let xx = x;
    fila.forEach((c, j) => {
      ctx.strokeStyle = cab ? 'rgba(242,201,106,0.6)' : 'rgba(11,46,89,0.18)'; ctx.lineWidth = 2;
      ctx.strokeRect(xx, yy, cols[j], alto);
      ctx.fillStyle = cab ? P.oroL : P.navy;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ajustar(ctx, String(c), cols[j] - 16, cab ? tam - 2 : tam, cab ? 800 : 700, cab ? 2 : 0);
      ctx.fillText(String(c), xx + cols[j] / 2, yy + alto / 2 + 1);
      ctx.letterSpacing = '0px';
      xx += cols[j];
    });
    ctx.restore();
  });
  for (const rz of [].concat(el.resalta || [])) {
    const kr = enciende(t, R(rz.en), 0.5);
    if (kr <= 0.01) continue;
    const cx0 = x + cols.slice(0, rz.col ?? 0).reduce((a, b) => a + b, 0);
    const cw = rz.col == null ? W : cols[rz.col];
    const ry = y + rz.fila * alto;
    ctx.save();
    ctx.globalAlpha *= kr;
    halo(ctx, cx0 + cw / 2, ry + alto / 2, Math.max(cw, alto) * 0.9, '242,201,106', 0.35);
    ctx.lineWidth = 6; ctx.strokeStyle = P.oroL;
    rr(ctx, cx0 - 4, ry - 4, cw + 8, alto + 8, 8); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Base de datos (cilindro) con filas codificadas opcionales y candado. */
function datos(ctx, el, t, R, k) {
  const { x, y, s = 1 } = el;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  entrada(ctx, k);
  const w = 200, h = 230;
  for (let i = 3; i >= 0; i--) {
    const yy = -h / 2 + i * (h / 4);
    ctx.fillStyle = lin(ctx, -w / 2, 0, w / 2, 0, [[0, '#2F6BC4'], [0.5, '#4D86D8'], [1, '#1F4F96']]);
    ctx.fillRect(-w / 2, yy, w, h / 4);
    ctx.beginPath(); ctx.ellipse(0, yy + h / 4, w / 2, 22, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, yy + h / 4, w / 2, 22, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.fillStyle = '#8DC2FF';
  ctx.beginPath(); ctx.ellipse(0, -h / 2, w / 2, 22, 0, 0, TAU); ctx.fill();
  if (el.codigo != null) {
    const kc = entra(t, R(el.codigo), 0.6);
    ctx.globalAlpha *= 1;
    for (let i = 0; i < 3; i++) {
      const yy = -h / 2 + 40 + i * (h / 4);
      ctx.fillStyle = `rgba(255,255,255,${0.9 * kc})`;
      ctx.font = '800 24px M800'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(['P-01 ● ● ● ●', 'P-02 ● ● ● ●', 'P-03 ● ● ● ●'][i], 0, yy);
    }
  }
  ctx.restore();
  if (el.candado != null) candado2d(ctx, x + (el.dxCandado ?? 0), y + 70 * s, 1.15 * s, aparece2(t, R(el.candado)), enciende(t, R(el.candado) + 0.35, 0.5));
}
const aparece2 = (t, t0) => entra(t, t0, 0.45);

/** Candado 2D dorado; cierra 0…1 baja el arco. */
function candado2d(ctx, x, y, s, k, cierra = 1) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  entrada(ctx, k, 14);
  ctx.lineWidth = 16; ctx.strokeStyle = '#D8DDE6'; ctx.lineCap = 'round';
  const dy = (1 - cierra) * -26;
  ctx.beginPath(); ctx.arc(0, -36 + dy, 34, Math.PI, 0); ctx.lineTo(34, -6 + dy); ctx.moveTo(-34, -6); ctx.lineTo(-34, -36); ctx.stroke();
  ctx.shadowColor = 'rgba(0,6,22,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rr(ctx, -54, -14, 108, 84, 16);
  ctx.fillStyle = lin(ctx, -54, -14, 54, 70, [[0, '#FFE39A'], [0.5, P.oroL], [1, P.oro]]); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = P.navy;
  ctx.beginPath(); ctx.arc(0, 18, 11, 0, TAU); ctx.fill();
  ctx.fillRect(-5, 22, 10, 22);
  ctx.restore();
}

/** Documento (hoja) con título, renglones, firma que se traza y sello opcional. */
function documento(ctx, el, t, R, k) {
  const { x, y, w = 300, h = 380, titulo = null } = el;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(el.rot ?? 0);
  entrada(ctx, k);
  const luz = el.luz != null ? enciende(t, R(el.luz), 0.6) : 0;
  if (luz > 0.01) halo(ctx, 0, 0, w, '242,201,106', 0.4 * luz);
  ctx.shadowColor = 'rgba(0,6,22,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = '#FFFDF7'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(200,155,60,0.6)'; ctx.stroke();
  let yy = -h / 2 + 36;
  if (titulo) {
    ctx.fillStyle = P.navy; rr(ctx, -w / 2 + 22, yy - 4, w - 44, 50, 10); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ajustar(ctx, titulo, w - 64, 26, 800, 2);
    ctx.fillText(titulo, 0, yy + 21); ctx.letterSpacing = '0px';
    yy += 74;
  }
  ctx.fillStyle = 'rgba(11,46,89,0.2)';
  const n = el.renglones ?? 5;
  for (let i = 0; i < n; i++) { rr(ctx, -w / 2 + 26, yy + i * 30, i % 3 === 2 ? w * 0.45 : w - 52, 11, 5); ctx.fill(); }
  if (el.firma != null) {
    const kf = entra(t, R(el.firma), 0.8);
    const fy = h / 2 - 54;
    ctx.strokeStyle = 'rgba(11,46,89,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 30, fy + 16); ctx.lineTo(w / 2 - 30, fy + 16); ctx.stroke();
    if (kf > 0) {
      ctx.strokeStyle = '#1F4FA0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      const N = 60;
      for (let i = 0; i <= N * kf; i++) {
        const u = i / N, px = -w / 2 + 40 + u * (w - 110), py = fy + Math.sin(u * 19) * 10 * (1 - u * 0.5) - u * 6;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  if (el.sello) selloFx(ctx, x + (el.sello.dx ?? 0), y + (el.sello.dy ?? 40), el.sello.texto, t, R(el.sello.en), { color: el.sello.color ?? P.verde, tam: el.sello.tam ?? 40, rot: el.sello.rot ?? -0.12 });
  if (el.visto != null) signo(ctx, x + w / 2 - 20, y - h / 2 + 20, 30, entra(t, R(el.visto), 0.45), 'visto');
}

/** Barras que crecen (valores 0…1) sobre un eje; etiquetas debajo; resalta { i, en }. */
function barras(ctx, el, t, R, k) {
  const { x, y, w = 420, h = 260, valores, colores = null, etiquetas = null, tam = 22 } = el;
  const n = valores.length, gap = w / n, bw = gap * 0.56;
  const t0 = R(el.en);
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  const rz = el.resalta ? enciende(t, R(el.resalta.en), 0.5) : 0;
  valores.forEach((v, i) => {
    const kb = entra(t, t0 + 0.1 + i * 0.12, 0.6);
    const bh = h * v * kb, bx = x - w / 2 + gap * i + (gap - bw) / 2;
    const esR = el.resalta && el.resalta.i === i;
    if (esR && rz > 0) halo(ctx, bx + bw / 2, y - bh / 2, Math.max(bw, bh) * 0.9, '242,201,106', 0.4 * rz);
    rr(ctx, bx, y - bh, bw, Math.max(0.1, bh), 8);
    ctx.fillStyle = (colores && colores[i]) || (esR ? P.oroL : ['#2F6BC4', '#4D86D8', '#8DC2FF', '#5A8FE0'][i % 4]);
    ctx.fill();
    if (etiquetas && etiquetas[i]) {
      ctx.fillStyle = esR && rz > 0.5 ? P.oroL : 'rgba(255,255,255,0.85)';
      ctx.font = `800 ${tam}px M800`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(etiquetas[i], bx + bw / 2, y + 12);
    }
  });
  ctx.restore();
}

/** Curva de distribución (normal o sesgada) que se dibuja de izquierda a derecha, con relleno suave. */
function curva(ctx, el, t, R, k) {
  const { x, y, w = 460, h = 220, tipo = 'normal', color = P.oroL } = el;
  const f = (u) => (tipo === 'sesgada' ? Math.pow(u, 1.2) * Math.exp(-u * 5.2) * 12.6 : Math.exp(-((u - 0.5) ** 2) / 0.022));
  const kd = entra(t, R(el.en), 0.9);
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  const N = 60;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  for (let i = 0; i <= N * kd; i++) { const u = i / N; ctx.lineTo(x - w / 2 + u * w, y - h * f(u)); }
  const ue = kd;
  ctx.lineTo(x - w / 2 + ue * w, y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(242,201,106,0.16)'; ctx.fill();
  ctx.beginPath();
  for (let i = 0; i <= N * kd; i++) { const u = i / N; const px = x - w / 2 + u * w, py = y - h * f(u); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

/** Diagrama de dispersión: puntos que aparecen y una tendencia (monótona o lineal) que se traza. */
function dispersion(ctx, el, t, R, k) {
  const { x, y, w = 420, h = 300, n = 18, semilla = 3, tipo = 'monotona', color = '#8DC2FF' } = el;
  const az = (i) => { const s = Math.sin(i * 127.1 + semilla * 311.7) * 43758.5453; return s - Math.floor(s); };
  const t0 = R(el.en);
  const fT = (u) => (tipo === 'monotona' ? Math.pow(u, 2.2) : u);
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, kp = entra(t, t0 + i * 0.04, 0.35);
    if (kp <= 0.01) continue;
    const px = x - w / 2 + 20 + u * (w - 40), py = y + h / 2 - 20 - fT(u) * (h - 50) + (az(i) - 0.5) * h * 0.22;
    ctx.globalAlpha = clamp(k * 2) * kp;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fillStyle = color; ctx.fill();
    if (el.rangos) { ctx.fillStyle = P.navy; ctx.font = '800 11px M800'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), px, py + 0.5); }
  }
  ctx.globalAlpha = clamp(k * 2);
  if (el.tendencia != null) {
    const kt = entra(t, R(el.tendencia), 0.8);
    ctx.strokeStyle = P.oroL; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 40 * kt; i++) { const u = i / 40; const px = x - w / 2 + 20 + u * (w - 40), py = y + h / 2 - 20 - fT(u) * (h - 50); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ dibujo de una lista
/**
 * Dibuja una lista de elementos. R(v) convierte un momento de la ficha («palabra», «palabra+0.2», «s3:palabra», número
 * relativo al inicio del bloque) en segundos. Cada elemento: en (entra), sale? (se va), luz? (realce que queda), apaga?
 */
export function dibujarLista(ctx, t, lista, R, H = {}) {
  if (!lista) return;
  for (const el of lista) {
    if (el.desde != null && t < R(el.desde)) continue;
    const tIn = el.en != null ? R(el.en) : -1;
    let k = entra(t, tIn, el.dur ?? 0.5);
    if (el.sale != null) k *= 1 - entra(t, R(el.sale), 0.35);
    if (k <= 0.005) continue;
    const luz = el.luz != null ? enciende(t, R(el.luz), 0.6) * (el.luzFin != null ? 1 - entra(t, R(el.luzFin), 0.5) : 1) : 0;
    const apagado = el.apaga != null ? enciende(t, R(el.apaga), 0.5) : 0;
    switch (el.tipo) {
      case 'tarjeta': tarjeta(ctx, el, k, luz, apagado); break;
      case 'chip': pildora(ctx, el, k, luz); break;
      case 'flecha': flecha(ctx, el.de[0], el.de[1], el.a[0], el.a[1], eo(clamp((t - tIn) / (el.dur ?? 0.55))) * (el.sale != null ? 1 - entra(t, R(el.sale), 0.35) : 1),
        { color: el.color ?? P.oroL, ancho: el.ancho ?? 9, curva: el.curva ?? 0, punta: el.punta !== false }); break;
      case 'visto': signo(ctx, el.x, el.y, el.r ?? 28, k, 'visto'); break;
      case 'cruz': signo(ctx, el.x, el.y, el.r ?? 28, k, 'cruz'); break;
      case 'personas': {
        const { x, y, n = 6, cols = n, dx = 110, dy = 130, s = 1, color = '#8DC2FF' } = el;
        for (let i = 0; i < n; i++) {
          const kp = entra(t, tIn + i * (el.dt ?? 0.07), 0.45) * (el.sale != null ? 1 - entra(t, R(el.sale), 0.35) : 1);
          if (kp <= 0.01) continue;
          const c = i % cols, r = Math.floor(i / cols);
          let px = x + (c - (cols - 1) / 2) * dx, py = y + r * dy;
          let col = color, a = kp;
          const fuera = el.fuera && el.fuera.includes(i);
          if (fuera && el.tFuera != null) {
            const kf = entra(t, R(el.tFuera), 0.8);
            px += kf * (el.dirFuera ?? [260, 0])[0] * (c < cols / 2 ? -1 : 1) * (el.dirFuera ? 1 : 1);
            py += kf * (el.dirFuera ?? [0, 0])[1];
            col = kf > 0.5 ? '#9AA6BC' : col; a *= 1 - 0.45 * kf;
            if (el.marcaFuera && kf > 0.6) signo(ctx, px + 30 * s, py - 70 * s, 18 * s, entra(t, R(el.tFuera) + 0.5, 0.4), 'cruz');
          }
          const esR = el.resalta != null && el.resalta === i && el.tResalta != null;
          if (esR) {
            const kr = enciende(t, R(el.tResalta), 0.5);
            if (kr > 0.01) { halo(ctx, px, py - 20 * s, 120 * s, '242,201,106', 0.5 * kr); col = kr > 0.5 ? P.oroL : col; py -= 10 * kr * s; }
          }
          silueta(ctx, px, py + (1 - kp) * 16, s, col, a);
        }
        break;
      }
      case 'circulo': {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 1.5);
        ctx.strokeStyle = el.color ?? P.oroL; ctx.lineWidth = el.ancho ?? 7;
        if (el.punteado) ctx.setLineDash([22, 16]);
        ctx.beginPath(); ctx.ellipse(el.x, el.y, el.r, el.ry ?? el.r, 0, -Math.PI / 2, -Math.PI / 2 + TAU * eo(clamp((t - tIn) / 0.9))); ctx.stroke();
        ctx.setLineDash([]);
        if (luz > 0.01) halo(ctx, el.x, el.y, el.r * 1.2, '242,201,106', 0.25 * luz);
        ctx.restore();
        break;
      }
      case 'tabla': tabla(ctx, el, t, R, k); break;
      case 'barras': barras(ctx, el, t, R, k); break;
      case 'curva': curva(ctx, el, t, R, k); break;
      case 'dispersion': dispersion(ctx, el, t, R, k); break;
      case 'regla': {
        const kr = eo(clamp((t - tIn) / 0.7));
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2);
        ctx.strokeStyle = el.color ?? '#FF7468'; ctx.lineWidth = el.ancho ?? 5; ctx.setLineDash([18, 12]);
        ctx.beginPath(); ctx.moveTo(el.x0, el.y); ctx.lineTo(lerp(el.x0, el.x1, kr), el.y); ctx.stroke();
        ctx.setLineDash([]);
        if (el.etiqueta) {
          ctx.font = `900 ${el.tam ?? 30}px M900`; ctx.textAlign = el.alinear ?? 'left'; ctx.textBaseline = 'bottom';
          ctx.fillStyle = el.color ?? '#FF7468'; ctx.fillText(el.etiqueta, el.xEtiqueta ?? el.x1 - 150, el.y - 10);
        }
        ctx.restore();
        break;
      }
      case 'valor': case 'texto': case 'leyenda': {
        const esV = el.tipo === 'valor', esL = el.tipo === 'leyenda';
        const tam = el.tam ?? (esV ? 120 : esL ? 24 : 40), peso = el.peso ?? (esL ? 800 : 900);
        ctx.save();
        ctx.translate(el.x, el.y);
        entrada(ctx, k, esV ? 26 : 12);
        if (luz > 0.01) halo(ctx, 0, 0, tam * 2.4, '242,201,106', 0.45 * luz);
        ctx.font = `${peso} ${tam}px M${peso}`; ctx.letterSpacing = esL ? '3px' : esV ? '2px' : '0px';
        ctx.textAlign = el.alinear ?? 'center'; ctx.textBaseline = 'middle';
        if (esV) { ctx.shadowColor = 'rgba(0,6,22,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
        ctx.fillStyle = el.color === 'oro' || (esV && !el.color) ? lin(ctx, -tam * 2, -tam / 2, tam * 2, tam / 2, [[0, '#FFE39A'], [0.5, P.oroL], [1, P.oro]]) : el.color ?? (esL ? P.oroL : '#FFFFFF');
        String(el.texto).split('\n').forEach((l, i, arr) => ctx.fillText(l, 0, (i - (arr.length - 1) / 2) * tam * 1.15));
        ctx.letterSpacing = '0px';
        ctx.restore();
        break;
      }
      case 'documento': documento(ctx, el, t, R, k); break;
      case 'datos': datos(ctx, el, t, R, k); break;
      case 'candado': candado2d(ctx, el.x, el.y, el.s ?? 1, k, el.cierra != null ? enciende(t, R(el.cierra), 0.5) : 1); break;
      case 'alerta': {
        ctx.save();
        ctx.translate(el.x, el.y);
        entrada(ctx, k, 12);
        const s = el.s ?? 1;
        ctx.scale(s, s);
        halo(ctx, 0, 0, 150, '255,90,70', 0.3);
        ctx.shadowColor = 'rgba(0,6,22,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
        icono(ctx, 'alerta', 0, 0, 2.2, '#FF6A5A');
        ctx.restore();
        break;
      }
      case 'pregunta': {
        ctx.save();
        ctx.translate(el.x, el.y);
        entrada(ctx, k, 16);
        const tam = el.tam ?? 120;
        halo(ctx, 0, 0, tam * 1.3, '242,201,106', 0.3);
        ctx.font = `900 ${tam}px M900`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = lin(ctx, 0, -tam / 2, 0, tam / 2, [[0, '#FFE39A'], [1, P.oro]]);
        ctx.fillText('?', 0, 4);
        ctx.restore();
        break;
      }
      case 'lupa': {
        // recorrido lento por puntos [[momento, x, y], …]
        let x = el.x, y = el.y, x0 = el.x, y0 = el.y;
        for (const [tt, px, py] of el.ruta || []) {
          const t1 = R(tt);
          if (t < t1) break;
          const kk = eio2(clamp((t - t1) / 0.9));
          x = lerp(x0, px, kk); y = lerp(y0, py, kk);
          x0 = px; y0 = py;
        }
        const r = el.r ?? 70;
        ctx.save();
        ctx.translate(x, y);
        entrada(ctx, k, 14);
        ctx.fillStyle = 'rgba(200,225,255,0.18)';
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.lineWidth = r * 0.16; ctx.strokeStyle = P.oroL; ctx.stroke();
        ctx.lineCap = 'round'; ctx.lineWidth = r * 0.22; ctx.strokeStyle = P.navy;
        ctx.beginPath(); ctx.moveTo(r * 0.75, r * 0.75); ctx.lineTo(r * 1.45, r * 1.45); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = r * 0.07;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.66, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'eslabon': eslabonFx(ctx, el.x, el.y, eo(clamp((t - tIn) / 0.4)), { s: el.s ?? 0.6, vertical: el.vertical !== false }); break;
      case 'sello': selloFx(ctx, el.x, el.y, el.texto, t, tIn, { color: el.color ?? P.oroL, tam: el.tam ?? 48, rot: el.rot ?? -0.1 }); break;
      case 'fn': el.fn(ctx, t, { ...H, k, luz, R }); break;
      default: throw new Error(`elemento desconocido: ${el.tipo}`);
    }
  }
}
