// Tutoriales del Portal de GROUP CEA (tesista y asesor) con las pantallas REALES del portal (assets/portal/tut_*),
// en dos formatos: horizontal 16:9 con la laptop (capturas de 1440 × 900) y vertical 9:16 con el celular (390 × 844).
//
// Cada storyboard describe sus escenas con «acciones» independientes del dispositivo (ir a una pantalla, desplazar,
// resaltar, pulsar, escribir, abrir el menú, acercar la cámara, etiquetas…) y este motor las dibuja según el formato:
// en la laptop hay cursor y cámara que se acerca; en el celular, toques, menú ☰ y ampliaciones flotantes.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, E, lerp, prog, spring, rgba, TAU } from '../core.mjs';
import { rr } from '../draw.mjs';
import { registerCeaFonts, loadCeaLogos, LOGO, drawLogo, CEA } from './brand.mjs';
import { CAP, caja, loadPortal, fondosPortal, PT, oro, txt, txtW, foco, toque, etiqueta } from './portal.mjs';
import { waButton } from './cierre.mjs';
import { sceneTitle } from './explica.mjs';

// ------------------------------------------------------------------ formatos
export const LAYOUT_H = {
  id: 'h', W: 1920, H: 1080, disp: 'laptop', suf: 'pc',
  D: { x: 1155, y: 515, w: 1290 },          // laptop: pantalla de 1234 × 771 (k = 0,857)
  escena: { x: 1190, y: 512 },              // centro del escenario (donde la cámara deja lo que acerca)
  subs: { x: 1155, y: 1026, size: 33, maxW: 1180 },
  pasos: { x: 64, y: 330, dy: 78 },
};
export const LAYOUT_V = {
  id: 'v', W: 1080, H: 1920, disp: 'phone', suf: 'movil',
  D: { x: 540, y: 1012, w: 600 },           // celular: pantalla de 558 × 1208 (k = 1,43)
  escena: { x: 540, y: 1012 },
  subs: { x: 540, y: 1726, size: 40, maxW: 930 },
};
const HDR = 64;          // cabecera fija del portal (px CSS)
const ESTADO = 50;       // barra de estado del teléfono (px CSS)

/** Fuentes, logos y solo las capturas de este tutorial (rol 't' | 'a', más la pantalla de ingreso de la tesista). */
export async function cargarTutorial(rol, L) {
  registerCeaFonts();
  await loadCeaLogos();
  await loadPortal((n) => n.startsWith('tut_') && n.endsWith(`_${L.suf}`) && (n.startsWith(`tut_${rol}_`) || n.startsWith('tut_t_login_')));
}

// ------------------------------------------------------------------ geometría del dispositivo
/** Rectángulo de la pantalla y escala px de lienzo por px CSS. vista: alto CSS visible de la página. */
export function geom(L, D = L.D) {
  if (L.disp === 'laptop') {
    const bz = Math.round(D.w * 0.022);
    const sw = D.w - bz * 2, sh = sw * (900 / 1440);
    const h = sh + bz * 2 + bz * 0.6;
    const x = D.x - D.w / 2, y = D.y - h / 2;
    return { tipo: 'laptop', D, bz, x, y, w: D.w, h, pant: [x + bz, y + bz, sw, sh], k: sw / 1440, eb: 0, vista: 900, anchoCss: 1440 };
  }
  const bz = Math.round(D.w * 0.035);
  const sw = D.w - bz * 2, sh = sw * (844 / 390);
  const h = sh + bz * 2;
  const x = D.x - D.w / 2, y = D.y - h / 2;
  const k = sw / 390;
  return { tipo: 'phone', D, bz, x, y, w: D.w, h, pant: [x + bz, y + bz, sw, sh], k, eb: ESTADO * k, vista: 844 - ESTADO, anchoCss: 390 };
}
/** Caja CSS de la página (con desplazamiento) → rectángulo del lienzo. */
export const mapa = (G, b, scroll = 0) => (b ? [G.pant[0] + b[0] * G.k, G.pant[1] + G.eb + (b[1] - scroll) * G.k, b[2] * G.k, b[3] * G.k] : null);

/** Alto CSS de la cabecera fija de una captura (las páginas del portal la tienen; el ingreso y el editor, no). */
export const fijoDe = (cap) => (/_(login|login_lleno|editor|editor_\w+|publicar)_(pc|movil)$/.test(cap) ? 0 : HDR);

/** Desplazamiento máximo (px CSS) de una captura en el dispositivo. */
export function maxScroll(G, cap) {
  const c = CAP[cap];
  if (!c) return 0;
  const s = c.meta.dpr;                          // px de la captura por px CSS
  return Math.max(0, c.img.height / s - G.vista);
}
/** Desplazamiento que centra la caja `clave` en la zona visible (debajo de la cabecera fija). */
export function centrar(G, cap, clave, { arriba = false, margen = 14 } = {}) {
  const b = typeof clave === 'string' ? caja(cap, clave) : clave;
  if (!b) return 0;
  const f = fijoDe(cap), libre = G.vista - f;
  const v = arriba || b[3] > libre - 2 * margen ? b[1] - f - margen : b[1] + b[3] / 2 - (f + libre / 2);
  return clamp(v, 0, maxScroll(G, cap));
}

// ------------------------------------------------------------------ página dentro de la pantalla
function pagina(ctx, cap, x, y, w, h, { scroll = 0, alpha = 1, fijo = 0 } = {}) {
  const c = CAP[cap];
  if (!c || alpha <= 0.001) return;
  const anchoCss = c.meta.ancho, s = c.meta.dpr;   // (las de página completa pueden ser más anchas que la pantalla)
  const vistaCss = (h / w) * anchoCss;
  const sy = clamp(scroll, 0, Math.max(0, c.img.height / s - vistaCss)) * s;
  const hSrc = Math.min(c.img.height - sy, vistaCss * s);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(c.img, 0, sy, anchoCss * s, hSrc, x, y, w, (hSrc / s) * (w / anchoCss));
  if (fijo > 0 && sy > 0) {
    const fh = fijo * (w / anchoCss);
    const g = ctx.createLinearGradient(0, y + fh, 0, y + fh + 16);
    g.addColorStop(0, `rgba(7,23,57,${0.3 * clamp(sy / (12 * s))})`);
    g.addColorStop(1, 'rgba(7,23,57,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y + fh, w, 16);
    ctx.drawImage(c.img, 0, 0, anchoCss * s, fijo * s, x, y, w, fh);
  }
  ctx.restore();
}

/** Recorte de una captura (caja CSS de la página) dibujado en un rectángulo del lienzo. */
function recorte(ctx, cap, b, r) {
  const c = CAP[cap];
  if (!c || !b) return;
  const s = c.meta.dpr;
  ctx.drawImage(c.img, b[0] * s, b[1] * s, b[2] * s, b[3] * s, r[0], r[1], r[2], r[3]);
}

/**
 * Contenido de la pantalla. est = { cap, scroll, capas: [...] } con capas:
 *   { tipo: 'fundido', cap, scroll, p }         nueva captura que aparece encima (modales, cambios de pestaña)
 *   { tipo: 'velo', cap, scroll, p, desde }     navegación: se vela hacia el fondo de la app y aparece la nueva
 *   { tipo: 'revelar', cap, b, p }              «escribir»: la región b de la captura llena se descubre de izq. a der.
 *   { tipo: 'menu', cap, p }                    menú ☰ del celular que baja desde la cabecera
 */
function contenido(ctx, G, est) {
  const [px, py, sw, sh] = G.pant;
  const y0 = py + G.eb, hv = sh - G.eb;
  ctx.fillStyle = PT.fondo;
  ctx.fillRect(px, py, sw, sh);
  // est.soloDibujo: pantalla dibujada por código (p. ej. diálogos de Android) en lugar de la captura
  if (est.soloDibujo) { est.dibujo?.(ctx, G); return; }
  pagina(ctx, est.cap, px, y0, sw, hv, { scroll: est.scroll, fijo: fijoDe(est.cap) });
  for (const c of est.capas || []) {
    if (c.p <= 0.001) continue;
    if (c.tipo === 'fundido') pagina(ctx, c.cap, px, y0, sw, hv, { scroll: c.scroll ?? 0, alpha: c.p, fijo: fijoDe(c.cap) });
    else if (c.tipo === 'velo') {
      if (c.p >= 0.5) pagina(ctx, c.cap, px, y0, sw, hv, { scroll: c.scroll ?? 0, fijo: fijoDe(c.cap) });
      const d = (c.desde || 0) * G.k;
      ctx.fillStyle = rgba(PT.fondo, 1 - Math.abs(2 * c.p - 1));
      ctx.fillRect(px, y0 + d, sw, hv - d);
    } else if (c.tipo === 'revelar') {
      const r = mapa(G, c.b, est.scroll);
      ctx.save();
      ctx.beginPath();
      ctx.rect(r[0], r[1], r[2] * c.p, r[3]);
      ctx.clip();
      pagina(ctx, c.cap, px, y0, sw, hv, { scroll: est.scroll, fijo: 0 });
      ctx.restore();
      if (c.p < 1 && c.cursor) {                                   // cursor de texto parpadeante
        ctx.fillStyle = PT.tinta;
        ctx.fillRect(r[0] + r[2] * c.p, r[1] + r[3] * 0.25, Math.max(1.5, 1.2 * G.k), r[3] * 0.5);
      }
    } else if (c.tipo === 'menu') {
      const b = caja(c.cap, 'lista');
      const hm = b ? b[1] + b[3] + 14 : 260;                       // cabecera + lista del menú (px CSS)
      const p = E.outCubic(c.p);
      ctx.save();
      ctx.fillStyle = `rgba(3,14,34,${0.4 * p})`;
      ctx.fillRect(px, y0, sw, hv);
      ctx.beginPath();
      ctx.rect(px, y0, sw, HDR * G.k + (hm - HDR) * G.k * p);
      ctx.clip();
      ctx.save();
      ctx.translate(0, -(1 - p) * (hm - HDR) * G.k);
      recorte(ctx, c.cap, [0, 0, 390, hm], [px, y0, sw, hm * G.k]);
      ctx.restore();
      recorte(ctx, c.cap, [0, 0, 390, HDR], [px, y0, sw, HDR * G.k]);   // la cabecera no se mueve (la ✕ ya está)
      ctx.restore();
    }
  }
  est.dibujo?.(ctx, G);          // capa dibujada por código encima de la captura (avisos, permisos, notificaciones)
}

/** Dispositivo con su pantalla. est: estado de la pantalla (ver `contenido`). */
export function dispositivo(ctx, G, est, { sombra = 0.5, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (G.tipo === 'laptop') {
    const { x, y, w, h, bz } = G;
    const cx = G.D.x;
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
    ctx.save();
    rr(ctx, ...G.pant, 6);
    ctx.clip();
    contenido(ctx, G, est);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, y + bz * 0.5, 3, 0, TAU);
    ctx.fillStyle = '#2E3A50';
    ctx.fill();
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
  } else {
    const { x, y, w, h, bz } = G;
    const r = w * 0.14;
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
    const [px, py, sw] = G.pant;
    ctx.save();
    rr(ctx, ...G.pant, r - bz);
    ctx.clip();
    contenido(ctx, G, est);
    barraEstado(ctx, px, py, sw, G.eb, G.k, est.cap, est.estado);
    ctx.restore();
    rr(ctx, G.D.x - sw * 0.15, py + sw * 0.03, sw * 0.3, sw * 0.075, sw * 0.04);
    ctx.fillStyle = '#05080F';
    ctx.fill();
  }
  ctx.restore();
}

/** Barra de estado del celular con los colores de la cabecera del portal (o clara en el ingreso). */
function barraEstado(ctx, x, y, w, h, k, cap, modo = null) {
  const claro = /_login/.test(cap);
  // modo: 'transparente' (inicio y bloqueo, sobre el fondo), 'negro' (cámara) o 'claro' (ajustes de Android, iconos oscuros)
  if (modo === 'transparente') { /* solo iconos */ } else if (modo === 'negro') { ctx.fillStyle = '#000000'; ctx.fillRect(x, y, w, h + 1); }
  else if (modo === 'claro') { ctx.fillStyle = '#F3F5F9'; ctx.fillRect(x, y, w, h + 1); }
  else if (claro) {
    ctx.fillStyle = 'rgba(8,20,40,0.55)';
    ctx.fillRect(x, y, w, h + 1);
  } else {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#071739');
    g.addColorStop(0.5, '#0F265C');
    g.addColorStop(1, '#0A1B3F');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h + 1);
  }
  const by = y + h * 0.6;
  const tinta = modo === 'claro' ? '#1B2333' : '#FFFFFF';
  txt(ctx, '9:41', x + w * 0.17, by + 5.5 * k, { size: 16 * k, font: 'M700', color: tinta });
  ctx.save();
  ctx.fillStyle = tinta;
  ctx.strokeStyle = tinta;
  let sx = x + w * 0.7;
  for (let i = 0; i < 4; i++) { rr(ctx, sx + i * 4.6 * k, by + 5 * k - (4 + i * 2.2) * k, 3.2 * k, (4 + i * 2.2) * k, 0.9 * k); ctx.fill(); }
  sx = x + w * 0.8;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.9 * k;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx, by + 5 * k, (2.2 + i * 3.6) * k, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(sx, by + 4.4 * k, 1.3 * k, 0, TAU); ctx.fill();
  sx = x + w * 0.865;
  ctx.globalAlpha *= 0.5;
  ctx.lineWidth = 1.2 * k;
  rr(ctx, sx, by - 5.6 * k, 24 * k, 11.4 * k, 3.4 * k); ctx.stroke();
  rr(ctx, sx + 25.3 * k, by - 2 * k, 1.8 * k, 4 * k, 0.9 * k); ctx.fill();
  ctx.globalAlpha /= 0.5;
  rr(ctx, sx + 2 * k, by - 3.6 * k, 17 * k, 7.4 * k, 1.8 * k); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ fondo y barra superior
/** Fondo con la foto oficial del portal (cualquier proporción). nitida 0..1; oscuro: velo azul. */
export function fondo(ctx, t, L, { fx = 0.5, fy = 0.5, zoom = 1, nitida = 0, oscuro = 0.8 } = {}) {
  const { FONDO, FONDO_SUAVE } = fondosPortal();
  const { W, H } = L;
  const s = Math.max(W / FONDO.width, H / FONDO.height) * zoom;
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
  const R = Math.max(W, H) * 0.4;
  const r = ctx.createRadialGradient(W * 0.82, H * 0.16, 0, W * 0.82, H * 0.16, R);
  r.addColorStop(0, `rgba(212,175,55,${0.12 + 0.03 * Math.sin(t * 0.8)})`);
  r.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);
}

/** Barra superior: progreso, marca y sello del tutorial («TUTORIAL · PORTAL DEL CLIENTE»). */
export function barraSuperior(ctx, t, L, { end, sello, alpha = 1 }) {
  if (alpha <= 0.001) return;
  const { W } = L;
  const hz = L.id === 'h';
  const yc = hz ? 54 : 96, m = hz ? 64 : 60;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (hz) {
    const g = ctx.createLinearGradient(0, 0, 0, 118);
    g.addColorStop(0, 'rgba(4,14,32,0.88)');
    g.addColorStop(0.6, 'rgba(4,14,32,0.55)');
    g.addColorStop(1, 'rgba(4,14,32,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 118);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, hz ? 6 : 8);
  ctx.fillStyle = oro(ctx, 0, 0, W, 0);
  ctx.fillRect(0, 0, W * clamp(t / end), hz ? 6 : 8);
  const img = LOGO.isoNeg;
  const h = hz ? 44 : 50, w = (h * img.width) / img.height;
  ctx.drawImage(img, m, yc - h / 2, w, h);
  const fs = hz ? 24 : 27;
  ctx.font = `${fs}px M800`;
  ctx.letterSpacing = hz ? '4px' : '5px';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('GROUP', m + w + 14, yc + 2);
  const gw = ctx.measureText('GROUP ').width;
  ctx.fillStyle = oro(ctx, m + w + 14 + gw, 0, m + w + 14 + gw + 70, 0);
  ctx.fillText('CEA', m + w + 14 + gw, yc + 2);
  ctx.letterSpacing = '0px';
  const fz = hz ? 18 : 20;
  const lw = txtW(ctx, sello, fz, 'M800', 3) + 36, lh = hz ? 44 : 50;
  rr(ctx, W - m - lw, yc - lh / 2, lw, lh, lh / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = oro(ctx, W - m - lw, 0, W - m, 0);
  ctx.stroke();
  txt(ctx, sello, W - m - lw / 2, yc + fz * 0.36, { size: fz, font: 'M800', ls: 3 });
  ctx.restore();
}

// ------------------------------------------------------------------ guías del tutorial
/**
 * Pasos del tutorial (formato horizontal): columna a la izquierda con número, nombre y estado.
 * activo: índice del paso actual (−1: ninguno); cambio: momento en que empezó (para animar el resaltado).
 */
export function pasosLaterales(ctx, t, L, items, activo, cambio, { kIn = 1, titulo = 'TUTORIAL', subtitulo = '' } = {}) {
  if (kIn <= 0.001) return;
  const { x, y, dy } = L.pasos;
  const wPanel = 410, h = dy * items.length + 150;
  ctx.save();
  ctx.globalAlpha *= clamp(kIn * 1.6);
  ctx.translate((1 - E.outCubic(kIn)) * -460, 0);
  // panel de vidrio
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 30;
  rr(ctx, x - 24, y - 130, wPanel, h, 30);
  ctx.fillStyle = 'rgba(5,18,40,0.78)';
  ctx.fill();
  ctx.restore();
  rr(ctx, x - 24, y - 130, wPanel, h, 30);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232,199,106,0.35)';
  ctx.stroke();
  txt(ctx, titulo, x, y - 80, { size: 19, font: 'M800', color: PT.doradoSuave, align: 'left', ls: 4 });
  txt(ctx, subtitulo, x, y - 40, { size: 30, font: 'M900', color: '#FFFFFF', align: 'left' });
  items.forEach((it, i) => {
    const yy = y + 28 + i * dy;
    const hecho = i < activo, act = i === activo;
    const ka = act ? E.outCubic(prog(t, cambio, 0.35)) : 0;
    if (act) {
      rr(ctx, x - 10, yy - 31, (wPanel - 28) * lerp(0.6, 1, ka), 62, 31);
      ctx.fillStyle = oro(ctx, x - 10, 0, x + wPanel - 38, 0);
      ctx.globalAlpha *= ka;
      ctx.fill();
      ctx.globalAlpha /= Math.max(ka, 1e-6);
    }
    // círculo con el número (o ✓ si ya pasó)
    ctx.beginPath(); ctx.arc(x + 22, yy, 21, 0, TAU);
    ctx.fillStyle = act ? PT.tinta : hecho ? PT.dorado : 'rgba(255,255,255,0.10)';
    ctx.fill();
    if (!act && !hecho) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); }
    if (hecho) {
      ctx.save();
      ctx.strokeStyle = PT.tinta;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x + 12, yy + 1); ctx.lineTo(x + 19, yy + 8); ctx.lineTo(x + 32, yy - 7); ctx.stroke();
      ctx.restore();
    } else txt(ctx, String(i + 1), x + 22, yy + 8, { size: 22, font: 'M900', color: act ? PT.doradoSuave : 'rgba(255,255,255,0.75)' });
    txt(ctx, it, x + 58, yy + 8, { size: 23, font: act ? 'M900' : 'M700', color: act ? PT.tinta : hecho ? '#FFFFFF' : 'rgba(255,255,255,0.62)', align: 'left' });
  });
  ctx.restore();
}

/** Puntero del ratón (flecha blanca con borde oscuro). press 0..1: clic. */
export function cursor(ctx, x, y, { press = 0, alpha = 1, s = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(s * (1 - 0.12 * press), s * (1 - 0.12 * press));
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(8.5, 26); ctx.lineTo(14.5, 40); ctx.lineTo(20.5, 37.5);
  ctx.lineTo(14.5, 24); ctx.lineTo(25, 24); ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0B1B33';
  ctx.stroke();
  ctx.restore();
}
/** Onda del clic del ratón (más chica que el toque del celular). */
export function clicOnda(ctx, x, y, t, t0) {
  const p = (t - t0) / 0.55;
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 8 + 34 * E.outCubic(p), 0, TAU);
  ctx.strokeStyle = `rgba(212,175,55,${0.9 * (1 - p)})`;
  ctx.lineWidth = 5 * (1 - p) + 1;
  ctx.stroke();
  ctx.restore();
}

/** Subtítulos sincronizados (como drawSubs de explica.mjs, pero centrados en x). */
export function subtitulos(ctx, t, chunks, L) {
  const { x: cxs, y, size, maxW } = L.subs;
  const c = chunks.find((ch) => t >= ch.t0 && t < ch.t1);
  if (!c) return;
  const sp = txtW(ctx, ' ', size, 'M800');
  const ws = c.words.map(([w]) => txtW(ctx, w, size, 'M800'));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let lines = [[...c.words.keys()]];
  if (total > maxW) {
    let acc = 0, cut = 0;
    for (let i = 0; i < ws.length; i++) { if (acc + ws[i] / 2 > total / 2) { cut = i; break; } acc += ws[i] + sp; }
    cut = Math.max(1, cut);
    lines = [[...Array(cut).keys()], [...Array(ws.length - cut).keys()].map((i) => i + cut)];
  }
  const lw = lines.map((ln) => ln.reduce((a, i) => a + ws[i], 0) + sp * (ln.length - 1));
  const bw = Math.max(...lw) + 64, lh = size * 1.3, bh = lh * lines.length + 30;
  const k = E.outBack(clamp((t - c.t0) / 0.16));
  ctx.save();
  ctx.translate(cxs, y - (lines.length - 1) * lh * 0.5);
  ctx.scale(lerp(0.94, 1, k), lerp(0.94, 1, k));
  ctx.globalAlpha *= clamp((t - c.t0) / 0.08) * (1 - clamp((t - c.t1 + 0.06) / 0.06));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  rr(ctx, -bw / 2, -bh / 2, bw, bh, 20);
  ctx.fillStyle = 'rgba(3,14,34,0.88)';
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = oro(ctx, -bw / 2, 0, -bw / 2 + 8, 0);
  rr(ctx, -bw / 2, -bh / 2 + 13, 7, bh - 26, 3.5);
  ctx.fill();
  let cur = -1;
  c.words.forEach(([, tt], i) => { if (t >= tt - 0.04) cur = i; });
  lines.forEach((ln, li) => {
    let x = -lw[li] / 2;
    const ly = -bh / 2 + 15 + lh * li + lh * 0.72;
    ln.forEach((i) => {
      const said = i <= cur;
      txt(ctx, c.words[i][0], x, ly, { size, font: 'M800', color: i === cur ? '#F2D27A' : said ? '#FFFFFF' : 'rgba(255,255,255,0.62)', align: 'left' });
      x += ws[i] + sp;
    });
  });
  ctx.restore();
}

/** Barrido diagonal de cambio de escena (cualquier proporción). */
export function barridoEscena(ctx, t, tSwitch, L, { dur = 0.62 } = {}) {
  const p = (t - (tSwitch - dur / 2)) / dur;
  if (p <= 0 || p >= 1) return;
  const { W, H } = L;
  const bw = Math.max(W, H) * 1.2, s = H * 0.17;
  const x = lerp(-(bw / 2 + s) - 60, W + bw / 2 + s + 60, E.inOutCubic(p));
  const poly = (x0, x1) => {
    ctx.beginPath();
    ctx.moveTo(x0 + s, -10); ctx.lineTo(x1 + s, -10); ctx.lineTo(x1 - s, H + 10); ctx.lineTo(x0 - s, H + 10);
    ctx.closePath();
  };
  ctx.save();
  poly(x - bw / 2, x + bw / 2);
  const g = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
  g.addColorStop(0, '#04122A');
  g.addColorStop(0.5, '#0E3A72');
  g.addColorStop(1, '#071E40');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = oro(ctx, 0, 0, W, H);
  poly(x + bw / 2, x + bw / 2 + 30); ctx.fill();
  poly(x - bw / 2 - 30, x - bw / 2); ctx.fill();
  ctx.globalAlpha *= 0.55;
  poly(x - bw / 2 - 90, x - bw / 2 - 78); ctx.fill();
  ctx.restore();
}

/** Ampliación flotante de una región de la captura (tarjeta con borde dorado). b en px CSS de la página. */
export function ampliacion(ctx, cap, b, cx, cy, ancho, k, { rot = 0, titulo = null, marca = null, pm = 0 } = {}) {
  if (!CAP[cap] || !b || k <= 0.001) return;
  const h = ancho * (b[3] / b[2]);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const sc = lerp(0.6, 1, k);
  ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  rr(ctx, -ancho / 2 - 10, -h / 2 - 10, ancho + 20, h + 20, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, -ancho / 2, -h / 2, ancho, h, 14);
  ctx.clip();
  recorte(ctx, cap, b, [-ancho / 2, -h / 2, ancho, h]);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = oro(ctx, -ancho / 2, 0, ancho / 2, 0);
  rr(ctx, -ancho / 2 - 10, -h / 2 - 10, ancho + 20, h + 20, 22);
  ctx.stroke();
  if (marca && pm > 0.001) {                       // elemento resaltado dentro de la ampliación
    const e = ancho / b[2];
    const mx = -ancho / 2 + (marca[0] - b[0]) * e - 6, my = -h / 2 + (marca[1] - b[1]) * e - 6;
    const mw = marca[2] * e + 12, mh = marca[3] * e + 12;
    ctx.save();
    ctx.shadowColor = PT.dorado;
    ctx.shadowBlur = 22 * pm;
    ctx.lineWidth = 5;
    ctx.strokeStyle = rgba(PT.dorado, Math.min(1, pm * 1.5));
    rr(ctx, mx, my, mw, mh, 12);
    ctx.stroke();
    ctx.restore();
  }
  if (titulo) {
    const tw = txtW(ctx, titulo, 22, 'M800', 2) + 40;
    rr(ctx, -tw / 2, -h / 2 - 10 - 26, tw, 44, 22);
    ctx.fillStyle = oro(ctx, -tw / 2, 0, tw / 2, 0);
    ctx.fill();
    txt(ctx, titulo, 0, -h / 2 - 10 + 3, { size: 22, font: 'M800', color: PT.tinta, ls: 2 });
  }
  ctx.restore();
}

/** Píldora de la dirección del portal (candado + portal.grupoceaperu.com). */
export function pildoraWeb(ctx, cx, cy, k, { size = 34, texto = 'portal.grupoceaperu.com' } = {}) {
  if (k <= 0.001) return;
  const w = txtW(ctx, texto, size, 'M800') + size * 3.2, h = size * 2.1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(lerp(0.7, 1, k), lerp(0.7, 1, k));
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = oro(ctx, -w / 2, 0, w / 2, 0);
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.stroke();
  // candado
  const lx = -w / 2 + size * 1.25, s = size * 0.5;
  ctx.fillStyle = PT.verde;
  rr(ctx, lx - s * 0.7, -s * 0.2, s * 1.4, s * 1.05, s * 0.2);
  ctx.fill();
  ctx.strokeStyle = PT.verde;
  ctx.lineWidth = s * 0.26;
  ctx.beginPath(); ctx.arc(lx, -s * 0.2, s * 0.45, Math.PI, 0); ctx.stroke();
  txt(ctx, texto, lx + size * 0.85, size * 0.36, { size, font: 'M800', color: PT.tinta, align: 'left' });
  ctx.restore();
}

// ------------------------------------------------------------------ motor de acciones
/**
 * Motor de un tutorial. rol 't' | 'a'; acciones (t en s del video):
 *   { t, ir: clave, modo: 'velo'|'fundido'|'corte', dur, desde, scroll }   cambia de captura (clave sin prefijo/sufijo)
 *   { t, scroll: clave | número | { arriba: clave }, dur }                   desplaza la página actual
 *   { t, foco: clave, hasta, pad }                                           resalta una caja de la captura actual
 *   { t, clic: clave | [x, y] CSS, ancla: [ax, ay] }                         cursor (laptop) o toque (celular)
 *   { t, mover: clave }                                                      solo mueve el cursor (laptop)
 *   { t, zoom: clave | null | [x, y, w, h] CSS, z, dur }                     cámara de la laptop (null: plano general)
 *   { t, escribir: clave, cap, dur }                                         descubre el texto de la captura llena
 *   { t, menu: clave, hasta }                                                menú ☰ del celular (captura con el menú)
 *   { t, chip: texto, caja: clave, icono, hasta, lado, dorado }             etiqueta junto al elemento
 *   { t, ampliar: clave, cap, hasta, ancho, y, x, titulo }                  ampliación flotante (celular)
 */
export function crearMotor(L, rol, acciones) {
  const G = geom(L);
  const pref = (clave) => (clave.startsWith('t:') ? `tut_t_${clave.slice(2)}_${L.suf}` : `tut_${rol}_${clave}_${L.suf}`);
  const A = acciones.filter(Boolean).map((a, i) => ({ ...a, i })).sort((a, b) => a.t - b.t || a.i - b.i);
  const IR = A.filter((a) => a.ir);
  IR.forEach((a) => { a.cap = pref(a.ir); });

  const capEn = (t) => { let c = IR[0]; for (const a of IR) if (a.t <= t) c = a; return c; };
  // clave: nombre de caja, [x, y] o [x, y, w, h] en px CSS, o lista de nombres (rectángulo que las une)
  const boxDe = (cap, clave) => {
    if (Array.isArray(clave) && typeof clave[0] === 'string') {
      const bs = clave.map((c) => caja(cap, c)).filter(Boolean);
      if (!bs.length) return null;
      const x0 = Math.min(...bs.map((b) => b[0])), y0 = Math.min(...bs.map((b) => b[1]));
      const x1 = Math.max(...bs.map((b) => b[0] + b[2])), y1 = Math.max(...bs.map((b) => b[1] + b[3]));
      return [x0, y0, x1 - x0, y1 - y0];
    }
    if (Array.isArray(clave)) return clave.length === 2 ? [clave[0], clave[1], 1, 1] : clave;
    return caja(cap, clave);
  };

  // desplazamiento de la captura de la acción `ir` (scroll inicial + acciones scroll hasta la próxima ir)
  const destino = (cap, sc) => {
    if (typeof sc === 'number') return clamp(sc, 0, maxScroll(G, cap));
    if (sc && sc.arriba) return centrar(G, cap, boxDe(cap, sc.arriba), { arriba: true });
    return centrar(G, cap, boxDe(cap, sc));
  };
  function scrollDe(ir, t) {
    const sig = IR[IR.indexOf(ir) + 1];
    let v = ir.scroll != null ? destino(ir.cap, ir.scroll) : 0;
    for (const a of A) {
      if (a.scroll == null || a.ir || a.t < ir.t || (sig && a.t >= sig.t) || a.t > t) continue;
      v = lerp(v, destino(ir.cap, a.scroll), E.inOutCubic(prog(t, a.t, a.dur ?? 0.6)));
    }
    return v;
  }

  function estado(t) {
    const ir = capEn(t);
    const k = IR.indexOf(ir);
    const est = { cap: ir.cap, scroll: scrollDe(ir, t), capas: [] };
    const dur = ir.dur ?? (ir.modo === 'fundido' ? 0.3 : 0.5);
    if (k > 0 && ir.modo && ir.modo !== 'corte' && t < ir.t + dur) {
      const prev = IR[k - 1], p = clamp((t - ir.t) / dur);
      const ps = scrollDe(prev, t);
      if (ir.modo === 'fundido') { est.capas.push({ tipo: 'fundido', cap: ir.cap, scroll: est.scroll, p }); est.cap = prev.cap; est.scroll = ps; }
      else if (ir.modo === 'velo') {
        est.capas.push({ tipo: 'velo', cap: ir.cap, scroll: est.scroll, p, desde: ir.desde || 0 });
        est.cap = prev.cap;
        est.scroll = ps;
      }
    }
    // escribir: regiones de la captura llena que se descubren sobre la actual
    for (const a of A) {
      if (!a.escribir || a.t > t || a.t < ir.t) continue;
      const capL = pref(a.cap);
      est.capas.push({ tipo: 'revelar', cap: capL, b: caja(capL, a.escribir), p: clamp((t - a.t) / (a.dur ?? 0.7)), cursor: Math.floor(t * 4) % 2 === 0 || t < a.t + (a.dur ?? 0.7) });
    }
    // menú del celular
    for (const a of A) {
      if (!a.menu || t < a.t || t > a.hasta + 0.05) continue;
      // se abre en 0,28 s y se cierra al navegar (hasta = momento del cambio de página)
      const pc = clamp((t - a.t) / 0.28) * (1 - clamp((t - a.hasta) / 0.05));
      est.capas.push({ tipo: 'menu', cap: pref(a.menu), p: pc });
    }
    return est;
  }

  // cámara (solo laptop): [cx, cy, z] interpolado entre acciones zoom
  function camara(t) {
    let cx = L.escena.x, cy = L.escena.y, z = 1;
    if (L.disp !== 'laptop') return { cx, cy, z };
    for (const a of A) {
      if (!('zoom' in a) || a.t > t) continue;
      let tx = L.escena.x, ty = L.escena.y, tz = 1;
      if (a.zoom) {
        const ir = capEn(a.t);
        const b = boxDe(ir.cap, a.zoom);
        const r = mapa(G, b, scrollDe(ir, a.t + (a.dur ?? 0.8)));
        if (r) {
          tx = r[0] + r[2] / 2;
          ty = r[1] + r[3] / 2;
          tz = a.z ?? clamp(Math.min((L.W - 520) * 0.86 / r[2], (L.H - 200) * 0.8 / r[3]), 1, 2.2);
          // al acercar, el escenario debe mostrar pantalla (no el marco): el centro no se sale del borde útil
          const [px, py, sw, sh] = G.pant;
          const hw = (L.W - 470) / 2 / tz, hh = (L.H - 120) / 2 / tz;
          tx = clamp(tx, px + Math.min(hw, sw / 2), px + sw - Math.min(hw, sw / 2));
          ty = clamp(ty, py + Math.min(hh, sh / 2), py + sh - Math.min(hh, sh / 2));
        }
      }
      const p = E.inOutCubic(prog(t, a.t, a.dur ?? 0.8));
      // hacia la escena: interpolar el punto enfocado y el zoom en el espacio «enfocado»
      cx = lerp(cx, tx, p);
      cy = lerp(cy, ty, p);
      z = lerp(z, tz, p);
    }
    return { cx, cy, z };
  }
  const aplicarCamara = (ctx, c) => {
    ctx.translate(L.escena.x, L.escena.y);
    ctx.scale(c.z, c.z);
    ctx.translate(-c.cx, -c.cy);
  };
  const proyectar = (c, r) => (r ? [L.escena.x + (r[0] - c.cx) * c.z, L.escena.y + (r[1] - c.cy) * c.z, r[2] * c.z, r[3] * c.z] : null);

  // posición (lienzo, sin cámara) de un clic/mover en su momento
  function puntoDe(a) {
    const ir = capEn(a.t);
    const clave = a.clic ?? a.mover;
    // cap: caja de otra captura (p. ej. un ítem del menú ☰, que se ve arriba de la pantalla: sin desplazamiento)
    const b = boxDe(a.cap ? pref(a.cap) : ir.cap, clave);
    const r = mapa(G, b, a.cap ? 0 : scrollDe(ir, a.t));
    if (!r) return null;
    const [ax, ay] = a.ancla || [0.5, 0.5];
    return [r[0] + r[2] * ax, r[1] + r[3] * ay];
  }
  const PUNTOS = A.filter((a) => a.clic != null || a.mover != null).map((a) => ({ a, p: null }));

  function dibujarCursor(ctx, t) {
    if (L.disp !== 'laptop' || !PUNTOS.length) return;
    for (const P of PUNTOS) if (!P.p) P.p = puntoDe(P.a);
    let i = -1;
    for (let j = 0; j < PUNTOS.length; j++) if (PUNTOS[j].a.t - 0.55 <= t) i = j;
    if (i < 0) return;
    const cur = PUNTOS[i], prev = PUNTOS[i - 1];
    if (!cur.p) return;
    const desde = prev?.p || [cur.p[0] + 140, cur.p[1] + 120];
    const m = E.inOutCubic(prog(t, cur.a.t - 0.55, 0.5));
    // trayecto con una curva suave
    const x = lerp(desde[0], cur.p[0], m), y = lerp(desde[1], cur.p[1], m) - Math.sin(Math.PI * m) * 24;
    const press = cur.a.clic != null ? Math.sin(Math.PI * clamp((t - cur.a.t + 0.04) / 0.18)) : 0;
    // visible mientras se mueve o acaba de pulsar; si no hay nada que hacer, se desvanece
    const sig = PUNTOS[i + 1];
    const reposo = Math.min(1 - clamp((t - cur.a.t - 1.3) / 0.3), 1);
    const vuelve = sig ? clamp((t - (sig.a.t - 0.85)) / 0.25) : 0;
    const alpha = Math.max(reposo, vuelve) * clamp((t - PUNTOS[0].a.t + 0.75) / 0.25);
    for (const P of PUNTOS) if (P.a.clic != null && P.p) clicOnda(ctx, P.p[0], P.p[1], t, P.a.t);
    cursor(ctx, x, y, { press, alpha });
  }
  function dibujarToques(ctx, t) {
    if (L.disp === 'laptop') return;
    for (const P of PUNTOS) {
      if (P.a.clic == null) continue;
      if (t < P.a.t - 0.4 || t > P.a.t + 0.75) continue;
      if (!P.p) P.p = puntoDe(P.a);
      if (P.p) toque(ctx, P.p[0], P.p[1], t, P.a.t);
    }
  }

  function dibujarFocos(ctx, t, est) {
    for (const a of A) {
      if (!a.foco || t < a.t - 0.05 || t > (a.hasta ?? a.t + 1.5) + 0.3) continue;
      const ir = capEn(t);
      const p = clamp((t - a.t) / 0.3) * (1 - clamp((t - (a.hasta ?? a.t + 1.5)) / 0.25));
      const b = boxDe(ir.cap, a.foco);
      foco(ctx, G.pant, mapa(G, b, est.scroll), p, { pad: a.pad ?? (L.disp === 'laptop' ? 5 : 6), radio: a.radio ?? 14, oscuro: a.oscuro ?? 0.45 });
    }
  }

  function dibujarChips(ctx, t, cam, est) {
    for (const a of A) {
      if (!a.chip || t < a.t) continue;
      const fin = a.hasta ?? a.t + 2;
      let k = spring(t - a.t, 3, 0.55);
      k *= 1 - E.inCubic(prog(t, fin, 0.25));
      if (k <= 0.001) continue;
      const ir = capEn(t);
      const r0 = a.caja ? mapa(G, boxDe(ir.cap, a.caja), est.scroll) : null;
      const r = L.disp === 'laptop' ? proyectar(cam, r0) : r0;
      const size = L.disp === 'laptop' ? 25 : 27, h = L.disp === 'laptop' ? 60 : 68;
      let x, y, align;
      if (L.disp === 'laptop') {
        const lado = a.lado || 'abajo';
        x = a.x ?? (r ? r[0] + r[2] / 2 : L.escena.x);
        y = a.y ?? (r ? (lado === 'arriba' ? r[1] - h / 2 - 18 : r[1] + r[3] + h / 2 + 18) : L.escena.y + 300);
        y = clamp(y, 130, L.H - 120);
        const w = txtW(ctx, a.chip, size, 'M800') + size * 1.25 + (a.icono ? h - 10 : 0);
        x = clamp(x, 470 + w / 2 + 10, L.W - w / 2 - 30);
        align = 'center';
      } else {
        const lado = a.lado || 'der';
        x = lado === 'izq' ? 34 : lado === 'der' ? L.W - 34 : L.W / 2;
        y = a.y ?? (r ? clamp(r[1] + r[3] / 2, 430, 1600) : 1450);
        align = lado === 'izq' ? 'left' : lado === 'der' ? 'right' : 'center';
      }
      etiqueta(ctx, x, y, a.chip, {
        k, icono: a.icono, size, h, align,
        fondo: a.dorado ? (u, v) => oro(ctx, u, 0, v, 0) : '#FFFFFF', iconoFondo: a.dorado ? PT.tinta : PT.azul,
      });
    }
  }

  function dibujarAmpliaciones(ctx, t, est) {
    for (const a of A) {
      if (!a.ampliar || t < a.t) continue;
      const fin = a.hasta ?? a.t + 2;
      const k = spring(t - a.t, 2.6, 0.62) * (1 - E.inCubic(prog(t, fin, 0.3)));
      if (k <= 0.001) continue;
      const cap = a.cap ? pref(a.cap) : capEn(t).cap;
      const b = boxDe(cap, a.ampliar);
      const marca = a.marca ? boxDe(cap, a.marca) : null;
      const pm = a.marca ? clamp((t - (a.tMarca ?? a.t + 0.5)) / 0.3) : 0;
      ampliacion(ctx, cap, b, a.x ?? L.W / 2, a.y ?? L.escena.y, a.ancho ?? L.W * 0.86, k, { titulo: a.titulo, rot: a.rot ?? 0, marca, pm });
    }
  }

  /**
   * Dibuja el dispositivo con todo lo que pasa en su pantalla. entrada 0..1: el dispositivo sube desde abajo.
   */
  function dibujar(ctx, t, { entrada = 1, sombra = 0.5, pantalla = null } = {}) {
    if (entrada <= 0.001) return { G, cam: camara(t), est: null };
    const est = estado(t);
    pantalla?.(est, t);            // el storyboard puede dibujar por código parte o toda la pantalla (est.dibujo…)
    const cam = camara(t);
    ctx.save();
    ctx.translate(0, (1 - entrada) * L.H * 0.85);
    ctx.save();
    aplicarCamara(ctx, cam);
    dispositivo(ctx, G, est, { sombra });
    ctx.save();
    rr(ctx, ...G.pant, L.disp === 'laptop' ? 6 : 60);
    ctx.clip();
    dibujarFocos(ctx, t, est);
    ctx.restore();
    dibujarToques(ctx, t);
    dibujarCursor(ctx, t);
    ctx.restore();
    dibujarChips(ctx, t, cam, est);
    dibujarAmpliaciones(ctx, t, est);
    ctx.restore();
    return { G, cam, est };
  }

  return { G, A, dibujar, estado, camara, capEn, scrollDe, pref, proyectar, mapa: (b, s) => mapa(G, b, s) };
}

// ------------------------------------------------------------------ apertura y cierre
/** Apertura: foto del portal nítida, logo, «TUTORIAL» y el nombre del portal. kOut 0..1: se retira. */
export function apertura(ctx, t, L, { tIn = 0.15, portal = 'Portal del Cliente', kOut = 0 } = {}) {
  if (kOut >= 1) return;
  const hz = L.id === 'h';
  const cx = L.W / 2, cy = hz ? 470 : 860;
  ctx.save();
  ctx.globalAlpha *= 1 - E.inCubic(kOut);
  ctx.translate(0, -E.inCubic(kOut) * 60);
  const kl = spring(t - tIn, 2.4, 0.62);
  if (kl > 0.001) {
    ctx.save();
    ctx.globalAlpha *= clamp(kl * 2);
    const pw = hz ? 1060 : 900, ph = hz ? 560 : 760;
    ctx.fillStyle = 'rgba(6,24,46,0.84)';
    rr(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 44);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(232,199,106,0.4)';
    ctx.stroke();
    ctx.restore();
    drawLogo(ctx, LOGO.fullNeg, cx, cy - (hz ? 150 : 215), hz ? 300 : 360, { alpha: clamp(kl * 2), scale: lerp(0.8, 1, kl) });
  }
  const kk = E.outCubic(prog(t, tIn + 0.35, 0.4));
  if (kk > 0) {
    const tw = txtW(ctx, 'TUTORIAL', hz ? 26 : 30, 'M800', 8) + 56;
    ctx.save();
    ctx.globalAlpha *= kk;
    rr(ctx, cx - tw / 2, cy + (hz ? 18 : 6) - 26, tw, 52, 26);
    ctx.fillStyle = oro(ctx, cx - tw / 2, 0, cx + tw / 2, 0);
    ctx.fill();
    txt(ctx, 'TUTORIAL', cx, cy + (hz ? 18 : 6) + (hz ? 9 : 10), { size: hz ? 26 : 30, font: 'M800', color: PT.tinta, ls: 8 });
    ctx.restore();
  }
  const kt = E.outCubic(prog(t, tIn + 0.55, 0.5));
  if (kt > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cy + (hz ? 40 : 40), L.W * kt + 40, hz ? 120 : 150);
    ctx.clip();
    txt(ctx, portal, cx, cy + (hz ? 128 : 140) + (1 - kt) * 18, { size: hz ? 84 : 86, font: 'M900', color: '#FFFFFF' });
    ctx.restore();
  }
  const ks = E.outCubic(prog(t, tIn + 0.85, 0.45));
  if (ks > 0) txt(ctx, 'Así funciona, paso a paso', cx, cy + (hz ? 196 : 222), { size: hz ? 34 : 40, font: 'M700', color: rgba(PT.doradoSuave, ks) });
  ctx.restore();
}

/**
 * Cierre: panel blanco con el logo oficial, el portal, la dirección web y (tesista) el WhatsApp, más el lema.
 */
export function cierreTutorial(ctx, t, L, { tIn, portal = 'PORTAL DEL CLIENTE', pregunta = null, tWa = null, tWeb, lema, tLema }) {
  const k = spring(t - tIn, 2.6, 0.6);
  if (k <= 0.001) return;
  const hz = L.id === 'h';
  // alto según el contenido: con la pregunta y el WhatsApp (tesista) o solo la dirección del portal (asesor)
  const P = hz ? { x: 960, y: 520, w: 1180, h: pregunta ? 760 : 620 } : { x: 540, y: pregunta ? 850 : 800, w: 940, h: pregunta ? 1000 : 820 };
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
  const top = P.y - P.h / 2;
  const lk = E.outBack(clamp((t - tIn - 0.15) / 0.5));
  drawLogo(ctx, LOGO.full, P.x, top + (hz ? 150 : 190), hz ? 330 : 360, { alpha: clamp(lk * 2), scale: lerp(0.7, 1, lk) });
  const ak = clamp((t - tIn - 0.4) / 0.35);
  const ya = top + (hz ? 334 : 410);
  txt(ctx, portal, P.x, ya, { size: hz ? 26 : 28, font: 'M800', color: rgba(PT.azul, ak), ls: 6 });
  ctx.fillStyle = rgba(PT.dorado, ak);
  ctx.fillRect(P.x - 60, ya + 20, 120, 5);
  const wk = tWeb != null && t > tWeb ? spring(t - tWeb, 3, 0.5) : 0;
  if (pregunta) {
    const bk = clamp((t - (tWa ?? tIn) + 0.25) / 0.35);
    txt(ctx, pregunta, P.x, ya + (hz ? 88 : 112), { size: hz ? 44 : 50, font: 'M900', color: rgba(PT.tinta, bk) });
    waButton(ctx, P.x, ya + (hz ? 196 : 262), tWa != null && t > tWa ? spring(t - tWa, 3, 0.5) : 0, t, tWa ?? 0);
    pildoraWeb(ctx, P.x, ya + (hz ? 314 : 420), wk, { size: hz ? 30 : 34 });
  } else {
    const bk = clamp((t - tIn - 0.55) / 0.35);
    txt(ctx, 'Ingresa en', P.x, ya + (hz ? 100 : 130), { size: hz ? 34 : 40, font: 'M700', color: rgba(PT.gris, bk) });
    pildoraWeb(ctx, P.x, ya + (hz ? 180 : 230), wk, { size: hz ? 36 : 40 });
  }
  ctx.restore();
  if (lema && tLema != null) {
    const lk2 = E.outCubic(prog(t, tLema, 0.5));
    const size = Math.min(hz ? 42 : 48, (L.W - 150) / txtW(ctx, lema, 1, 'M900'));   // lemas largos: caben en el ancho
    if (lk2 > 0) txt(ctx, lema, P.x, P.y + P.h / 2 + (hz ? 70 : 96) + (1 - lk2) * 16, { size, font: 'M900', color: rgba(PT.doradoSuave, lk2) });
  }
}

export { sceneTitle };
