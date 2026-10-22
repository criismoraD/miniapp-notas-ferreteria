// Íconos de línea (estilo del patrón de la app) para rubros y comercio:
// se usan en las insignias de rubro y en el patrón de fondo de las versiones
// "para cualquier negocio". Cada glifo se dibuja en una caja unitaria
// centrada en (0, 0); `glyph()` lo escala y fija el grosor de trazo.
import { createCanvas } from '@napi-rs/canvas';

const TAU = Math.PI * 2;

function rrPath(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Cada función traza (beginPath + stroke) en coordenadas unitarias.
const G = {
  tienda(ctx) {
    ctx.beginPath();
    // toldo festoneado
    ctx.moveTo(-0.46, -0.16);
    ctx.lineTo(-0.4, -0.42); ctx.lineTo(0.4, -0.42); ctx.lineTo(0.46, -0.16);
    for (let i = 0; i < 4; i++) {
      const x0 = 0.46 - i * 0.23;
      ctx.arc(x0 - 0.115, -0.16, 0.115, 0, Math.PI);
    }
    ctx.moveTo(-0.17, -0.16); ctx.lineTo(-0.14, -0.42);
    ctx.moveTo(0.17, -0.16); ctx.lineTo(0.14, -0.42);
    // local
    ctx.moveTo(-0.38, -0.05); ctx.lineTo(-0.38, 0.44); ctx.lineTo(0.38, 0.44); ctx.lineTo(0.38, -0.05);
    // puerta y vitrina
    ctx.moveTo(-0.26, 0.44); ctx.lineTo(-0.26, 0.1); ctx.lineTo(-0.04, 0.1); ctx.lineTo(-0.04, 0.44);
    rrPath(ctx, 0.06, 0.08, 0.22, 0.18, 0.03);
    ctx.stroke();
  },
  bolsa(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.34, -0.16); ctx.lineTo(0.34, -0.16); ctx.lineTo(0.4, 0.44); ctx.lineTo(-0.4, 0.44); ctx.closePath();
    ctx.moveTo(-0.16, -0.06);
    ctx.bezierCurveTo(-0.16, -0.5, 0.16, -0.5, 0.16, -0.06);
    ctx.stroke();
  },
  etiqueta(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.44, -0.12); ctx.lineTo(-0.12, -0.44); ctx.lineTo(0.4, -0.44); ctx.lineTo(0.4, 0.08);
    ctx.lineTo(0.08, 0.4); ctx.closePath();
    ctx.moveTo(0.27, -0.24); ctx.arc(0.2, -0.24, 0.07, 0, TAU);
    ctx.stroke();
  },
  carrito(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.46, -0.36); ctx.lineTo(-0.32, -0.36); ctx.lineTo(-0.2, 0.16); ctx.lineTo(0.34, 0.16); ctx.lineTo(0.44, -0.2); ctx.lineTo(-0.27, -0.2);
    ctx.moveTo(-0.08, 0.34); ctx.arc(-0.13, 0.34, 0.06, 0, TAU);
    ctx.moveTo(0.33, 0.34); ctx.arc(0.27, 0.34, 0.06, 0, TAU);
    ctx.stroke();
  },
  boleta(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.3, -0.44); ctx.lineTo(0.3, -0.44); ctx.lineTo(0.3, 0.44);
    // borde inferior en zigzag (papel cortado)
    for (let i = 0; i < 6; i++) ctx.lineTo(0.3 - (i + 1) * 0.1, i % 2 === 0 ? 0.36 : 0.44);
    ctx.closePath();
    ctx.moveTo(-0.18, -0.24); ctx.lineTo(0.18, -0.24);
    ctx.moveTo(-0.18, -0.06); ctx.lineTo(0.18, -0.06);
    ctx.moveTo(-0.18, 0.12); ctx.lineTo(0.04, 0.12);
    ctx.stroke();
  },
  moneda(ctx) {
    ctx.beginPath();
    ctx.arc(0, 0, 0.42, 0, TAU);
    ctx.moveTo(0.3, 0); ctx.arc(0, 0, 0.3, 0, TAU);
    // "S/"
    ctx.moveTo(0.04, -0.12); ctx.bezierCurveTo(-0.06, -0.18, -0.16, -0.1, -0.1, -0.03);
    ctx.bezierCurveTo(-0.04, 0.03, 0.08, 0.02, 0.06, 0.1); ctx.bezierCurveTo(0.04, 0.17, -0.08, 0.17, -0.14, 0.12);
    ctx.moveTo(0.16, -0.16); ctx.lineTo(0.08, 0.17);
    ctx.stroke();
  },
  taza(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.34, -0.06); ctx.lineTo(0.22, -0.06); ctx.lineTo(0.18, 0.3);
    ctx.quadraticCurveTo(0.16, 0.4, 0.06, 0.4); ctx.lineTo(-0.18, 0.4); ctx.quadraticCurveTo(-0.28, 0.4, -0.3, 0.3); ctx.closePath();
    ctx.moveTo(0.21, 0.02); ctx.bezierCurveTo(0.42, 0.0, 0.42, 0.22, 0.19, 0.22);
    ctx.moveTo(-0.42, 0.46); ctx.lineTo(0.3, 0.46);
    // vapor
    for (const x of [-0.18, -0.04, 0.1]) {
      ctx.moveTo(x, -0.16); ctx.bezierCurveTo(x - 0.07, -0.26, x + 0.07, -0.32, x, -0.42);
    }
    ctx.stroke();
  },
  polo(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.13, -0.4); ctx.quadraticCurveTo(0, -0.28, 0.13, -0.4);
    ctx.lineTo(0.3, -0.34); ctx.lineTo(0.46, -0.14); ctx.lineTo(0.33, -0.04); ctx.lineTo(0.26, -0.12);
    ctx.lineTo(0.26, 0.42); ctx.lineTo(-0.26, 0.42); ctx.lineTo(-0.26, -0.12); ctx.lineTo(-0.33, -0.04);
    ctx.lineTo(-0.46, -0.14); ctx.lineTo(-0.3, -0.34); ctx.closePath();
    ctx.stroke();
  },
  libro(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -0.28); ctx.quadraticCurveTo(-0.22, -0.4, -0.46, -0.32); ctx.lineTo(-0.46, 0.34);
    ctx.quadraticCurveTo(-0.22, 0.26, 0, 0.38); ctx.quadraticCurveTo(0.22, 0.26, 0.46, 0.34); ctx.lineTo(0.46, -0.32);
    ctx.quadraticCurveTo(0.22, -0.4, 0, -0.28); ctx.lineTo(0, 0.38);
    ctx.moveTo(-0.36, -0.16); ctx.quadraticCurveTo(-0.22, -0.2, -0.1, -0.14);
    ctx.moveTo(-0.36, 0.0); ctx.quadraticCurveTo(-0.22, -0.04, -0.1, 0.02);
    ctx.moveTo(0.36, -0.16); ctx.quadraticCurveTo(0.22, -0.2, 0.1, -0.14);
    ctx.stroke();
  },
  lapiz(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.4, 0.4); ctx.lineTo(-0.3, 0.14); ctx.lineTo(0.22, -0.38); ctx.lineTo(0.38, -0.22); ctx.lineTo(-0.14, 0.3); ctx.closePath();
    ctx.moveTo(-0.3, 0.14); ctx.lineTo(-0.14, 0.3);
    ctx.moveTo(0.1, -0.26); ctx.lineTo(0.26, -0.1);
    ctx.stroke();
  },
  caja(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -0.42); ctx.lineTo(0.42, -0.22); ctx.lineTo(0.42, 0.24); ctx.lineTo(0, 0.44); ctx.lineTo(-0.42, 0.24); ctx.lineTo(-0.42, -0.22); ctx.closePath();
    ctx.moveTo(-0.42, -0.22); ctx.lineTo(0, -0.02); ctx.lineTo(0.42, -0.22);
    ctx.moveTo(0, -0.02); ctx.lineTo(0, 0.44);
    ctx.moveTo(-0.21, -0.32); ctx.lineTo(0.21, -0.12);
    ctx.stroke();
  },
  botica(ctx) {
    ctx.beginPath();
    rrPath(ctx, -0.42, -0.42, 0.84, 0.84, 0.18);
    ctx.moveTo(-0.08, -0.26); ctx.lineTo(0.08, -0.26); ctx.lineTo(0.08, -0.08); ctx.lineTo(0.26, -0.08); ctx.lineTo(0.26, 0.08);
    ctx.lineTo(0.08, 0.08); ctx.lineTo(0.08, 0.26); ctx.lineTo(-0.08, 0.26); ctx.lineTo(-0.08, 0.08); ctx.lineTo(-0.26, 0.08);
    ctx.lineTo(-0.26, -0.08); ctx.lineTo(-0.08, -0.08); ctx.closePath();
    ctx.stroke();
  },
  martillo(ctx) {
    ctx.save();
    ctx.rotate(-0.62);
    ctx.beginPath();
    // mango
    rrPath(ctx, -0.07, -0.16, 0.14, 0.66, 0.06);
    // cabeza con uña partida
    ctx.moveTo(-0.08, -0.16); ctx.lineTo(-0.3, -0.16); ctx.lineTo(-0.34, -0.2); ctx.lineTo(-0.34, -0.34);
    ctx.lineTo(-0.3, -0.38); ctx.lineTo(0.12, -0.38);
    ctx.quadraticCurveTo(0.3, -0.38, 0.44, -0.5);
    ctx.quadraticCurveTo(0.4, -0.26, 0.12, -0.24);
    ctx.lineTo(0.12, -0.16); ctx.lineTo(0.08, -0.16);
    ctx.stroke();
    ctx.restore();
  },
  canasta(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.46, -0.08); ctx.lineTo(0.46, -0.08); ctx.lineTo(0.34, 0.4); ctx.lineTo(-0.34, 0.4); ctx.closePath();
    ctx.moveTo(-0.3, -0.08); ctx.lineTo(-0.1, -0.42);
    ctx.moveTo(0.3, -0.08); ctx.lineTo(0.1, -0.42);
    ctx.moveTo(-0.16, 0.04); ctx.lineTo(-0.12, 0.3);
    ctx.moveTo(0, 0.04); ctx.lineTo(0, 0.3);
    ctx.moveTo(0.16, 0.04); ctx.lineTo(0.12, 0.3);
    ctx.stroke();
  },
  pan(ctx) {
    ctx.beginPath();
    ctx.ellipse(0, 0.04, 0.46, 0.28, -0.25, 0, TAU);
    for (const k of [-0.2, 0, 0.2]) {
      ctx.moveTo(k - 0.06, -0.12 + k * 0.25); ctx.lineTo(k + 0.08, 0.14 + k * 0.25);
    }
    ctx.stroke();
  },
  grafico(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.44, -0.44); ctx.lineTo(-0.44, 0.42); ctx.lineTo(0.46, 0.42);
    ctx.moveTo(-0.3, 0.2); ctx.lineTo(-0.08, -0.04); ctx.lineTo(0.08, 0.1); ctx.lineTo(0.36, -0.26);
    ctx.moveTo(0.2, -0.27); ctx.lineTo(0.37, -0.27); ctx.lineTo(0.37, -0.1);
    ctx.stroke();
  },
};

export const GLYPHS = Object.keys(G);

/** Dibuja el glifo `name` centrado en (x, y) con lado `size` y trazo `lw` px. */
export function glyph(ctx, name, x, y, size, { color = '#2E2622', lw = 3, rot = 0, alpha = 1 } = {}) {
  const fn = G[name];
  if (!fn || size <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(size, size);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw / size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  fn(ctx);
  ctx.restore();
}

/**
 * Mosaico transparente y continuo con íconos de comercio en un solo color
 * (equivalente al patrón de herramientas de la app, pero sin rubro fijo).
 */
export function commerceTile(color, size = 520) {
  const S = size * 2;
  const c = createCanvas(S, S);
  const ctx = c.getContext('2d');
  const names = ['tienda', 'bolsa', 'etiqueta', 'carrito', 'boleta', 'moneda', 'taza', 'polo', 'libro',
    'lapiz', 'caja', 'botica', 'martillo', 'canasta', 'pan', 'grafico'];
  // pseudoaleatorio determinista
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const n = 5;
  const cell = S / n;
  let k = 0;
  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const name = names[(k * 7 + gy * 3) % names.length];
      k++;
      const x = (gx + 0.5) * cell + (rnd() - 0.5) * cell * 0.35 + (gy % 2) * cell * 0.25;
      const y = (gy + 0.5) * cell + (rnd() - 0.5) * cell * 0.3;
      const sz = cell * (0.46 + rnd() * 0.12);
      const rot = (rnd() - 0.5) * 1.1;
      // dibujado con repetición en los bordes para que el mosaico sea continuo
      for (const ox of [-S, 0, S]) {
        for (const oy of [-S, 0, S]) {
          const px = x + ox, py = y + oy;
          if (px < -sz || px > S + sz || py < -sz || py > S + sz) continue;
          glyph(ctx, name, px, py, sz, { color, lw: 7, rot });
        }
      }
    }
  }
  const out = createCanvas(size, size);
  const octx = out.getContext('2d');
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(c, 0, 0, size, size);
  return out;
}
