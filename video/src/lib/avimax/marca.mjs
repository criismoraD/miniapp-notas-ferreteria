// AviMax · identidad visual para el video promocional (tomada de la web avimax-by-dc.web.app: estilos.css e index.html).
// Tema oscuro de la web («amarillo pollito» sobre negro cálido), tipografía Inter y el logo «AM» (cuadrado redondeado
// con degradado amarillo; la web no tiene otro logo). Aquí van los tokens, el texto, el logo, las piezas de interfaz
// (pastillas, botones, tarjetas, íconos), el fondo del hero y el dibujo de imágenes en perspectiva (capturas en 3D).
import { GlobalFonts, createCanvas, Path2D } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, lerp, TAU } from '../core.mjs';

// ------------------------------------------------------------------ fuentes (Inter, como la web)
const INTER = (w) => path.join(VIDEO, 'node_modules/@fontsource/inter/files', `inter-latin-${w}-normal.woff2`);
for (const w of [400, 500, 600, 700, 800, 900]) GlobalFonts.registerFromPath(INTER(w), `I${w}`);

// ------------------------------------------------------------------ tokens ([data-tema='oscuro'] de estilos.css)
export const TK = {
  fondo: '#0f0d08', superficie: '#17140c', superficie2: '#14110a', superficie3: '#1f1a10',
  borde: '#2b2517', bordeFuerte: '#3d3520',
  texto: '#f6efdd', textoSuave: '#c0b39a', textoTenue: '#9a8f76',
  acento: '#ffd873', acento2: '#f5c94a', acentoSuave: '#2a2109', acentoBorde: '#443614',
  marca: '#ffd23f', marca2: '#f5c118', ambar: '#e0a800', marcaTexto: '#2a2005',
  ok: '#6fce78', okBg: '#16301a', warn: '#f0a44a', warnBg: '#2f2312', error: '#ff9d93', errorBg: '#2b1512',
  rojo: '#ff5a4e', wa: '#25d366', azul: '#7cb8e6', azulBg: '#12222e',
  // claro (tarjeta amarilla del cierre)
  claroTexto: '#241a05', claroTexto2: '#2a2005',
};

// ------------------------------------------------------------------ utilidades
export const eo = (k) => 1 - (1 - clamp(k)) ** 3;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; };
export const eback = (k, s = 1.6) => { k = clamp(k); return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
export const ventanaT = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * (1 - clamp((t - (b - fo)) / fo));

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
}

export function txt(ctx, s, x, y, { f = 'I600', size = 24, color = TK.texto, align = 'left', base = 'alphabetic', ls = 0, alpha = 1, maxW = null } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.font = `${size}px ${f}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.globalAlpha *= alpha;
  if (ls) ctx.letterSpacing = `${ls}px`;
  if (maxW) ctx.fillText(s, x, y, maxW); else ctx.fillText(s, x, y);
  ctx.restore();
}

export function medir(ctx, s, f, size, ls = 0) {
  ctx.save();
  ctx.font = `${size}px ${f}`;
  if (ls) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

export function sombra(ctx, color = 'rgba(0,0,0,0.45)', blur = 40, y = 18, x = 0) {
  ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetX = x; ctx.shadowOffsetY = y;
}
export function sinSombra(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }

// ------------------------------------------------------------------ logo «AM»
/** Cuadrado del logo centrado en (cx, cy), lado s. brillo: destello que cruza (0…1). */
export function logoAM(ctx, cx, cy, s, { brillo = -1, alpha = 1, glow = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const r = s * 0.29, x = cx - s / 2, y = cy - s / 2;
  if (glow > 0) {
    const g = ctx.createRadialGradient(cx, cy + s * 0.15, s * 0.2, cx, cy + s * 0.15, s * 1.3);
    g.addColorStop(0, `rgba(255,210,63,${0.32 * glow})`);
    g.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - s * 1.4, cy - s * 1.3, s * 2.8, s * 2.8);
  }
  // canto inferior (volumen)
  rr(ctx, x, y + s * 0.06, s, s, r);
  ctx.fillStyle = '#9c7400';
  ctx.fill();
  // cara con degradado de 140° (#ffd23f → #e0a800)
  const gr = ctx.createLinearGradient(x, y, x + s, y + s);
  gr.addColorStop(0, '#ffd23f'); gr.addColorStop(1, '#e0a800');
  rr(ctx, x, y, s, s, r);
  ctx.fillStyle = gr;
  ctx.fill();
  // luz interior arriba (inset 0 1px 0 rgba(255,255,255,.45))
  ctx.save();
  rr(ctx, x, y, s, s, r); ctx.clip();
  const gl = ctx.createLinearGradient(0, y, 0, y + s * 0.5);
  gl.addColorStop(0, 'rgba(255,255,255,0.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(x, y, s, s * 0.5);
  if (brillo >= 0 && brillo <= 1) {
    const bx = x - s + brillo * s * 3;
    const gb = ctx.createLinearGradient(bx - s * 0.3, y, bx + s * 0.3, y + s);
    gb.addColorStop(0, 'rgba(255,255,255,0)'); gb.addColorStop(0.5, 'rgba(255,255,255,0.65)'); gb.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gb; ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
  txt(ctx, 'AM', cx, cy + s * 0.135, { f: 'I800', size: s * 0.37, color: TK.marcaTexto, align: 'center', ls: -s * 0.0075 });
  ctx.restore();
}

/** Logo completo (cuadrado + «AviMax» + «CONTROL DE LOTES»). (x, y) = centro del cuadrado. Devuelve el ancho total. */
export function marcaAviMax(ctx, x, y, s, { alpha = 1, kTexto = 1, claro = false, brillo = -1 } = {}) {
  logoAM(ctx, x, y, s, { alpha, brillo, glow: claro ? 0 : 0.8 });
  const tx = x + s * 0.5 + s * 0.27;
  const a = alpha * clamp(kTexto);
  const dx = (1 - eo(kTexto)) * -s * 0.4;
  txt(ctx, 'AviMax', tx + dx, y + s * 0.05, { f: 'I800', size: s * 0.42, color: claro ? TK.claroTexto : TK.texto, alpha: a, ls: -s * 0.004 });
  txt(ctx, 'CONTROL DE LOTES', tx + dx, y + s * 0.38, { f: 'I600', size: s * 0.17, color: claro ? '#6b5512' : TK.textoTenue, alpha: a, ls: s * 0.012 });
  return s * 0.77 + medir(ctx, 'AviMax', 'I800', s * 0.42);
}

// ------------------------------------------------------------------ piezas de interfaz
/** Pastilla con texto. estilo: acento | ok | warn | error | neutro | marca | azul. Devuelve el ancho. */
export function pastilla(ctx, x, y, s, { estilo = 'acento', size = 22, f = 'I700', alpha = 1, align = 'left', punto = false, ls = 0, padX = null, h = null } = {}) {
  const E = {
    acento: [TK.acentoSuave, TK.acento, TK.acentoBorde], ok: [TK.okBg, TK.ok, 'rgba(111,206,120,0.35)'],
    warn: [TK.warnBg, TK.warn, 'rgba(240,164,74,0.35)'], error: ['#3a1714', TK.error, 'rgba(255,157,147,0.35)'],
    neutro: [TK.superficie3, TK.textoSuave, TK.borde], marca: [TK.marca, TK.marcaTexto, TK.marca2],
    azul: [TK.azulBg, TK.azul, '#1e3646'], enMeta: ['rgba(255,210,63,0.06)', TK.acento, 'rgba(255,216,115,0.55)'],
  }[estilo];
  const px = padX ?? size * 0.75;
  const hh = h ?? size * 1.75;
  const tw = medir(ctx, s, f, size, ls) + (punto ? size * 0.85 : 0);
  const w = tw + px * 2;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  ctx.globalAlpha *= alpha;
  rr(ctx, x0, y - hh / 2, w, hh, hh / 2);
  ctx.fillStyle = E[0]; ctx.fill();
  ctx.lineWidth = Math.max(1.5, size * 0.07); ctx.strokeStyle = E[2]; ctx.stroke();
  let tx = x0 + px;
  if (punto) {
    ctx.fillStyle = estilo === 'acento' ? TK.marca : E[1];
    ctx.beginPath(); ctx.arc(tx + size * 0.28, y, size * 0.25, 0, TAU); ctx.fill();
    tx += size * 0.85;
  }
  txt(ctx, s, tx, y + size * 0.36, { f, size, color: E[1], ls });
  ctx.restore();
  return w;
}

/** Botón (primario amarillo, fantasma oscuro o claro). press 0…1 lo hunde. */
export function boton(ctx, x, y, w, h, s, { tipo = 'primario', size = 26, press = 0, alpha = 1, flecha = false, icono = null, r = null } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const k = 1 - 0.05 * clamp(press);
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(k, k);
  ctx.translate(-w / 2, -h / 2);
  const rad = r ?? h * 0.3;
  if (tipo === 'primario') {
    sombra(ctx, 'rgba(224,168,0,0.38)', 30, 12);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, TK.marca); g.addColorStop(1, TK.marca2);
    rr(ctx, 0, 0, w, h, rad); ctx.fillStyle = g; ctx.fill();
    sinSombra(ctx);
    const gl = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    gl.addColorStop(0, 'rgba(255,255,255,0.4)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    rr(ctx, 0, 0, w, h * 0.5, rad); ctx.fillStyle = gl; ctx.fill();
  } else if (tipo === 'claro') {
    sombra(ctx, 'rgba(0,0,0,0.18)', 26, 10);
    rr(ctx, 0, 0, w, h, rad); ctx.fillStyle = '#ffffff'; ctx.fill();
    sinSombra(ctx);
  } else {
    rr(ctx, 0, 0, w, h, rad); ctx.fillStyle = TK.superficie; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = TK.bordeFuerte; ctx.stroke();
  }
  const color = tipo === 'fantasma' ? TK.texto : TK.marcaTexto;
  const extra = (flecha ? size * 1.1 : 0) + (icono ? size * 1.15 : 0);
  const tw = medir(ctx, s, 'I700', size);
  let tx = (w - tw - extra) / 2;
  if (icono) { icono(ctx, tx + size * 0.45, h / 2, size * 0.95, color); tx += size * 1.15; }
  txt(ctx, s, tx, h / 2 + size * 0.36, { f: 'I700', size, color });
  if (flecha) flechaIcono(ctx, tx + tw + size * 0.7, h / 2, size * 0.8, color);
  ctx.restore();
}

/** Tarjeta de la web (superficie, borde de 1 px y radio grande). */
export function tarjeta(ctx, x, y, w, h, { r = 26, fondo = TK.superficie, borde = TK.borde, sombraK = 1, lw = 2 } = {}) {
  ctx.save();
  if (sombraK > 0) sombra(ctx, `rgba(0,0,0,${0.5 * sombraK})`, 50, 22);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fondo; ctx.fill();
  sinSombra(ctx);
  if (borde) { ctx.lineWidth = lw; ctx.strokeStyle = borde; ctx.stroke(); }
  ctx.restore();
}

/** Etiqueta en versalitas de la web (.etiqueta / .campo > label). */
export function etiqueta(ctx, s, x, y, { size = 18, color = TK.acento, alpha = 1, align = 'left' } = {}) {
  txt(ctx, s.toUpperCase(), x, y, { f: 'I700', size, color, alpha, ls: size * 0.1, align });
}

// ------------------------------------------------------------------ íconos (trazos de 24 × 24 de la web)
const WA = new Path2D('M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.2-.8.7-.3.7-1 2.4.3 4.6 1.4 2.4 3.4 3.7 5.2 4.2.7.2 1.3.2 1.7.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.1-.5-.2z');
export function waIcono(ctx, cx, cy, s, color = TK.wa) {
  ctx.save();
  ctx.translate(cx - s / 2, cy - s / 2);
  ctx.scale(s / 24, s / 24);
  ctx.fillStyle = color;
  ctx.fill(WA);
  ctx.restore();
}

function trazo(ctx, cx, cy, s, color, lw, fn) {
  ctx.save();
  ctx.translate(cx - s / 2, cy - s / 2);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); fn(ctx); ctx.stroke();
  ctx.restore();
}
export const flechaIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 2.2, (c) => { c.moveTo(5, 12); c.lineTo(18, 12); c.moveTo(13, 6); c.lineTo(19, 12); c.lineTo(13, 18); });
export const checkIcono = (ctx, cx, cy, s, color, k = 1) => trazo(ctx, cx, cy, s, color, 2.8, (c) => {
  // trazo que se dibuja con k (0…1)
  const pts = [[4.5, 12.5], [9.5, 17.5], [20, 6.5]];
  const l1 = Math.hypot(5, 5), l2 = Math.hypot(10.5, 11), L = (l1 + l2) * clamp(k);
  c.moveTo(...pts[0]);
  if (L <= l1) c.lineTo(4.5 + 5 * (L / l1), 12.5 + 5 * (L / l1));
  else { c.lineTo(...pts[1]); const q = (L - l1) / l2; c.lineTo(9.5 + 10.5 * q, 17.5 - 11 * q); }
});
export const calendarioIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 1.8, (c) => {
  c.roundRect(3.5, 5, 17, 15.5, 3); c.moveTo(3.5, 10); c.lineTo(20.5, 10); c.moveTo(8, 3); c.lineTo(8, 7); c.moveTo(16, 3); c.lineTo(16, 7);
});
export const relojIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 1.9, (c) => {
  c.arc(12, 13, 8, 0, TAU); c.moveTo(12, 9); c.lineTo(12, 13); c.lineTo(15, 15); c.moveTo(10, 2.5); c.lineTo(14, 2.5);
});
export const descargaIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 2, (c) => {
  c.moveTo(12, 4); c.lineTo(12, 15); c.moveTo(7, 10); c.lineTo(12, 15); c.lineTo(17, 10); c.moveTo(5, 20); c.lineTo(19, 20);
});
export const lapizIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 1.8, (c) => {
  c.moveTo(4, 20); c.lineTo(8, 20); c.lineTo(18.5, 9.5); c.lineTo(14.5, 5.5); c.lineTo(4, 16); c.closePath(); c.moveTo(13.5, 6.5); c.lineTo(17.5, 10.5);
});
export const barrasIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 1.8, (c) => {
  c.moveTo(4, 18); c.lineTo(4, 9); c.moveTo(9, 18); c.lineTo(9, 5); c.moveTo(14, 18); c.lineTo(14, 12); c.moveTo(19, 18); c.lineTo(19, 9); c.moveTo(3, 21); c.lineTo(21, 21);
});
export const relojPonedoraIcono = (ctx, cx, cy, s, color) => trazo(ctx, cx, cy, s, color, 1.8, (c) => {
  c.arc(12, 11, 8, 0, TAU); c.moveTo(12, 7); c.lineTo(12, 12); c.lineTo(15, 14);
});

/** Triángulo de alerta (⚠) relleno. */
export function alertaIcono(ctx, cx, cy, s, color = TK.warn, fondo = TK.warnBg) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.48); ctx.lineTo(s * 0.52, s * 0.42); ctx.lineTo(-s * 0.52, s * 0.42); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.12; ctx.strokeStyle = color; ctx.stroke(); ctx.fill();
  ctx.fillStyle = fondo;
  ctx.fillRect(-s * 0.055, -s * 0.18, s * 0.11, s * 0.34);
  ctx.beginPath(); ctx.arc(0, s * 0.27, s * 0.065, 0, TAU); ctx.fill();
  ctx.restore();
}

/** «≈» dibujado (la fuente no lo trae en el subconjunto latino). */
export function aprox(ctx, x, y, s, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
  for (const dy of [-s * 0.13, s * 0.13]) {
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const px = x + u * s * 0.6, py = y + dy + Math.sin(u * TAU) * -s * 0.07;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ fondo del hero de la web
/** Fondo oscuro con la cuadrícula tenue (68 px, enmascarada) y los dos focos amarillos del hero. */
export function fondoHero(ctx, W, H, { t = 0, k = 1, cx = 0.5, cy = 0.0, grid = 1, glow = 1, dx = 0 } = {}) {
  ctx.fillStyle = TK.fondo;
  ctx.fillRect(0, 0, W, H);
  if (glow > 0) {
    for (const [gx, gy, rx, a] of [[0.18, 0.08, 0.6, 0.20], [0.82, 0.0, 0.55, 0.13], [0.5, 1.05, 0.7, 0.07]]) {
      const x = (gx + Math.sin(t * 0.3 + gx * 5) * 0.015) * W, y = gy * H;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx * W);
      g.addColorStop(0, `rgba(255,210,63,${a * glow})`);
      g.addColorStop(1, 'rgba(255,210,63,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }
  if (grid > 0) {
    ctx.save();
    const paso = 68 * k;
    const ox = ((W / 2 + dx) % paso + paso) % paso;
    ctx.strokeStyle = `rgba(61,53,32,${0.55 * grid})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox; x < W; x += paso) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 0; y < H; y += paso) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    // máscara radial: la cuadrícula se desvanece hacia los bordes
    const m = ctx.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, Math.max(W, H) * 0.78);
    m.addColorStop(0, 'rgba(15,13,8,0)');
    m.addColorStop(0.55, 'rgba(15,13,8,0.35)');
    m.addColorStop(1, 'rgba(15,13,8,1)');
    ctx.fillStyle = m;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/** Viñeta suave en los bordes. */
export function vineta(ctx, W, H, a = 0.55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ perspectiva (capturas «en 3D»)
/** Homografía del cuadrado unidad [0,1]² al cuadrilátero q = [TL, TR, BR, BL]. */
export function homografia(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) {
    g = (dx3 * dy2 - dx2 * dy3) / den;
    h = (dx1 * dy3 - dx3 * dy1) / den;
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [(a * u + b * v + c) / w, (d * u + e * v + f) / w];
  };
}

/**
 * Cuadrilátero de un plano rectangular (ancho w, alto h, centro en (cx, cy)) girado ry (eje vertical) y rx (eje
 * horizontal) con cámara a distancia foco. Devuelve [TL, TR, BR, BL].
 */
export function planoEnPerspectiva(cx, cy, w, h, { rx = 0, ry = 0, rz = 0, foco = 2200, esc = 1 } = {}) {
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const cr = Math.cos(rz), sr = Math.sin(rz), cyy = Math.cos(ry), syy = Math.sin(ry), cxx = Math.cos(rx), sxx = Math.sin(rx);
  return pts.map(([x, y]) => {
    let X = x * cr - y * sr, Y = x * sr + y * cr, Z = 0;
    // giro en Y
    let X2 = X * cyy + Z * syy, Z2 = -X * syy + Z * cyy;
    // giro en X
    let Y2 = Y * cxx - Z2 * sxx, Z3 = Y * sxx + Z2 * cxx;
    const p = foco / (foco + Z3);
    return [cx + X2 * p * esc, cy + Y2 * p * esc];
  });
}

/** Dibuja img (o un canvas) deformada al cuadrilátero q con una malla de n × n celdas (2 triángulos por celda). */
export function dibujarEnPerspectiva(ctx, img, q, { n = 10, alpha = 1, sx = 0, sy = 0, sw = null, sh = null } = {}) {
  if (alpha <= 0.001) return;
  const W = sw ?? img.width, H = sh ?? img.height;
  const P = homografia(q);
  const grid = [];
  for (let j = 0; j <= n; j++) { grid.push([]); for (let i = 0; i <= n; i++) grid[j].push(P(i / n, j / n)); }
  ctx.save();
  ctx.globalAlpha *= alpha;
  const tri = (s0, s1, s2, d0, d1, d2) => {
    const x1 = s1[0] - s0[0], y1 = s1[1] - s0[1], x2 = s2[0] - s0[0], y2 = s2[1] - s0[1];
    const u1 = d1[0] - d0[0], v1 = d1[1] - d0[1], u2 = d2[0] - d0[0], v2 = d2[1] - d0[1];
    const det = x1 * y2 - x2 * y1;
    if (Math.abs(det) < 1e-9) return;
    const a = (u1 * y2 - u2 * y1) / det, c = (u2 * x1 - u1 * x2) / det;
    const b = (v1 * y2 - v2 * y1) / det, d = (v2 * x1 - v1 * x2) / det;
    const e = d0[0] - a * s0[0] - c * s0[1], f = d0[1] - b * s0[0] - d * s0[1];
    // recorte del triángulo destino, agrandado ~0,7 px para que no se vean costuras
    const mx = (d0[0] + d1[0] + d2[0]) / 3, my = (d0[1] + d1[1] + d2[1]) / 3;
    const ex = (p) => { const vx = p[0] - mx, vy = p[1] - my, l = Math.hypot(vx, vy) || 1; return [p[0] + (vx / l) * 0.7, p[1] + (vy / l) * 0.7]; };
    const [p0, p1, p2] = [ex(d0), ex(d1), ex(d2)];
    ctx.save();
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, d, e, f);
    ctx.drawImage(img, sx, sy, W, H, 0, 0, W, H);
    ctx.restore();
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const s00 = [(i / n) * W, (j / n) * H], s10 = [((i + 1) / n) * W, (j / n) * H];
      const s11 = [((i + 1) / n) * W, ((j + 1) / n) * H], s01 = [(i / n) * W, ((j + 1) / n) * H];
      tri(s00, s10, s11, grid[j][i], grid[j][i + 1], grid[j + 1][i + 1]);
      tri(s00, s11, s01, grid[j][i], grid[j + 1][i + 1], grid[j + 1][i]);
    }
  }
  ctx.restore();
}

/** Lienzo auxiliar reutilizable por nombre (para componer piezas antes de deformarlas). */
const LIENZOS = new Map();
export function lienzo(nombre, w, h) {
  let c = LIENZOS.get(nombre);
  if (!c || c.width !== w || c.height !== h) { c = createCanvas(w, h); LIENZOS.set(nombre, c); }
  return c;
}

// ------------------------------------------------------------------ cifras grandes con volumen
/** Texto extruido (cara + canto) para las cifras de los beneficios. */
export function texto3D(ctx, s, x, y, { f = 'I900', size = 160, cara = TK.marca, canto = '#8a6400', prof = 14, align = 'left', alpha = 1, brillo = true } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${size}px ${f}`;
  ctx.textAlign = align;
  ctx.letterSpacing = `${-size * 0.04}px`;
  for (let i = prof; i >= 1; i--) {
    ctx.fillStyle = canto;
    ctx.fillText(s, x + i * 0.45, y + i);
  }
  const g = ctx.createLinearGradient(0, y - size * 0.8, 0, y);
  g.addColorStop(0, brillo ? '#ffe9a3' : cara); g.addColorStop(0.55, cara); g.addColorStop(1, TK.marca2);
  ctx.fillStyle = g;
  ctx.fillText(s, x, y);
  ctx.restore();
}

export const lerpPt = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
