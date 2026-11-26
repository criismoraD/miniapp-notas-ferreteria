// Pantallas de Android dibujadas por código para los videos de la app del Portal (instalación y notificaciones):
// inicio, cámara leyendo el QR, mensaje con el enlace, descarga del navegador, «Instalar apps desconocidas»,
// instalación, arranque de la app, permisos de notificaciones (app y navegador), pantalla de bloqueo, cortina y
// tarjetas de notificación. Son genéricas (Roboto, sin logos de terceros): la única marca es el ícono oficial de la app
// (VIDEO_portal/public/icons/icon-maskable-512.png) y el QR lleva de verdad a la descarga de la APK.
//
// Todo se dibuja en «px CSS» de una pantalla de 390 × 844 (la barra de estado ocupa los primeros 50), así que cada
// función recibe G (geometría del celular de tutorial.mjs) y convierte con G.k.
import fs from 'node:fs';
import path from 'node:path';
import { GlobalFonts, loadImage } from '@napi-rs/canvas';
import { VIDEO } from '../assets.mjs';
import { clamp, E, lerp, rgba, TAU } from '../core.mjs';
import { rr } from '../draw.mjs';
import { toque } from './portal.mjs';

export const ICONO = {};
export const QR = {};
export const APK = { archivo: 'GROUP-CEA-Portal-v1.3-release.apk', dominio: 'media.grupoceaperu.com' };
const AZUL = '#0F265C', AZUL_OSC = '#071739', DORADO = '#D4AF37', TINTA = '#1B2333', GRIS = '#5F6B7D', CLARO = '#F3F5F9';

export async function cargarAndroid() {
  const f = (w) => path.join(VIDEO, 'node_modules', '@fontsource', 'roboto', 'files', `roboto-latin-${w}-normal.woff2`);
  for (const w of [400, 500, 700]) GlobalFonts.registerFromPath(f(w), `R${w}`);
  ICONO.app = await loadImage(path.join(VIDEO, '..', 'VIDEO_portal', 'public', 'icons', 'icon-maskable-512.png'));
  Object.assign(QR, JSON.parse(fs.readFileSync(path.join(VIDEO, 'assets', 'cea', 'qr_apk.json'), 'utf8')));
}

// ------------------------------------------------------------------ utilidades
/** Pantalla del celular en px CSS: X(v), Y(v) → lienzo; u = px de lienzo por px CSS. */
export function zona(G) {
  const [x0, y0, w, h] = G.pant;
  const u = G.k;
  return { x0, y0, w, h, u, X: (v) => x0 + v * u, Y: (v) => y0 + v * u };
}
function tx(ctx, s, x, y, { size, font = 'R400', color = TINTA, align = 'left', base = 'alphabetic', alpha = 1 }) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
}
function medir(ctx, s, size, font = 'R400') {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}
/** Parte un texto en líneas que caben en maxW (px de lienzo). */
function lineas(ctx, s, size, font, maxW) {
  const out = [];
  let cur = '';
  for (const p of s.split(' ')) {
    const prueba = cur ? `${cur} ${p}` : p;
    if (cur && medir(ctx, prueba, size, font) > maxW) { out.push(cur); cur = p; } else cur = prueba;
  }
  if (cur) out.push(cur);
  return out;
}
/** Ícono oficial de la app (squircle) centrado en (x, y), lado s (px de lienzo). */
export function iconoApp(ctx, x, y, s, { alpha = 1, sombra = true } = {}) {
  if (alpha <= 0.001 || s <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (sombra) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = s * 0.18;
    ctx.shadowOffsetY = s * 0.06;
  }
  rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.3);
  ctx.fillStyle = AZUL;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.3);
  ctx.clip();
  ctx.drawImage(ICONO.app, x - s / 2, y - s / 2, s, s);
  ctx.restore();
  ctx.restore();
}
/** Código QR real (matriz de assets/cea/qr_apk.json) en un cuadrado blanco de lado `lado`, con margen de 4 módulos. */
export function codigoQR(ctx, cx, cy, lado, { alpha = 1, radio = 0.06 } = {}) {
  if (!QR.n || alpha <= 0.001) return;
  const n = QR.n, m = lado / (n + 8);
  ctx.save();
  ctx.globalAlpha *= alpha;
  rr(ctx, cx - lado / 2, cy - lado / 2, lado, lado, lado * radio);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = '#0A0F1A';
  const x0 = cx - lado / 2 + 4 * m, y0 = cy - lado / 2 + 4 * m;
  QR.filas.forEach((fila, j) => {
    for (let i = 0; i < n; i++) {
      if (fila[i] === '1') ctx.fillRect(Math.floor(x0 + i * m), Math.floor(y0 + j * m), Math.ceil(m) + 0.5, Math.ceil(m) + 0.5);
    }
  });
  // isotipo al centro (la corrección Q tolera esta pequeña marca: ~4 % de la superficie)
  const s = lado * 0.17;
  rr(ctx, cx - s / 2 - m, cy - s / 2 - m, s + 2 * m, s + 2 * m, s * 0.28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  iconoApp(ctx, cx, cy, s, { sombra: false });
  ctx.restore();
}
function fondoAzul(ctx, Z, t) {
  const g = ctx.createLinearGradient(0, Z.y0, 0, Z.y0 + Z.h);
  g.addColorStop(0, '#0B2E59');
  g.addColorStop(0.55, '#173E7A');
  g.addColorStop(1, '#081B3B');
  ctx.fillStyle = g;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  for (const [cx, cy, r, c] of [[80, 260, 220, 'rgba(212,175,55,0.16)'], [330, 640, 260, 'rgba(90,140,230,0.22)']]) {
    const rg = ctx.createRadialGradient(Z.X(cx + Math.sin(t * 0.4) * 10), Z.Y(cy), 0, Z.X(cx), Z.Y(cy), r * Z.u);
    rg.addColorStop(0, c);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  }
}
/** Velo oscuro sobre lo que haya en pantalla (diálogos del sistema). */
function velo(ctx, Z, a) {
  if (a <= 0.001) return;
  ctx.fillStyle = `rgba(4,10,24,${0.5 * a})`;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
}
/** Botón tipo píldora (px CSS). */
function boton(ctx, Z, x, y, w, h, texto, { lleno = true, color = AZUL, fg = '#FFFFFF', size = 15, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, (h / 2) * Z.u);
  if (lleno) { ctx.fillStyle = color; ctx.fill(); } else { ctx.lineWidth = 1.2 * Z.u; ctx.strokeStyle = 'rgba(27,35,51,0.25)'; ctx.stroke(); }
  tx(ctx, texto, Z.X(x + w / 2), Z.Y(y + h / 2 + size * 0.36), { size: size * Z.u, font: 'R500', color: lleno ? fg : color, align: 'center' });
  ctx.restore();
}
/** Toque en un punto (px CSS) de la pantalla. */
export function tocar(ctx, Z, x, y, t, t0) { toque(ctx, Z.X(x), Z.Y(y), t, t0); }

// ------------------------------------------------------------------ inicio del celular
const APPS = [
  ['Teléfono', '#2E9D5B', 'tel'], ['Mensajes', '#2F6FDB', 'msg'], ['Chrome', '#5B6B86', 'web'], ['Cámara', '#3B4252', 'cam'],
  ['Galería', '#C2562F', 'img'], ['Ajustes', '#6B7280', 'cfg'], ['Reloj', '#24304A', 'rel'],
];
function glifo(ctx, tipo, x, y, s) {
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = s * 0.08;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (tipo === 'tel') { ctx.beginPath(); ctx.moveTo(x - s * 0.22, y - s * 0.24); ctx.quadraticCurveTo(x - s * 0.26, y + s * 0.18, x + s * 0.24, y + s * 0.24); ctx.stroke(); }
  else if (tipo === 'msg') { rr(ctx, x - s * 0.26, y - s * 0.2, s * 0.52, s * 0.36, s * 0.1); ctx.stroke(); }
  else if (tipo === 'web') {
    ctx.beginPath(); ctx.arc(x, y, s * 0.26, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.11, s * 0.26, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.26, y); ctx.lineTo(x + s * 0.26, y); ctx.stroke();
  } else if (tipo === 'cam') { rr(ctx, x - s * 0.26, y - s * 0.17, s * 0.52, s * 0.36, s * 0.08); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y + s * 0.01, s * 0.1, 0, TAU); ctx.stroke(); }
  else if (tipo === 'img') { rr(ctx, x - s * 0.24, y - s * 0.2, s * 0.48, s * 0.4, s * 0.06); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - s * 0.2, y + s * 0.14); ctx.lineTo(x - s * 0.04, y - s * 0.04); ctx.lineTo(x + s * 0.08, y + s * 0.08); ctx.lineTo(x + s * 0.2, y - s * 0.02); ctx.stroke(); }
  else if (tipo === 'cfg') { ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, TAU); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s * 0.18, y + Math.sin(a) * s * 0.18); ctx.lineTo(x + Math.cos(a) * s * 0.26, y + Math.sin(a) * s * 0.26); ctx.stroke(); } }
  else if (tipo === 'rel') { ctx.beginPath(); ctx.arc(x, y, s * 0.25, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.15); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.11, y + s * 0.05); ctx.stroke(); }
  ctx.restore();
}
/**
 * Inicio de Android: fondo azul, reloj, cuadrícula de apps y (app 0..1) el ícono de GROUP CEA en el último lugar.
 * toqueApp: momento del toque sobre el ícono.
 */
export function inicio(ctx, G, { t, app = 0, toqueApp = null, reloj = true }) {
  const Z = zona(G);
  fondoAzul(ctx, Z, t);
  if (reloj) {
    tx(ctx, '9:41', Z.X(195), Z.Y(178), { size: 72 * Z.u, font: 'R400', color: '#FFFFFF', align: 'center' });
    tx(ctx, 'jueves, 12 de noviembre', Z.X(195), Z.Y(210), { size: 16 * Z.u, font: 'R500', color: 'rgba(255,255,255,0.85)', align: 'center' });
  }
  const xs = [63, 151, 239, 327], ys = [470, 572];
  APPS.forEach(([nombre, color, tipo], i) => {
    const x = xs[i % 4], y = ys[Math.floor(i / 4)];
    rr(ctx, Z.X(x - 28), Z.Y(y - 28), 56 * Z.u, 56 * Z.u, 18 * Z.u);
    ctx.fillStyle = color;
    ctx.fill();
    glifo(ctx, tipo, Z.X(x), Z.Y(y), 56 * Z.u);
    tx(ctx, nombre, Z.X(x), Z.Y(y + 46), { size: 12.5 * Z.u, font: 'R500', color: '#FFFFFF', align: 'center' });
  });
  const xa = xs[3], ya = ys[1];
  if (app > 0.001) {
    const k = E.outBack(clamp(app));
    iconoApp(ctx, Z.X(xa), Z.Y(ya), 58 * Z.u * k);
    tx(ctx, 'GROUP CEA', Z.X(xa), Z.Y(ya + 46), { size: 12.5 * Z.u, font: 'R700', color: '#FFFFFF', align: 'center', alpha: clamp(app * 2 - 0.6) });
  } else {
    ctx.save();
    ctx.setLineDash([5 * Z.u, 5 * Z.u]);
    ctx.lineWidth = 1.5 * Z.u;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, Z.X(xa - 28), Z.Y(ya - 28), 56 * Z.u, 56 * Z.u, 18 * Z.u);
    ctx.stroke();
    ctx.restore();
  }
  // buscador inferior
  rr(ctx, Z.X(30), Z.Y(744), 330 * Z.u, 50 * Z.u, 25 * Z.u);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2 * Z.u;
  ctx.beginPath(); ctx.arc(Z.X(60), Z.Y(767), 8 * Z.u, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(Z.X(66), Z.Y(773)); ctx.lineTo(Z.X(72), Z.Y(779)); ctx.stroke();
  ctx.restore();
  if (toqueApp != null) tocar(ctx, Z, xa, ya, t, toqueApp);
  return { app: [xa, ya] };
}

// ------------------------------------------------------------------ cámara leyendo el QR
/** Cámara: el QR en el visor, línea de lectura y (detectado 0..1) el enlace encontrado. */
export function camara(ctx, G, { t, qr = 1, detectado = 0, toqueEnlace = null }) {
  const Z = zona(G);
  const g = ctx.createLinearGradient(0, Z.y0, 0, Z.y0 + Z.h);
  g.addColorStop(0, '#1B1F27');
  g.addColorStop(0.5, '#2A2F38');
  g.addColorStop(1, '#14171D');
  ctx.fillStyle = g;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  // «papel» con el código, algo inclinado como en una foto
  ctx.save();
  ctx.translate(Z.X(195), Z.Y(400));
  ctx.rotate(-0.05 + Math.sin(t * 1.6) * 0.008);
  ctx.globalAlpha *= clamp(qr);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-122 * Z.u, -112 * Z.u, 252 * Z.u, 252 * Z.u);
  codigoQR(ctx, 0, 0, 236 * Z.u, { radio: 0.02 });
  ctx.restore();
  // visor
  const d = lerp(150, 132, E.outCubic(clamp(detectado)));
  const L = 34;
  ctx.save();
  ctx.strokeStyle = detectado > 0.5 ? '#FFD45E' : '#FFFFFF';
  ctx.lineWidth = 5 * Z.u;
  ctx.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = 195 + sx * d, cy = 400 + sy * d;
    ctx.beginPath();
    ctx.moveTo(Z.X(cx), Z.Y(cy - sy * L)); ctx.lineTo(Z.X(cx), Z.Y(cy)); ctx.lineTo(Z.X(cx - sx * L), Z.Y(cy));
    ctx.stroke();
  }
  if (detectado < 0.5) {
    const yl = 400 - d + 2 * d * (0.5 + 0.5 * Math.sin(t * 3.2));
    const lg = ctx.createLinearGradient(Z.X(195 - d), 0, Z.X(195 + d), 0);
    lg.addColorStop(0, 'rgba(255,212,94,0)');
    lg.addColorStop(0.5, 'rgba(255,212,94,0.9)');
    lg.addColorStop(1, 'rgba(255,212,94,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(Z.X(195 - d), Z.Y(yl) - 1.5 * Z.u, 2 * d * Z.u, 3 * Z.u);
  }
  ctx.restore();
  tx(ctx, 'Apunta al código QR', Z.X(195), Z.Y(196), { size: 15 * Z.u, font: 'R500', color: 'rgba(255,255,255,0.9)', align: 'center', alpha: 1 - clamp(detectado * 2) });
  // enlace encontrado
  const k = E.outBack(clamp(detectado));
  if (k > 0.001) {
    const w = 290, h = 48, x = 195 - w / 2, y = 610;
    ctx.save();
    ctx.translate(Z.X(195), Z.Y(y + h / 2));
    ctx.scale(k, k);
    ctx.translate(-Z.X(195), -Z.Y(y + h / 2));
    rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, (h / 2) * Z.u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#2F6FDB';
    ctx.lineWidth = 2 * Z.u;
    ctx.beginPath(); ctx.arc(Z.X(x + 26), Z.Y(y + 24), 7 * Z.u, 0.6, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(Z.X(x + 36), Z.Y(y + 24), 7 * Z.u, 3.7, 8.7); ctx.stroke();
    tx(ctx, APK.dominio, Z.X(x + 52), Z.Y(y + 30), { size: 15 * Z.u, font: 'R500', color: TINTA });
    ctx.restore();
  }
  // obturador
  ctx.beginPath(); ctx.arc(Z.X(195), Z.Y(770), 30 * Z.u, 0, TAU);
  ctx.lineWidth = 4 * Z.u;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.beginPath(); ctx.arc(Z.X(195), Z.Y(770), 23 * Z.u, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();
  if (toqueEnlace != null) tocar(ctx, Z, 195, 634, t, toqueEnlace);
}

// ------------------------------------------------------------------ mensaje con el enlace de descarga
/** Conversación con el mensaje de GROUP CEA que trae el enlace (k: entrada del globo; toque: pulsar el enlace). */
export function mensajeEnlace(ctx, G, { t, k = 1, toqueEnlace = null }) {
  const Z = zona(G);
  ctx.fillStyle = '#E9EDF2';
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  // barra superior
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Z.x0, Z.y0, Z.w, 116 * Z.u);
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 2.2 * Z.u;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(Z.X(30), Z.Y(83)); ctx.lineTo(Z.X(20), Z.Y(83)); ctx.moveTo(Z.X(20), Z.Y(83)); ctx.lineTo(Z.X(27), Z.Y(76)); ctx.moveTo(Z.X(20), Z.Y(83)); ctx.lineTo(Z.X(27), Z.Y(90)); ctx.stroke();
  iconoApp(ctx, Z.X(62), Z.Y(83), 38 * Z.u, { sombra: false });
  tx(ctx, 'GROUP CEA', Z.X(92), Z.Y(80), { size: 17 * Z.u, font: 'R700', color: TINTA });
  tx(ctx, 'Atención al cliente', Z.X(92), Z.Y(99), { size: 13 * Z.u, font: 'R400', color: GRIS });
  // globo entrante
  const kk = E.outBack(clamp(k));
  if (kk > 0.001) {
    const x = 18, y = 150, w = 300;
    ctx.save();
    ctx.translate(Z.X(x), Z.Y(y));
    ctx.scale(kk, kk);
    ctx.translate(-Z.X(x), -Z.Y(y));
    const size = 15.5 * Z.u;
    const cuerpo = lineas(ctx, 'Hola, Valeria. Descarga aquí la app del Portal del Cliente:', size, 'R400', (w - 28) * Z.u);
    const enlace = [`${APK.dominio}/apk/`, APK.archivo];
    const h = 22 + (cuerpo.length + enlace.length) * 22 + 26;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 6 * Z.u;
    rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, 16 * Z.u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    cuerpo.forEach((ln, i) => tx(ctx, ln, Z.X(x + 14), Z.Y(y + 30 + i * 22), { size, font: 'R400', color: TINTA }));
    const tocado = toqueEnlace != null && t > toqueEnlace;
    enlace.forEach((ln, i) => {
      const yy = y + 30 + (cuerpo.length + i) * 22;
      if (tocado) {
        ctx.fillStyle = 'rgba(47,111,219,0.15)';
        ctx.fillRect(Z.X(x + 10), Z.Y(yy - 16), (medir(ctx, ln, size, 'R500') + 8 * Z.u), 21 * Z.u);
      }
      tx(ctx, ln, Z.X(x + 14), Z.Y(yy), { size, font: 'R500', color: '#2F6FDB' });
      ctx.fillStyle = '#2F6FDB';
      ctx.fillRect(Z.X(x + 14), Z.Y(yy + 3), medir(ctx, ln, size, 'R500'), 1.3 * Z.u);
    });
    tx(ctx, '9:41', Z.X(x + w - 14), Z.Y(y + h - 10), { size: 11.5 * Z.u, font: 'R400', color: GRIS, align: 'right' });
    ctx.restore();
  }
  if (toqueEnlace != null) tocar(ctx, Z, 150, 236, t, toqueEnlace);
}

// ------------------------------------------------------------------ descarga en el navegador
/** Hoja de descarga del navegador. fase: 'pregunta' (toque en Descargar), 'progreso' (p 0..1) o 'lista' (Abrir). */
export function descarga(ctx, G, { t, k = 1, fase = 'pregunta', p = 0, toque: tq = null }) {
  const Z = zona(G);
  // página del navegador detrás (barra de dirección y contenido en blanco)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  ctx.fillStyle = '#EEF1F5';
  ctx.fillRect(Z.x0, Z.y0, Z.w, 106 * Z.u);
  rr(ctx, Z.X(16), Z.Y(62), 358 * Z.u, 34 * Z.u, 17 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  tx(ctx, `${APK.dominio}/apk/…`, Z.X(36), Z.Y(84), { size: 13.5 * Z.u, font: 'R400', color: GRIS });
  if (fase === 'lista') {
    // aviso «Descarga completa» con «Abrir»
    const kk = E.outCubic(clamp(k));
    const y = lerp(844, 708, kk);
    rr(ctx, Z.X(14), Z.Y(y), 362 * Z.u, 64 * Z.u, 14 * Z.u);
    ctx.fillStyle = '#2B3140';
    ctx.fill();
    tx(ctx, 'Descarga completa', Z.X(32), Z.Y(y + 27), { size: 15 * Z.u, font: 'R500', color: '#FFFFFF' });
    tx(ctx, APK.archivo, Z.X(32), Z.Y(y + 47), { size: 11.5 * Z.u, font: 'R400', color: 'rgba(255,255,255,0.7)' });
    tx(ctx, 'Abrir', Z.X(352), Z.Y(y + 38), { size: 15.5 * Z.u, font: 'R700', color: '#FFD45E', align: 'right' });
    if (tq != null) tocar(ctx, Z, 332, y + 32, t, tq);
    return;
  }
  velo(ctx, Z, clamp(k));
  const kk = E.outCubic(clamp(k));
  const h = 250, y = 844 - h * kk;
  rr(ctx, Z.x0, Z.Y(y), Z.w, (h + 30) * Z.u, 26 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  rr(ctx, Z.X(175), Z.Y(y + 10), 40 * Z.u, 4 * Z.u, 2 * Z.u);
  ctx.fillStyle = '#C9D0DA';
  ctx.fill();
  tx(ctx, 'Descargar archivo', Z.X(24), Z.Y(y + 52), { size: 20 * Z.u, font: 'R500', color: TINTA });
  // archivo
  rr(ctx, Z.X(24), Z.Y(y + 74), 44 * Z.u, 52 * Z.u, 8 * Z.u);
  ctx.fillStyle = '#E7F3EC';
  ctx.fill();
  tx(ctx, 'APK', Z.X(46), Z.Y(y + 106), { size: 12 * Z.u, font: 'R700', color: '#2E9D5B', align: 'center' });
  tx(ctx, APK.archivo, Z.X(82), Z.Y(y + 96), { size: 13.5 * Z.u, font: 'R500', color: TINTA });
  tx(ctx, APK.dominio, Z.X(82), Z.Y(y + 116), { size: 12.5 * Z.u, font: 'R400', color: GRIS });
  if (fase === 'progreso') {
    rr(ctx, Z.X(24), Z.Y(y + 160), 342 * Z.u, 8 * Z.u, 4 * Z.u);
    ctx.fillStyle = '#E3E8EF';
    ctx.fill();
    rr(ctx, Z.X(24), Z.Y(y + 160), 342 * Z.u * clamp(p), 8 * Z.u, 4 * Z.u);
    ctx.fillStyle = '#2F6FDB';
    ctx.fill();
    tx(ctx, `Descargando… ${Math.round(clamp(p) * 100)} %`, Z.X(24), Z.Y(y + 196), { size: 13.5 * Z.u, font: 'R400', color: GRIS });
  } else {
    boton(ctx, Z, 160, y + 170, 98, 44, 'Cancelar', { lleno: false, color: '#2F6FDB' });
    boton(ctx, Z, 266, y + 170, 104, 44, 'Descargar', { color: '#2F6FDB' });
    if (tq != null) tocar(ctx, Z, 318, y + 192, t, tq);
  }
}

// ------------------------------------------------------------------ permitir instalar desde esta fuente
/** Ajustes «Instalar apps desconocidas» con el interruptor «Permitir de esta fuente» (on 0..1). */
export function fuente(ctx, G, { t, on = 0, toque: tq = null }) {
  const Z = zona(G);
  ctx.fillStyle = CLARO;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 2.2 * Z.u;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(Z.X(34), Z.Y(96)); ctx.lineTo(Z.X(20), Z.Y(96)); ctx.lineTo(Z.X(27), Z.Y(89)); ctx.moveTo(Z.X(20), Z.Y(96)); ctx.lineTo(Z.X(27), Z.Y(103)); ctx.stroke();
  tx(ctx, 'Instalar apps', Z.X(24), Z.Y(162), { size: 30 * Z.u, font: 'R400', color: TINTA });
  tx(ctx, 'desconocidas', Z.X(24), Z.Y(198), { size: 30 * Z.u, font: 'R400', color: TINTA });
  // app de origen
  rr(ctx, Z.X(16), Z.Y(232), 358 * Z.u, 76 * Z.u, 22 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  rr(ctx, Z.X(32), Z.Y(248), 44 * Z.u, 44 * Z.u, 14 * Z.u);
  ctx.fillStyle = '#5B6B86';
  ctx.fill();
  glifo(ctx, 'web', Z.X(54), Z.Y(270), 44 * Z.u);
  tx(ctx, 'Chrome', Z.X(92), Z.Y(266), { size: 17 * Z.u, font: 'R500', color: TINTA });
  tx(ctx, 'Desde aquí se abrió la APK', Z.X(92), Z.Y(287), { size: 13 * Z.u, font: 'R400', color: GRIS });
  // interruptor
  const y = 330;
  rr(ctx, Z.X(16), Z.Y(y), 358 * Z.u, 76 * Z.u, 22 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  tx(ctx, 'Permitir de esta fuente', Z.X(32), Z.Y(y + 44), { size: 17 * Z.u, font: 'R500', color: TINTA });
  const q = E.inOutCubic(clamp(on));
  rr(ctx, Z.X(300), Z.Y(y + 24), 56 * Z.u, 30 * Z.u, 15 * Z.u);
  ctx.fillStyle = q > 0.5 ? AZUL : '#C9D0DA';
  ctx.fill();
  ctx.beginPath(); ctx.arc(Z.X(lerp(315, 341, q)), Z.Y(y + 39), 11 * Z.u, 0, TAU);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (q > 0.5) {
    ctx.strokeStyle = AZUL;
    ctx.lineWidth = 2.2 * Z.u;
    ctx.beginPath(); ctx.moveTo(Z.X(336), Z.Y(y + 39)); ctx.lineTo(Z.X(340), Z.Y(y + 43)); ctx.lineTo(Z.X(347), Z.Y(y + 35)); ctx.stroke();
  }
  const aviso = lineas(ctx, 'Tu teléfono y tus datos son más vulnerables a las apps de fuentes desconocidas. Instala solo las que conoces, como la de GROUP CEA.', 13 * Z.u, 'R400', 330 * Z.u);
  aviso.forEach((ln, i) => tx(ctx, ln, Z.X(28), Z.Y(440 + i * 19), { size: 13 * Z.u, font: 'R400', color: GRIS }));
  if (tq != null) tocar(ctx, Z, 328, y + 39, t, tq);
}

// ------------------------------------------------------------------ instalación
/** Diálogo del instalador. fase: 'pregunta' (Instalar), 'progreso' (p) o 'lista' (Abrir). */
export function instalar(ctx, G, { t, k = 1, fase = 'pregunta', p = 0, toque: tq = null }) {
  const Z = zona(G);
  ctx.fillStyle = CLARO;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  velo(ctx, Z, clamp(k));
  const kk = E.outBack(clamp(k));
  if (kk <= 0.001) return;
  const w = 320, h = 236, x = 195 - w / 2, y = 300;
  ctx.save();
  ctx.translate(Z.X(195), Z.Y(y + h / 2));
  ctx.scale(lerp(0.85, 1, kk), lerp(0.85, 1, kk));
  ctx.translate(-Z.X(195), -Z.Y(y + h / 2));
  ctx.globalAlpha *= clamp(k * 2);
  rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, 28 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  iconoApp(ctx, Z.X(x + 52), Z.Y(y + 56), 48 * Z.u, { sombra: false });
  tx(ctx, 'GROUP CEA', Z.X(x + 90), Z.Y(y + 63), { size: 20 * Z.u, font: 'R500', color: TINTA });
  if (fase === 'pregunta') {
    tx(ctx, '¿Quieres instalar esta app?', Z.X(x + 28), Z.Y(y + 124), { size: 16 * Z.u, font: 'R400', color: GRIS });
    tx(ctx, 'Cancelar', Z.X(x + 176), Z.Y(y + 204), { size: 15.5 * Z.u, font: 'R500', color: '#2F6FDB', align: 'center' });
    tx(ctx, 'Instalar', Z.X(x + 262), Z.Y(y + 204), { size: 15.5 * Z.u, font: 'R500', color: '#2F6FDB', align: 'center' });
    if (tq != null) tocar(ctx, Z, x + 262, y + 198, t, tq);
  } else if (fase === 'progreso') {
    tx(ctx, 'Instalando…', Z.X(x + 28), Z.Y(y + 124), { size: 16 * Z.u, font: 'R400', color: GRIS });
    rr(ctx, Z.X(x + 28), Z.Y(y + 150), (w - 56) * Z.u, 6 * Z.u, 3 * Z.u);
    ctx.fillStyle = '#E3E8EF';
    ctx.fill();
    rr(ctx, Z.X(x + 28), Z.Y(y + 150), (w - 56) * Z.u * clamp(p), 6 * Z.u, 3 * Z.u);
    ctx.fillStyle = '#2F6FDB';
    ctx.fill();
  } else {
    tx(ctx, 'App instalada.', Z.X(x + 28), Z.Y(y + 124), { size: 16 * Z.u, font: 'R500', color: '#2E9D5B' });
    tx(ctx, 'Listo', Z.X(x + 176), Z.Y(y + 204), { size: 15.5 * Z.u, font: 'R500', color: '#2F6FDB', align: 'center' });
    tx(ctx, 'Abrir', Z.X(x + 262), Z.Y(y + 204), { size: 15.5 * Z.u, font: 'R700', color: '#2F6FDB', align: 'center' });
    if (tq != null) tocar(ctx, Z, x + 262, y + 198, t, tq);
  }
  ctx.restore();
}

/** Arranque de la app: fondo azul con el ícono y el nombre (p 0..1 entrada). */
export function arranque(ctx, G, { t, p = 1 }) {
  const Z = zona(G);
  ctx.fillStyle = AZUL_OSC;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  const k = E.outBack(clamp(p));
  iconoApp(ctx, Z.X(195), Z.Y(390), 128 * Z.u * lerp(0.7, 1, k), { alpha: clamp(p * 2) });
  tx(ctx, 'GROUP CEA', Z.X(195), Z.Y(500), { size: 26 * Z.u, font: 'M800', color: '#FFFFFF', align: 'center', alpha: clamp(p * 2 - 0.5) });
  tx(ctx, 'Portal del Cliente', Z.X(195), Z.Y(528), { size: 15 * Z.u, font: 'R500', color: '#E8C76A', align: 'center', alpha: clamp(p * 2 - 0.7) });
  for (let i = 0; i < 3; i++) {
    const a = 0.35 + 0.65 * Math.max(0, Math.sin((t * 2.4 - i * 0.2) * TAU));
    ctx.beginPath(); ctx.arc(Z.X(180 + i * 15), Z.Y(640), 4 * Z.u, 0, TAU);
    ctx.fillStyle = `rgba(255,255,255,${a * clamp(p)})`;
    ctx.fill();
  }
}

// ------------------------------------------------------------------ permisos de notificaciones
function campana(ctx, x, y, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.09;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.3, y + s * 0.18);
  ctx.quadraticCurveTo(x - s * 0.22, y + s * 0.08, x - s * 0.22, y - s * 0.06);
  ctx.quadraticCurveTo(x - s * 0.2, y - s * 0.32, x, y - s * 0.32);
  ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.32, x + s * 0.22, y - s * 0.06);
  ctx.quadraticCurveTo(x + s * 0.22, y + s * 0.08, x + s * 0.3, y + s * 0.18);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.07, y + s * 0.28); ctx.quadraticCurveTo(x, y + s * 0.34, x + s * 0.07, y + s * 0.28); ctx.stroke();
  ctx.restore();
}
/** Permiso de Android 13: «¿Permitir que GROUP CEA te envíe notificaciones?» (encima de la pantalla actual). */
export function permisoApp(ctx, G, { t, k = 1, toque: tq = null }) {
  const Z = zona(G);
  velo(ctx, Z, clamp(k));
  const kk = E.outBack(clamp(k));
  if (kk <= 0.001) return;
  const w = 320, h = 292, x = 195 - w / 2, y = 266;
  ctx.save();
  ctx.translate(Z.X(195), Z.Y(y + h / 2));
  ctx.scale(lerp(0.85, 1, kk), lerp(0.85, 1, kk));
  ctx.translate(-Z.X(195), -Z.Y(y + h / 2));
  ctx.globalAlpha *= clamp(k * 2);
  rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, 28 * Z.u);
  ctx.fillStyle = '#F7F8FB';
  ctx.fill();
  campana(ctx, Z.X(195), Z.Y(y + 42), 30 * Z.u, AZUL);
  const ls = lineas(ctx, '¿Permitir que GROUP CEA te envíe notificaciones?', 18 * Z.u, 'R400', (w - 50) * Z.u);
  ls.forEach((ln, i) => tx(ctx, ln, Z.X(195), Z.Y(y + 92 + i * 25), { size: 18 * Z.u, font: 'R400', color: TINTA, align: 'center' }));
  const yb = y + 92 + ls.length * 25 + 14;
  boton(ctx, Z, x + 22, yb, w - 44, 44, 'Permitir', { color: '#D8E3F7', fg: AZUL, size: 15.5 });
  boton(ctx, Z, x + 22, yb + 52, w - 44, 44, 'No permitir', { color: '#E9EDF3', fg: TINTA, size: 15.5 });
  if (tq != null) tocar(ctx, Z, 195, yb + 22, t, tq);
  ctx.restore();
}
/** Permiso del navegador: «portal.grupoceaperu.com quiere enviarte notificaciones» (hoja inferior). */
export function permisoWeb(ctx, G, { t, k = 1, toque: tq = null }) {
  const Z = zona(G);
  velo(ctx, Z, clamp(k) * 0.7);
  const kk = E.outCubic(clamp(k));
  if (kk <= 0.001) return;
  const h = 210, y = 844 - h * kk;
  rr(ctx, Z.x0, Z.Y(y), Z.w, (h + 30) * Z.u, 26 * Z.u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  campana(ctx, Z.X(42), Z.Y(y + 48), 30 * Z.u, AZUL);
  tx(ctx, 'portal.grupoceaperu.com', Z.X(72), Z.Y(y + 44), { size: 16 * Z.u, font: 'R700', color: TINTA });
  tx(ctx, 'quiere enviarte notificaciones', Z.X(72), Z.Y(y + 66), { size: 15 * Z.u, font: 'R400', color: GRIS });
  boton(ctx, Z, 24, y + 112, 164, 46, 'Bloquear', { lleno: false, color: TINTA });
  boton(ctx, Z, 200, y + 112, 166, 46, 'Permitir', { color: AZUL });
  if (tq != null) tocar(ctx, Z, 283, y + 135, t, tq);
}

// ------------------------------------------------------------------ notificaciones
/**
 * Tarjeta de notificación (ancho w en px CSS) con su esquina superior izquierda en (x, y) px CSS.
 * n = { titulo, cuerpo, app = 'GROUP CEA', hora = 'ahora' }. Devuelve el alto (px CSS).
 */
export function notificacion(ctx, Z, x, y, w, n, { k = 1, oscura = false } = {}) {
  const size = 14 * Z.u;
  const cuerpo = lineas(ctx, n.cuerpo, size, 'R400', (w - 96) * Z.u).slice(0, 2);
  const h = 70 + cuerpo.length * 19;
  if (k <= 0.001) return h;
  const kk = E.outBack(clamp(k));
  ctx.save();
  ctx.translate(Z.X(x + w / 2), Z.Y(y));
  ctx.scale(lerp(0.9, 1, kk), lerp(0.9, 1, kk));
  ctx.translate(-Z.X(x + w / 2), -Z.Y(y));
  ctx.globalAlpha *= clamp(k * 2);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 16 * Z.u;
  ctx.shadowOffsetY = 4 * Z.u;
  rr(ctx, Z.X(x), Z.Y(y), w * Z.u, h * Z.u, 22 * Z.u);
  ctx.fillStyle = oscura ? 'rgba(30,38,54,0.96)' : 'rgba(255,255,255,0.97)';
  ctx.fill();
  ctx.restore();
  const c1 = oscura ? '#FFFFFF' : TINTA, c2 = oscura ? 'rgba(255,255,255,0.72)' : GRIS;
  iconoApp(ctx, Z.X(x + 24), Z.Y(y + 24), 20 * Z.u, { sombra: false });
  tx(ctx, `${n.app || 'GROUP CEA'}`, Z.X(x + 42), Z.Y(y + 29), { size: 12.5 * Z.u, font: 'R500', color: c2 });
  const wa = medir(ctx, `${n.app || 'GROUP CEA'}`, 12.5 * Z.u, 'R500');
  tx(ctx, ` · ${n.hora || 'ahora'}`, Z.X(x + 42) + wa, Z.Y(y + 29), { size: 12.5 * Z.u, font: 'R400', color: c2 });
  tx(ctx, n.titulo, Z.X(x + 16), Z.Y(y + 54), { size: 15 * Z.u, font: 'R700', color: c1 });
  cuerpo.forEach((ln, i) => tx(ctx, ln, Z.X(x + 16), Z.Y(y + 74 + i * 19), { size, font: 'R400', color: c2 }));
  iconoApp(ctx, Z.X(x + w - 34), Z.Y(y + 48), 40 * Z.u, { sombra: false });
  ctx.restore();
  return h;
}
/** Notificación emergente arriba de la pantalla (k entrada 0..1; sale hacia arriba con salir 0..1). */
export function emergente(ctx, G, n, { k = 1, salir = 0, oscura = false } = {}) {
  const Z = zona(G);
  if (k <= 0.001 || salir >= 1) return;
  const y = lerp(-110, 58, E.outCubic(clamp(k))) - 160 * E.inCubic(clamp(salir));
  notificacion(ctx, Z, 12, y, 366, n, { k: 1, oscura });
}
/** Pantalla de bloqueo con reloj y notificaciones (cada una con su k de entrada). */
export function bloqueo(ctx, G, { t, notifs = [] }) {
  const Z = zona(G);
  fondoAzul(ctx, Z, t);
  tx(ctx, '9:41', Z.X(195), Z.Y(176), { size: 84 * Z.u, font: 'R400', color: '#FFFFFF', align: 'center' });
  tx(ctx, 'jueves, 12 de noviembre', Z.X(195), Z.Y(212), { size: 16 * Z.u, font: 'R500', color: 'rgba(255,255,255,0.85)', align: 'center' });
  let y = 262;
  for (const n of notifs) {
    if ((n.k ?? 1) <= 0.001) continue;
    const h = notificacion(ctx, Z, 14, y, 362, n, { k: n.k ?? 1 });
    y += (h + 10) * E.outCubic(clamp((n.k ?? 1) * 1.6));
  }
  // candado y «desliza hacia arriba»
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2 * Z.u;
  rr(ctx, Z.X(187), Z.Y(752), 16 * Z.u, 13 * Z.u, 3 * Z.u);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(Z.X(195), Z.Y(752), 5 * Z.u, Math.PI, 0); ctx.stroke();
  ctx.restore();
  tx(ctx, 'Desliza hacia arriba para abrir', Z.X(195), Z.Y(792), { size: 12.5 * Z.u, font: 'R400', color: 'rgba(255,255,255,0.7)', align: 'center' });
}
/**
 * Cortina de notificaciones que baja sobre la pantalla actual (p 0..1) hasta `alto` px CSS (deja ver la app debajo),
 * con las notificaciones (cada una con su k).
 */
export function cortina(ctx, G, { t, p = 1, notifs = [], alto = 844 }) {
  const Z = zona(G);
  const q = E.outCubic(clamp(p));
  if (q <= 0.001) return;
  const hq = alto * q;
  ctx.fillStyle = `rgba(3,10,24,${0.35 * q})`;
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  ctx.save();
  rr(ctx, Z.x0, Z.y0 - 30 * Z.u, Z.w, (hq + 30) * Z.u, 28 * Z.u);
  ctx.clip();
  ctx.fillStyle = 'rgba(7,16,34,0.95)';
  ctx.fillRect(Z.x0, Z.y0, Z.w, Z.h);
  rr(ctx, Z.X(175), Z.Y(hq - 14), 40 * Z.u, 4 * Z.u, 2 * Z.u);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
  // ajustes rápidos
  for (let i = 0; i < 4; i++) {
    const x = 62 + i * 89;
    ctx.beginPath(); ctx.arc(Z.X(x), Z.Y(104), 25 * Z.u, 0, TAU);
    ctx.fillStyle = i < 2 ? '#3B6FD8' : 'rgba(255,255,255,0.12)';
    ctx.fill();
  }
  rr(ctx, Z.X(26), Z.Y(150), 338 * Z.u, 28 * Z.u, 14 * Z.u);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  rr(ctx, Z.X(26), Z.Y(150), 210 * Z.u, 28 * Z.u, 14 * Z.u);
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  ctx.fill();
  let y = 206;
  for (const n of notifs) {
    if ((n.k ?? 1) <= 0.001) continue;
    const h = notificacion(ctx, Z, 12, y, 366, n, { k: n.k ?? 1 });
    y += (h + 10) * E.outCubic(clamp((n.k ?? 1) * 1.6));
  }
  ctx.restore();
}
