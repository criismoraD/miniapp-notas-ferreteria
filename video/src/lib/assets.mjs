// Carga de fuentes, imágenes de la app (fotos de producto, patrón) e íconos.
import { GlobalFonts, loadImage, createCanvas, Path2D } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { commerceTile } from './glyphs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const VIDEO = path.resolve(here, '../..');
export const REPO = path.resolve(VIDEO, '..');
export const RES = path.join(REPO, 'app/src/main/res');
export const BUILD = path.join(VIDEO, 'build');

// Paleta "Terracota & Crema" (fuente de verdad: app/src/main/res/values/colors.xml)
export const C = {
  terra: '#C05B36',
  terraDeep: '#A44A2A',
  terraLight: '#D8774F',
  peach: '#F0A987',
  peachSoft: '#F6DCCF',
  peachIce: '#FBF1EA',
  cream: '#F7F3EE',
  white: '#FFFEFA',
  container: '#EEE7E0',
  containerHi: '#E4DBD2',
  cocoa: '#46332B',
  cocoa2: '#5C463C',
  cocoaDark: '#2A1F1A',
  ink: '#2E2622',
  muted: '#6B5D54',
  outline: '#A08D80',
  hair: '#E2D8CF',
  onTerra: '#FFF6F0',
  onCocoa: '#F6EDE7',
  labelDark: '#CBB6AB',
  mutedDark: '#E8DDD6',
  success: '#147A48',
  successSoft: '#DDF0E4',
  wa: '#25D366',
  waDeep: '#128C4A',
  yape: '#742284',
  plin: '#0BB3C6',
};

/** Lee los colores directamente de colors.xml para no duplicar la paleta. */
export function paletteFromXml() {
  const xml = fs.readFileSync(path.join(RES, 'values/colors.xml'), 'utf8');
  const out = {};
  for (const m of xml.matchAll(/<color name="([^"]+)">#(?:FF)?([0-9A-Fa-f]{6})<\/color>/g)) out[m[1]] = '#' + m[2];
  return out;
}

export function registerFonts() {
  const f = (pkg, file) => path.join(VIDEO, 'node_modules/@fontsource', pkg, 'files', file);
  for (const w of [400, 500, 600, 700, 800, 900]) {
    GlobalFonts.registerFromPath(f('poppins', `poppins-latin-${w}-normal.woff2`), `P${w}`);
  }
  for (const w of [400, 500, 700]) {
    GlobalFonts.registerFromPath(f('roboto', `roboto-latin-${w}-normal.woff2`), `R${w}`);
  }
  for (const w of [500, 700]) {
    GlobalFonts.registerFromPath(f('caveat', `caveat-latin-${w}-normal.woff2`), `CV${w}`);
  }
}

// ------------------------------- íconos -------------------------------
// Íconos vectoriales de la propia app (res/drawable/ic_*.xml) + Material Icons.
const MATERIAL = {
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  sparkle:
    'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z',
  chat: 'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
  card: 'M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  receipt:
    'M18 17H6v-2h12v2zm0-4H6v-2h12v2zm0-4H6V7h12v2zM3 22l1.5-1.5L6 22l1.5-1.5L9 22l1.5-1.5L12 22l1.5-1.5L15 22l1.5-1.5L18 22l1.5-1.5L21 22V2l-1.5 1.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2 4.5 3.5 3 2v20z',
  trending: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  bolt: 'M7 2v11h3v9l7-12h-4l4-8z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  close:
    'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  cart: 'M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z',
  wallet:
    'M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
};
const APP_ICONS = {
  mic: 'ic_mic_24',
  camera: 'ic_camera_24',
  add: 'ic_add_24',
  chevron: 'ic_chevron_right_24',
  file: 'ic_file_24',
  home: 'ic_nav_home',
  inventory: 'ic_nav_inventory',
  sales: 'ic_nav_sales',
  person: 'ic_person_24',
  search: 'ic_search_24',
  share: 'ic_share_24',
};
export const ICONS = {};
export function loadIcons() {
  for (const [k, file] of Object.entries(APP_ICONS)) {
    const xml = fs.readFileSync(path.join(RES, 'drawable', file + '.xml'), 'utf8');
    const d = [...xml.matchAll(/pathData="([^"]+)"/g)].map((m) => m[1]).join(' ');
    ICONS[k] = new Path2D(d);
  }
  for (const [k, d] of Object.entries(MATERIAL)) ICONS[k] = new Path2D(d);
}

// ------------------------------- imágenes -------------------------------
export const IMG = {};

/** Recorta una imagen tipo "cover" a un lienzo cuadrado (o w×h) cacheado. */
function coverCanvas(img, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh);
  return c;
}

const PRODUCTS = {
  hammer: ['product_hammer.jpg', 1.25, 0.5, 0.5],
  nails: ['product_nails.jpg', 1.0, 0.5, 0.5],
  paint: ['product_paint.jpg', 1.15, 0.45, 0.5],
  wrench: ['product_wrench.jpg', 1.15, 0.5, 0.5],
  bulb: ['product_bulb.jpg', 1.1, 0.55, 0.5],
  pvc: ['product_pvc.jpg', 1.05, 0.5, 0.5],
  tape: ['product_tape.jpg', 1.1, 0.5, 0.5],
  drill: ['product_drill.jpg', 1.15, 0.5, 0.5],
  pliers: ['product_pliers.jpg', 1.1, 0.5, 0.5],
  alicate: ['product_alicate.jpg', 1.1, 0.5, 0.5],
  valve: ['product_valve.jpg', 1.1, 0.5, 0.5],
  // rubro "Venta de Café" de la app
  americano: ['product_americano.jpg', 1.3, 0.42, 0.62],
  queque: ['product_queque_zanahoria.jpg', 1.3, 0.45, 0.62],
  latte: ['product_latte.jpg', 1.25, 0.47, 0.58],
  cappuccino: ['product_cappuccino.jpg', 1.25, 0.5, 0.55],
  croissant: ['product_croissant.jpg', 1.25, 0.62, 0.5],
};

// Fotos de producto (generadas con IA) para los ejemplos de otros rubros:
// video/assets/img/negocios/<archivo>  [archivo, zoom, fx, fy]
const NEGOCIOS = {
  jean: ['jean.jpg', 1.12, 0.5, 0.5],
  casaca: ['casaca.jpg', 1.08, 0.5, 0.5],
  zapatillas: ['zapatillas.jpg', 1.15, 0.5, 0.5],
  cuaderno: ['cuaderno.jpg', 1.2, 0.5, 0.5],
  colores: ['colores.jpg', 1.15, 0.5, 0.45],
  lapices: ['lapices.jpg', 1.12, 0.5, 0.5],
  tajador: ['tajador.jpg', 1.3, 0.5, 0.5],
};

/** Recorta el ícono real de la app (adaptive icon, foreground xxxhdpi) a su cuadrado visible. */
function cropAppIcon(img) {
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  const size = Math.max(x1 - x0 + 1, y1 - y0 + 1);
  const out = createCanvas(size, size);
  out.getContext('2d').drawImage(c, x0, y0, size, size, 0, 0, size, size);
  return out;
}

/** Convierte el patrón de herramientas (PNG crema) en un mosaico transparente teñido. */
function tintPattern(img, color, size) {
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  // Color de fondo estimado del patrón (esquina superior izquierda promediada)
  let br = 0, bg = 0, bb = 0, n = 0;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
    const i = (y * c.width + x) * 4; br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n++;
  }
  br /= n; bg /= n; bb /= n;
  const [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.sqrt((d[i] - br) ** 2 + (d[i + 1] - bg) ** 2 + (d[i + 2] - bb) ** 2);
    const a = Math.max(0, Math.min(1, (dist - 18) / 90));
    d[i] = cr; d[i + 1] = cg; d[i + 2] = cb; d[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(id, 0, 0);
  const out = createCanvas(size, size);
  out.getContext('2d').drawImage(c, 0, 0, size, size);
  return out;
}

export async function loadImages() {
  const nodpi = path.join(RES, 'drawable-nodpi');
  for (const [k, [file, zoom, fx, fy]] of Object.entries(PRODUCTS)) {
    const img = await loadImage(path.join(nodpi, file));
    IMG[k] = coverCanvas(img, 240, 240, zoom, fx, fy);
  }
  IMG.appIcon = cropAppIcon(await loadImage(path.join(RES, 'drawable-xxxhdpi', 'ic_launcher_foreground.png')));
  const img = path.join(VIDEO, 'assets', 'img');
  if (fs.existsSync(path.join(img, 'brocha_foto.jpg'))) {
    const foto = await loadImage(path.join(img, 'brocha_foto.jpg'));
    IMG.brochaFoto = coverCanvas(foto, 720, 1120, 1.0, 0.5, 0.55);
    const cat = await loadImage(path.join(img, 'brocha_catalogo.jpg'));
    IMG.brochaCat = coverCanvas(cat, 480, 360, 1.12, 0.5, 0.5);
    IMG.brochaThumb = coverCanvas(cat, 240, 240, 1.25, 0.5, 0.48);
  }
  const neg = path.join(img, 'negocios');
  if (fs.existsSync(neg)) {
    for (const [k, [file, zoom, fx, fy]] of Object.entries(NEGOCIOS)) {
      IMG[k] = coverCanvas(await loadImage(path.join(neg, file)), 240, 240, zoom, fx, fy);
    }
    const foto = await loadImage(path.join(neg, 'polo_foto.jpg'));
    IMG.poloFoto = coverCanvas(foto, 720, 1120, 1.0, 0.5, 0.5);
    const cat = await loadImage(path.join(neg, 'polo_catalogo.jpg'));
    IMG.poloCat = coverCanvas(cat, 480, 360, 1.0, 0.5, 0.5);
    IMG.poloThumb = coverCanvas(cat, 240, 240, 1.3, 0.5, 0.5);
  }
  // Patrones de fondo: herramientas (el de la app) o íconos de comercio (cualquier rubro)
  const pat = await loadImage(path.join(nodpi, 'patron_ferreteria.png'));
  const colors = { patTerra: '#C05B36', patCocoa: '#46332B', patCream: '#FFF6F0', patPeach: '#F0A987' };
  for (const [k, col] of Object.entries(colors)) {
    PATTERNS.herramientas[k] = tintPattern(pat, col, 520);
    PATTERNS.comercio[k] = commerceTile(col, 520);
  }
  usePattern('herramientas');
}

const PATTERNS = { herramientas: {}, comercio: {} };
/** Elige el patrón de fondo de los videos y de la app: 'herramientas' | 'comercio'. */
export function usePattern(kind) {
  Object.assign(IMG, PATTERNS[kind]);
}

export async function loadAll() {
  registerFonts();
  loadIcons();
  await loadImages();
}

export const projectBuild = (project) => path.join(BUILD, project);

export function loadTimeline(project = 'anuncio') {
  const p = path.join(projectBuild(project), 'timeline.json');
  if (!fs.existsSync(p)) throw new Error(`Falta ${p}: ejecuta primero tools/audio_prep.py --project ${project}`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
