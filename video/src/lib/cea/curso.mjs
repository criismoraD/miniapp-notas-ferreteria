// GROUP CEA · curso «Aumenta tus ventas con inteligencia artificial»: sistema visual de la promo, tomado del
// flyer del curso (azul profundo con brillos neón, mosaicos de vidrio, íconos amarillos brillantes, títulos en
// Montserrat Black cursiva blanco + amarillo, botones amarillos, ondas doradas) dentro de la marca GROUP CEA.
//  · Fondo: degradado azul, resplandores que se desplazan, trazas de circuito, partículas y ondas doradas.
//  · Barra superior: progreso, marca GROUP CEA y sello «CURSO VIRTUAL».
//  · Componentes: vidrio (mosaico con borde neón), titular (cursiva con sombra / amarillo con contorno),
//    botón amarillo, píldora, tira de las 10 sesiones, tarjeta final con el logo oficial.
//  · Íconos vectoriales con brillo (todos centrados en 0,0 y de tamaño s): megáfono, WhatsApp, caja, calendario,
//    chip IA, birrete, barras con flecha, laptop, certificado, cohete, tienda, maletín, escudo con candado,
//    reloj, corona, persona y varita.
import { GlobalFonts, createCanvas, Path2D } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, E, lerp, prog, spring, rgba, rng, TAU, noise } from '../core.mjs';
import { rr, checkStroke, sparkle } from '../draw.mjs';
import { LOGO, drawLogo } from './brand.mjs';
import { waButton, webPill } from './cierre.mjs';

export const W = 1080, H = 1920;
export const CU = {
  tinta: '#061A3D', navy: '#0A2A5E', azul: '#0B3A86', azulVivo: '#1D5FD6', neon: '#45B4FF', neonSuave: '#A8DDFF',
  amarillo: '#FFC928', amarilloClaro: '#FFE680', amarilloOscuro: '#E39A00', ambar: '#B87300',
  blanco: '#FFFFFF', gris: '#5C6B84', linea: '#DCE4F0', verdeWa: '#25D366', verde: '#1FAE5B', rojo: '#E5484D',
  dorado: '#D6A84C', doradoClaro: '#F1CB6E',
};

export function registerCursoFonts() {
  const f = (w) => path.join(VIDEO, 'node_modules/@fontsource/montserrat/files', `montserrat-latin-${w}-italic.woff2`);
  for (const w of [700, 800, 900]) GlobalFonts.registerFromPath(f(w), `M${w}i`);
}

// ------------------------------------------------------------------ utilidades
export function amarilloGrad(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#FFF4AE');
  g.addColorStop(0.42, '#FFD43B');
  g.addColorStop(1, '#F2A000');
  return g;
}
export function oroGrad(ctx, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#B4852C');
  g.addColorStop(0.5, '#F0CF7A');
  g.addColorStop(1, '#C89B3C');
  return g;
}

export function txt(ctx, s, x, y, { size = 30, font = 'M700', color = '#FFFFFF', align = 'center', base = 'alphabetic', ls = 0 } = {}) {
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

/** Tamaño de letra que hace caber s en maxW (sin pasar de size). */
export function fitSize(ctx, s, size, font, maxW, ls = 0) {
  const w = txtW(ctx, s, size, font, ls);
  return w <= maxW ? size : size * (maxW / w);
}

/** Escala con rebote alrededor de (x, y); devuelve false si aún no se ve. */
export function pop(ctx, x, y, k, from = 0.5) {
  if (k <= 0.001) return false;
  ctx.translate(x, y);
  const s = lerp(from, 1, k);
  ctx.scale(s, s);
  ctx.translate(-x, -y);
  ctx.globalAlpha *= clamp(k * 2.2);
  return true;
}

/** Titular en cursiva gruesa: blanco con sombra, o amarillo con contorno azul (como el flyer). */
export function titular(ctx, s, x, y, { size = 100, color = 'blanco', align = 'left', font = 'M900i', ls = 0, alpha = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${size}px ${font}`;
  ctx.letterSpacing = `${ls}px`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,8,30,0.55)';
  ctx.fillText(s, x + size * 0.025, y + size * 0.065);
  if (color === 'amarillo') {
    ctx.lineWidth = size * 0.09;
    ctx.strokeStyle = CU.tinta;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = amarilloGrad(ctx, y - size * 0.78, y + size * 0.04);
  } else {
    ctx.fillStyle = color === 'blanco' ? '#FFFFFF' : color;
  }
  ctx.fillText(s, x, y);
  ctx.restore();
}

/** Línea de titular que entra deslizándose con estela (efecto velocidad). p 0..1. */
export function titularEntra(ctx, s, x, y, p, o = {}) {
  if (p <= 0) return;
  const e = E.outQuart(clamp(p));
  const dx = (1 - e) * -260;
  for (let i = 3; i >= 1; i--) {           // estela
    const a = (1 - e) * 0.22 * (4 - i) / 3;
    if (a > 0.01) titular(ctx, s, x + dx - i * 46 * (1 - e), y, { ...o, alpha: a });
  }
  ctx.save();
  ctx.translate(x + dx, y);
  ctx.transform(1, 0, -0.18 * (1 - e), 1, 0, 0);
  ctx.translate(-x, -y);
  titular(ctx, s, x, y, { ...o, alpha: clamp(p * 3) * (o.alpha ?? 1) });
  ctx.restore();
}

// ------------------------------------------------------------------ fondo
let TILE = null;
function circuitTile() {
  if (TILE) return TILE;
  const S = 540, c = createCanvas(S, S), g = c.getContext('2d');
  const r = rng(11);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const paths = [];
  for (let i = 0; i < 24; i++) {
    let x = Math.round(r() * 17) * 30, y = Math.round(r() * 17) * 30;
    const pts = [[x, y]];
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const d = Math.floor(r() * 4), len = 30 * (1 + Math.floor(r() * 3));
      if (d === 0) x += len; else if (d === 1) y += len; else if (d === 2) { x += len; y += len; } else { x += len; y -= len; }
      pts.push([x, y]);
    }
    paths.push({ pts, a: 0.06 + r() * 0.07 });
  }
  for (const dx of [-S, 0, S]) {
    for (const dy of [-S, 0, S]) {
      for (const { pts, a } of paths) {
        g.beginPath();
        pts.forEach(([px, py], i) => (i ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)));
        g.strokeStyle = `rgba(110,185,255,${a})`;
        g.lineWidth = 2;
        g.stroke();
        const [ex, ey] = pts[pts.length - 1];
        g.beginPath();
        g.arc(ex + dx, ey + dy, 4.5, 0, TAU);
        g.fillStyle = `rgba(150,210,255,${a * 1.8})`;
        g.fill();
        g.beginPath();
        g.arc(pts[0][0] + dx, pts[0][1] + dy, 3, 0, TAU);
        g.fill();
      }
    }
  }
  TILE = c;
  return c;
}

function blob(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.55, `rgba(${rgb},${a * 0.35})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

const BOKEH = (() => {
  const r = rng(29);
  return Array.from({ length: 30 }, () => ({ x: r() * W, y: r() * H, s: 3 + r() * 10, v: 14 + r() * 36, ph: r() * TAU, c: r() < 0.18 ? '241,203,110' : r() < 0.5 ? '120,195,255' : '255,255,255', a: 0.08 + r() * 0.22 }));
})();

function bokeh(ctx, t) {
  for (const b of BOKEH) {
    const y = ((b.y - t * b.v) % (H + 40) + H + 40) % (H + 40) - 20;
    const x = b.x + Math.sin(t * 0.6 + b.ph) * 18;
    const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + b.ph * 3);
    ctx.beginPath();
    ctx.arc(x, y, b.s * 2.2, 0, TAU);
    ctx.fillStyle = `rgba(${b.c},${b.a * 0.25 * tw})`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, b.s, 0, TAU);
    ctx.fillStyle = `rgba(${b.c},${b.a * tw})`;
    ctx.fill();
  }
}

/** Ondas doradas que fluyen en la parte baja (motivo del flyer). */
function ondas(ctx, t, a = 1) {
  ctx.save();
  ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(255,214,120,0.9)');
  g.addColorStop(0.5, 'rgba(214,168,76,0.35)');
  g.addColorStop(1, 'rgba(255,220,140,0.95)');
  ctx.strokeStyle = g;
  for (let i = 0; i < 14; i++) {
    const k = i / 13;
    ctx.globalAlpha = a * (0.12 + 0.3 * Math.sin(Math.PI * k));
    ctx.lineWidth = 1.2 + 1.6 * Math.sin(Math.PI * k);
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 20) {
      const u = x / W;
      const y = 1905 - 150 * u * u + 26 * Math.sin(u * 5.2 + t * 0.9 + k * 1.9) + 14 * Math.sin(u * 11 - t * 1.3 + k * 4) - k * 46;
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Fondo de la promo. gx, gy: posición del resplandor principal (fracción de la pantalla). */
export function bgCurso(ctx, t, { gx = 0.5, gy = 0.4, glow = 1 } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#062152');
  g.addColorStop(0.5, '#072659');
  g.addColorStop(1, '#020A1F');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  blob(ctx, W * gx + Math.sin(t * 0.35) * 90, H * gy + Math.cos(t * 0.3) * 70, 700, '37,110,235', 0.42 * glow);
  blob(ctx, 960 + Math.cos(t * 0.27) * 60, 1480 + Math.sin(t * 0.22) * 80, 560, '30,95,214', 0.3);
  blob(ctx, 100 + Math.sin(t * 0.25) * 60, 980 + Math.cos(t * 0.31) * 90, 460, '69,180,255', 0.14);
  const tl = circuitTile();
  const ox = (t * 6) % tl.width, oy = (t * 14) % tl.height;
  for (let y = -oy; y < H; y += tl.height) for (let x = -ox; x < W; x += tl.width) ctx.drawImage(tl, x, y);
  bokeh(ctx, t);
  ondas(ctx, t);
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.82);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,6,22,0.62)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/** Destellos horizontales (rayos de luz) para golpes de impacto. p 0..1. */
export function rayo(ctx, x, y, w, p, { color = '120,200,255', grosor = 6 } = {}) {
  if (p <= 0 || p >= 1) return;
  const a = Math.sin(Math.PI * p);
  ctx.save();
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(0.5, `rgba(255,255,255,${0.9 * a})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, y - grosor / 2, w, grosor);
  const g2 = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g2.addColorStop(0, `rgba(${color},0)`);
  g2.addColorStop(0.5, `rgba(${color},${0.35 * a})`);
  g2.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g2;
  ctx.fillRect(x - w / 2, y - grosor * 4, w, grosor * 8);
  ctx.restore();
}

// ------------------------------------------------------------------ barra superior
export function topBarCurso(ctx, t, { end, alpha = 1, sello = 'CURSO VIRTUAL' } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, W, 8);
  ctx.fillStyle = oroGrad(ctx, 0, W);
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
  ctx.fillStyle = oroGrad(ctx, 60 + w + 14 + gw, 60 + w + 14 + gw + 70);
  ctx.fillText('CEA', 60 + w + 14 + gw, 98);
  ctx.letterSpacing = '0px';
  const lw = txtW(ctx, sello, 21, 'M800', 3) + 62;
  const x1 = W - 60, y = 96;
  rr(ctx, x1 - lw, y - 25, lw, 50, 25);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = oroGrad(ctx, x1 - lw, x1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x1 - lw + 24, y, 6, 0, TAU);
  ctx.fillStyle = CU.amarillo;
  ctx.fill();
  txt(ctx, sello, x1 - lw + 40, y + 8, { size: 21, font: 'M800', color: '#FFFFFF', align: 'left', ls: 3 });
  ctx.restore();
}

// ------------------------------------------------------------------ componentes
/** Mosaico de vidrio con borde neón (como los íconos del flyer). activo 0..1 refuerza el brillo. */
export function vidrio(ctx, x, y, w, h, { r = 36, glow = 1, alpha = 1, activo = 0, tono = 0 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.save();
  ctx.shadowColor = rgba(CU.neon, clamp(0.55 * glow + 0.35 * activo));
  ctx.shadowBlur = 30 + 26 * activo;
  rr(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, tono ? 'rgba(255,255,255,0.97)' : 'rgba(22,64,134,0.94)');
  g.addColorStop(1, tono ? 'rgba(232,240,252,0.97)' : 'rgba(6,24,60,0.96)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  const rg = ctx.createLinearGradient(x, y, x + w * 0.7, y + h * 0.7);
  rg.addColorStop(0, `rgba(255,255,255,${tono ? 0 : 0.11})`);
  rg.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, rgba('#CDEBFF', 0.95));
  bg.addColorStop(0.5, rgba(CU.neon, 0.8 + 0.2 * activo));
  bg.addColorStop(1, rgba('#CDEBFF', 0.9));
  ctx.lineWidth = 3 + 1.5 * activo;
  rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5);
  ctx.strokeStyle = bg;
  ctx.stroke();
  ctx.restore();
}

/** Botón amarillo con canto inferior (como «¡INSCRÍBETE AHORA!» del flyer). k: escala de entrada. */
export function botonAmarillo(ctx, cx, cy, w, h, { k = 1, texto = '', size = 56, font = 'M900i', color = CU.tinta, press = 0, brillo = -1, icono = null } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k * (1 - 0.05 * press), k * (1 - 0.05 * press));
  ctx.globalAlpha *= clamp(k * 2);
  const dy = 9 * (1 - press);
  ctx.save();
  ctx.shadowColor = 'rgba(0,10,35,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, -h / 2 + dy, w, h, h / 2);
  ctx.fillStyle = '#B06C00';
  ctx.fill();
  ctx.restore();
  rr(ctx, -w / 2, -h / 2 + 9 - dy, w, h, h / 2);
  ctx.fillStyle = amarilloGrad(ctx, -h / 2, h / 2);
  ctx.fill();
  ctx.save();
  rr(ctx, -w / 2, -h / 2 + 9 - dy, w, h, h / 2);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, -h / 2, 0, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0.6)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg;
  rr(ctx, -w / 2 + h * 0.3, -h / 2 + 9 - dy + 5, w - h * 0.6, h * 0.42, h * 0.21);
  ctx.fill();
  if (brillo > 0 && brillo < 1) {
    const gx = -w / 2 - 150 + (w + 300) * brillo;
    const g = ctx.createLinearGradient(gx - 90, 0, gx + 90, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h / 2 - 20, w, h + 40);
  }
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,250,215,0.95)';
  rr(ctx, -w / 2 + 1.5, -h / 2 + 9 - dy + 1.5, w - 3, h - 3, h / 2);
  ctx.stroke();
  let xt = 0;
  if (icono) {
    const tw = txtW(ctx, texto, size, font), iw = h * 0.62, gap = 20;
    const x0 = -(iw + gap + tw) / 2;
    ctx.save();
    ctx.translate(x0 + iw / 2, 9 - dy);
    icono(ctx, iw);
    ctx.restore();
    xt = x0 + iw + gap + tw / 2;
  }
  txt(ctx, texto, xt, 9 - dy + size * 0.36, { size, font, color });
  ctx.restore();
}

/** Píldora amarilla pequeña (p. ej. «CURSO», «VIRTUAL»). Devuelve su ancho. */
export function pildora(ctx, cx, cy, texto, { k = 1, size = 44, font = 'M900i', icono = null, h = null, color = CU.tinta, align = 'center' } = {}) {
  const hh = h || size * 1.62;
  const iw = icono ? hh * 0.86 : 0;
  const tw = txtW(ctx, texto, size, font);
  const w = tw + hh * 0.9 + iw;
  if (k <= 0.001) return w;
  const x = align === 'left' ? cx + w / 2 : cx;
  ctx.save();
  ctx.translate(x, cy);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2);
  ctx.save();
  ctx.shadowColor = 'rgba(0,10,35,0.5)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -hh / 2 + 5, w, hh, hh / 2);
  ctx.fillStyle = '#B06C00';
  ctx.fill();
  ctx.restore();
  rr(ctx, -w / 2, -hh / 2, w, hh, hh / 2);
  ctx.fillStyle = amarilloGrad(ctx, -hh / 2, hh / 2);
  ctx.fill();
  ctx.save();
  rr(ctx, -w / 2, -hh / 2, w, hh, hh / 2);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, -hh / 2, 0, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0.55)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(-w / 2, -hh / 2, w, hh / 2);
  ctx.restore();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,250,215,0.95)';
  rr(ctx, -w / 2 + 1.25, -hh / 2 + 1.25, w - 2.5, hh - 2.5, hh / 2);
  ctx.stroke();
  if (icono) {
    ctx.save();
    ctx.translate(-w / 2 + hh * 0.45 + iw / 2, 0);
    icono(ctx, iw);
    ctx.restore();
  }
  txt(ctx, texto, -w / 2 + hh * 0.45 + iw + tw / 2, size * 0.36, { size, font, color });
  ctx.restore();
  return w;
}

/** Etiqueta blanca con ícono circular (para los temas de cada sesión). Devuelve el ancho. */
export function etiqueta(ctx, x, y, texto, { k = 1, size = 30, h = 70, icono = null, fondo = '#FFFFFF', color = CU.tinta, iconoFondo = CU.azul, align = 'center' } = {}) {
  const lead = icono ? h - 8 : 0;
  const tw = txtW(ctx, texto, size, 'M800');
  const w = tw + size * 1.3 + lead;
  if (k <= 0.001) return w;
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  ctx.save();
  ctx.translate(x0 + w / 2, y);
  ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = typeof fondo === 'function' ? fondo(-w / 2, w / 2) : fondo;
  ctx.fill();
  ctx.restore();
  if (icono) {
    const cx = -w / 2 + h / 2;
    ctx.beginPath();
    ctx.arc(cx, 0, h / 2 - 7, 0, TAU);
    ctx.fillStyle = iconoFondo;
    ctx.fill();
    ctx.save();
    ctx.translate(cx, 0);
    icono(ctx, (h / 2 - 7) * 1.25);
    ctx.restore();
  }
  txt(ctx, texto, -w / 2 + lead + size * 0.65, size * 0.36, { size, font: 'M800', color, align: 'left' });
  ctx.restore();
  return w;
}

// ------------------------------------------------------------------ íconos con brillo
const u100 = (s) => s / 100;

function trazo(ctx, color, lw) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/** Megáfono amarillo con ondas de sonido (onda 0..1 anima las ondas). */
export function icoMegafono(ctx, s, { onda = 0 } = {}) {
  const u = u100(s);
  ctx.save();
  ctx.translate(-6 * u, 4 * u);
  ctx.rotate(-0.32);
  // mango
  rr(ctx, -20 * u, 8 * u, 15 * u, 34 * u, 6 * u);
  ctx.fillStyle = '#3B4252';
  ctx.fill();
  // boquilla
  rr(ctx, -44 * u, -13 * u, 20 * u, 26 * u, 7 * u);
  ctx.fillStyle = '#4A5163';
  ctx.fill();
  // cono
  ctx.beginPath();
  ctx.moveTo(-27 * u, -15 * u);
  ctx.lineTo(28 * u, -38 * u);
  ctx.quadraticCurveTo(36 * u, 0, 28 * u, 38 * u);
  ctx.lineTo(-27 * u, 15 * u);
  ctx.closePath();
  ctx.fillStyle = amarilloGrad(ctx, -38 * u, 38 * u);
  ctx.fill();
  trazo(ctx, CU.ambar, 2.5 * u);
  // boca
  ctx.beginPath();
  ctx.ellipse(29 * u, 0, 9 * u, 38 * u, 0, 0, TAU);
  ctx.fillStyle = '#E08A00';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(30 * u, 0, 5.5 * u, 31 * u, 0, 0, TAU);
  ctx.fillStyle = '#FFB81C';
  ctx.fill();
  // brillo
  ctx.beginPath();
  ctx.moveTo(-22 * u, -10 * u);
  ctx.lineTo(20 * u, -28 * u);
  ctx.lineTo(21 * u, -22 * u);
  ctx.lineTo(-21 * u, -5 * u);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  // ondas
  for (let i = 0; i < 3; i++) {
    const ph = (onda * 1.6 - i * 0.22) % 1;
    const a = onda > 0 ? Math.sin(Math.PI * clamp(ph)) : 0.8;
    ctx.beginPath();
    ctx.arc(34 * u, 0, (16 + i * 11) * u, -0.75, 0.75);
    ctx.globalAlpha *= 1;
    trazo(ctx, rgba('#FFE27A', a), 4.5 * u);
  }
  ctx.restore();
}

const PHONE_PATH = new Path2D('M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z');

/** Logo de WhatsApp: burbuja verde con aro blanco y auricular. */
export function icoWhatsApp(ctx, s) {
  const u = u100(s);
  const burbuja = () => {
    ctx.beginPath();
    ctx.arc(2 * u, -2 * u, 40 * u, 2.1, 2.1 + TAU - 0.55, false);
    ctx.lineTo(-38 * u, 40 * u);
    ctx.closePath();
  };
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 10 * u;
  ctx.shadowOffsetY = 4 * u;
  burbuja();
  const g = ctx.createLinearGradient(0, -42 * u, 0, 42 * u);
  g.addColorStop(0, '#61E68A');
  g.addColorStop(1, '#1DB954');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.scale(0.8, 0.8);
  ctx.translate(0.6 * u, -0.6 * u);
  burbuja();
  trazo(ctx, '#FFFFFF', 7 * u);
  ctx.restore();
  ctx.save();
  ctx.translate(-20 * u, -22 * u);
  ctx.scale(1.75 * u, 1.75 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill(PHONE_PATH);
  ctx.restore();
}

/** Caja de cartón amarilla en perspectiva (abre 0..1 levanta las solapas). */
export function icoCaja(ctx, s, { abre = 0 } = {}) {
  const u = u100(s);
  const P = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * u, y * u) : ctx.moveTo(x * u, y * u)));
    ctx.closePath();
  };
  const lado = CU.ambar;
  P([[-40, -18], [0, 2], [0, 46], [-40, 26]]);
  ctx.fillStyle = '#FFC21E';
  ctx.fill();
  trazo(ctx, lado, 2.5 * u);
  P([[0, 2], [40, -18], [40, 26], [0, 46]]);
  ctx.fillStyle = '#F0A000';
  ctx.fill();
  trazo(ctx, lado, 2.5 * u);
  if (abre <= 0.01) {
    P([[0, -38], [40, -18], [0, 2], [-40, -18]]);
    ctx.fillStyle = '#FFE47E';
    ctx.fill();
    trazo(ctx, lado, 2.5 * u);
    P([[-20, -28], [-14, -31], [26, -11], [20, -8]]);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fill();
  } else {
    const a = abre * 1.2;
    P([[0, -38], [40, -18], [0, 2], [-40, -18]]);
    ctx.fillStyle = '#9C5E00';
    ctx.fill();
    ctx.save();
    ctx.translate(-20 * u, -8 * u);
    ctx.rotate(-a * 0.6);
    P([[-20, -10], [20, 10], [10, -18], [-24, -34]]);
    ctx.fillStyle = '#FFD75A';
    ctx.fill();
    trazo(ctx, lado, 2 * u);
    ctx.restore();
    ctx.save();
    ctx.translate(20 * u, -8 * u);
    ctx.rotate(a * 0.6);
    P([[20, -10], [-20, 10], [-10, -18], [24, -34]]);
    ctx.fillStyle = '#FFCB3A';
    ctx.fill();
    trazo(ctx, lado, 2 * u);
    ctx.restore();
  }
  // cinta
  P([[-4, 0], [4, 0], [4, 44], [-4, 44]]);
  ctx.fillStyle = 'rgba(255,240,190,0.55)';
  ctx.fill();
}

/** Calendario amarillo con casillas y sello de check (check 0..1). dia: número opcional. */
export function icoCalendario(ctx, s, { check = 1, dia = null } = {}) {
  const u = u100(s);
  rr(ctx, -40 * u, -32 * u, 80 * u, 74 * u, 13 * u);
  ctx.fillStyle = amarilloGrad(ctx, -32 * u, 42 * u);
  ctx.fill();
  trazo(ctx, CU.ambar, 2.5 * u);
  rr(ctx, -32 * u, -12 * u, 64 * u, 46 * u, 6 * u);
  ctx.fillStyle = '#0A2556';
  ctx.fill();
  for (const x of [-20, 20]) {
    rr(ctx, (x - 4) * u, -42 * u, 8 * u, 18 * u, 4 * u);
    ctx.fillStyle = '#2B3345';
    ctx.fill();
  }
  if (dia != null) {
    txt(ctx, String(dia), 0, 24 * u, { size: 38 * u, font: 'M900', color: '#FFFFFF' });
  } else {
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        rr(ctx, (-25 + c * 18) * u, (-5 + r * 18) * u, 13 * u, 12 * u, 3 * u);
        ctx.fillStyle = '#FFD43B';
        ctx.fill();
      }
    }
  }
  if (check > 0) {
    const k = spring(check * 0.6, 3, 0.5);
    ctx.save();
    ctx.translate(30 * u, 30 * u);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.arc(0, 0, 19 * u, 0, TAU);
    ctx.fillStyle = amarilloGrad(ctx, -19 * u, 19 * u);
    ctx.fill();
    trazo(ctx, CU.tinta, 3.5 * u);
    checkStroke(ctx, 0, 0, 22 * u, clamp(check * 1.6 - 0.15), CU.tinta, 5 * u);
    ctx.restore();
  }
}

/** Chip de IA con resplandor neón, pines y trazas animadas (t). */
export function icoChipIA(ctx, s, { t = 0, glow = 1, trazas = 0 } = {}) {
  const u = u100(s);
  ctx.save();
  ctx.lineCap = 'round';
  // trazas que salen de los pines
  if (trazas > 0) {
    for (let side = 0; side < 4; side++) {
      ctx.save();
      ctx.rotate((side * Math.PI) / 2);
      for (let i = -1; i <= 1; i++) {
        const L = (24 + 22 * ((i + 2) % 3)) * u * trazas;
        ctx.beginPath();
        ctx.moveTo(i * 18 * u, -52 * u);
        ctx.lineTo(i * 18 * u, -52 * u - L * 0.5);
        ctx.lineTo(i * 18 * u + L * 0.4 * (i || 1), -52 * u - L);
        ctx.strokeStyle = rgba(CU.neon, 0.55 * trazas);
        ctx.lineWidth = 2.5 * u;
        ctx.stroke();
        const ph = (t * 1.3 + side * 0.25 + i * 0.4) % 1;
        const py = -52 * u - L * 0.5 * ph;
        ctx.beginPath();
        ctx.arc(i * 18 * u, py, 3.5 * u, 0, TAU);
        ctx.fillStyle = rgba('#E6F6FF', 0.9 * trazas);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(i * 18 * u + L * 0.4 * (i || 1), -52 * u - L, 4.5 * u, 0, TAU);
        ctx.fillStyle = rgba(CU.neon, 0.8 * trazas);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // pines
  for (let side = 0; side < 4; side++) {
    ctx.save();
    ctx.rotate((side * Math.PI) / 2);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 18 * u, -38 * u);
      ctx.lineTo(i * 18 * u, -52 * u);
      ctx.strokeStyle = '#9ED8FF';
      ctx.lineWidth = 5 * u;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.shadowColor = rgba(CU.neon, 0.9 * glow);
  ctx.shadowBlur = 34 * u;
  rr(ctx, -38 * u, -38 * u, 76 * u, 76 * u, 14 * u);
  const g = ctx.createLinearGradient(0, -38 * u, 0, 38 * u);
  g.addColorStop(0, '#103A82');
  g.addColorStop(1, '#06194A');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  rr(ctx, -38 * u, -38 * u, 76 * u, 76 * u, 14 * u);
  trazo(ctx, '#8FD3FF', 3.5 * u);
  rr(ctx, -29 * u, -29 * u, 58 * u, 58 * u, 9 * u);
  trazo(ctx, rgba('#8FD3FF', 0.45), 2 * u);
  txt(ctx, 'IA', 0, 15 * u, { size: 42 * u, font: 'M900', color: '#FFFFFF' });
  ctx.restore();
}

/** Birrete (tablero, gorra y borla dorada). */
export function icoBirrete(ctx, s, { color = CU.tinta, borla = '#D6A84C' } = {}) {
  const u = u100(s);
  ctx.beginPath();
  ctx.moveTo(-26 * u, -2 * u);
  ctx.lineTo(-26 * u, 18 * u);
  ctx.quadraticCurveTo(0, 34 * u, 26 * u, 18 * u);
  ctx.lineTo(26 * u, -2 * u);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -30 * u);
  ctx.lineTo(50 * u, -9 * u);
  ctx.lineTo(0, 12 * u);
  ctx.lineTo(-50 * u, -9 * u);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -9 * u);
  ctx.lineTo(36 * u, 0);
  ctx.lineTo(36 * u, 22 * u);
  trazo(ctx, borla, 3.5 * u);
  ctx.beginPath();
  ctx.arc(36 * u, 26 * u, 5 * u, 0, TAU);
  ctx.fillStyle = borla;
  ctx.fill();
}

/** Barras que suben con una flecha de crecimiento (p 0..1). */
export function icoBarras(ctx, s, { p = 1 } = {}) {
  const u = u100(s);
  const hs = [20, 34, 50, 70];
  hs.forEach((h, i) => {
    const k = E.outBack(clamp(p * 1.6 - i * 0.18));
    if (k <= 0) return;
    const x = (-40 + i * 22) * u, hh = h * u * k;
    ctx.save();
    ctx.shadowColor = rgba(CU.neon, 0.8);
    ctx.shadowBlur = 16 * u;
    rr(ctx, x, 44 * u - hh, 16 * u, hh, 3 * u);
    const g = ctx.createLinearGradient(0, 44 * u - hh, 0, 44 * u);
    g.addColorStop(0, '#F2FAFF');
    g.addColorStop(1, '#4AA8FF');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  });
  const pa = clamp(p * 1.4 - 0.35);
  if (pa > 0) {
    const pts = [[-44, 14], [-18, -8], [2, 2], [36, -36]];
    const segs = pts.length - 1;
    const d = pa * segs;
    ctx.save();
    ctx.shadowColor = rgba(CU.neon, 0.9);
    ctx.shadowBlur = 14 * u;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * u, pts[0][1] * u);
    let end = pts[0];
    for (let i = 0; i < segs; i++) {
      const k = clamp(d - i);
      if (k <= 0) break;
      end = [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
      ctx.lineTo(end[0] * u, end[1] * u);
    }
    trazo(ctx, '#FFFFFF', 6 * u);
    if (pa > 0.95) {
      ctx.save();
      ctx.translate(36 * u, -36 * u);
      ctx.rotate(-Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(8 * u, 0);
      ctx.lineTo(-10 * u, -11 * u);
      ctx.lineTo(-10 * u, 11 * u);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

/** Laptop blanca de línea. */
export function icoLaptop(ctx, s, { color = '#FFFFFF' } = {}) {
  const u = u100(s);
  rr(ctx, -34 * u, -30 * u, 68 * u, 46 * u, 6 * u);
  trazo(ctx, color, 6 * u);
  ctx.beginPath();
  ctx.moveTo(-46 * u, 26 * u);
  ctx.lineTo(46 * u, 26 * u);
  trazo(ctx, color, 7 * u);
  ctx.beginPath();
  ctx.moveTo(-8 * u, 26 * u);
  ctx.lineTo(8 * u, 26 * u);
  trazo(ctx, CU.amarillo, 7 * u);
}

/** Certificado con sello y cintas. */
export function icoCertificado(ctx, s) {
  const u = u100(s);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8 * u;
  rr(ctx, -46 * u, -32 * u, 84 * u, 60 * u, 5 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  rr(ctx, -41 * u, -27 * u, 74 * u, 50 * u, 3 * u);
  trazo(ctx, '#2C64B0', 2.5 * u);
  for (const [y, w] of [[-15, 44], [-5, 54], [4, 38]]) {
    ctx.beginPath();
    ctx.moveTo(-32 * u, y * u);
    ctx.lineTo((-32 + w) * u, y * u);
    trazo(ctx, y < -10 ? '#2C64B0' : '#AFC3E3', (y < -10 ? 4 : 3) * u);
  }
  for (const [x, rot] of [[-7, 0.35], [7, -0.35]]) {
    ctx.save();
    ctx.translate((26 + x) * u, 26 * u);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-5 * u, 0);
    ctx.lineTo(5 * u, 0);
    ctx.lineTo(5 * u, 22 * u);
    ctx.lineTo(0, 17 * u);
    ctx.lineTo(-5 * u, 22 * u);
    ctx.closePath();
    ctx.fillStyle = '#D9432F';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(26 * u, 18 * u, 16 * u, 0, TAU);
  const g = ctx.createRadialGradient(22 * u, 13 * u, 2 * u, 26 * u, 18 * u, 16 * u);
  g.addColorStop(0, '#FFE08A');
  g.addColorStop(1, '#F08A00');
  ctx.fillStyle = g;
  ctx.fill();
  trazo(ctx, '#C46A00', 2 * u);
  ctx.beginPath();
  ctx.arc(26 * u, 18 * u, 10 * u, 0, TAU);
  trazo(ctx, 'rgba(255,255,255,0.7)', 2 * u);
}

/** Cohete (emprendedor) con llama que titila. */
export function icoCohete(ctx, s, { t = 0 } = {}) {
  const u = u100(s);
  ctx.save();
  ctx.rotate(Math.PI / 4);
  const fl = 1 + 0.25 * Math.sin(t * 30) + 0.15 * noise(t * 12, 3);
  ctx.beginPath();
  ctx.moveTo(-10 * u, 30 * u);
  ctx.quadraticCurveTo(0, (30 + 34 * fl) * u, 10 * u, 30 * u);
  ctx.closePath();
  const gf = ctx.createLinearGradient(0, 30 * u, 0, (30 + 34 * fl) * u);
  gf.addColorStop(0, '#FFF2A0');
  gf.addColorStop(0.5, '#FFB21C');
  gf.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = gf;
  ctx.fill();
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * 13 * u, 6 * u);
    ctx.lineTo(sx * 28 * u, 30 * u);
    ctx.lineTo(sx * 12 * u, 26 * u);
    ctx.closePath();
    ctx.fillStyle = '#E5484D';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(0, -46 * u);
  ctx.bezierCurveTo(20 * u, -30 * u, 18 * u, 10 * u, 13 * u, 30 * u);
  ctx.lineTo(-13 * u, 30 * u);
  ctx.bezierCurveTo(-18 * u, 10 * u, -20 * u, -30 * u, 0, -46 * u);
  ctx.closePath();
  const g = ctx.createLinearGradient(-18 * u, 0, 18 * u, 0);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(1, '#B9D4F5');
  ctx.fillStyle = g;
  ctx.fill();
  trazo(ctx, '#7F9CC8', 2 * u);
  ctx.beginPath();
  ctx.arc(0, -10 * u, 8.5 * u, 0, TAU);
  ctx.fillStyle = '#0B3A86';
  ctx.fill();
  trazo(ctx, CU.amarillo, 3.5 * u);
  ctx.restore();
}

/** Tienda con toldo a rayas (comerciante). */
export function icoTienda(ctx, s) {
  const u = u100(s);
  rr(ctx, -38 * u, -8 * u, 76 * u, 50 * u, 4 * u);
  ctx.fillStyle = '#EAF2FF';
  ctx.fill();
  trazo(ctx, '#7F9CC8', 2 * u);
  rr(ctx, -10 * u, 10 * u, 20 * u, 32 * u, 3 * u);
  ctx.fillStyle = '#0B3A86';
  ctx.fill();
  rr(ctx, -32 * u, 8 * u, 16 * u, 14 * u, 2 * u);
  ctx.fillStyle = '#9ED8FF';
  ctx.fill();
  rr(ctx, 16 * u, 8 * u, 16 * u, 14 * u, 2 * u);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const x0 = (-44 + i * 17.6) * u;
    ctx.beginPath();
    ctx.moveTo(x0 + 4 * u, -34 * u);
    ctx.lineTo(x0 + 13.6 * u, -34 * u);
    ctx.lineTo(x0 + 17.6 * u, -10 * u);
    ctx.arc(x0 + 8.8 * u, -10 * u, 8.8 * u, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#FFFFFF' : amarilloGrad(ctx, -34 * u, 0);
    ctx.fill();
  }
  rr(ctx, -40 * u, -44 * u, 80 * u, 12 * u, 4 * u);
  ctx.fillStyle = '#E5484D';
  ctx.fill();
}

/** Maletín amarillo (microempresario). */
export function icoMaletin(ctx, s) {
  const u = u100(s);
  rr(ctx, -14 * u, -36 * u, 28 * u, 16 * u, 6 * u);
  trazo(ctx, '#3B4252', 6 * u);
  rr(ctx, -42 * u, -24 * u, 84 * u, 60 * u, 9 * u);
  ctx.fillStyle = amarilloGrad(ctx, -24 * u, 36 * u);
  ctx.fill();
  trazo(ctx, CU.ambar, 2.5 * u);
  ctx.beginPath();
  ctx.moveTo(-42 * u, 0);
  ctx.lineTo(42 * u, 0);
  trazo(ctx, rgba(CU.ambar, 0.7), 3 * u);
  rr(ctx, -9 * u, -6 * u, 18 * u, 13 * u, 3 * u);
  ctx.fillStyle = '#3B4252';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-34 * u, -16 * u);
  ctx.lineTo(34 * u, -16 * u);
  trazo(ctx, 'rgba(255,255,255,0.55)', 3 * u);
}

/** Escudo con candado (ética y protección de datos). */
export function icoEscudo(ctx, s) {
  const u = u100(s);
  const forma = (k) => {
    ctx.beginPath();
    ctx.moveTo(0, -46 * k * u);
    ctx.bezierCurveTo(16 * k * u, -36 * k * u, 30 * k * u, -36 * k * u, 40 * k * u, -36 * k * u);
    ctx.bezierCurveTo(42 * k * u, 6 * k * u, 30 * k * u, 32 * k * u, 0, 48 * k * u);
    ctx.bezierCurveTo(-30 * k * u, 32 * k * u, -42 * k * u, 6 * k * u, -40 * k * u, -36 * k * u);
    ctx.bezierCurveTo(-30 * k * u, -36 * k * u, -16 * k * u, -36 * k * u, 0, -46 * k * u);
    ctx.closePath();
  };
  ctx.save();
  ctx.shadowColor = rgba(CU.neon, 0.8);
  ctx.shadowBlur = 24 * u;
  forma(1);
  const g = ctx.createLinearGradient(0, -46 * u, 0, 48 * u);
  g.addColorStop(0, '#3D8BFF');
  g.addColorStop(1, '#0B3A86');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  forma(1);
  trazo(ctx, '#BFE6FF', 3 * u);
  forma(0.8);
  trazo(ctx, rgba('#BFE6FF', 0.4), 2 * u);
  ctx.beginPath();
  ctx.arc(0, -6 * u, 11 * u, Math.PI, 0);
  trazo(ctx, '#E6EEF8', 5 * u);
  rr(ctx, -17 * u, -6 * u, 34 * u, 28 * u, 5 * u);
  ctx.fillStyle = amarilloGrad(ctx, -6 * u, 22 * u);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 5 * u, 4.5 * u, 0, TAU);
  ctx.fillStyle = CU.tinta;
  ctx.fill();
  ctx.fillRect(-2 * u, 6 * u, 4 * u, 9 * u);
}

/** Reloj con agujas que giran (vel: vueltas por segundo de la aguja larga). */
export function icoReloj(ctx, s, { t = 0, vel = 0.15 } = {}) {
  const u = u100(s);
  ctx.beginPath();
  ctx.arc(0, 0, 42 * u, 0, TAU);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  trazo(ctx, CU.amarillo, 7 * u);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 30 * u, Math.sin(a) * 30 * u);
    ctx.lineTo(Math.cos(a) * (i % 3 ? 33 : 35) * u, Math.sin(a) * (i % 3 ? 33 : 35) * u);
    trazo(ctx, '#7F9CC8', (i % 3 ? 2 : 3.5) * u);
  }
  const am = t * vel * TAU, ah = am / 12;
  for (const [a, L, lw, c] of [[ah, 18, 6, CU.tinta], [am, 27, 4, '#1D5FD6']]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(a) * L * u, -Math.cos(a) * L * u);
    trazo(ctx, c, lw * u);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 5 * u, 0, TAU);
  ctx.fillStyle = CU.amarilloOscuro;
  ctx.fill();
}

/** Corona dorada. */
export function icoCorona(ctx, s) {
  const u = u100(s);
  ctx.beginPath();
  ctx.moveTo(-40 * u, 24 * u);
  ctx.lineTo(-44 * u, -22 * u);
  ctx.lineTo(-20 * u, 0);
  ctx.lineTo(0, -32 * u);
  ctx.lineTo(20 * u, 0);
  ctx.lineTo(44 * u, -22 * u);
  ctx.lineTo(40 * u, 24 * u);
  ctx.closePath();
  ctx.fillStyle = amarilloGrad(ctx, -32 * u, 24 * u);
  ctx.fill();
  trazo(ctx, CU.ambar, 3 * u);
  rr(ctx, -40 * u, 18 * u, 80 * u, 12 * u, 4 * u);
  ctx.fillStyle = '#F2A000';
  ctx.fill();
  for (const [x, y, c] of [[-44, -22, '#E5484D'], [0, -32, '#45B4FF'], [44, -22, '#E5484D']]) {
    ctx.beginPath();
    ctx.arc(x * u, y * u, 6 * u, 0, TAU);
    ctx.fillStyle = c;
    ctx.fill();
  }
}

/** Persona (silueta). */
export function icoPersona(ctx, s, { color = '#FFFFFF' } = {}) {
  const u = u100(s);
  ctx.beginPath();
  ctx.arc(0, -18 * u, 18 * u, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-34 * u, 40 * u);
  ctx.bezierCurveTo(-34 * u, 4 * u, 34 * u, 4 * u, 34 * u, 40 * u);
  ctx.closePath();
  ctx.fill();
}

/** Varita mágica con destellos (la IA crea). */
export function icoVarita(ctx, s, { t = 0 } = {}) {
  const u = u100(s);
  ctx.save();
  ctx.rotate(-0.7);
  rr(ctx, -6 * u, -10 * u, 12 * u, 64 * u, 6 * u);
  ctx.fillStyle = '#1A2238';
  ctx.fill();
  rr(ctx, -6 * u, -10 * u, 12 * u, 14 * u, 6 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  sparkle(ctx, 22 * u, -30 * u, 20 * u * (0.8 + 0.2 * Math.sin(t * 9)), CU.amarillo, t);
  sparkle(ctx, 40 * u, -6 * u, 9 * u, '#FFFFFF', -t);
  sparkle(ctx, 2 * u, -48 * u, 8 * u, '#FFFFFF', t * 1.3);
}

/** Check verde en círculo (p 0..1). */
export function checkVerde(ctx, x, y, r, p, color = CU.verde) {
  if (p <= 0) return;
  const k = spring(p * 0.55, 3, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  checkStroke(ctx, 0, 0, r * 1.15, clamp(p * 1.7 - 0.2), '#FFFFFF', r * 0.28);
  ctx.restore();
}

// ------------------------------------------------------------------ tira de las 10 sesiones
/**
 * Tira de 10 casillas numeradas. enc[i] = momento en que la sesión i+1 se marca (o null); act: lista de
 * sesiones resaltadas (escena actual). k: entrada (0..1, en cascada).
 */
export function tiraSesiones(ctx, t, { y = 300, k = 1, enc = [], act = [], ola = null } = {}) {
  if (k <= 0.001) return;
  const n = 10, cw = 80, gap = 12, w = n * cw + (n - 1) * gap, x0 = (W - w) / 2;
  for (let i = 0; i < n; i++) {
    const ki = E.outBack(clamp(k * 1.8 - i * 0.08));
    if (ki <= 0.001) continue;
    const cx = x0 + i * (cw + gap) + cw / 2;
    const on = enc[i] != null ? clamp((t - enc[i]) / 0.25) : 0;
    const activa = act.includes(i + 1) ? 1 : 0;
    const wave = ola != null ? Math.max(0, Math.sin(Math.PI * clamp((t - ola - i * 0.05) / 0.35))) : 0;
    const jump = (spring(t - (enc[i] ?? 1e9), 3, 0.35) > 0 ? Math.sin(Math.PI * clamp((t - enc[i]) / 0.3)) * 14 : 0) + wave * 16;
    ctx.save();
    ctx.translate(cx, y - jump);
    ctx.scale(ki, ki);
    ctx.globalAlpha *= clamp(ki * 2);
    if (on > 0) {
      ctx.save();
      ctx.shadowColor = rgba(CU.amarillo, 0.55 * on + 0.35 * activa);
      ctx.shadowBlur = 16 + 18 * activa;
      rr(ctx, -cw / 2, -cw / 2, cw, cw, 18);
      ctx.fillStyle = amarilloGrad(ctx, -cw / 2, cw / 2);
      ctx.globalAlpha *= on;
      ctx.fill();
      ctx.restore();
    }
    if (on < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - on;
      rr(ctx, -cw / 2, -cw / 2, cw, cw, 18);
      ctx.fillStyle = 'rgba(10,36,84,0.85)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(160,215,255,0.55)';
      ctx.stroke();
      ctx.restore();
    }
    if (activa && on > 0) {
      rr(ctx, -cw / 2 - 5, -cw / 2 - 5, cw + 10, cw + 10, 22);
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgba('#FFFFFF', 0.85 * on);
      ctx.stroke();
    }
    txt(ctx, String(i + 1), 0, 13, { size: 36, font: 'M900', color: on > 0.5 ? CU.tinta : 'rgba(255,255,255,0.6)' });
    ctx.restore();
  }
}

// ------------------------------------------------------------------ cierre
/**
 * Tarjeta final: panel blanco con el logo oficial, el lema, el botón de WhatsApp y la web.
 * tIn: entrada; tLema: lema palabra por palabra; tWa / tWeb: contacto; nota: línea pequeña bajo el lema.
 */
export function finalCurso(ctx, t, { tIn, tLema, tWa, tWeb, lema = ['Impulsamos tu', 'crecimiento empresarial'], nota = null }) {
  const k = spring(t - tIn, 2.4, 0.62);
  if (k <= 0.001) return;
  const P = { x: 540, y: 930, w: 940, h: 1090 };
  ctx.save();
  ctx.translate(0, (1 - k) * 900);
  ctx.globalAlpha *= clamp(k * 3);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 42);
  ctx.clip();
  ctx.fillStyle = oroGrad(ctx, P.x - P.w / 2, P.x + P.w / 2);
  ctx.fillRect(P.x - P.w / 2, P.y - P.h / 2, P.w, 14);
  ctx.restore();
  const lk = E.outBack(clamp((t - tIn - 0.15) / 0.5));
  drawLogo(ctx, LOGO.full, P.x, P.y - P.h / 2 + 215, 370, { alpha: clamp(lk * 2), scale: lerp(0.7, 1, lk) });
  // lema
  const y0 = P.y + 40;
  lema.forEach((ln, i) => {
    const p = E.outCubic(prog(t, tLema + i * 0.32, 0.45));
    if (p <= 0) return;
    const size = i === 0 ? 50 : fitSize(ctx, ln, 60, 'M900i', P.w - 120);
    ctx.save();
    ctx.globalAlpha *= p;
    ctx.translate(0, (1 - p) * 20);
    if (i === 0) txt(ctx, ln, P.x, y0, { size, font: 'M800i', color: CU.navy });
    else {
      ctx.font = `${size}px M900i`;
      ctx.textAlign = 'center';
      ctx.fillStyle = oroGrad(ctx, P.x - 400, P.x + 400);
      ctx.fillText(ln, P.x, y0 + 72);
    }
    ctx.restore();
  });
  if (nota) {
    const np = clamp((t - tLema - 0.8) / 0.4);
    if (np > 0) txt(ctx, nota, P.x, y0 + 140, { size: 30, font: 'M700', color: rgba('#5C6B84', np) });
  }
  waButton(ctx, P.x, P.y + 300, t > tWa ? spring(t - tWa, 3, 0.5) : 0, t, tWa);
  webPill(ctx, P.x, P.y + 440, t > tWeb ? spring(t - tWeb, 3, 0.5) : 0);
  ctx.restore();
}
