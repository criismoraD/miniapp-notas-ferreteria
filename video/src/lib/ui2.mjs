// Pantallas adicionales para el video tutorial "Así funciona".
// Basadas en los layouts reales (tools/render_screens.py) y en los textos de
// MainActivity.java / LoadingOverlay.java. Coordenadas de app: 390 × 844.
import { C, IMG } from './assets.mjs';
import { clamp, E, lerp, rgba, soles, mix, TAU } from './core.mjs';
import { rr, fillRR, strokeRR, text, icon, imageRR, circle, ring, measure, checkStroke, applyShadow, sparkle, appIcon } from './draw.mjs';
import { appBackground, statusBar, header, bottomNav, gestureBar, BIZ } from './ui.mjs';

export const W = 390;
export const H = 844;
const SH_CARD = { color: 'rgba(46,38,34,0.16)', blur: 18, y: 6 };
const SH_SOFT = { color: 'rgba(46,38,34,0.10)', blur: 12, y: 3 };

function group(ctx, p, fn, dy = 26) {
  if (p <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= clamp(p * 1.4);
  ctx.translate(0, dy * (1 - E.outCubic(clamp(p))));
  fn();
  ctx.restore();
}

function wrapLines(ctx, str, font, size, maxW) {
  const out = [];
  for (const para of String(str).split('\n')) {
    const words = para.split(' ');
    let cur = '';
    ctx.save();
    ctx.font = `${size}px ${font}`;
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { out.push(cur); cur = w; } else cur = test;
    }
    ctx.restore();
    out.push(cur);
  }
  return out;
}

function scrim(ctx, p, a = 0.5) {
  if (p <= 0) return;
  ctx.fillStyle = `rgba(46,38,34,${a * clamp(p)})`;
  ctx.fillRect(0, 0, W, H);
}

/** Tarjeta de diálogo con animación de entrada (escala + opacidad). */
function dialogCard(ctx, p, x, y, w, h, r, fn, { stroke = null } = {}) {
  if (p <= 0.001) return;
  const k = 0.9 + 0.1 * E.outBack(clamp(p), 1.6);
  ctx.save();
  ctx.globalAlpha *= clamp(p * 1.6);
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(k, k);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  fillRR(ctx, x, y, w, h, r, C.white, { color: 'rgba(30,20,15,0.32)', blur: 30, y: 12 });
  if (stroke) strokeRR(ctx, x, y, w, h, r, stroke, 2);
  fn();
  ctx.restore();
}

// =================================================================== LAUNCHER
const GLYPH = {
  calendar(ctx, s) {
    fillRR(ctx, -s * 0.28, -s * 0.24, s * 0.56, s * 0.5, s * 0.08, '#FFFFFF');
    ctx.fillStyle = '#E05A47'; ctx.fillRect(-s * 0.28, -s * 0.24, s * 0.56, s * 0.13);
    text(ctx, '10', 0, s * 0.19, { font: 'R700', size: s * 0.26, color: '#2E2622', align: 'center' });
  },
  clock(ctx, s) {
    circle(ctx, 0, 0, s * 0.28, '#FFFFFF');
    ctx.strokeStyle = '#2E2622'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.18); ctx.moveTo(0, 0); ctx.lineTo(s * 0.13, s * 0.06); ctx.stroke();
  },
  notes(ctx, s) {
    fillRR(ctx, -s * 0.24, -s * 0.28, s * 0.48, s * 0.56, s * 0.06, '#FFFDF4');
    ctx.fillStyle = '#C9A13B';
    for (let i = 0; i < 4; i++) ctx.fillRect(-s * 0.16, -s * 0.14 + i * s * 0.11, s * (i === 3 ? 0.2 : 0.32), s * 0.04);
  },
  calc(ctx, s) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) circle(ctx, (c - 1) * s * 0.17, (r - 1) * s * 0.17, s * 0.06, c === 2 && r === 2 ? '#F0A987' : '#FFFFFF');
  },
  gallery(ctx, s) {
    fillRR(ctx, -s * 0.28, -s * 0.22, s * 0.56, s * 0.44, s * 0.07, '#FFFFFF');
    ctx.fillStyle = '#5AAE6B';
    ctx.beginPath(); ctx.moveTo(-s * 0.24, s * 0.18); ctx.lineTo(-s * 0.06, -s * 0.04); ctx.lineTo(s * 0.06, s * 0.08); ctx.lineTo(s * 0.13, 0); ctx.lineTo(s * 0.24, s * 0.18); ctx.closePath(); ctx.fill();
    circle(ctx, s * 0.12, -s * 0.1, s * 0.05, '#F2C35B');
  },
  mail(ctx, s) {
    fillRR(ctx, -s * 0.28, -s * 0.2, s * 0.56, s * 0.4, s * 0.06, '#FFFFFF');
    ctx.strokeStyle = '#C9544C'; ctx.lineWidth = s * 0.05; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.24, -s * 0.15); ctx.lineTo(0, s * 0.04); ctx.lineTo(s * 0.24, -s * 0.15); ctx.stroke();
  },
  gear(ctx, s) {
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * TAU); ctx.fillRect(-s * 0.05, -s * 0.3, s * 0.1, s * 0.12); ctx.restore();
    }
    circle(ctx, 0, 0, s * 0.21, '#FFFFFF');
    circle(ctx, 0, 0, s * 0.09, '#7A8A99');
  },
  phone(ctx, s) {
    ctx.save(); ctx.rotate(-0.6);
    fillRR(ctx, -s * 0.07, -s * 0.26, s * 0.14, s * 0.52, s * 0.07, '#FFFFFF');
    fillRR(ctx, -s * 0.13, -s * 0.28, s * 0.24, s * 0.12, s * 0.05, '#FFFFFF');
    fillRR(ctx, -s * 0.13, s * 0.16, s * 0.24, s * 0.12, s * 0.05, '#FFFFFF');
    ctx.restore();
  },
  chat(ctx, s) { icon(ctx, 'chat', 0, s * 0.02, s * 0.58, '#FFFFFF'); },
  camera(ctx, s) { icon(ctx, 'camera', 0, 0, s * 0.58, '#FFFFFF'); },
  globe(ctx, s) {
    ring(ctx, 0, 0, s * 0.26, '#FFFFFF', s * 0.05);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.11, s * 0.26, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.26, 0); ctx.lineTo(s * 0.26, 0); ctx.stroke();
  },
};

const LAUNCHER_APPS = [
  ['Calendario', 'calendar', '#4A7BD0'], ['Reloj', 'clock', '#3A3330'], ['Notas', 'notes', '#E8B54A'], ['Calculadora', 'calc', '#6F625A'],
  ['Galería', 'gallery', '#D9774F'], ['Correo', 'mail', '#D9DDE3'], ['APP', null, null], ['Ajustes', 'gear', '#7A8A99'],
];
const COLS = [63.75, 151.25, 238.75, 326.25];
const ROWS = [318, 430];
export const LAUNCHER_ICON = { x: COLS[2], y: ROWS[1], size: 60 };

function launcherIcon(ctx, x, y, size, glyph, bg) {
  ctx.save();
  applyShadow(ctx, { color: 'rgba(40,20,10,0.25)', blur: 8, y: 3 });
  rr(ctx, x - size / 2, y - size / 2, size, size, size * 0.3);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  GLYPH[glyph](ctx, size);
  ctx.restore();
}

/** Pantalla de inicio de Android con el ícono real de la app. st.press 0..1, st.hl 0..1 */
export function launcherScreen(ctx, st = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#F8E2CF');
  g.addColorStop(0.5, '#EDB08F');
  g.addColorStop(1, '#C76A47');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  circle(ctx, 340, 130, 170, 'rgba(255,255,255,0.20)');
  circle(ctx, 30, 700, 230, 'rgba(255,236,224,0.14)');
  statusBar(ctx, '#3A2A23');
  text(ctx, '11:02', 34, 150, { font: 'R400', size: 66, color: '#3A2A23' });
  text(ctx, 'Sábado, 10 de mayo', 38, 182, { font: 'R500', size: 15, color: '#3A2A23' });
  LAUNCHER_APPS.forEach(([name, glyph, bg], i) => {
    const x = COLS[i % 4], y = ROWS[Math.floor(i / 4)];
    if (name === 'APP') {
      const press = st.press || 0;
      const hl = st.hl || 0;
      if (hl > 0) {
        circle(ctx, x, y, 44 + 6 * Math.sin((st.t || 0) * 6), rgba('#FFFFFF', 0.35 * hl));
      }
      if ((st.hideApp || 0) < 1) {
        appIcon(ctx, IMG.appIcon, x, y, LAUNCHER_ICON.size, { scale: 1 - 0.1 * press, shadow: true, alpha: 1 - (st.hideApp || 0) });
      }
      text(ctx, 'Manos a la…', x, y + 50, { font: 'R500', size: 12, color: '#2E2622', align: 'center' });
      return;
    }
    launcherIcon(ctx, x, y, 58, glyph, bg);
    text(ctx, name, x, y + 50, { font: 'R500', size: 12, color: '#2E2622', align: 'center' });
  });
  // dock
  fillRR(ctx, 16, 708, 358, 92, 30, 'rgba(255,248,242,0.32)');
  [['phone', '#3BA55C'], ['chat', '#3D7BE0'], ['camera', '#3A3330'], ['globe', '#2E86DE']].forEach(([gl, bg], i) => {
    launcherIcon(ctx, COLS[i], 754, 56, gl, bg);
  });
  gestureBar(ctx, 'rgba(60,40,30,0.6)');
}

/** Splash de Android 12+: ícono de la app centrado sobre el fondo crema. */
export function splashScreen(ctx, st = {}) {
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);
  const p = st.p ?? 1;
  appIcon(ctx, IMG.appIcon, W / 2, H / 2 - 10, 132, { scale: 0.92 + 0.08 * E.outCubic(p), shadow: true, glow: 0.5 });
}

// ================================================================= INVENTARIO
export const PRODUCTS = {
  brocha: { img: 'brochaThumb', name: 'Brocha de 3 pulgadas', cat: 'Pinturas', stock: 12, price: 8.5 },
  martillo: { img: 'hammer', name: 'Martillo de uña', cat: 'Herramientas', stock: 8, price: 28.5 },
  taladro: { img: 'drill', name: 'Taladro percutor', cat: 'Eléctricos', stock: 4, price: 189 },
  clavos: { img: 'nails', name: 'Clavos 2 pulgadas', cat: 'Fijaciones', stock: 35, price: 5 },
  alicate: { img: 'alicate', name: 'Alicate universal', cat: 'Herramientas', stock: 7, price: 32 },
  llave: { img: 'wrench', name: 'Llave inglesa', cat: 'Herramientas', stock: 3, price: 22 },
};

/**
 * st.rows: [{...producto, hl, stockFrom, stockTo, stockP, delta}], st.insertP (entrada de la 1.ª fila),
 * st.pressFoto, st.pressNuevo, st.toast {text, p}, st.enter(i)
 */
export function inventoryScreen(ctx, st = {}) {
  const en = st.enter || (() => 1);
  appBackground(ctx);
  statusBar(ctx);
  header(ctx);
  group(ctx, en(0), () => {
    text(ctx, 'Inventario', 26, 160, { font: 'R700', size: 30 });
    text(ctx, 'Productos y existencias de tu tienda', 26, 186, { font: 'R400', size: 15, color: C.muted });
  });
  group(ctx, en(1), () => {
    const pn = st.pressNuevo || 0;
    fillRR(ctx, 24, 202, 182, 48, 14, mix(C.terra, C.terraDeep, pn), SH_SOFT);
    icon(ctx, 'add', 52, 226, 22, C.onTerra);
    text(ctx, 'Nuevo producto', 70, 231, { font: 'R700', size: 15, color: C.onTerra });
    const pf = st.pressFoto || 0;
    ctx.save();
    ctx.translate(292, 226);
    ctx.scale(1 - 0.05 * pf, 1 - 0.05 * pf);
    ctx.translate(-292, -226);
    fillRR(ctx, 218, 202, 148, 48, 14, mix(C.white, C.peachSoft, pf), SH_SOFT);
    icon(ctx, 'camera', 243, 226, 22, C.ink);
    text(ctx, 'Foto con IA', 262, 231, { font: 'R700', size: 15 });
    ctx.restore();
  });
  group(ctx, en(2), () => {
    fillRR(ctx, 24, 266, 342, 48, 14, C.white);
    strokeRR(ctx, 24, 266, 342, 48, 14, C.hair, 2);
    icon(ctx, 'search', 48, 290, 22, C.muted);
    text(ctx, 'Buscar productos', 70, 295, { font: 'R400', size: 15, color: C.muted });
    let x = 24;
    BIZ.chips.map((name, i) => [name, i === 0]).forEach(([name, on]) => {
      const bw = measure(ctx, name, on ? 'R700' : 'R400', 15) + 36;
      fillRR(ctx, x, 330, bw, 40, 20, on ? C.terra : C.white, SH_SOFT);
      text(ctx, name, x + bw / 2, 355, { font: on ? 'R700' : 'R400', size: 15, color: on ? C.onTerra : C.ink, align: 'center' });
      x += bw + 12;
    });
  });
  const ins = st.insertP == null ? 1 : st.insertP;
  let y = 392;
  (st.rows || []).forEach((r, i) => {
    const isNew = i === 0 && st.insertP != null;
    const rowH = 142;
    if (isNew) {
      if (ins <= 0) return;
      const k = E.outCubic(clamp(ins));
      ctx.save();
      ctx.globalAlpha *= clamp(ins * 1.6);
      ctx.translate(195, y + 63);
      ctx.scale(0.85 + 0.15 * E.outBack(clamp(ins), 1.8), 0.85 + 0.15 * E.outBack(clamp(ins), 1.8));
      ctx.translate(-195, -(y + 63));
      productRow(ctx, r, y);
      ctx.restore();
      y += rowH * k;
    } else {
      group(ctx, en(3 + i * 0.5), () => productRow(ctx, r, y));
      y += rowH;
    }
  });
  bottomNav(ctx, 'Inventario');
  if (st.toast) toast(ctx, st.toast.text, st.toast.p);
}

function productRow(ctx, r, y) {
  fillRR(ctx, 24, y, 342, 126, 20, C.white, SH_CARD);
  if (r.hl > 0) strokeRR(ctx, 24, y, 342, 126, 20, rgba(C.terra, clamp(r.hl)), 3);
  imageRR(ctx, IMG[r.img], 40, y + 19, 88, 88, 14);
  text(ctx, r.name, 142, y + 42, { font: 'R700', size: 17 });
  let stock = r.stock;
  if (r.stockFrom != null) stock = r.stockP != null ? Math.round(lerp(r.stockFrom, r.stockTo, clamp(r.stockP))) : r.stockFrom;
  const low = stock <= 3;
  text(ctx, `${r.cat} · ${low ? 'Pocas unidades · ' : ''}${stock} disp.`, 142, y + 65, { font: low ? 'R700' : 'R400', size: 14, color: low ? C.terraDeep : C.muted });
  text(ctx, soles(r.price), 142, y + 99, { font: 'R700', size: 18 });
  fillRR(ctx, 312, y + 62, 40, 40, 14, C.terra, SH_SOFT);
  icon(ctx, 'add', 332, y + 82, 24, C.onTerra);
  if (r.hl > 0 && r.badge) {
    const bw = measure(ctx, r.badge, 'R700', 11) + 18;
    fillRR(ctx, 352 - bw, y + 12, bw, 22, 11, C.success);
    text(ctx, r.badge, 352 - bw / 2, y + 27, { font: 'R700', size: 11, color: '#FFFFFF', align: 'center', alpha: clamp(r.hl) });
  }
  // burbuja de descuento de stock (−2)
  if (r.delta && r.deltaP != null && r.deltaP > 0 && r.deltaP < 1) {
    const p = clamp(r.deltaP);
    const a = Math.sin(Math.PI * Math.min(1, p * 1.25));
    const bx = 142 + measure(ctx, `${r.cat} · ${stock} disp.`, 'R400', 14) + 30;
    const by = y + 58 - 22 * E.outCubic(p);
    ctx.save();
    ctx.globalAlpha *= a;
    fillRR(ctx, bx - 22, by - 14, 44, 26, 13, '#D2453A');
    text(ctx, r.delta, bx, by + 5, { font: 'R700', size: 14, color: '#FFFFFF', align: 'center' });
    ctx.restore();
  }
}

export function toast(ctx, str, p) {
  if (!str || p <= 0) return;
  const a = clamp(p);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = '14px R500';
  const w = ctx.measureText(str).width + 40;
  const y = 700 + (1 - E.outCubic(a)) * 12;
  fillRR(ctx, W / 2 - w / 2, y, w, 40, 20, 'rgba(46,38,34,0.94)');
  text(ctx, str, W / 2, y + 25, { font: 'R500', size: 14, color: '#FFFFFF', align: 'center' });
  ctx.restore();
}

// ============================================================= CÁMARA DEL SISTEMA
/** Cámara del teléfono (la app abre la cámara del sistema). st.preview(ctx) dibuja el visor. */
export function systemCamera(ctx, st = {}) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 70, W, 600);
  ctx.clip();
  if (st.preview) st.preview(ctx);
  // rejilla de encuadre
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (const x of [130, 260]) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 670); ctx.stroke(); }
  for (const y of [270, 470]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // cuadro de enfoque
  const f = st.focus || 0;
  if (f > 0 && f < 1.8) {
    const k = 1 + (1 - E.outBack(clamp(f), 2)) * 0.4;
    ctx.save();
    ctx.globalAlpha *= clamp(2 - f);
    ctx.translate(st.fx || 195, st.fy || 380);
    ctx.scale(k, k);
    ctx.strokeStyle = '#FFD54A';
    ctx.lineWidth = 2.5;
    rr(ctx, -42, -42, 84, 84, 10);
    ctx.stroke();
    ctx.restore();
  }
  if (st.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${st.flash})`;
    ctx.fillRect(0, 70, W, 600);
  }
  ctx.restore();
  statusBar(ctx, '#FFFFFF');
  // barra superior de la cámara
  for (const [x, lbl] of [[40, '⚡'], [195, ''], [350, '']]) {
    if (lbl) circle(ctx, x, 46, 1, 'rgba(0,0,0,0)');
  }
  text(ctx, 'FOTO', 195, 700, { font: 'R700', size: 14, color: '#FFD54A', align: 'center' });
  text(ctx, 'VIDEO', 120, 700, { font: 'R500', size: 14, color: 'rgba(255,255,255,0.7)', align: 'center' });
  text(ctx, 'RETRATO', 275, 700, { font: 'R500', size: 14, color: 'rgba(255,255,255,0.7)', align: 'center' });
  const sp = st.shutter || 0;
  ring(ctx, 195, 768, 38, '#FFFFFF', 5);
  circle(ctx, 195, 768, 30 - sp * 6, '#FFFFFF');
  circle(ctx, 70, 768, 24, '#3A3330');
  if (st.thumb) imageRR(ctx, st.thumb, 46, 744, 48, 48, 24);
  circle(ctx, 320, 768, 24, 'rgba(255,255,255,0.18)');
  icon(ctx, 'camera', 320, 768, 24, '#FFFFFF');
}

// ================================================================ OVERLAY IA
/** LoadingOverlay real: tarjeta con ✨, "Procesando con IA…" y estado. */
export function aiOverlay(ctx, st = {}) {
  const p = st.p ?? 1;
  if (p <= 0) return;
  scrim(ctx, p, 0.72);
  dialogCard(ctx, p, 50, 300, 290, 262, 14, () => {
    const t = st.t || 0;
    circle(ctx, 195, 350, 36, C.peachSoft);
    ring(ctx, 195, 350, 36, C.terra, 2.5);
    ctx.save();
    ctx.translate(195, 350);
    ctx.rotate(Math.sin(t * 3) * 0.12);
    icon(ctx, 'sparkle', 0, 0, 40, C.terra);
    ctx.restore();
    text(ctx, 'Procesando con IA…', 195, 420, { font: 'R700', size: 21, align: 'center' });
    const lines = wrapLines(ctx, st.status || '', 'R400', 16, 240);
    lines.forEach((l, i) => text(ctx, l, 195, 452 + i * 21, { font: 'R400', size: 16, color: C.muted, align: 'center' }));
    const by = 452 + lines.length * 21 + 14;
    fillRR(ctx, 120, by, 150, 8, 4, C.hair);
    const ph = (t * 0.9) % 1;
    ctx.save();
    rr(ctx, 120, by, 150, 8, 4);
    ctx.clip();
    fillRR(ctx, 120 - 60 + ph * 210, by, 60, 8, 4, C.terra);
    ctx.restore();
  }, { stroke: C.ink });
}

/** Diálogo simple de carga ("Generando boleta…"). */
export function loadingDialog(ctx, st = {}) {
  const p = st.p ?? 1;
  if (p <= 0) return;
  scrim(ctx, p, 0.45);
  dialogCard(ctx, p, 60, 370, 270, 84, 20, () => {
    const t = st.t || 0;
    ctx.save();
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(104, 412, 16, t * 7, t * 7 + 4.2);
    ctx.stroke();
    ctx.restore();
    text(ctx, st.text || 'Cargando…', 136, 418, { font: 'R500', size: 17 });
  });
}

// =========================================================== REVISAR PRODUCTO
/**
 * st.imgP (0 foto original → 1 foto mejorada por IA), st.fields {name, price, stock, cat, desc},
 * st.ai {name, price, cat, desc} 0..1 destello de "lo llenó la IA", st.focus índice de campo,
 * st.caret, st.pressSave, st.t, st.enter
 */
export function reviewScreen(ctx, st = {}) {
  const en = st.enter || (() => 1);
  const t = st.t || 0;
  appBackground(ctx);
  statusBar(ctx);
  ctx.fillStyle = C.muted;
  for (let i = 0; i < 3; i++) ctx.fillRect(26, 65 + i * 7, 24, 3);
  appIcon(ctx, IMG.appIcon, 195, 70, 48, { shadow: true });
  icon(ctx, 'search', 315, 70, 24, C.muted);
  icon(ctx, 'add', 352, 70, 26, C.muted);
  group(ctx, en(0), () => {
    fillRR(ctx, 24, 112, 342, 714, 24, C.white, SH_CARD);
    text(ctx, 'Revisar producto', 48, 165, { font: 'R700', size: 25 });
    text(ctx, 'Confirma y completa los datos del producto.', 48, 190, { font: 'R400', size: 13, color: C.muted });
    // imagen: foto original → foto de catálogo generada por IA
    fillRR(ctx, 48, 204, 294, 118, 16, C.cream);
    const ip = clamp(st.imgP ?? 1);
    ctx.save();
    rr(ctx, 110, 208, 170, 110, 10);
    ctx.clip();
    // foto original recortada tipo "cover" (sin deformar) en el marco de 170 × 110
    const photo = IMG[st.photo || 'brochaFoto'];
    const sh = photo.width * (110 / 170);
    ctx.drawImage(photo, 0, (photo.height - sh) * 0.5, photo.width, sh, 110, 208, 170, 110);
    if (ip > 0) {
      ctx.save();
      ctx.beginPath();
      const sx = 110 - 60 + ip * 290;
      ctx.moveTo(110, 208); ctx.lineTo(sx, 208); ctx.lineTo(sx - 60, 318); ctx.lineTo(110, 318); ctx.closePath();
      ctx.clip();
      ctx.drawImage(IMG[st.catalog || 'brochaCat'], 110, 208, 170, 110);
      ctx.restore();
      if (ip < 1) {
        const sx2 = 110 - 60 + ip * 290;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(sx2, 208); ctx.lineTo(sx2 - 60, 318); ctx.stroke();
      }
    }
    ctx.restore();
    if (ip > 0.6) {
      ctx.save();
      ctx.globalAlpha *= clamp((ip - 0.6) / 0.3);
      fillRR(ctx, 200, 214, 134, 26, 6, C.terra);
      text(ctx, 'IA · FOTO MEJORADA', 267, 231, { font: 'R700', size: 10, color: C.onTerra, align: 'center' });
      ctx.restore();
    }
    const F = st.fields || {};
    const ai = st.ai || {};
    const fields = [
      ['Nombre del producto', F.name, ai.name],
      ['Precio en soles (S/)', F.price, ai.price],
      ['Stock inicial', F.stock, 0],
      ['Categoría', F.cat, ai.cat],
    ];
    let y = 338;
    fields.forEach(([lab, val, a], i) => {
      text(ctx, lab, 48, y + 14, { font: 'R700', size: 15 });
      const focus = st.focus === i;
      fillRR(ctx, 48, y + 24, 294, 40, 12, a > 0 ? mix(C.white, C.peachIce, Math.sin(Math.PI * clamp(a))) : C.white);
      strokeRR(ctx, 48, y + 24, 294, 40, 12, focus ? C.terra : C.outline, focus ? 2.5 : 2);
      const v = val || '';
      text(ctx, v, 62, y + 49, { font: 'R400', size: 15 });
      if (focus && st.caret && Math.floor(t * 3) % 2 === 0) {
        ctx.fillStyle = C.terra;
        ctx.fillRect(63 + measure(ctx, v, 'R400', 15), y + 33, 2, 22);
      }
      if (a > 0) {
        sparkle(ctx, 324, y + 44, 8 * E.outBack(clamp(a * 2), 2), C.terra, t * 2);
      }
      y += 78;
    });
    text(ctx, 'Descripción corta (opcional)', 48, y + 14, { font: 'R700', size: 15 });
    fillRR(ctx, 48, y + 24, 294, 52, 12, ai.desc > 0 ? mix(C.white, C.peachIce, Math.sin(Math.PI * clamp(ai.desc))) : C.white);
    strokeRR(ctx, 48, y + 24, 294, 52, 12, C.outline, 2);
    const dl = wrapLines(ctx, F.desc || '', 'R400', 14, 262);
    dl.slice(0, 2).forEach((l, i) => text(ctx, l, 62, y + 45 + i * 18, { font: 'R400', size: 14 }));
    if (ai.desc > 0) sparkle(ctx, 324, y + 50, 8 * E.outBack(clamp(ai.desc * 2), 2), C.terra, t * 2);
    y += 92;
    fillRR(ctx, 48, y, 138, 50, 14, C.white, SH_SOFT);
    icon(ctx, 'mic', 80, y + 25, 22, C.ink);
    text(ctx, 'Dictar', 98, y + 31, { font: 'R700', size: 15 });
    const ps = st.pressSave || 0;
    ctx.save();
    ctx.translate(270, y + 25);
    ctx.scale(1 - 0.05 * ps, 1 - 0.05 * ps);
    ctx.translate(-270, -(y + 25));
    fillRR(ctx, 198, y, 144, 50, 14, mix(C.terra, C.terraDeep, ps), SH_SOFT);
    icon(ctx, 'add', 228, y + 25, 22, C.onTerra);
    text(ctx, 'Guardar', 246, y + 31, { font: 'R700', size: 15, color: C.onTerra });
    ctx.restore();
    text(ctx, 'Cancelar', 195, y + 74, { font: 'R700', size: 14, color: C.muted, align: 'center' });
  });
}

// ============================================================ DICTADO DE VENTA
export const DICT_BTN_Y = 256 + 3 * 21 + 4 + 242 + 28;  // centro de los botones (Play / Enviar)
/** Diálogo "Cuéntame tu venta" (openSoldByVoice → openDictationDialog). */
export function dictationDialog(ctx, st = {}) {
  const p = st.p ?? 1;
  const t = st.t || 0;
  scrim(ctx, p, 0.5);
  dialogCard(ctx, p, 16, 168, 358, 520, 26, () => {
    icon(ctx, 'mic', 52, 214, 28, C.terra);
    text(ctx, 'Cuéntame tu venta', 72, 223, { font: 'R700', size: 23 });
    const hint = wrapLines(ctx, 'Habla como siempre. Puedes hacer pausas: el dictado sigue hasta que toques Pausar.', 'R400', 16, 310);
    hint.forEach((l, i) => text(ctx, l, 40, 256 + i * 21, { font: 'R400', size: 16, color: C.muted }));
    const sy = 256 + hint.length * 21 + 4;
    const listening = st.listening || 0;
    fillRR(ctx, 36, sy, 318, 44, 16, C.peachSoft);
    strokeRR(ctx, 36, sy, 318, 44, 16, rgba(C.terra, 0.35), 1.5);
    if (listening > 0.5 && !st.sent) {
      circle(ctx, 60, sy + 22, 6 + Math.sin(t * 8) * 1.5, '#D2453A');
      text(ctx, 'Escuchando…', 76, sy + 28, { font: 'R700', size: 16, color: C.terraDeep });
      const lv = st.level || 0;
      for (let i = 0; i < 9; i++) {
        const h = 6 + 22 * clamp(lv * (0.5 + 0.5 * Math.sin(t * 17 + i * 1.3)));
        fillRR(ctx, 236 + i * 11, sy + 22 - h / 2, 6, h, 3, C.terra);
      }
    } else if (st.sent) {
      text(ctx, 'Enviando…', 56, sy + 28, { font: 'R700', size: 16, color: C.terraDeep });
    } else {
      text(ctx, 'Toca ▶ para empezar', 56, sy + 28, { font: 'R700', size: 16, color: C.terraDeep });
    }
    text(ctx, 'Lo que vas diciendo', 40, sy + 76, { font: 'R700', size: 15, color: C.muted });
    fillRR(ctx, 36, sy + 88, 318, 104, 16, C.cream);
    const tr = st.transcript || '—';
    wrapLines(ctx, tr, 'R400', 17, 290).forEach((l, i) => text(ctx, l, 52, sy + 118 + i * 23, { font: 'R400', size: 17 }));
    text(ctx, BIZ.dictExample, 40, sy + 222, { font: 'R400', size: 15, color: C.muted });
    const by = sy + 242;
    const pp = st.pressPlay || 0;
    ctx.save();
    ctx.translate(111, by + 28);
    ctx.scale(1 - 0.05 * pp, 1 - 0.05 * pp);
    ctx.translate(-111, -(by + 28));
    fillRR(ctx, 36, by, 150, 56, 16, mix(C.terra, C.terraDeep, pp));
    if (listening > 0.5) {
      ctx.fillStyle = C.onTerra;
      ctx.fillRect(72, by + 19, 6, 18); ctx.fillRect(83, by + 19, 6, 18);
      text(ctx, 'Pausar', 99, by + 34, { font: 'R700', size: 17, color: C.onTerra });
    } else {
      ctx.fillStyle = C.onTerra;
      ctx.beginPath(); ctx.moveTo(78, by + 18); ctx.lineTo(94, by + 28); ctx.lineTo(78, by + 38); ctx.closePath(); ctx.fill();
      text(ctx, 'Play', 102, by + 34, { font: 'R700', size: 17, color: C.onTerra });
    }
    ctx.restore();
    fillRR(ctx, 196, by, 56, 56, 16, C.cream);
    ctx.fillStyle = C.ink;
    ctx.fillRect(214, by + 22, 20, 3);
    fillRR(ctx, 216, by + 26, 16, 16, 3, C.ink);
    ctx.fillRect(220, by + 18, 8, 4);
    const ps = st.pressSend || 0;
    ctx.save();
    ctx.translate(308, by + 28);
    ctx.scale(1 - 0.05 * ps, 1 - 0.05 * ps);
    ctx.translate(-308, -(by + 28));
    fillRR(ctx, 262, by, 92, 56, 16, mix(C.peach, C.terraLight, ps));
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(276, by + 20); ctx.lineTo(292, by + 28); ctx.lineTo(276, by + 36); ctx.lineTo(279, by + 28); ctx.closePath(); ctx.fill();
    text(ctx, 'Enviar', 297, by + 34, { font: 'R700', size: 15 });
    ctx.restore();
  });
}

// ===================================================== DIÁLOGOS (AlertDialog)
/**
 * st: p, title, iconFn(cx, cy), lines [{t, bold, color}], buttons ['Cerrar', ...] (apilados a la derecha),
 * press {indice: 0..1}, y (posición superior)
 */
export function alertDialog(ctx, st = {}) {
  const p = st.p ?? 1;
  scrim(ctx, p, 0.5);
  const lines = st.lines || [];
  const btns = st.buttons || [];
  const h = 92 + lines.length * 24 + btns.length * 44 + 18;
  const y0 = st.y ?? (H / 2 - h / 2 - 10);
  dialogCard(ctx, p, 28, y0, 334, h, 28, () => {
    let tx = 52;
    if (st.iconFn) { st.iconFn(66, y0 + 46); tx = 92; }
    text(ctx, st.title || '', tx, y0 + 54, { font: 'R700', size: 20 });
    lines.forEach((l, i) => {
      const lp = l.p == null ? 1 : clamp(l.p);
      if (lp <= 0) return;
      ctx.save();
      ctx.globalAlpha *= lp;
      text(ctx, l.t, 52 + (1 - E.outCubic(lp)) * 10, y0 + 92 + i * 24, { font: l.bold ? 'R700' : 'R400', size: 16, color: l.color || C.ink });
      ctx.restore();
    });
    btns.forEach((b, i) => {
      const by = y0 + 92 + lines.length * 24 + 10 + i * 44;
      const pr = (st.press || {})[i] || 0;
      const w = measure(ctx, b, 'R700', 15) + 28;
      if (pr > 0) fillRR(ctx, 340 - w, by, w, 38, 19, rgba(C.terra, 0.16 * pr));
      text(ctx, b, 340 - w / 2, by + 25, { font: 'R700', size: 15, color: i === btns.length - 1 ? C.terraDeep : C.terra, align: 'center' });
    });
  });
}

// =============================================== RESULTADO DE LA LISTA LEÍDA
/** Diálogo de reportClientList: "Podemos darle", "algo parecido" y botones de carrito. */
export function noteResultDialog(ctx, st = {}) {
  const p = st.p ?? 1;
  scrim(ctx, p, 0.55);
  const rows = st.rows || [];
  const sim = st.similar || [];
  const y0 = 128;
  dialogCard(ctx, p, 18, y0, 354, 600, 26, () => {
    icon(ctx, 'receipt', 50, y0 + 40, 26, C.terra);
    text(ctx, 'Nota leída', 72, y0 + 48, { font: 'R700', size: 21 });
    text(ctx, 'Lista del cliente · revisa los parecidos', 40, y0 + 74, { font: 'R400', size: 13, color: C.muted });
    let y = y0 + 102;
    circle(ctx, 50, y, 11, C.success);
    checkStroke(ctx, 50, y, 15, 1, '#FFFFFF', 3);
    text(ctx, `Podemos darle (${rows.length})`, 70, y + 6, { font: 'R700', size: 16 });
    y += 22;
    rows.forEach((r, i) => {
      const rp = clamp(r.p ?? 1);
      if (rp > 0) {
        ctx.save();
        ctx.globalAlpha *= rp;
        ctx.translate((1 - E.outCubic(rp)) * 30, 0);
        fillRR(ctx, 34, y, 322, 50, 14, i % 2 ? C.white : C.peachIce);
        imageRR(ctx, IMG[r.img], 42, y + 7, 36, 36, 9);
        text(ctx, `${r.qty}`, 94, y + 31, { font: 'R700', size: 16, color: C.terraDeep, align: 'center' });
        text(ctx, r.name, 108, y + 31, { font: 'R500', size: 15 });
        fillRR(ctx, 290, y + 13, 56, 24, 12, C.successSoft);
        text(ctx, `hay ${r.stock}`, 318, y + 30, { font: 'R700', size: 12, color: C.success, align: 'center' });
        ctx.restore();
      }
      y += 56;
    });
    y += 10;
    if (sim.length) {
      const sp = clamp(sim[0].p ?? 1);
      ctx.save();
      ctx.globalAlpha *= sp;
      circle(ctx, 50, y, 11, C.terra);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(50, y, 5.5, 0.3, 5.2); ctx.stroke();
      text(ctx, `Algo parecido (${sim.length})`, 70, y + 6, { font: 'R700', size: 16 });
      y += 22;
      sim.forEach((r) => {
        fillRR(ctx, 34, y, 322, 66, 14, C.peachSoft);
        imageRR(ctx, IMG[r.img], 42, y + 11, 44, 44, 10);
        text(ctx, `Pidió: ${r.qty} ${r.asked}`, 98, y + 27, { font: 'R400', size: 14, color: C.muted });
        text(ctx, `¿Ofrecer ${r.name}? · hay ${r.stock}`, 98, y + 50, { font: 'R700', size: 14, color: C.terraDeep });
        y += 72;
      });
      ctx.restore();
    }
    const bp = clamp(st.buttonsP ?? 1);
    ctx.save();
    ctx.globalAlpha *= bp;
    const by = y0 + 600 - 156;
    const pr = st.pressAdd || 0;
    ctx.save();
    ctx.translate(195, by + 26);
    ctx.scale(1 - 0.04 * pr, 1 - 0.04 * pr);
    ctx.translate(-195, -(by + 26));
    fillRR(ctx, 34, by, 322, 52, 16, mix(C.terra, C.terraDeep, pr), SH_SOFT);
    icon(ctx, 'cart', 92, by + 26, 22, C.onTerra);
    text(ctx, `Añadir al carrito (${rows.length})`, 112, by + 32, { font: 'R700', size: 16, color: C.onTerra });
    ctx.restore();
    fillRR(ctx, 34, by + 62, 322, 44, 16, C.cream);
    text(ctx, `Añadir sugeridas al carrito (${sim.length})`, 195, by + 90, { font: 'R700', size: 14, align: 'center' });
    text(ctx, 'Cerrar', 195, by + 134, { font: 'R700', size: 15, color: C.muted, align: 'center' });
    ctx.restore();
  });
}

// ================================================================ COMPARTIR
/** Hoja de compartir de Android con la boleta en PDF. st.p, st.press (índice de destino) */
export function shareSheet(ctx, st = {}) {
  const p = st.p ?? 1;
  if (p <= 0) return;
  scrim(ctx, p, 0.45);
  const y0 = lerp(H + 20, 452, E.outCubic(clamp(p)));
  ctx.save();
  applyShadow(ctx, { color: 'rgba(0,0,0,0.3)', blur: 28, y: -6 });
  rr(ctx, 0, y0, W, H - y0 + 40, 28);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.restore();
  fillRR(ctx, W / 2 - 22, y0 + 10, 44, 5, 3, C.hair);
  // vista previa del archivo
  fillRR(ctx, 22, y0 + 32, 346, 72, 18, C.cream);
  fillRR(ctx, 36, y0 + 44, 40, 48, 6, '#FFFFFF');
  strokeRR(ctx, 36, y0 + 44, 40, 48, 6, C.hair, 1.5);
  fillRR(ctx, 40, y0 + 70, 32, 14, 3, '#D2453A');
  text(ctx, 'PDF', 56, y0 + 81, { font: 'R700', size: 10, color: '#FFFFFF', align: 'center' });
  for (let i = 0; i < 3; i++) { ctx.fillStyle = C.hair; ctx.fillRect(42, y0 + 50 + i * 5, 26 - i * 6, 2.5); }
  text(ctx, st.file || 'Boleta B001-000125.pdf', 90, y0 + 64, { font: 'R700', size: 15 });
  text(ctx, 'PDF · 1 página', 90, y0 + 86, { font: 'R400', size: 13, color: C.muted });
  text(ctx, 'Compartir con', 24, y0 + 140, { font: 'R700', size: 15, color: C.muted });
  const targets = [
    ['WhatsApp', '#25D366', 'chat'], ['Mensajes', '#3D7BE0', 'chat'], ['Correo', '#D9DDE3', 'mail'], ['Archivos', '#E8B54A', 'file'],
  ];
  targets.forEach(([name, bg, ic], i) => {
    const x = 58 + i * 91;
    const y = y0 + 196;
    const pr = st.press === i ? (st.pressP || 0) : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 - 0.08 * pr, 1 - 0.08 * pr);
    circle(ctx, 0, 0, 30, bg);
    if (ic === 'mail') {
      fillRR(ctx, -16, -11, 32, 22, 4, '#FFFFFF');
      ctx.strokeStyle = '#C9544C'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(0, 2); ctx.lineTo(14, -9); ctx.stroke();
    } else if (ic === 'file') {
      icon(ctx, 'file', 0, 0, 30, '#FFFFFF');
    } else {
      icon(ctx, 'chat', 0, 2, 30, '#FFFFFF');
      if (name === 'WhatsApp') for (let k = -1; k <= 1; k++) circle(ctx, k * 6, 0, 2.2, bg);
    }
    ctx.restore();
    text(ctx, name, x, y + 52, { font: 'R500', size: 13, align: 'center' });
  });
  fillRR(ctx, 22, y0 + 290, 346, 1.5, 1, C.hair);
  [['Copiar', 'file'], ['Imprimir', 'receipt'], ['Guardar', 'inventory']].forEach(([name, ic], i) => {
    const x = 58 + i * 91;
    icon(ctx, ic, x, y0 + 330, 24, C.muted);
    text(ctx, name, x, y0 + 366, { font: 'R500', size: 12, color: C.muted, align: 'center' });
  });
  gestureBar(ctx);
}
