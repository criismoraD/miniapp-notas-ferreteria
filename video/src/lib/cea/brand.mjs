// GROUP CEA: paleta (medida en el logo oficial), fuentes, logos y fondos azul marino + dorado.
import { GlobalFonts, loadImage, createCanvas } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, E, lerp, prog, rgba, rng, spring, TAU } from '../core.mjs';
import { rr, circle } from '../draw.mjs';
import { W, H } from '../fx.mjs';

// Azul marino #01255D y dorado #9E7024 → #D29D40 (mediana #BE8B33), tomados de assets/cea/*.webp
export const CEA = {
  navy: '#01255D',
  navyDeep: '#001A45',
  navyDark: '#000E2A',
  navyMid: '#0B3A80',
  navyLight: '#2A5BAA',
  navySoft: '#DDE6F4',
  gold: '#BE8B33',
  goldDeep: '#9E7024',
  goldLight: '#D6A84C',
  goldBright: '#F1CB6E',
  goldPale: '#F6E6C2',
  white: '#FFFFFF',
  paper: '#F8F6F1',
  ink: '#0B1B33',
  line: '#D3DBE8',
  lineSoft: '#E7ECF4',
  muted: '#5C6B84',
  red: '#D6453A',
};

export function registerCeaFonts() {
  const f = (pkg, file) => path.join(VIDEO, 'node_modules/@fontsource', pkg, 'files', file);
  for (const w of [500, 600, 700, 800, 900]) {
    GlobalFonts.registerFromPath(f('montserrat', `montserrat-latin-${w}-normal.woff2`), `M${w}`);
  }
  for (const w of [700, 800, 900]) {
    GlobalFonts.registerFromPath(f('playfair-display', `playfair-display-latin-${w}-normal.woff2`), `PF${w}`);
  }
  GlobalFonts.registerFromPath(f('playfair-display', 'playfair-display-latin-800-italic.woff2'), 'PF800i');
}

/** Degradado dorado metálico (como el del logo) entre dos puntos. */
export function goldGrad(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#A87A2A');
  g.addColorStop(0.35, '#D9AA4E');
  g.addColorStop(0.55, '#F0C867');
  g.addColorStop(0.8, '#C89536');
  g.addColorStop(1, '#9E7024');
  return g;
}

// ------------------------------------------------------------------ logos
export const LOGO = {};

function cropAlpha(img, pad = 4) {
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(c.width - 1, x1 + pad); y1 = Math.min(c.height - 1, y1 + pad);
  const out = createCanvas(x1 - x0 + 1, y1 - y0 + 1);
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  out.y0 = y0;
  return out;
}

/** Versión en negativo para fondos azules: el azul del logo pasa a blanco, el dorado se mantiene. */
function negative(src, to = [255, 255, 255]) {
  const c = createCanvas(src.width, src.height);
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    if (d[i + 2] > d[i] + 12) { d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; }
  }
  ctx.putImageData(id, 0, 0);
  return c;
}

export async function loadCeaLogos() {
  const dir = path.join(VIDEO, 'assets', 'cea');
  LOGO.iso = cropAlpha(await loadImage(path.join(dir, 'isotipo.webp')));
  LOGO.isoNeg = negative(LOGO.iso);
  const full = cropAlpha(await loadImage(path.join(dir, 'logo.webp')));
  LOGO.full = full;
  LOGO.fullNeg = negative(full);
  // Franjas del logo completo (filas medidas en el archivo original): isotipo 98–816,
  // «GROUP CEA» 902–1021, línea con rombo 1084–1131 y lema 1178–1245.
  const f = (y) => (y - full.y0) / full.height;
  LOGO.bands = {
    iso: [0, f(860)],
    word: [f(860), f(1052)],
    rule: [f(1052), f(1155)],
    tag: [f(1155), 1],
  };
}

/** Dibuja una imagen de logo centrada en (cx, cy) con ancho w. */
export function drawLogo(ctx, img, cx, cy, w, { alpha = 1, scale = 1, rot = 0 } = {}) {
  if (alpha <= 0.001 || scale <= 0.001) return;
  const h = (w * img.height) / img.width;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/** Marca pequeña arriba a la izquierda: isotipo en negativo + «GROUP CEA». */
export function brandBug(ctx, t, { alpha = 1, x = 64, y = 128, h = 58 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const img = LOGO.isoNeg;
  const w = (h * img.width) / img.height;
  ctx.drawImage(img, x, y - h / 2, w, h);
  ctx.font = '30px M800';
  ctx.letterSpacing = '5px';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('GROUP', x + w + 16, y + 2);
  const gw = ctx.measureText('GROUP ').width;
  ctx.fillStyle = goldGrad(ctx, x + w + 16 + gw, y - 16, x + w + 16 + gw + 80, y + 16);
  ctx.fillText('CEA', x + w + 16 + gw, y + 2);
  ctx.restore();
}

// ------------------------------------------------------------------ fondos
// Textura fija (retícula de puntos + viñeta) cacheada.
let gridTile = null;
function grid() {
  if (gridTile) return gridTile;
  gridTile = createCanvas(W, H);
  const g = gridTile.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.055)';
  for (let y = 30; y < H; y += 54) for (let x = 27; x < W; x += 54) { g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
  const v = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, H * 0.85);
  v.addColorStop(0, 'rgba(0,8,26,0)');
  v.addColorStop(1, 'rgba(0,8,26,0.55)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  return gridTile;
}

// Nodos de un "mapa conceptual" de fondo que derivan lentamente.
const NODES = (() => {
  const r = rng(11);
  return Array.from({ length: 24 }, () => ({ x: r() * W, y: r() * H, vx: (r() - 0.5) * 14, vy: (r() - 0.5) * 14, s: 3 + r() * 5, ph: r() * TAU }));
})();
const DUST = (() => {
  const r = rng(29);
  return Array.from({ length: 30 }, () => ({ x: r() * W, y: r() * H, s: 1.5 + r() * 4, v: 10 + r() * 26, ph: r() * TAU, a: 0.2 + r() * 0.5 }));
})();

export function bgNavy(ctx, t, { cx = W / 2, cy = H * 0.36, net = 1 } = {}) {
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 1450);
  g.addColorStop(0, '#0D3F8A');
  g.addColorStop(0.45, CEA.navy);
  g.addColorStop(1, CEA.navyDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // halo dorado muy tenue
  const hg = ctx.createRadialGradient(W * 0.82, H * 0.18, 0, W * 0.82, H * 0.18, 700);
  hg.addColorStop(0, 'rgba(214,168,76,0.13)');
  hg.addColorStop(1, 'rgba(214,168,76,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(grid(), 0, 0);
  if (net > 0) {
    const pts = NODES.map((n) => {
      const x = ((n.x + n.vx * t + Math.sin(t * 0.3 + n.ph) * 20) % (W + 200) + W + 200) % (W + 200) - 100;
      const y = ((n.y + n.vy * t + Math.cos(t * 0.25 + n.ph) * 20) % (H + 200) + H + 200) % (H + 200) - 100;
      return [x, y, n.s];
    });
    ctx.save();
    ctx.lineWidth = 1.6;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < 330) {
          ctx.strokeStyle = rgba(CEA.goldLight, 0.13 * (1 - d / 330) * net);
          ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
        }
      }
    }
    for (const [x, y, s] of pts) circle(ctx, x, y, s, rgba(CEA.goldLight, 0.22 * net));
    ctx.restore();
  }
  for (const p of DUST) {
    const y = ((p.y - t * p.v) % (H + 60) + H + 60) % (H + 60) - 30;
    const x = p.x + Math.sin(t * 0.7 + p.ph) * 18;
    circle(ctx, x, y, p.s, rgba(CEA.goldBright, p.a * 0.35));
  }
}

/** Fondo claro del cierre: papel blanco con retícula azul y filetes dorados. */
export function bgPaper(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(1, '#EEF2F8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.fillStyle = 'rgba(1,37,93,0.06)';
  for (let y = 30; y < H; y += 54) for (let x = 27; x < W; x += 54) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill(); }
  // filetes dorados en esquinas
  ctx.strokeStyle = goldGrad(ctx, 0, 0, W, 0);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const k = 120;
  for (const [x, y, sx, sy] of [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + sy * k); ctx.lineTo(x, y); ctx.lineTo(x + sx * k, y); ctx.stroke();
  }
  ctx.restore();
  // brillo suave
  const hg = ctx.createRadialGradient(W / 2, H * 0.32, 0, W / 2, H * 0.32, 760);
  hg.addColorStop(0, 'rgba(241,203,110,0.16)');
  hg.addColorStop(1, 'rgba(241,203,110,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ encabezado de paso
/** «PASO n» + título + barra de progreso. tIn/tOut controlan la entrada/salida. */
export function stepHeader(ctx, t, { n, total = 3, title, tIn, tOut = null, y = 262, label: lbl = null }) {
  if (t < tIn - 0.01) return;
  const pOut = tOut == null ? 0 : E.inCubic(prog(t, tOut, 0.32));
  if (pOut >= 1) return;
  const s = spring(t - tIn, 2.8, 0.55);
  const a = clamp((t - tIn) / 0.2) * (1 - pOut);
  ctx.save();
  ctx.globalAlpha *= a;
  // píldora dorada (por defecto «PASO n»; p. ej. «RUTA 1»)
  const label = lbl || `PASO ${n}`;
  ctx.font = '34px M800';
  ctx.letterSpacing = '6px';
  const tw = ctx.measureText(label).width;
  const pw = tw + 70, ph = 64;
  ctx.save();
  ctx.translate(W / 2, y - pOut * 40);
  ctx.scale(lerp(0.6, 1, s), lerp(0.6, 1, s));
  rr(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = goldGrad(ctx, -pw / 2, 0, pw / 2, 0);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = CEA.navyDeep;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 3, 2);
  ctx.restore();
  // título palabra por palabra
  const words = title.split(' ');
  ctx.font = '76px M800';
  ctx.letterSpacing = '-1px';
  ctx.textBaseline = 'alphabetic';
  let sp = ctx.measureText(' ').width;
  let ws = words.map((w) => ctx.measureText(w).width);
  let totalW = ws.reduce((p, c) => p + c, 0) + sp * (words.length - 1);
  if (totalW > 940) {                       // títulos largos: se reduce el cuerpo para que quepan
    ctx.font = `${Math.floor(76 * 940 / totalW)}px M800`;
    sp = ctx.measureText(' ').width;
    ws = words.map((w) => ctx.measureText(w).width);
    totalW = ws.reduce((p, c) => p + c, 0) + sp * (words.length - 1);
  }
  let x = W / 2 - totalW / 2;
  const by = y + 118 - pOut * 40;
  words.forEach((w, i) => {
    const p = E.outCubic(prog(t, tIn + 0.12 + i * 0.09, 0.45));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 20, by - 80, ws[i] + 40, 100);
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(w, x, by + (1 - p) * 90);
    ctx.restore();
    x += ws[i] + sp;
  });
  // progreso
  const bw = 70, gap = 14;
  const x0 = W / 2 - (total * bw + (total - 1) * gap) / 2;
  for (let i = 0; i < total; i++) {
    const on = i < n;
    const fillP = i === n - 1 ? E.outCubic(prog(t, tIn + 0.3, 0.5)) : on ? 1 : 0;
    rr(ctx, x0 + i * (bw + gap), by + 34, bw, 10, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    if (fillP > 0) {
      rr(ctx, x0 + i * (bw + gap), by + 34, bw * fillP, 10, 5);
      ctx.fillStyle = goldGrad(ctx, x0, 0, x0 + total * bw, 0);
      ctx.fill();
    }
  }
  ctx.restore();
}
