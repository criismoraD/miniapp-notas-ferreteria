// Serie «CEA EXPLICA» (GROUP CEA · Tesis 2): sistema visual propio, distinto de la primera serie.
//  · Paleta de las indicaciones de producción: azul marino #0B2E59, dorado #C89B3C y blanco; solo Montserrat.
//  · Fondo azul con un patrón distinto por video (cuadrícula, puntos, diagonales, casillas, hexágonos) que se
//    desliza lento, brillos difusos y viñeta.
//  · Barra superior: progreso del video, marca GROUP CEA y sello «CEA EXPLICA».
//  · Títulos editoriales alineados a la izquierda (antetítulo dorado + título blanco).
//  · Subtítulos sincronizados con la voz (palabra actual en dorado).
//  · Transición: barrido diagonal azul con filos dorados (el cambio de escena ocurre debajo).
//  · Cierre: panel blanco con el logo oficial y la llamada (síguenos y guarda / síguenos para más videos /
//    comenta TESIS) + WhatsApp y web.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, E, lerp, prog, spring, rgba, TAU } from '../core.mjs';
import { rr, checkStroke } from '../draw.mjs';
import { LOGO, drawLogo } from './brand.mjs';
import { ICONS } from './academic.mjs';
import { WHATSAPP, WEB, globe } from './cierre.mjs';

export const W = 1080, H = 1920;
export const EX = {
  navy: '#0B2E59', navyDeep: '#08254A', navyDark: '#041631', navyMid: '#123F78', navyLight: '#2C64B0',
  navySoft: '#E3EAF5', gold: '#C89B3C', goldDeep: '#A87C26', goldLight: '#DDB45C', goldBright: '#F0CF7A',
  goldPale: '#F7EBCD', white: '#FFFFFF', ink: '#0B2E59', muted: '#5E6E88', line: '#D5DDEA', lineSoft: '#EDF1F7',
  red: '#D6453A', green: '#2FA866', blue2: '#8DB8FF',
};

export function gold(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#B4852C');
  g.addColorStop(0.5, '#E6C26C');
  g.addColorStop(1, '#C89B3C');
  return g;
}
export const goldH = (ctx, x0, x1) => gold(ctx, x0, 0, x1, 0);

// ------------------------------------------------------------------ utilidades de dibujo
export function txt(ctx, s, x, y, { size = 30, font = 'M700', color = EX.ink, align = 'center', base = 'alphabetic', ls = 0 } = {}) {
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

/** Parte un texto en líneas de ancho máximo. */
export function wrap(ctx, s, size, font, maxW) {
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const tryS = cur ? `${cur} ${w}` : w;
    if (cur && txtW(ctx, tryS, size, font) > maxW) { lines.push(cur); cur = w; } else cur = tryS;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function box(ctx, x, y, w, h, { r = 22, fill = '#FFFFFF', stroke = null, lw = 3, shadow = 0.32, stripe = null } = {}) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = `rgba(2,10,28,${shadow})`;
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
  }
  rr(ctx, x - w / 2, y - h / 2, w, h, r);
  ctx.fillStyle = typeof fill === 'function' ? fill(x - w / 2, x + w / 2) : fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (stripe) {
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.clip();
    ctx.fillStyle = typeof stripe === 'function' ? stripe(x - w / 2, x - w / 2 + 12) : stripe;
    ctx.fillRect(x - w / 2, y - h / 2, 12, h);
    ctx.restore();
  }
  if (stroke) {
    rr(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.strokeStyle = typeof stroke === 'function' ? stroke(x - w / 2, x + w / 2) : stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

/** Escala con resorte alrededor de (x, y); devuelve false si aún no aparece. Usar dentro de save/restore. */
export function popAt(ctx, x, y, k, from = 0.6) {
  if (k <= 0.001) return false;
  ctx.translate(x, y);
  const s = lerp(from, 1, k);
  ctx.scale(s, s);
  ctx.translate(-x, -y);
  ctx.globalAlpha *= clamp(k * 2.5);
  return true;
}

export function check(ctx, x, y, r, p, color = EX.green) {
  if (p <= 0) return;
  const k = spring(p * 0.6, 3, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  checkStroke(ctx, 0, 0, r * 1.15, clamp(p * 1.6 - 0.2), '#FFFFFF', r * 0.26);
  ctx.restore();
}

/** Ícono de línea (ICONS) dentro de un círculo azul con aro dorado. */
export function badge(ctx, name, x, y, r, { k = 1, alpha = 1, fill = EX.navyMid, ring = true, color = '#FFFFFF' } = {}) {
  if (k <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (ring) {
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.strokeStyle = gold(ctx, -r, -r, r, r);
    ctx.stroke();
  }
  if (ICONS[name]) ICONS[name](ctx, r * 1.15, color);
  ctx.restore();
}

/** Píldora con texto (y número o ícono opcional a la izquierda). */
export function chip(ctx, x, y, label, { size = 26, font = 'M800', bg = '#FFFFFF', fg = EX.ink, k = 1, h = 58, num = null, icon = null, iconBg = null, iconColor = '#FFFFFF', align = 'center', shadow = 0.28 } = {}) {
  if (k <= 0.001) return 0;
  const lead = num != null || icon ? h - 8 : 0;
  const w = txtW(ctx, label, size, font) + size * 1.3 + lead;
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  ctx.save();
  ctx.translate(x0 + w / 2, y);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  if (shadow) {
    ctx.shadowColor = `rgba(2,10,28,${shadow})`;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
  }
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = typeof bg === 'function' ? bg(-w / 2, w / 2) : bg;
  ctx.fill();
  ctx.restore();
  if (lead) {
    const cx = -w / 2 + h / 2;
    ctx.beginPath(); ctx.arc(cx, 0, h / 2 - 7, 0, TAU);
    ctx.fillStyle = iconBg ? (typeof iconBg === 'function' ? iconBg(cx - h / 2, cx + h / 2) : iconBg) : goldH(ctx, cx - h / 2, cx + h / 2);
    ctx.fill();
    if (num != null) txt(ctx, String(num), cx, size * 0.34, { size: size * 0.86, font: 'M900', color: EX.navyDark });
    else if (ICONS[icon]) {
      ctx.save();
      ctx.translate(cx, 0);
      ICONS[icon](ctx, (h / 2 - 7) * 1.15, iconColor);
      ctx.restore();
    }
  }
  txt(ctx, label, -w / 2 + lead + size * 0.65, size * 0.35, { size, font, color: fg, align: 'left' });
  ctx.restore();
  return w;
}

/** Signo de interrogación grande dentro de un círculo dorado. */
export function qBadge(ctx, x, y, r, { k = 1, rot = 0 } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(200,155,60,0.6)';
  ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = gold(ctx, -r, -r, r, r);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  txt(ctx, '?', 0, r * 0.36, { size: r * 1.12, font: 'M900', color: EX.navyDark });
  ctx.restore();
}

/** Lupa dorada. */
export function magnifier(ctx, x, y, r, { s = 1, rot = 0, alpha = 1 } = {}) {
  if (s <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.strokeStyle = EX.navyDark;
  ctx.lineWidth = r * 0.36;
  ctx.beginPath(); ctx.moveTo(r * 0.78, r * 0.78); ctx.lineTo(r * 1.6, r * 1.6); ctx.stroke();
  ctx.strokeStyle = gold(ctx, r * 0.7, r * 0.7, r * 1.7, r * 1.7);
  ctx.lineWidth = r * 0.24;
  ctx.beginPath(); ctx.moveTo(r * 0.86, r * 0.86); ctx.lineTo(r * 1.54, r * 1.54); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = 'rgba(214,232,255,0.2)';
  ctx.fill();
  ctx.lineWidth = r * 0.2;
  ctx.strokeStyle = gold(ctx, -r, -r, r, r);
  ctx.stroke();
  ctx.lineWidth = r * 0.07;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.68, -2.5, -1.6); ctx.stroke();
  ctx.restore();
}

/** Cronómetro: aro azul, arco de tiempo, aguja. */
export function stopwatch(ctx, x, y, r, { k = 1, angle = 0, arc = 1, label = '', arcColor = EX.goldLight } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = gold(ctx, -r * 0.2, 0, r * 0.2, 0);
  rr(ctx, -r * 0.16, -r * 1.3, r * 0.32, r * 0.22, r * 0.06);
  ctx.fill();
  ctx.fillRect(-r * 0.07, -r * 1.12, r * 0.14, r * 0.16);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = EX.navyMid;
  ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.09;
  ctx.strokeStyle = arcColor;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.92, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(arc));
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = EX.ink;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.lineWidth = i % 3 === 0 ? r * 0.05 : r * 0.025;
    const r0 = i % 3 === 0 ? r * 0.64 : r * 0.7;
    ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); ctx.lineTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.stroke();
  }
  if (label) txt(ctx, label, 0, r * 0.42, { size: r * 0.22, font: 'M800', color: EX.ink });
  ctx.save();
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  ctx.strokeStyle = EX.red;
  ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.moveTo(0, r * 0.14); ctx.lineTo(0, -r * 0.66); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU);
  ctx.fillStyle = EX.gold;
  ctx.fill();
  ctx.restore();
}

/** Barras verticales (p 0..1 crecen escalonadas). */
export function bars(ctx, x, y, w, h, values, p, { labels = null, hl = -1, max = null, unit = ' %', size = 22, color = EX.navyLight } = {}) {
  const n = values.length;
  const m = max || Math.max(...values);
  const bw = Math.min(90, (w / n) * 0.62);
  ctx.save();
  ctx.strokeStyle = EX.line;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  values.forEach((v, i) => {
    const bx = x - w / 2 + (w / n) * (i + 0.5);
    const q = E.outCubic(clamp((p - i * 0.12) / 0.7));
    const bh = h * (v / m) * q;
    if (bh < 1) return;
    rr(ctx, bx - bw / 2, y - bh, bw, bh, 8);
    ctx.fillStyle = i === hl ? gold(ctx, bx, y - bh, bx, y) : color;
    ctx.fill();
    if (q > 0.6) txt(ctx, `${v}${unit}`, bx, y - bh - 10, { size, font: 'M800', color: i === hl ? EX.goldDeep : EX.ink });
    if (labels) txt(ctx, labels[i], bx, y + size + 8, { size: size - 2, font: 'M700', color: EX.muted });
  });
  ctx.restore();
}

/** Línea con flecha de (x0,y0) a (x1,y1) que se dibuja con p. */
export function link(ctx, x0, y0, x1, y1, p, { color = EX.goldLight, lw = 6, head = 18, dash = null, bend = 0 } = {}) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2 + (y1 - y0) * bend, my = (y0 + y1) / 2 - (x1 - x0) * bend;
  const pt = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const [px, py] = pt((i / N) * p);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  if (head && p > 0.15) {
    const [ax, ay] = pt(p), [bx, by] = pt(Math.max(0, p - 0.04));
    const a = Math.atan2(ay - by, ax - bx);
    ctx.beginPath();
    ctx.moveTo(ax + Math.cos(a) * head * 0.5, ay + Math.sin(a) * head * 0.5);
    ctx.lineTo(ax + Math.cos(a + 2.5) * head, ay + Math.sin(a + 2.5) * head);
    ctx.lineTo(ax + Math.cos(a - 2.5) * head, ay + Math.sin(a - 2.5) * head);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Punto dorado luminoso. */
export function spark(ctx, x, y, r = 9, a = 1) {
  if (a <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, a);
  ctx.shadowColor = EX.goldBright;
  ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = '#FFE7A3';
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ fondo con patrones
const tiles = {};
function tile(kind) {
  if (tiles[kind]) return tiles[kind];
  const s = 240;
  const c = createCanvas(s, s);
  const x = c.getContext('2d');
  if (kind === 'grid') {            // papel cuadriculado
    x.strokeStyle = 'rgba(255,255,255,0.05)';
    x.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      x.beginPath(); x.moveTo(i * 60 + 0.5, 0); x.lineTo(i * 60 + 0.5, s); x.stroke();
      x.beginPath(); x.moveTo(0, i * 60 + 0.5); x.lineTo(s, i * 60 + 0.5); x.stroke();
    }
    x.strokeStyle = 'rgba(255,255,255,0.1)';
    x.lineWidth = 2;
    x.beginPath(); x.moveTo(1, 0); x.lineTo(1, s); x.moveTo(0, 1); x.lineTo(s, 1); x.stroke();
  } else if (kind === 'dots') {     // matriz de puntos
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      x.beginPath(); x.arc(20 + i * 40, 20 + j * 40, (i + j) % 3 === 0 ? 3 : 2, 0, TAU);
      x.fillStyle = (i + j) % 3 === 0 ? 'rgba(221,180,92,0.22)' : 'rgba(255,255,255,0.1)';
      x.fill();
    }
  } else if (kind === 'diag') {     // diagonales
    x.strokeStyle = 'rgba(255,255,255,0.045)';
    x.lineWidth = 18;
    for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 120 - 20, s + 20); x.lineTo(i * 120 + s + 20, -20); x.stroke(); }
    x.strokeStyle = 'rgba(221,180,92,0.1)';
    x.lineWidth = 2;
    for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 120 + 40, s + 20); x.lineTo(i * 120 + s + 80, -20); x.stroke(); }
  } else if (kind === 'checks') {   // casillas de formulario
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const px = 22 + i * 60, py = 22 + j * 60;
      x.strokeStyle = 'rgba(255,255,255,0.09)';
      x.lineWidth = 2;
      rr(x, px, py, 18, 18, 4);
      x.stroke();
      if ((i * 3 + j * 5) % 7 === 0) {
        x.strokeStyle = 'rgba(221,180,92,0.3)';
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(px + 4, py + 9); x.lineTo(px + 8, py + 14); x.lineTo(px + 15, py + 4); x.stroke();
      }
      x.fillStyle = 'rgba(255,255,255,0.05)';
      x.fillRect(px + 26, py + 6, 22, 5);
    }
  } else if (kind === 'preguntas') { // signos de interrogación sueltos (serie «El jurado pregunta»)
    const pts = [[34, 46, 34, -0.2, 1], [148, 30, 22, 0.25, 0], [96, 124, 26, 0.1, 0], [206, 118, 38, -0.15, 1],
      [30, 196, 22, 0.3, 0], [140, 214, 30, -0.3, 0]];
    for (const [px, py, sz, rot, g] of pts) {
      x.save();
      x.translate(px, py);
      x.rotate(rot);
      x.font = `${sz}px M900`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = g ? 'rgba(221,180,92,0.16)' : 'rgba(255,255,255,0.07)';
      x.fillText('?', 0, 0);
      x.restore();
    }
  } else if (kind === 'ondas') {    // arcos concéntricos, como ondas de voz
    for (const [cx, cy] of [[0, 0], [s, s], [s, 0], [0, s]]) {
      for (let i = 1; i <= 3; i++) {
        x.beginPath(); x.arc(cx, cy, i * 38, 0, TAU);
        x.strokeStyle = i === 3 ? 'rgba(221,180,92,0.12)' : 'rgba(255,255,255,0.055)';
        x.lineWidth = i === 3 ? 2.5 : 2;
        x.stroke();
      }
    }
    x.beginPath(); x.arc(s / 2, s / 2, 5, 0, TAU);
    x.fillStyle = 'rgba(221,180,92,0.2)';
    x.fill();
  } else if (kind === 'hex') {      // hexágonos
    const r = 34, hw = Math.sqrt(3) * r;
    x.strokeStyle = 'rgba(255,255,255,0.06)';
    x.lineWidth = 2;
    for (let row = -1; row < 4; row++) for (let col = -1; col < 4; col++) {
      const cx = col * hw + (row % 2 ? hw / 2 : 0), cy = row * r * 1.5;
      x.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 6 + (k * Math.PI) / 3;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (k === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath();
      x.stroke();
    }
  }
  tiles[kind] = c;
  return c;
}

function blob(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function bgExplica(ctx, t, { pattern = 'grid' } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0F3A70');
  g.addColorStop(0.5, EX.navy);
  g.addColorStop(1, EX.navyDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  blob(ctx, 860 + Math.sin(t * 0.3) * 70, 520 + Math.cos(t * 0.25) * 50, 460, 'rgba(200,155,60,0.16)');
  blob(ctx, 170 + Math.cos(t * 0.27) * 60, 1300 + Math.sin(t * 0.22) * 60, 560, 'rgba(44,100,176,0.3)');
  const tl = tile(pattern);
  const ox = (t * 7) % tl.width, oy = (t * 11) % tl.height;
  for (let y = -oy; y < H; y += tl.height) for (let x = -ox; x < W; x += tl.width) ctx.drawImage(tl, x, y);
  // acentos geométricos dorados en las esquinas
  ctx.save();
  ctx.strokeStyle = 'rgba(221,180,92,0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(W + 40, -40, 260 + i * 46 + Math.sin(t * 0.8 + i) * 6, Math.PI * 0.5, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(-40, H + 40, 300 + i * 46 + Math.cos(t * 0.7 + i) * 6, -Math.PI * 0.5, 0); ctx.stroke();
  }
  ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.22, W / 2, H * 0.42, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(1,8,24,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ barra superior y títulos
export function topBar(ctx, t, { end, alpha = 1, label = 'CEA EXPLICA' } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, 8);
  ctx.fillStyle = goldH(ctx, 0, W);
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
  ctx.fillStyle = goldH(ctx, 60 + w + 14 + gw, 60 + w + 14 + gw + 70);
  ctx.fillText('CEA', 60 + w + 14 + gw, 98);
  ctx.letterSpacing = '0px';
  // sello de la serie
  const lw = txtW(ctx, label, 21, 'M800', 3) + 60;
  const x1 = W - 60, y = 96;
  rr(ctx, x1 - lw, y - 25, lw, 50, 25);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = gold(ctx, x1 - lw, 0, x1, 0);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(x1 - lw + 24, y, 6, 0, TAU);
  ctx.fillStyle = EX.goldBright;
  ctx.fill();
  txt(ctx, label, x1 - lw + 40, y + 8, { size: 21, font: 'M800', color: '#FFFFFF', align: 'left', ls: 3 });
  ctx.restore();
}

/** Título editorial: antetítulo dorado + título blanco (hasta 2 líneas), alineado a la izquierda. */
export function sceneTitle(ctx, t, { kicker, title, tIn, tOut = null, y = 252, size = 54, x = 80, maxW = 920 }) {
  if (t < tIn - 0.01) return;
  const out = tOut != null ? E.inCubic(prog(t, tOut, 0.3)) : 0;
  if (out >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - out;
  ctx.translate(0, -out * 24);
  const kp = E.outCubic(prog(t, tIn, 0.4));
  txt(ctx, kicker, x + (1 - kp) * -30, y, { size: 24, font: 'M800', color: rgba(EX.goldBright, kp), align: 'left', ls: 4 });
  let lines = wrap(ctx, title, size, 'M900', maxW);
  let sz = size;
  if (lines.length > 2) { sz = size * 0.84; lines = wrap(ctx, title, sz, 'M900', maxW); }
  lines.forEach((ln, i) => {
    const p = E.outCubic(prog(t, tIn + 0.08 + i * 0.08, 0.45));
    if (p <= 0) return;
    const ly = y + 62 + i * (sz * 1.12);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 10, ly - sz, (maxW + 40) * p, sz * 1.35);
    ctx.clip();
    txt(ctx, ln, x, ly, { size: sz, font: 'M900', color: '#FFFFFF', align: 'left' });
    ctx.restore();
  });
  const bp = E.outCubic(prog(t, tIn + 0.25, 0.45));
  const by = y + 62 + (lines.length - 1) * (sz * 1.12) + 26;
  ctx.fillStyle = goldH(ctx, x, x + 96);
  rr(ctx, x, by, 96 * bp, 7, 3.5);
  ctx.fill();
  ctx.restore();
  return y + 62 + (lines.length - 1) * (sz * 1.12) + 40;
}

// ------------------------------------------------------------------ subtítulos sincronizados
/** Frases de subtítulo a partir de las palabras con tiempo (timeline.segments[].words). */
export function buildSubs(tl, { maxChars = 28 } = {}) {
  const chunks = [];
  for (const seg of tl.segments) {
    const words = seg.words || [];
    if (!words.length) continue;
    let cur = [];
    const flush = (t1) => { if (cur.length) { chunks.push({ words: cur, t0: cur[0][1] - 0.08, t1 }); cur = []; } };
    words.forEach(([w, tt], i) => {
      const len = cur.reduce((a, [s]) => a + s.length + 1, 0);
      if (cur.length && len + w.length > maxChars) flush(tt - 0.08);
      cur.push([w, tt]);
      const next = i + 1 < words.length ? words[i + 1][1] - 0.08 : seg.speechEnd + 0.25;
      const n = len + w.length;
      if (/[.?!:;]$/.test(w) || (/,$/.test(w) && n > maxChars * 0.5)) flush(next);
    });
    flush(seg.speechEnd + 0.25);
  }
  for (let i = 0; i + 1 < chunks.length; i++) chunks[i].t1 = Math.min(chunks[i].t1, chunks[i + 1].t0);
  return chunks;
}

export function drawSubs(ctx, t, chunks, { y = 1296, size = 42, maxW = 930 } = {}) {
  const c = chunks.find((ch) => t >= ch.t0 && t < ch.t1);
  if (!c) return;
  // reparto en 1–2 líneas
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
  const bw = Math.max(...lw) + 64, lh = size * 1.3, bh = lh * lines.length + 34;
  const k = E.outBack(clamp((t - c.t0) / 0.16));
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(lerp(0.94, 1, k), lerp(0.94, 1, k));
  ctx.globalAlpha *= clamp((t - c.t0) / 0.08) * (1 - clamp((t - c.t1 + 0.06) / 0.06));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  rr(ctx, -bw / 2, -bh / 2, bw, bh, 20);
  ctx.fillStyle = 'rgba(3,14,34,0.86)';
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = goldH(ctx, -bw / 2, -bw / 2 + 8);
  rr(ctx, -bw / 2, -bh / 2 + 14, 7, bh - 28, 3.5);
  ctx.fill();
  let cur = -1;
  c.words.forEach(([, tt], i) => { if (t >= tt - 0.04) cur = i; });
  lines.forEach((ln, li) => {
    let x = -lw[li] / 2;
    const ly = -bh / 2 + 17 + lh * li + lh * 0.72;
    ln.forEach((i) => {
      const said = i <= cur;
      txt(ctx, c.words[i][0], x, ly, { size, font: 'M800', color: i === cur ? EX.goldBright : said ? '#FFFFFF' : 'rgba(255,255,255,0.62)', align: 'left' });
      x += ws[i] + sp;
    });
  });
  ctx.restore();
}

// ------------------------------------------------------------------ transición
/** Barrido diagonal centrado en tSwitch (el cambio de escena ocurre cuando cubre toda la pantalla). */
export function wipe(ctx, t, tSwitch, { dur = 0.62 } = {}) {
  const p = (t - (tSwitch - dur / 2)) / dur;
  if (p <= 0 || p >= 1) return;
  const bw = 2300, s = 320;
  const x = lerp(-(bw / 2 + s) - 60, W + bw / 2 + s + 60, E.inOutCubic(p));
  const poly = (x0, x1) => {
    ctx.beginPath();
    ctx.moveTo(x0 + s, -10); ctx.lineTo(x1 + s, -10); ctx.lineTo(x1 - s, H + 10); ctx.lineTo(x0 - s, H + 10);
    ctx.closePath();
  };
  ctx.save();
  poly(x - bw / 2, x + bw / 2);
  const g = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
  g.addColorStop(0, EX.navyDeep);
  g.addColorStop(0.5, '#0E3A72');
  g.addColorStop(1, EX.navyDark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = gold(ctx, 0, 0, W, H);
  poly(x + bw / 2, x + bw / 2 + 30); ctx.fill();
  poly(x - bw / 2 - 30, x - bw / 2); ctx.fill();
  ctx.globalAlpha *= 0.55;
  poly(x - bw / 2 - 90, x - bw / 2 - 78); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ cierre
const FOLLOW = 'Síguenos';

function bookmark(ctx, x, y, s, fillP) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, -s * 0.42); ctx.lineTo(s * 0.32, -s * 0.42); ctx.lineTo(s * 0.32, s * 0.44);
  ctx.lineTo(0, s * 0.2); ctx.lineTo(-s * 0.32, s * 0.44); ctx.closePath();
  if (fillP > 0) { ctx.fillStyle = rgba(EX.goldBright, fillP); ctx.fill(); }
  ctx.lineWidth = s * 0.1;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function plusIcon(ctx, x, y, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s * 0.32, y); ctx.lineTo(x + s * 0.32, y); ctx.moveTo(x, y - s * 0.32); ctx.lineTo(x, y + s * 0.32); ctx.stroke();
  ctx.restore();
}

/** Botón grande del cierre. */
function bigButton(ctx, x, y, label, { k, w = null, h = 92, bg, fg, icon }) {
  if (k <= 0.001) return;
  const tw = txtW(ctx, label, 34, 'M900');
  const bw = w || tw + 150;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(2,10,28,0.35)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  rr(ctx, -bw / 2, -h / 2, bw, h, h / 2);
  ctx.fillStyle = typeof bg === 'function' ? bg(-bw / 2, bw / 2) : bg;
  ctx.fill();
  ctx.restore();
  icon(-bw / 2 + 58, 0);
  txt(ctx, label, -bw / 2 + 100, 12, { size: 34, font: 'M900', color: fg, align: 'left' });
  ctx.restore();
}

/**
 * Cierre de la serie: panel blanco con el logo oficial, la llamada y el contacto.
 * cta: 'follow_save' | 'follow_more' | 'comment'; tA/tB: momentos de la locución (síguenos/guarda, tesis…).
 */
export function endExplica(ctx, t, { tIn, cta, tA, tB }) {
  const k = spring(t - tIn, 2.6, 0.6);
  if (k <= 0.001) return;
  const P = { x: 540, y: 760, w: 940, h: 930 };
  ctx.save();
  if (popAt(ctx, P.x, P.y, k, 0.85)) {
    box(ctx, P.x, P.y, P.w, P.h, { r: 40, shadow: 0.45 });
    ctx.save();
    rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 40);
    ctx.clip();
    ctx.fillStyle = goldH(ctx, P.x - P.w / 2, P.x + P.w / 2);
    ctx.fillRect(P.x - P.w / 2, P.y - P.h / 2, P.w, 14);
    ctx.restore();
    // logo oficial
    const lk = E.outBack(clamp((t - tIn - 0.15) / 0.5));
    drawLogo(ctx, LOGO.full, P.x, P.y - P.h / 2 + 200, 360, { alpha: clamp(lk * 2), scale: lerp(0.7, 1, lk) });
    // separador
    ctx.fillStyle = EX.line;
    ctx.fillRect(P.x - 300, P.y - 20, 600, 2);
    const ya = P.y + 92, yb = P.y + 210;
    if (cta === 'follow_save') {
      bigButton(ctx, P.x, ya, `${FOLLOW}`, { k: spring(t - tA, 3, 0.5), w: 560, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, icon: (x, y) => { ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.fillStyle = EX.navyDark; ctx.fill(); plusIcon(ctx, x, y, 40, EX.goldBright); } });
      const fp = clamp((t - tB - 0.2) / 0.3);
      bigButton(ctx, P.x, yb, 'Guarda este video', { k: spring(t - tB, 3, 0.5), w: 560, bg: EX.navy, fg: '#FFFFFF', icon: (x, y) => bookmark(ctx, x, y, 46, fp) });
    } else if (cta === 'follow_more') {
      bigButton(ctx, P.x, ya, `${FOLLOW}`, { k: spring(t - tA, 3, 0.5), w: 560, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, icon: (x, y) => { ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.fillStyle = EX.navyDark; ctx.fill(); plusIcon(ctx, x, y, 40, EX.goldBright); } });
      // tira de videos
      for (let i = 0; i < 3; i++) {
        const kk = spring(t - tB - i * 0.1, 3, 0.5);
        if (kk <= 0.001) continue;
        const x = P.x + (i - 1) * 190;
        ctx.save();
        ctx.translate(x, yb + 4);
        ctx.scale(kk, kk);
        rr(ctx, -80, -52, 160, 104, 16);
        ctx.fillStyle = i === 1 ? EX.navy : EX.navyMid;
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(22, 0); ctx.lineTo(-14, 20); ctx.closePath();
        ctx.fillStyle = EX.goldBright;
        ctx.fill();
        ctx.restore();
      }
      txt(ctx, 'para más videos', P.x, yb + 96, { size: 30, font: 'M800', color: rgba(EX.ink, clamp((t - tB) / 0.3)) });
    } else {
      // comenta TESIS
      const kk = spring(t - tA, 3, 0.5);
      if (kk > 0.001) {
        ctx.save();
        ctx.translate(P.x, ya + 6);
        ctx.scale(kk, kk);
        rr(ctx, -330, -50, 660, 100, 50);
        ctx.fillStyle = EX.lineSoft;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = EX.line;
        ctx.stroke();
        const typed = 'TESIS'.slice(0, Math.round(5 * clamp((t - tB + 0.05) / 0.35)));
        if (!typed) txt(ctx, 'Añade un comentario…', -290, 12, { size: 30, font: 'M600', color: EX.muted, align: 'left' });
        else txt(ctx, typed, -290, 14, { size: 40, font: 'M900', color: EX.ink, align: 'left', ls: 2 });
        if (Math.floor(t * 3) % 2 === 0) {
          const cx = -290 + (typed ? txtW(ctx, typed, 40, 'M900', 2) + 6 : 0);
          ctx.fillStyle = EX.gold;
          ctx.fillRect(cx, -24, 4, 48);
        }
        // enviar
        ctx.beginPath(); ctx.arc(276, 0, 36, 0, TAU);
        ctx.fillStyle = typed.length === 5 ? goldH(ctx, 240, 312) : EX.line;
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(258, -18); ctx.lineTo(298, 0); ctx.lineTo(258, 18); ctx.lineTo(266, 0); ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
      const kb = spring(t - tB - 0.45, 3, 0.5);
      if (kb > 0.001) {
        ctx.save();
        ctx.translate(P.x - 210, yb + 10);
        ctx.scale(kb, kb);
        rr(ctx, -200, -46, 400, 92, 24);
        ctx.fillStyle = EX.navy;
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(-150, 44); ctx.lineTo(-120, 70); ctx.lineTo(-110, 44); ctx.closePath(); ctx.fill();
        txt(ctx, 'TESIS', -150, 14, { size: 40, font: 'M900', color: '#FFFFFF', align: 'left', ls: 3 });
        // corazón
        ctx.translate(140, 0);
        ctx.fillStyle = EX.red;
        ctx.beginPath();
        ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -6, -16, -30, 0, -14); ctx.bezierCurveTo(16, -30, 30, -6, 0, 14);
        ctx.fill();
        ctx.restore();
      }
      txt(ctx, 'para más información', P.x + 30, yb + 22, { size: 30, font: 'M800', color: rgba(EX.ink, clamp((t - tB - 0.5) / 0.3)), align: 'left' });
    }
    // contacto
    const kc = clamp((t - tIn - 0.5) / 0.4);
    if (kc > 0) {
      ctx.save();
      ctx.globalAlpha *= kc;
      const y = P.y + P.h / 2 - 66;
      ctx.beginPath(); ctx.arc(P.x - 320, y, 26, 0, TAU);
      ctx.fillStyle = '#25A35A';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, P.x - 334, y - 12, 28, 20, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(P.x - 328, y + 6); ctx.lineTo(P.x - 334, y + 16); ctx.lineTo(P.x - 320, y + 7); ctx.fill();
      txt(ctx, WHATSAPP, P.x - 282, y + 12, { size: 34, font: 'M900', color: EX.ink, align: 'left', ls: 1 });
      globe(ctx, P.x + 70, y, 22);
      txt(ctx, WEB, P.x + 104, y + 11, { size: 30, font: 'M800', color: EX.ink, align: 'left' });
      ctx.restore();
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ ejecutor común de la serie
/**
 * Dibuja un fotograma: fondo con patrón, escena activa + su título, barridos en cada cambio, barra superior,
 * subtítulos y búho. sw = [0, inicio escena 2, …, inicio del cierre]; scenes[i](t) dibuja la escena i;
 * titles[i] = { kicker, title }; endCard(t) dibuja el cierre (cuando t ≥ último sw).
 */
export function explicaRender(ctx, t, { pattern, end, sw, titles, scenes, endCard, subs, owl }) {
  bgExplica(ctx, t, { pattern });
  let i = 0;
  while (i + 1 < sw.length && t >= sw[i + 1]) i++;
  if (i < scenes.length) {
    scenes[i](t);
    if (titles[i]) sceneTitle(ctx, t, { ...titles[i], tIn: i === 0 ? 0.12 : sw[i] + 0.04 });
  } else endCard(t);
  for (let k = 1; k < sw.length; k++) wipe(ctx, t, sw[k]);
  topBar(ctx, t, { end });
  drawSubs(ctx, t, subs);
  owl(t);
}

/** Posición del búho en la serie (más abajo y algo más chico que en la primera serie). */
export const OWL_EX = { x: 540, y: 1792, w: 400 };
