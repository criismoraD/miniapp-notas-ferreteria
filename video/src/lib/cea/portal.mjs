// Videos del Portal del Cliente de GROUP CEA: pantallas REALES del portal (capturas de VIDEO_portal con
// tools/portal/capturas.mjs → assets/portal/*.jpg + *.json con la caja de cada elemento clave) dentro de maquetas
// de celular y laptop, con fondo oficial del portal (VIDEO_portal/public/FONDO_ultrawide_Portal.png).
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { VIDEO } from '../assets.mjs';
import { clamp, E, lerp, prog, spring, rgba, TAU } from '../core.mjs';
import { rr, checkStroke } from '../draw.mjs';
import { LOGO, drawLogo } from './brand.mjs';
import { ICONS } from './academic.mjs';
import { WHATSAPP, WEB, waButton, webPill } from './cierre.mjs';

export const W = 1080, H = 1920;
// paleta del portal (src/index.css): azul corporativo #003B7A, tinta hsl(211 75% 12%), dorado #D4AF37
export const PT = {
  azul: '#003B7A', azul2: '#0B4F9C', tinta: '#08213A', tinta2: '#0E2E50', dorado: '#D4AF37', doradoSuave: '#E8C76A',
  doradoOscuro: '#A8862A', blanco: '#FFFFFF', fondo: '#F3F6F9', texto: '#1F2A37', gris: '#64748B', linea: '#D9E1EA',
  verde: '#16A34A', rojo: '#DC2626',
};
export const oro = (ctx, x0, y0, x1, y1) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#B8922C');
  g.addColorStop(0.5, '#EED27E');
  g.addColorStop(1, '#D4AF37');
  return g;
};

// ------------------------------------------------------------------ carga
export const CAP = {};
let FONDO = null, FONDO_SUAVE = null;
const PORTAL_PUBLIC = path.join(VIDEO, '..', 'VIDEO_portal', 'public');

/** Carga las capturas (todas, o solo las que acepte `filtro(nombre)`) y el fondo oficial del portal. */
export async function loadPortal(filtro = null) {
  const dir = path.join(VIDEO, 'assets', 'portal');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.jpg'))) {
    const n = f.replace('.jpg', '');
    if (filtro && !filtro(n)) continue;
    const meta = fs.existsSync(path.join(dir, `${n}.json`)) ? JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8')) : { cajas: {} };
    const img = await loadImage(path.join(dir, f));
    CAP[n] = { img, meta, dpr: meta.dpr || (img.width > 2000 ? 2 : 3), anchoCss: meta.ancho || (img.width > 2000 ? 1440 : 390) };
  }
  FONDO = await loadImage(path.join(PORTAL_PUBLIC, 'FONDO_ultrawide_Portal.png'));
  // versión suave (desenfocada una vez, a baja resolución) para fondos de escena
  const c = createCanvas(Math.round(FONDO.width / 3), Math.round(FONDO.height / 3));
  const x = c.getContext('2d');
  x.filter = 'blur(6px)';
  x.drawImage(FONDO, -8, -8, c.width + 16, c.height + 16);
  FONDO_SUAVE = c;
}

export const caja = (nombre, clave) => CAP[nombre]?.meta?.cajas?.[clave] || null;
/** Foto oficial del portal (nítida y suavizada) para fondos con otras proporciones (tutoriales 16:9). */
export const fondosPortal = () => ({ FONDO, FONDO_SUAVE });

// ------------------------------------------------------------------ texto
export function txt(ctx, s, x, y, { size = 30, font = 'M700', color = PT.blanco, align = 'center', ls = 0, base = 'alphabetic' } = {}) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.letterSpacing = `${ls}px`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
}
export function txtW(ctx, s, size, font = 'M700', ls = 0) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

// ------------------------------------------------------------------ burbuja de chat
/**
 * Burbuja de conversación con márgenes internos reales (gancho de los anuncios).
 * x: borde izquierdo (o borde derecho si `derecha`), y: centro vertical. texto: líneas separadas por «|».
 * El ancho se ajusta al texto; la altura deja aire arriba (autor) y abajo (descendentes de la última línea).
 * k 0..1: aparece desde la colita. Devuelve { x0, y0, w, h } (sin la colita).
 */
export function burbujaChat(ctx, x, y, autor, texto, k, { derecha = false, size = 32, minW = 280 } = {}) {
  if (k <= 0.001) return null;
  const lineas = texto.split('|');
  const PAD_X = 38, PAD_T = 28, PAD_B = 34, SA = 20;          // márgenes y tamaño del autor
  const lh = Math.round(size * 1.375);                           // interlineado (44 px a 32 px)
  const yAutor = PAD_T + Math.round(SA * 0.72);                  // línea base del autor (altura de mayúsculas)
  const y1 = yAutor + Math.round(size * 1.44);                   // línea base de la primera línea
  const h = y1 + (lineas.length - 1) * lh + PAD_B;
  const w = Math.max(minW, txtW(ctx, autor, SA, 'M800'), ...lineas.map((l) => txtW(ctx, l, size, 'M700'))) + PAD_X * 2;
  const x0 = derecha ? x - w : x, y0 = y - h / 2;
  // la burbuja crece desde la punta de la colita
  const ox = derecha ? x0 + w - 8 : x0 + 8, oy = y0 + h + 24;
  const s = lerp(0.6, 1, k);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  ctx.translate(-ox, -oy);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = derecha ? PT.azul : '#FFFFFF';
  rr(ctx, x0, y0, w, h, 30);                     // cuerpo y colita en un solo trazado (una sola sombra)
  if (derecha) { ctx.moveTo(x0 + w - 46, y0 + h - 4); ctx.lineTo(x0 + w - 8, y0 + h + 24); ctx.lineTo(x0 + w - 86, y0 + h - 4); }
  else { ctx.moveTo(x0 + 86, y0 + h - 4); ctx.lineTo(x0 + 8, y0 + h + 24); ctx.lineTo(x0 + 46, y0 + h - 4); }   // mismo sentido que el rectángulo
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  txt(ctx, autor, x0 + PAD_X, y0 + yAutor, { size: SA, font: 'M800', color: derecha ? PT.doradoSuave : PT.azul, align: 'left' });
  lineas.forEach((l, i) => txt(ctx, l, x0 + PAD_X, y0 + y1 + i * lh, { size, font: 'M700', color: derecha ? '#FFFFFF' : PT.tinta, align: 'left' }));
  ctx.restore();
  return { x0, y0, w, h };
}

/** Gancho «tesista ↔ asesor»: pregunta de la tesista (tb1), «escribiendo…» y respuesta del asesor (tb2). */
export function ganchoChat(ctx, t, tb1, tb2, { y1 = 1010, y2 = 1220 } = {}) {
  burbujaChat(ctx, 120, y1, 'Valeria · tesista', '¿Revisó mi Capítulo III?', spring(t - tb1, 3, 0.5));
  const b = burbujaChat(ctx, 960, y2, 'Mg. Carlos Medina · asesor', '¡Sí! Vas muy bien.|Ahora, el instrumento.', spring(t - tb2, 3, 0.5), { derecha: true });
  // escribiendo… (donde aparecerá la respuesta)
  const tp = clamp((t - tb1 - 0.4) / 0.2) * (1 - clamp((t - tb2) / 0.15));
  if (tp > 0) {
    const yb = b ? b.y0 + b.h : y2 + 83;
    ctx.save();
    ctx.globalAlpha *= tp;
    rr(ctx, 810, yb - 70, 150, 70, 35);
    ctx.fillStyle = PT.azul;
    ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(845 + i * 40, yb - 35 + Math.sin(t * 10 - i) * 5, 9, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.restore();
  }
}

// ------------------------------------------------------------------ fondo
/**
 * Fondo con la foto oficial del portal. fx: punto horizontal de la foto (0..1) que queda al centro; zoom ≥ 1;
 * nitida 0..1 mezcla la versión nítida (apertura) con la suave; oscuro: velo azul encima.
 */
export function bgPortal(ctx, t, { fx = 0.35, fy = 0.45, zoom = 1, nitida = 0, oscuro = 0.78 } = {}) {
  const s = (H / FONDO.height) * zoom;
  const w = FONDO.width * s, h = FONDO.height * s;
  const x = clamp(W / 2 - fx * w, W - w, 0), y = clamp(H / 2 - fy * h, H - h, 0);
  ctx.fillStyle = PT.tinta;
  ctx.fillRect(0, 0, W, H);
  if (nitida < 1) ctx.drawImage(FONDO_SUAVE, x, y, w, h);
  if (nitida > 0) {
    ctx.save();
    ctx.globalAlpha *= nitida;
    ctx.drawImage(FONDO, x, y, w, h);
    ctx.restore();
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(8,33,58,${Math.min(1, oscuro + 0.08)})`);
  g.addColorStop(0.45, `rgba(8,33,58,${oscuro})`);
  g.addColorStop(1, `rgba(4,18,34,${Math.min(1, oscuro + 0.15)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const r = ctx.createRadialGradient(W * 0.8, H * 0.18, 0, W * 0.8, H * 0.18, 700);
  r.addColorStop(0, `rgba(212,175,55,${0.12 + 0.03 * Math.sin(t * 0.8)})`);
  r.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);
}

/** Barra superior: progreso, marca y sello «PORTAL DEL CLIENTE». */
export function topBarPortal(ctx, t, { end, alpha = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, 8);
  ctx.fillStyle = oro(ctx, 0, 0, W, 0);
  ctx.fillRect(0, 0, W * clamp(t / end), 8);
  const img = LOGO.isoNeg;
  const h = 50, w = (h * img.width) / img.height;
  ctx.drawImage(img, 60, 96 - h / 2, w, h);
  ctx.font = '27px M800';
  ctx.letterSpacing = '5px';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('GROUP', 60 + w + 14, 98);
  const gw = ctx.measureText('GROUP ').width;
  ctx.fillStyle = oro(ctx, 60 + w + 14 + gw, 0, 60 + w + 14 + gw + 70, 0);
  ctx.fillText('CEA', 60 + w + 14 + gw, 98);
  ctx.letterSpacing = '0px';
  const label = 'PORTAL DEL CLIENTE';
  const lw = txtW(ctx, label, 20, 'M800', 3) + 36;
  rr(ctx, W - 60 - lw, 72, lw, 50, 25);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = oro(ctx, W - 60 - lw, 0, W - 60, 0);
  ctx.stroke();
  txt(ctx, label, W - 60 - lw / 2, 105, { size: 20, font: 'M800', ls: 3 });
  ctx.restore();
}

// ------------------------------------------------------------------ dispositivos
// fijo: alto (px CSS) de la cabecera del portal, que es «sticky» (CascaronPortal.jsx) y queda arriba al desplazarse
function pantalla(ctx, nombre, x, y, w, h, scroll, alpha = 1, fijo = 0) {
  const c = CAP[nombre];
  if (!c || alpha <= 0.001) return;
  const s = c.img.width / c.anchoCss;              // px de imagen por px CSS
  const vistaCss = (h / w) * c.anchoCss;
  const sy = clamp(scroll, 0, Math.max(0, c.img.height / s - vistaCss)) * s;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(c.img, 0, sy, c.img.width, Math.min(c.img.height - sy, vistaCss * s), x, y, w, Math.min(h, (c.img.height - sy) / s * (w / c.anchoCss)));
  if (fijo > 0 && sy > 0) {
    const fh = fijo * (w / c.anchoCss);
    const g = ctx.createLinearGradient(0, y + fh, 0, y + fh + 16);
    g.addColorStop(0, `rgba(7,23,57,${0.3 * clamp(sy / (12 * s))})`);
    g.addColorStop(1, 'rgba(7,23,57,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y + fh, w, 16);
    ctx.drawImage(c.img, 0, 0, c.img.width, fijo * s, x, y, w, fh);
  }
  ctx.restore();
}

/**
 * Celular con una captura real. cap: nombre; scroll (px CSS); otra: { cap, p, scroll } para fundir hacia otra captura.
 * Devuelve { pant: [x,y,w,h], map(caja, scroll?) } en coordenadas del lienzo (respetan la transformación actual).
 */
export function phone(ctx, cx, cy, w, { cap, scroll = 0, otra = null, alpha = 1, sombra = 0.5, fijo = 0, estado = 0 } = {}) {
  const bz = Math.round(w * 0.035);
  const sw = w - bz * 2, sh = sw * (844 / 390);
  const h = sh + bz * 2;
  const x = cx - w / 2, y = cy - h / 2, r = w * 0.14;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (sombra) {
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${sombra})`;
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 26;
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = '#0A0F1A';
    ctx.fill();
    ctx.restore();
  }
  const gb = ctx.createLinearGradient(x, y, x + w, y + h);
  gb.addColorStop(0, '#4A566C');
  gb.addColorStop(0.5, '#1A2232');
  gb.addColorStop(1, '#5B6780');
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = gb;
  ctx.fill();
  rr(ctx, x + 3, y + 3, w - 6, h - 6, r - 3);
  ctx.fillStyle = '#05080F';
  ctx.fill();
  ctx.fillStyle = '#2B3446';
  rr(ctx, x - 5, y + h * 0.22, 6, h * 0.08, 3); ctx.fill();
  rr(ctx, x - 5, y + h * 0.33, 6, h * 0.08, 3); ctx.fill();
  rr(ctx, x + w - 1, y + h * 0.27, 6, h * 0.12, 3); ctx.fill();
  const px = x + bz, py = y + bz;
  const k = sw / 390;
  const eb = estado * k;                       // barra de estado del teléfono (px CSS → lienzo)
  ctx.save();
  rr(ctx, px, py, sw, sh, r - bz);
  ctx.clip();
  ctx.fillStyle = PT.fondo;
  ctx.fillRect(px, py, sw, sh);
  pantalla(ctx, cap, px, py + eb, sw, sh - eb, scroll, 1, fijo);
  if (otra && otra.p > 0) {
    if (otra.modo === 'velo') {
      // cambio de pantalla «por el fondo»: la actual se desvanece hacia el color de la app y aparece la nueva
      // (desde: px CSS que no se velan, p. ej. la cabecera fija cuando ambas pantallas la comparten)
      if (otra.p >= 0.5) pantalla(ctx, otra.cap, px, py + eb, sw, sh - eb, otra.scroll ?? 0, 1, fijo);
      const d = (otra.desde || 0) * k;
      ctx.fillStyle = rgba(PT.fondo, 1 - Math.abs(2 * otra.p - 1));
      ctx.fillRect(px, py + eb + d, sw, sh - eb - d);
    } else pantalla(ctx, otra.cap, px, py + eb, sw, sh - eb, otra.scroll ?? 0, otra.p, fijo);
  }
  if (eb > 0) barraEstado(ctx, px, py, sw, eb, k);
  ctx.restore();
  rr(ctx, cx - sw * 0.15, py + sw * 0.03, sw * 0.3, sw * 0.075, sw * 0.04);
  ctx.fillStyle = '#05080F';
  ctx.fill();
  ctx.restore();
  return {
    pant: [px, py + eb, sw, sh - eb],
    map: (b, sc = scroll) => (b ? [px + b[0] * k, py + eb + (b[1] - sc) * k, b[2] * k, b[3] * k] : null),
  };
}

/** Barra de estado (hora, señal, wifi y batería) con los colores de la cabecera del portal, como app instalada. */
function barraEstado(ctx, x, y, w, h, k) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#071739');
  g.addColorStop(0.5, '#0F265C');
  g.addColorStop(1, '#0A1B3F');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h + 1);
  const by = y + h * 0.6;                      // línea media de los íconos
  txt(ctx, '9:41', x + w * 0.17, by + 5.5 * k, { size: 16 * k, font: 'M700', color: '#FFFFFF' });
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  // señal
  let sx = x + w * 0.7;
  for (let i = 0; i < 4; i++) { rr(ctx, sx + i * 4.6 * k, by + 5 * k - (4 + i * 2.2) * k, 3.2 * k, (4 + i * 2.2) * k, 0.9 * k); ctx.fill(); }
  // wifi
  sx = x + w * 0.8;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.9 * k;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx, by + 5 * k, (2.2 + i * 3.6) * k, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(sx, by + 4.4 * k, 1.3 * k, 0, TAU); ctx.fill();
  // batería
  sx = x + w * 0.865;
  ctx.globalAlpha *= 0.5;
  ctx.lineWidth = 1.2 * k;
  rr(ctx, sx, by - 5.6 * k, 24 * k, 11.4 * k, 3.4 * k); ctx.stroke();
  rr(ctx, sx + 25.3 * k, by - 2 * k, 1.8 * k, 4 * k, 0.9 * k); ctx.fill();
  ctx.globalAlpha /= 0.5;
  rr(ctx, sx + 2 * k, by - 3.6 * k, 17 * k, 7.4 * k, 1.8 * k); ctx.fill();
  ctx.restore();
}

/** Geometría de la laptop sin dibujarla (para encuadres de cámara). */
export function laptopMapa(cx, cy, w) {
  const bz = Math.round(w * 0.022);
  const sw = w - bz * 2, sh = sw * (900 / 1440);
  const h = sh + bz * 2 + bz * 0.6;
  const px = cx - w / 2 + bz, py = cy - h / 2 + bz, k = sw / 1440;
  return { pant: [px, py, sw, sh], map: (b, sc = 0) => (b ? [px + b[0] * k, py + (b[1] - sc) * k, b[2] * k, b[3] * k] : null) };
}

/** Cámara: acerca (zoom z) el punto (fx, fy) del lienzo hasta (tx, ty). Usar dentro de save/restore. */
export function camara(ctx, fx, fy, tx, ty, z) {
  ctx.translate(lerp(fx, tx, clamp((z - 1) * 4)), lerp(fy, ty, clamp((z - 1) * 4)));
  ctx.scale(z, z);
  ctx.translate(-fx, -fy);
}

/** Laptop con una captura de escritorio (1440 × 900). */
export function laptop(ctx, cx, cy, w, { cap, scroll = 0, otra = null, alpha = 1, sombra = 0.5 } = {}) {
  const bz = Math.round(w * 0.022);
  const sw = w - bz * 2, sh = sw * (900 / 1440);
  const h = sh + bz * 2 + bz * 0.6;
  const x = cx - w / 2, y = cy - h / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (sombra) {
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${sombra})`;
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 30;
    rr(ctx, x, y, w, h, 22);
    ctx.fillStyle = '#0A0F1A';
    ctx.fill();
    ctx.restore();
  }
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#1B2333';
  ctx.fill();
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 20);
  ctx.fillStyle = '#05080F';
  ctx.fill();
  const px = x + bz, py = y + bz;
  ctx.save();
  rr(ctx, px, py, sw, sh, 6);
  ctx.clip();
  ctx.fillStyle = PT.fondo;
  ctx.fillRect(px, py, sw, sh);
  pantalla(ctx, cap, px, py, sw, sh, scroll, 1);
  if (otra && otra.p > 0) pantalla(ctx, otra.cap, px, py, sw, sh, otra.scroll ?? 0, otra.p);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, y + bz * 0.5, 3, 0, TAU);
  ctx.fillStyle = '#2E3A50';
  ctx.fill();
  // base
  const by = y + h, bw = w * 1.14;
  const gb = ctx.createLinearGradient(0, by, 0, by + 30);
  gb.addColorStop(0, '#C9D2DF');
  gb.addColorStop(1, '#7D899C');
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 6, by); ctx.lineTo(cx + w / 2 + 6, by); ctx.lineTo(cx + bw / 2, by + 22);
  ctx.quadraticCurveTo(cx + bw / 2, by + 30, cx + bw / 2 - 16, by + 30); ctx.lineTo(cx - bw / 2 + 16, by + 30);
  ctx.quadraticCurveTo(cx - bw / 2, by + 30, cx - bw / 2, by + 22); ctx.closePath();
  ctx.fillStyle = gb;
  ctx.fill();
  rr(ctx, cx - w * 0.09, by, w * 0.18, 10, 5);
  ctx.fillStyle = '#9AA6B8';
  ctx.fill();
  ctx.restore();
  const k = sw / 1440;
  return {
    pant: [px, py, sw, sh],
    map: (b, sc = scroll) => (b ? [px + b[0] * k, py + (b[1] - sc) * k, b[2] * k, b[3] * k] : null),
  };
}

// ------------------------------------------------------------------ recursos didácticos
/** Oscurece la pantalla salvo el elemento y lo enmarca en dorado (p 0..1). */
export function foco(ctx, pant, r, p, { pad = 8, radio = 16, oscuro = 0.5, color = PT.dorado } = {}) {
  if (!r || p <= 0.001) return;
  const [x, y, w, h] = [r[0] - pad, r[1] - pad, r[2] + pad * 2, r[3] + pad * 2];
  ctx.save();
  rr(ctx, pant[0], pant[1], pant[2], pant[3], 0);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(pant[0], pant[1], pant[2], pant[3]);
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(radio, w / 2, h / 2)));   // mismo trazado: se oscurece solo el resto
  ctx.fillStyle = `rgba(4,14,32,${oscuro * p})`;
  ctx.fill('evenodd');
  const pulso = 1 + 0.03 * Math.sin(p * Math.PI);
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(pulso, pulso);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = color;
  ctx.shadowBlur = 22 * p;
  ctx.lineWidth = 5;
  ctx.strokeStyle = rgba(color, Math.min(1, p * 1.5));
  rr(ctx, x, y, w, h, radio);
  ctx.stroke();
  ctx.restore();
}

/** Toque: punto y onda que se expande (t0 = momento del toque). */
export function toque(ctx, x, y, t, t0) {
  const p = (t - t0) / 0.7;
  if (p < -0.35 || p > 1) return;
  ctx.save();
  if (p > 0) {
    ctx.beginPath(); ctx.arc(x, y, 18 + 60 * E.outCubic(p), 0, TAU);
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - p)})`;
    ctx.lineWidth = 6 * (1 - p) + 1;
    ctx.stroke();
  }
  const a = p < 0 ? clamp((p + 0.35) / 0.2) : 1 - clamp((p - 0.5) / 0.5);
  const s = p < 0 ? 1 : 1 - 0.18 * Math.sin(Math.PI * clamp(p / 0.4));
  ctx.beginPath(); ctx.arc(x, y, 26 * s, 0, TAU);
  ctx.fillStyle = `rgba(255,255,255,${0.55 * a})`;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(212,175,55,${0.9 * a})`;
  ctx.stroke();
  ctx.restore();
}

/** Recorte ampliado de un elemento de la captura (tarjeta flotante). */
export function ampliar(ctx, nombre, b, cx, cy, ancho, k, { rot = 0 } = {}) {
  const c = CAP[nombre];
  if (!c || !b || k <= 0.001) return;
  const s = c.img.width / c.anchoCss;
  const h = ancho * (b[3] / b[2]);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const sc = lerp(0.6, 1, k);
  ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  rr(ctx, -ancho / 2 - 10, -h / 2 - 10, ancho + 20, h + 20, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  rr(ctx, -ancho / 2, -h / 2, ancho, h, 14);
  ctx.clip();
  ctx.drawImage(c.img, b[0] * s, b[1] * s, b[2] * s, b[3] * s, -ancho / 2, -h / 2, ancho, h);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = oro(ctx, -ancho / 2, 0, ancho / 2, 0);
  rr(ctx, -ancho / 2 - 10, -h / 2 - 10, ancho + 20, h + 20, 22);
  ctx.stroke();
  ctx.restore();
}

// íconos propios del portal (mismo trazo que los de academic.mjs)
const ICONOS_PORTAL = {
  celular(ctx, s, color = '#FFFFFF') {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, s * 0.075);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    rr(ctx, -s * 0.22, -s * 0.38, s * 0.44, s * 0.76, s * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.28); ctx.lineTo(s * 0.06, -s * 0.28); ctx.stroke();
    ctx.fillStyle = PT.doradoSuave;
    ctx.beginPath(); ctx.arc(0, s * 0.26, s * 0.045, 0, TAU); ctx.fill();
  },
  laptop(ctx, s, color = '#FFFFFF') {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, s * 0.075);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    rr(ctx, -s * 0.32, -s * 0.3, s * 0.64, s * 0.42, s * 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.44, s * 0.24); ctx.lineTo(s * 0.44, s * 0.24); ctx.stroke();
    ctx.fillStyle = PT.doradoSuave;
    rr(ctx, -s * 0.2, -s * 0.18, s * 0.4, s * 0.06, s * 0.03); ctx.fill();
    rr(ctx, -s * 0.2, -s * 0.06, s * 0.26, s * 0.06, s * 0.03); ctx.fill();
  },
};

/** Etiqueta con ícono (k 0..1). align: 'left' | 'right' | 'center'. Devuelve el ancho. */
export function etiqueta(ctx, x, y, texto, { k = 1, icono = null, size = 28, h = 66, fondo = '#FFFFFF', color = PT.tinta, align = 'center', iconoFondo = null, sub = null } = {}) {
  if (k <= 0.001) return 0;
  const lead = icono ? h - 10 : 0;
  const tw = Math.max(txtW(ctx, texto, size, 'M800'), sub ? txtW(ctx, sub, size * 0.62, 'M600') : 0);
  const w = tw + size * 1.25 + lead;
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  ctx.save();
  ctx.translate(x0 + w / 2, y);
  ctx.scale(lerp(0.7, 1, k), lerp(0.7, 1, k));
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = typeof fondo === 'function' ? fondo(-w / 2, w / 2) : fondo;
  ctx.fill();
  ctx.restore();
  if (icono) {
    const cx = -w / 2 + h / 2;
    ctx.beginPath(); ctx.arc(cx, 0, h / 2 - 7, 0, TAU);
    ctx.fillStyle = iconoFondo || PT.azul;
    ctx.fill();
    ctx.save();
    ctx.translate(cx, 0);
    const dib = ICONOS_PORTAL[icono] || ICONS[icono];
    if (dib) dib(ctx, (h / 2 - 7) * 1.12, '#FFFFFF');
    ctx.restore();
  }
  if (sub) {
    txt(ctx, texto, -w / 2 + lead + size * 0.6, -3, { size, font: 'M800', color, align: 'left' });
    txt(ctx, sub, -w / 2 + lead + size * 0.6, size * 0.74, { size: size * 0.62, font: 'M600', color: PT.gris, align: 'left' });
  } else {
    txt(ctx, texto, -w / 2 + lead + size * 0.6, size * 0.35, { size, font: 'M800', color, align: 'left' });
  }
  ctx.restore();
  return w;
}

/** Destello de IA: estrellas de cuatro puntas que giran (p 0..1). */
export function destellos(ctx, x, y, r, t, p) {
  if (p <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= clamp(p * 2);
  for (let i = 0; i < 5; i++) {
    const a = t * 1.4 + (i * TAU) / 5;
    const rr2 = r * (0.6 + 0.4 * Math.sin(t * 2 + i));
    const sx = x + Math.cos(a) * rr2, sy = y + Math.sin(a) * rr2;
    const s = (10 + 8 * Math.sin(t * 5 + i * 1.7)) * p;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s); ctx.quadraticCurveTo(sx, sy, sx + s, sy); ctx.quadraticCurveTo(sx, sy, sx, sy + s);
    ctx.quadraticCurveTo(sx, sy, sx - s, sy); ctx.quadraticCurveTo(sx, sy, sx, sy - s);
    ctx.fillStyle = i % 2 ? '#FFFFFF' : PT.doradoSuave;
    ctx.fill();
  }
  ctx.restore();
}

/** Barrido brillante sobre un rectángulo (efecto «la IA reescribe»). */
export function barrido(ctx, r, p) {
  if (!r || p <= 0 || p >= 1) return;
  ctx.save();
  rr(ctx, r[0], r[1], r[2], r[3], 10);
  ctx.clip();
  const x = r[0] - 200 + (r[2] + 400) * E.inOutCubic(p);
  const g = ctx.createLinearGradient(x - 140, 0, x + 140, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(232,199,106,0.65)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(r[0], r[1], r[2], r[3]);
  ctx.restore();
}

// ------------------------------------------------------------------ cierre
/**
 * Cierre: panel blanco con el logo oficial, «Portal del Cliente», la llamada para nuevos clientes y el WhatsApp.
 * tIn: entrada; tWa: botón de WhatsApp; lema: frase final opcional.
 */
export function endPortal(ctx, t, { tIn, tWa, pregunta = '¿Aún no tienes acceso?', llamada = 'Contrata tu asesoría', lema = null, tLema = null }) {
  const k = spring(t - tIn, 2.6, 0.6);
  if (k <= 0.001) return;
  const P = { x: 540, y: 790, w: 940, h: 1010 };
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.scale(lerp(0.88, 1, k), lerp(0.88, 1, k));
  ctx.translate(-P.x, -P.y);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 40);
  ctx.clip();
  ctx.fillStyle = oro(ctx, P.x - P.w / 2, 0, P.x + P.w / 2, 0);
  ctx.fillRect(P.x - P.w / 2, P.y - P.h / 2, P.w, 14);
  ctx.restore();
  const lk = E.outBack(clamp((t - tIn - 0.15) / 0.5));
  drawLogo(ctx, LOGO.full, P.x, P.y - P.h / 2 + 200, 360, { alpha: clamp(lk * 2), scale: lerp(0.7, 1, lk) });
  const ak = clamp((t - tIn - 0.4) / 0.35);
  txt(ctx, 'PORTAL DEL CLIENTE', P.x, P.y - 70, { size: 26, font: 'M800', color: rgba(PT.azul, ak), ls: 6 });
  ctx.fillStyle = rgba(PT.dorado, ak);
  ctx.fillRect(P.x - 60, P.y - 50, 120, 5);
  const bk = clamp((t - tIn - 0.55) / 0.35);
  txt(ctx, pregunta, P.x, P.y + 26, { size: 46, font: 'M900', color: rgba(PT.tinta, bk) });
  txt(ctx, llamada, P.x, P.y + 86, { size: 40, font: 'M700', color: rgba(PT.azul, bk) });
  waButton(ctx, P.x, P.y + 230, t > tWa ? spring(t - tWa, 3, 0.5) : 0, t, tWa);
  webPill(ctx, P.x, P.y + 372, clamp((t - tWa - 0.3) / 0.3) > 0 ? spring(t - tWa - 0.3, 3, 0.5) : 0);
  ctx.restore();
  if (lema && tLema != null) {
    const lk2 = E.outCubic(prog(t, tLema, 0.5));
    if (lk2 > 0) txt(ctx, lema, 540, P.y + P.h / 2 + 88 + (1 - lk2) * 16, { size: 46, font: 'M900', color: rgba(PT.doradoSuave, lk2) });
  }
}
