// Pantallas de la app "Manos a la Obra" redibujadas en vectores (390 × 844),
// fieles a los layouts de tools/render_screens.py, con estados animables.
import { C, IMG } from './assets.mjs';
import { clamp, E, lerp, prog, rgba, soles, mix } from './core.mjs';
import { rr, fillRR, strokeRR, text, icon, imageRR, circle, ring, measure, checkStroke, applyShadow, sparkle, appIcon } from './draw.mjs';
import { RUBROS } from './rubros.mjs';

/**
 * Rubro activo de la app dibujada (nombre de la tienda, saludo, categorías…).
 * Por defecto Ferretería, igual que la app. Los storyboards lo cambian con
 * setBiz() / withBiz() para mostrar otros negocios.
 */
export const BIZ = { ...RUBROS.ferreteria };
export function setBiz(r) {
  Object.assign(BIZ, RUBROS.ferreteria, typeof r === 'string' ? RUBROS[r] : r);
}
/** Ejecuta fn con el rubro r y luego restaura el anterior. */
export function withBiz(r, fn) {
  const prev = { ...BIZ };
  setBiz(r);
  try { return fn(); } finally { Object.assign(BIZ, prev); }
}

export const W = 390;
export const H = 844;

const SH_CARD = { color: 'rgba(46,38,34,0.16)', blur: 18, y: 6 };
const SH_SOFT = { color: 'rgba(46,38,34,0.10)', blur: 12, y: 3 };

/** Aplica entrada: desplazamiento vertical + opacidad. Devuelve false si invisible. */
function enter(ctx, p, dy = 26) {
  if (p <= 0.001) return false;
  ctx.globalAlpha *= clamp(p * 1.4);
  ctx.translate(0, dy * (1 - E.outCubic(p)));
  return true;
}
function group(ctx, p, fn, dy) {
  ctx.save();
  if (enter(ctx, p, dy)) fn();
  ctx.restore();
}

export function appBackground(ctx, alpha = 0.15) {
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha *= alpha;
  for (let y = -40; y < H; y += 520) for (let x = -60; x < W; x += 520) ctx.drawImage(IMG.patTerra, x, y);
  ctx.restore();
}

export function statusBar(ctx, color = C.ink) {
  text(ctx, '11:02', 26, 30, { font: 'R700', size: 15, color });
  const x = W - 26;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  rr(ctx, x - 25, 18, 22, 11, 3);
  ctx.stroke();
  ctx.fillRect(x - 2, 21, 2, 5);
  ctx.fillRect(x - 22, 21, 14, 5);
  for (let i = 0; i < 4; i++) {
    const h = 4 + i * 2;
    ctx.fillRect(x - 66 + i * 5, 29 - h, 3, h);
  }
  ctx.beginPath();
  ctx.arc(x - 44, 30, 9, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 44, 30, 4.5, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();
  ctx.restore();
}

export function header(ctx) {
  // logo: ícono real de la app (robot asistente)
  appIcon(ctx, IMG.appIcon, 48, 86, 48, { shadow: true });
  text(ctx, BIZ.name, 82, 84, { font: 'R700', size: 17 });
  text(ctx, BIZ.sub, 82, 104, { font: 'R400', size: 12, color: C.muted });
  ctx.save();
  applyShadow(ctx, SH_SOFT);
  circle(ctx, 344, 86, 22, C.terra);
  ctx.restore();
  icon(ctx, 'person', 344, 86, 24, C.onTerra);
}

export function bottomNav(ctx, active) {
  const y0 = H - 78;
  ctx.fillStyle = C.white;
  ctx.fillRect(0, y0, W, 78);
  ctx.fillStyle = C.hair;
  ctx.fillRect(0, y0, W, 1);
  const items = [['Inicio', 'home'], ['Inventario', 'inventory'], ['Ventas', 'sales']];
  items.forEach(([name, ic], i) => {
    const cx = (W * (i + 0.5)) / 3;
    const on = name === active;
    if (on) fillRR(ctx, cx - 44, y0 + 10, 88, 32, 16, C.peachSoft);
    icon(ctx, ic, cx, y0 + 26, 22, on ? C.terraDeep : '#8C7C72');
    text(ctx, name, cx, y0 + 66, { font: on ? 'R700' : 'R400', size: 13, color: on ? C.terraDeep : '#8C7C72', align: 'center' });
  });
  gestureBar(ctx);
}

export function gestureBar(ctx, color = 'rgba(150,140,133,0.9)') {
  fillRR(ctx, W / 2 - 67, H - 9, 134, 4, 2, color);
}

function chevron(ctx, cx, cy, color) {
  icon(ctx, 'chevron', cx, cy, 28, color);
}

// ------------------------------------------------------------------ INICIO
/**
 * st.enter(i) -> progreso de entrada del bloque i (0..1)
 * st.sales -> valor de "Ventas de hoy"; st.press -> pulsación de "Registrar hablando"
 */
export function homeScreen(ctx, st = {}) {
  const en = st.enter || (() => 1);
  appBackground(ctx);
  statusBar(ctx);
  group(ctx, en(0), () => header(ctx));
  group(ctx, en(1), () => {
    text(ctx, BIZ.greeting, 26, 162, { font: 'R700', size: 26 });
    text(ctx, 'Así va tu negocio hoy', 26, 188, { font: 'R400', size: 15, color: C.muted });
  });
  group(ctx, en(2), () => {
    fillRR(ctx, 28, 206, 334, 186, 20, C.cocoa, SH_CARD);
    text(ctx, 'Ventas de hoy', 52, 245, { font: 'R400', size: 15, color: C.labelDark });
    fillRR(ctx, 296, 226, 44, 28, 14, C.terra);
    text(ctx, 'Hoy', 318, 245, { font: 'R700', size: 13, color: C.onTerra, align: 'center' });
    text(ctx, soles(st.sales ?? 94), 52, 300, { font: 'R700', size: 40, color: C.peach });
    ctx.fillStyle = C.peach;
    ctx.fillRect(52, 320, 286, 2);
    const cols = [['Ventas', String(st.count ?? 3), C.onCocoa], ['Unidades', String(st.units ?? 156), C.onCocoa], ['Esta semana', soles(st.week ?? 206.5), C.peach]];
    cols.forEach(([l, v, c], i) => {
      text(ctx, l, 52 + i * 100, 345, { font: 'R400', size: 13, color: C.labelDark });
      text(ctx, v, 52 + i * 100, 370, { font: 'R700', size: 17, color: c });
    });
  });
  group(ctx, en(3), () => text(ctx, 'Atajos', 26, 434, { font: 'R700', size: 20 }));
  group(ctx, en(4), () => {
    const press = st.press || 0;
    ctx.save();
    ctx.translate(195, 497);
    ctx.scale(1 - 0.04 * press, 1 - 0.04 * press);
    ctx.translate(-195, -497);
    fillRR(ctx, 28, 450, 334, 94, 20, mix(C.terra, C.terraDeep, press), SH_CARD);
    circle(ctx, 72, 497, 26, C.cocoa);
    icon(ctx, 'mic', 72, 497, 26, C.peach);
    text(ctx, 'Registrar hablando', 112, 486, { font: 'R700', size: 17, color: C.onTerra });
    text(ctx, 'Anota una venta sin usar', 112, 508, { font: 'R400', size: 13, color: C.onTerra });
    text(ctx, 'el teclado', 112, 526, { font: 'R400', size: 13, color: C.onTerra });
    chevron(ctx, 336, 497, C.onTerra);
    ctx.restore();
  });
  group(ctx, en(5), () => {
    const pn = st.pressNotes || 0;
    ctx.translate(195, 607);
    ctx.scale(1 - 0.04 * pn, 1 - 0.04 * pn);
    ctx.translate(-195, -607);
    fillRR(ctx, 28, 560, 334, 94, 20, mix(C.cocoa, C.cocoaDark, pn), SH_CARD);
    circle(ctx, 72, 607, 26, C.terra);
    icon(ctx, 'camera', 72, 607, 24, C.ink);
    text(ctx, 'Leer notas o listas', 112, 596, { font: 'R700', size: 17, color: C.onCocoa });
    text(ctx, 'Usa una foto para cargar', 112, 618, { font: 'R400', size: 13, color: C.labelDark });
    text(ctx, 'los productos', 112, 636, { font: 'R400', size: 13, color: C.labelDark });
    chevron(ctx, 336, 607, C.peach);
  });
  group(ctx, en(6), () => {
    text(ctx, 'Acceso rápido', 26, 698, { font: 'R700', size: 20 });
    fillRR(ctx, 28, 712, 160, 74, 16, C.white, SH_CARD);
    icon(ctx, 'inventory', 60, 749, 24, C.ink);
    text(ctx, 'Inventario', 82, 755, { font: 'R700', size: 15 });
    fillRR(ctx, 202, 712, 160, 74, 16, C.terra, SH_CARD);
    icon(ctx, 'sales', 232, 749, 24, C.onTerra);
    text(ctx, 'Mis ventas', 254, 755, { font: 'R700', size: 15, color: C.onTerra });
  });
  bottomNav(ctx, st.nav || 'Inicio');
}

// ------------------------------------------------------------- VENTA POR VOZ
/**
 * st: listen (0..1 intensidad de escucha), level(t) nivel de voz, t (tiempo),
 *     transcript (texto visible), items [{img,name,qty,unit,p}], total, totalP,
 *     done (0..1), enter(i)
 */
export function voiceScreen(ctx, st = {}) {
  const en = st.enter || (() => 1);
  const t = st.t || 0;
  appBackground(ctx, 0.12);
  statusBar(ctx);
  group(ctx, en(0), () => {
    icon(ctx, 'back', 34, 82, 26, C.ink);
    text(ctx, 'Registrar hablando', 64, 80, { font: 'R700', size: 18 });
    text(ctx, 'Nueva venta por voz', 64, 100, { font: 'R400', size: 12, color: C.muted });
  });

  // Tarjeta del micrófono
  group(ctx, en(1), () => {
    fillRR(ctx, 20, 120, 350, 300, 28, C.white, SH_CARD);
    const cx = 195, cy = 226;
    const lvl = st.level || 0;
    const listen = st.listen || 0;
    // anillos pulsantes
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.9 + k / 3) % 1);
      const r = 54 + ph * 70;
      ring(ctx, cx, cy, r, rgba(C.terra, (1 - ph) * 0.35 * listen), 3);
    }
    circle(ctx, cx, cy, 54 + lvl * 16 * listen, rgba(C.peach, 0.35 * listen));
    const done = st.done || 0;
    const g = ctx.createLinearGradient(cx, cy - 50, cx, cy + 50);
    g.addColorStop(0, mix(C.terraLight, C.success, done));
    g.addColorStop(1, mix(C.terraDeep, '#0F5E37', done));
    ctx.save();
    applyShadow(ctx, { color: 'rgba(164,74,42,0.45)', blur: 22, y: 8 });
    circle(ctx, cx, cy, 50, g);
    ctx.restore();
    if (done < 0.5) icon(ctx, 'mic', cx, cy, 46, C.onTerra, 1 - done * 2);
    else checkStroke(ctx, cx, cy, 52, E.outCubic((done - 0.5) * 2), C.onTerra, 7);
    const label = done > 0.5 ? '¡Venta lista!' : listen > 0.05 ? 'Te escucho…' : 'Toca y habla';
    text(ctx, label, cx, 318, { font: 'R500', size: 16, color: done > 0.5 ? C.success : C.muted, align: 'center' });
    // Barras de onda de voz
    const n = 27;
    for (let i = 0; i < n; i++) {
      const x = 62 + i * 10.2;
      const f = Math.sin(i * 1.7 + t * 9) * 0.5 + Math.sin(i * 0.63 - t * 6.3) * 0.5;
      const env = Math.exp(-Math.pow((i - n / 2) / (n * 0.34), 2));
      const h = 5 + (12 + 40 * Math.abs(f)) * env * lvl * listen;
      fillRR(ctx, x - 2.5, 370 - h / 2, 5, h, 2.5, i % 2 ? C.terra : C.peach);
    }
  });

  // Transcripción
  if (st.transcript != null) {
    group(ctx, en(2), () => {
      fillRR(ctx, 20, 436, 350, 88, 20, C.peachSoft);
      text(ctx, 'Dijiste:', 38, 458, { font: 'R500', size: 12, color: C.muted });
      const lines = splitLines(ctx, st.transcript, 'R500', 16, 310);
      lines.forEach((l, i) => text(ctx, l, 38, 482 + i * 22, { font: 'R500', size: 16 }));
      if (st.caret) {
        const last = lines[lines.length - 1] || '';
        const w = measure(ctx, last, 'R500', 16);
        if (Math.floor(t * 3) % 2 === 0) {
          ctx.fillStyle = C.terra;
          ctx.fillRect(39 + w, 468 + (lines.length - 1) * 22, 2, 18);
        }
      }
    });
  }

  // Ítems reconocidos
  (st.items || []).forEach((it, i) => {
    const p = it.p ?? 1;
    if (p <= 0) return;
    const y = 540 + i * 70;
    ctx.save();
    ctx.globalAlpha *= clamp(p * 1.5);
    ctx.translate((1 - E.outBack(p, 1.2)) * 120, 0);
    fillRR(ctx, 20, y, 350, 62, 16, C.white, SH_SOFT);
    imageRR(ctx, IMG[it.img], 30, y + 9, 44, 44, 10);
    text(ctx, it.name, 86, y + 27, { font: 'R700', size: 15 });
    text(ctx, `${it.qty} × ${soles(it.unit)}`, 86, y + 47, { font: 'R400', size: 13, color: C.muted });
    text(ctx, soles(it.qty * it.unit), 356, y + 37, { font: 'R700', size: 16, align: 'right' });
    ctx.restore();
  });

  // Total
  group(ctx, st.totalP ?? 0, () => {
    fillRR(ctx, 20, 700, 350, 100, 22, C.cocoa, SH_CARD);
    text(ctx, 'Total', 40, 730, { font: 'R400', size: 14, color: C.labelDark });
    text(ctx, soles(st.total || 0), 40, 776, { font: 'R700', size: 34, color: C.peach });
    fillRR(ctx, 250, 726, 104, 48, 24, C.terra);
    text(ctx, 'Cobrar', 302, 757, { font: 'R700', size: 17, color: C.onTerra, align: 'center' });
  }, 40);
  gestureBar(ctx);
}

function splitLines(ctx, str, font, size, maxW) {
  const words = str.split(' ');
  const lines = [];
  let cur = '';
  ctx.save();
  ctx.font = `${size}px ${font}`;
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  lines.push(cur);
  ctx.restore();
  return lines;
}

// ------------------------------------------------------------------ CÁMARA
/**
 * st.preview(ctx) dibuja lo que "ve" la cámara (coords de app).
 * st.brackets (0..1), st.flash (0..1), st.shutter (0..1 pulsación),
 * st.chip (0..1 "Leyendo con IA"), st.overlay(ctx), st.sheet (0..1), st.rows [{img,name,qty,p}]
 */
export function cameraScreen(ctx, st = {}) {
  ctx.fillStyle = '#120E0C';
  ctx.fillRect(0, 0, W, H);
  // Visor
  ctx.save();
  rr(ctx, 14, 118, 362, 566, 26);
  ctx.clip();
  ctx.fillStyle = '#2A221E';
  ctx.fillRect(14, 118, 362, 566);
  if (st.preview) st.preview(ctx);
  // viñeta del visor
  const vg = ctx.createRadialGradient(195, 400, 120, 195, 400, 420);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vg;
  ctx.fillRect(14, 118, 362, 566);
  if (st.overlay) st.overlay(ctx);
  if (st.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${st.flash})`;
    ctx.fillRect(14, 118, 362, 566);
  }
  ctx.restore();

  statusBar(ctx, '#F6EDE7');
  icon(ctx, 'close', 34, 82, 26, '#F6EDE7');
  text(ctx, 'Leer notas o listas', 64, 80, { font: 'R700', size: 17, color: '#F6EDE7' });
  text(ctx, 'Apunta a la lista escrita a mano', 64, 100, { font: 'R400', size: 12, color: C.labelDark });

  // Esquinas del visor
  const b = st.brackets ?? 1;
  if (b > 0) {
    const k = 1 + (1 - E.outBack(b, 2)) * 0.18;
    const x0 = 195 - 150 * k, x1 = 195 + 150 * k, y0 = 400 - 230 * k, y1 = 400 + 230 * k;
    ctx.save();
    ctx.globalAlpha *= clamp(b * 2);
    ctx.strokeStyle = st.bracketColor || '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const a = 34;
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x, y + a * sy);
      ctx.lineTo(x, y + 10 * sy);
      ctx.quadraticCurveTo(x, y, x + 10 * sx, y);
      ctx.lineTo(x + a * sx, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Chip "Leyendo con IA"
  const chip = st.chip || 0;
  if (chip > 0) {
    ctx.save();
    ctx.globalAlpha *= clamp(chip * 2);
    const s = E.outBack(clamp(chip), 2);
    ctx.translate(195, 146);
    ctx.scale(s, s);
    fillRR(ctx, -92, -18, 184, 36, 18, C.white, SH_SOFT);
    icon(ctx, 'sparkle', -66, 0, 20, C.terra);
    text(ctx, st.chipText || 'Leyendo con IA…', 10, 6, { font: 'R700', size: 14, color: C.terraDeep, align: 'center' });
    ctx.restore();
  }

  // Controles inferiores
  const sp = st.shutter || 0;
  ring(ctx, 195, 760, 36, '#FFFFFF', 5);
  circle(ctx, 195, 760, 28 - sp * 6, sp > 0 ? mix('#FFFFFF', C.peach, sp) : '#FFFFFF');
  imageRR(ctx, IMG[st.thumbImg || 'paint'], 52, 740, 40, 40, 10);
  strokeRR(ctx, 52, 740, 40, 40, 10, 'rgba(255,255,255,0.7)', 2);
  icon(ctx, 'camera', 338, 760, 30, '#F6EDE7', 0.85);

  // Hoja de resultados
  const sh = st.sheet || 0;
  if (sh > 0) {
    const y0 = lerp(H + 20, 372, E.outCubic(sh));
    ctx.save();
    applyShadow(ctx, { color: 'rgba(0,0,0,0.35)', blur: 30, y: -6 });
    rr(ctx, 0, y0, W, H - y0 + 40, 28);
    ctx.fillStyle = C.white;
    ctx.fill();
    ctx.restore();
    fillRR(ctx, W / 2 - 22, y0 + 10, 44, 5, 3, C.hair);
    text(ctx, `${(st.rows || []).length} productos detectados`, 24, y0 + 48, { font: 'R700', size: 19 });
    text(ctx, 'Comparados con tu inventario', 24, y0 + 70, { font: 'R400', size: 13, color: C.muted });
    icon(ctx, 'sparkle', 356, y0 + 42, 22, C.terra);
    (st.rows || []).forEach((r, i) => {
      const p = r.p ?? 1;
      if (p <= 0) return;
      const y = y0 + 88 + i * 62;
      ctx.save();
      ctx.globalAlpha *= clamp(p * 1.6);
      ctx.translate(0, (1 - E.outCubic(p)) * 30);
      fillRR(ctx, 16, y, 358, 54, 16, i % 2 ? C.white : C.peachIce);
      imageRR(ctx, IMG[r.img], 26, y + 6, 42, 42, 10);
      fillRR(ctx, 78, y + 15, 30, 24, 12, C.terra);
      text(ctx, String(r.qty), 93, y + 32, { font: 'R700', size: 14, color: C.onTerra, align: 'center' });
      text(ctx, r.name, 118, y + 33, { font: 'R700', size: 15 });
      circle(ctx, 350, y + 27, 13, C.success);
      checkStroke(ctx, 350, y + 27, 20, clamp((p - 0.4) / 0.6), '#FFFFFF', 3.5);
      ctx.restore();
    });
    const by = y0 + 88 + 4 * 62 + 10;
    if (by < H - 40) {
      fillRR(ctx, 24, by, 342, 50, 25, C.terra);
      text(ctx, 'Agregar a la venta', 195, by + 32, { font: 'R700', size: 16, color: C.onTerra, align: 'center' });
    }
  }
  gestureBar(ctx, 'rgba(230,220,214,0.8)');
}

// -------------------------------------------------------------------- COBRO
const METHODS = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];
/**
 * st: under(ctx) pantalla de fondo, sheet (0..1), sel {name: 0..1}, received (texto),
 *     change (0..1 visibilidad del vuelto), press (0..1), paid (0..1)
 */
export function cobroScreen(ctx, st = {}) {
  if (st.under) st.under(ctx);
  const sh = st.sheet ?? 1;
  ctx.fillStyle = `rgba(46,38,34,${0.5 * sh})`;
  ctx.fillRect(0, 0, W, H);
  if (sh <= 0) return;
  const y0 = lerp(H + 30, 300, E.outCubic(sh));
  ctx.save();
  applyShadow(ctx, { color: 'rgba(0,0,0,0.3)', blur: 30, y: -6 });
  rr(ctx, 0, y0, W, H - y0 + 40, 28);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.restore();
  fillRR(ctx, W / 2 - 22, y0 + 10, 44, 5, 3, C.hair);
  icon(ctx, 'card', 38, y0 + 44, 28, C.terra);
  text(ctx, 'Cobrar venta', 60, y0 + 53, { font: 'R700', size: 22 });
  text(ctx, `${st.count ?? 5} productos  ·  ${BIZ.name}`, 24, y0 + 80, { font: 'R400', size: 14, color: C.muted });
  fillRR(ctx, 24, y0 + 96, 342, 58, 16, C.peachSoft);
  text(ctx, 'Total a cobrar:', 40, y0 + 131, { font: 'R700', size: 16 });
  text(ctx, soles(st.total ?? 95.5), 350, y0 + 133, { font: 'R700', size: 23, color: C.terraDeep, align: 'right' });
  text(ctx, 'Método de pago', 24, y0 + 186, { font: 'R700', size: 15 });
  let x = 24;
  const sel = st.sel || {};
  for (const m of METHODS) {
    const w = measure(ctx, m, 'R500', 14) + 32;
    const s = sel[m] || 0;
    ctx.save();
    const k = 1 + 0.08 * Math.sin(Math.PI * clamp(s * 1.6));
    ctx.translate(x + w / 2, y0 + 220);
    ctx.scale(k, k);
    fillRR(ctx, -w / 2, -20, w, 40, 20, mix(C.white, C.terra, s));
    if (s < 0.5) strokeRR(ctx, -w / 2, -20, w, 40, 20, C.hair, 1.5);
    text(ctx, m, 0, 5, { font: s > 0.5 ? 'R700' : 'R500', size: 14, color: s > 0.5 ? C.onTerra : C.ink, align: 'center' });
    ctx.restore();
    x += w + 8;
  }
  // Efectivo: monto recibido y vuelto
  const cp = st.cash ?? 0;
  group(ctx, cp, () => {
    fillRR(ctx, 24, y0 + 256, 342, 132, 18, C.white);
    strokeRR(ctx, 24, y0 + 256, 342, 132, 18, C.hair, 1.5);
    text(ctx, 'Monto recibido', 40, y0 + 284, { font: 'R700', size: 15 });
    strokeRR(ctx, 40, y0 + 296, 310, 44, 12, C.outline, 1.5);
    text(ctx, st.received || '', 54, y0 + 325, { font: 'R500', size: 18 });
    const cg = st.change || 0;
    text(ctx, 'Vuelto:', 40, y0 + 370, { font: 'R700', size: 16, alpha: clamp(cg * 2) });
    ctx.save();
    const s = E.outBack(clamp(cg), 2.2);
    ctx.translate(350, y0 + 364);
    ctx.scale(s, s);
    text(ctx, soles(st.changeValue ?? 4.5), 0, 8, { font: 'R700', size: 22, color: C.success, align: 'right' });
    ctx.restore();
  }, 16);
  // Botón confirmar
  const pr = st.press || 0;
  ctx.save();
  ctx.translate(195, y0 + 432);
  ctx.scale(1 - 0.04 * pr, 1 - 0.04 * pr);
  fillRR(ctx, -171, -27, 342, 54, 27, mix(C.terra, C.terraDeep, pr), { color: 'rgba(164,74,42,0.35)', blur: 16, y: 6 });
  const paid = st.paid || 0;
  if (paid > 0.5) {
    checkStroke(ctx, -70, 0, 26, E.outCubic((paid - 0.5) * 2), C.onTerra, 4);
    text(ctx, 'Pago registrado', 14, 6, { font: 'R700', size: 17, color: C.onTerra, align: 'center' });
  } else text(ctx, 'Confirmar pago', 0, 6, { font: 'R700', size: 17, color: C.onTerra, align: 'center' });
  ctx.restore();
}

// ------------------------------------------------------------------- VENTAS
/** st: enter(i), today (valor), count, week, newRow (0..1), day (0..1 selección Hoy) */
export function salesScreen(ctx, st = {}) {
  const en = st.enter || (() => 1);
  appBackground(ctx);
  statusBar(ctx);
  header(ctx);
  group(ctx, en(0), () => {
    text(ctx, 'Tus ventas', 26, 158, { font: 'R700', size: 30 });
    text(ctx, 'Hoy y tu última semana', 26, 184, { font: 'R400', size: 15, color: C.muted });
  });
  group(ctx, en(1), () => {
    fillRR(ctx, 24, 200, 342, 130, 22, C.cocoa, SH_CARD);
    text(ctx, 'Ingresos de hoy', 195, 236, { font: 'R400', size: 15, color: C.labelDark, align: 'center' });
    text(ctx, soles(st.today ?? 94), 195, 290, { font: 'R700', size: 42, color: C.peach, align: 'center' });
    text(ctx, `${st.count ?? 3} ventas · Semana ${soles(st.week ?? 206.5)}`, 195, 316, { font: 'R400', size: 14, color: C.mutedDark, align: 'center' });
  });
  group(ctx, en(2), () => text(ctx, 'Elige un día', 26, 372, { font: 'R700', size: 20 }));
  const days = [['Mié 7', 0], ['Jue 8', 18], ['Vie 9', 9.5], ['Sáb 10', st.today ?? 94]];
  days.forEach(([d, v], i) => {
    group(ctx, en(3 + i * 0.5), () => {
      const x = 16 + i * 94;
      const on = i === 3;
      fillRR(ctx, x, 388, 86, 96, 18, on ? C.cocoa : C.white, SH_SOFT);
      text(ctx, d, x + 43, 420, { font: 'R700', size: 16, color: on ? C.peach : C.ink, align: 'center' });
      text(ctx, soles(v), x + 43, 446, { font: 'R400', size: 12.5, color: on ? C.onCocoa : C.ink, align: 'center' });
      if (on) {
        fillRR(ctx, x + 23, 456, 40, 20, 10, C.terra);
        text(ctx, 'Hoy', x + 43, 471, { font: 'R700', size: 12, color: C.onTerra, align: 'center' });
      }
    });
  });
  group(ctx, en(5), () => {
    text(ctx, 'Comparte tu reporte', 26, 530, { font: 'R700', size: 20 });
    fillRR(ctx, 24, 546, 166, 52, 18, C.terra, SH_SOFT);
    icon(ctx, 'share', 62, 572, 22, C.onTerra);
    text(ctx, 'Compartir', 120, 578, { font: 'R700', size: 16, color: C.onTerra, align: 'center' });
    fillRR(ctx, 202, 546, 164, 52, 18, C.white, SH_SOFT);
    icon(ctx, 'file', 232, 572, 22, C.terra);
    text(ctx, 'Exportar PDF', 296, 578, { font: 'R700', size: 16, align: 'center' });
  });
  group(ctx, en(6), () => {
    text(ctx, 'Movimientos recientes', 26, 636, { font: 'R700', size: 20 });
    const rows = [
      [st.rowName || 'Martillos y clavos', st.rowMeta || '11:02 a. m. · 5 productos · Efectivo', st.rowValue ?? 95.5, st.newRow ?? 1],
      [...BIZ.salesRow2, 1],
    ];
    let y = 652;
    rows.forEach(([n, m, v, p]) => {
      if (p <= 0) return;
      const hh = 62 * E.outCubic(clamp(p * 1.3));
      ctx.save();
      ctx.globalAlpha *= clamp(p * 1.5);
      ctx.translate(0, y);
      ctx.translate((1 - E.outCubic(p)) * -60, 0);
      fillRR(ctx, 24, 0, 342, 58, 18, C.white, SH_SOFT);
      fillRR(ctx, 38, 13, 32, 32, 9, C.terra);
      icon(ctx, 'receipt', 54, 29, 20, C.onTerra);
      text(ctx, n, 84, 25, { font: 'R700', size: 15 });
      text(ctx, m, 84, 45, { font: 'R400', size: 11.5, color: C.muted });
      text(ctx, soles(v), 352, 35, { font: 'R700', size: 15, align: 'right' });
      ctx.restore();
      y += hh + 8;
    });
  });
  bottomNav(ctx, 'Ventas');
}
