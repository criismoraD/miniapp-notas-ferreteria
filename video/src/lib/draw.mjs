// Primitivas de dibujo vectorial reutilizables.
import { ICONS, C } from './assets.mjs';
import { clamp, TAU, E, rgba } from './core.mjs';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
}

export function fillRR(ctx, x, y, w, h, r, fill, sh = null) {
  ctx.save();
  if (sh) applyShadow(ctx, sh);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function strokeRR(ctx, x, y, w, h, r, color, lw) {
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

export function applyShadow(ctx, { color = 'rgba(46,38,34,0.25)', blur = 20, x = 0, y = 8 } = {}) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = x;
  ctx.shadowOffsetY = y;
}

export function circle(ctx, cx, cy, r, fill) {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, r), 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(ctx, cx, cy, r, color, lw) {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, r), 0, TAU);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/** Texto con opciones. font: 'P800' etc. */
export function text(ctx, str, x, y, { font = 'P500', size = 20, color = C.ink, align = 'left', base = 'alphabetic', ls = 0, alpha = 1 } = {}) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.globalAlpha *= alpha;
  if (ls) ctx.letterSpacing = `${ls}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function measure(ctx, str, font, size, ls = 0) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  if (ls) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

/** Dibuja un ícono de 24×24 centrado en (cx, cy) con tamaño size. */
export function icon(ctx, name, cx, cy, size, color, alpha = 1) {
  const p = ICONS[name];
  if (!p) throw new Error('Ícono desconocido: ' + name);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = color;
  ctx.fill(p);
  ctx.restore();
}

/** Imagen (lienzo cacheado) dentro de un rectángulo redondeado. */
export function imageRR(ctx, img, x, y, w, h, r) {
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

/** Destello de 4 puntas (sparkle) */
export function sparkle(ctx, cx, cy, r, color, rot = 0) {
  if (r <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  const k = 0.22;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * k, -r * k, r, 0);
  ctx.quadraticCurveTo(r * k, r * k, 0, r);
  ctx.quadraticCurveTo(-r * k, r * k, -r, 0);
  ctx.quadraticCurveTo(-r * k, -r * k, 0, -r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Check que se dibuja progresivamente (p 0..1). */
export function checkStroke(ctx, cx, cy, s, p, color, lw) {
  if (p <= 0) return;
  const pts = [[-0.42, 0.02], [-0.12, 0.32], [0.45, -0.3]];
  const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
  const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  const total = l1 + l2;
  const d = p * total;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (d <= l1) {
    const k = d / l1;
    ctx.lineTo(pts[0][0] + (pts[1][0] - pts[0][0]) * k, pts[0][1] + (pts[1][1] - pts[0][1]) * k);
  } else {
    ctx.lineTo(pts[1][0], pts[1][1]);
    const k = (d - l1) / l2;
    ctx.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * k, pts[1][1] + (pts[2][1] - pts[1][1]) * k);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = lw / s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Onda de toque (tap) en (x, y) con progreso p. */
export function tapRipple(ctx, x, y, p, color = '#FFFFFF', size = 60) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  const a = 1 - p;
  // dedo virtual
  const press = p < 0.35 ? E.outCubic(p / 0.35) : 1 - E.inCubic((p - 0.35) / 0.65);
  circle(ctx, x, y, size * 0.32 * (0.85 + 0.15 * press), rgba('#FFFFFF', 0.55 * press));
  ring(ctx, x, y, size * 0.32, rgba('#2E2622', 0.25 * press), 2.5);
  ring(ctx, x, y, size * (0.35 + 0.9 * E.outCubic(p)), color === '#FFFFFF' ? rgba('#FFFFFF', 0.8 * a) : color, 4 * a + 1);
  ctx.restore();
}

/** Brillo diagonal que recorre una forma (usar dentro de clip). */
export function glint(ctx, x, y, w, h, p, alpha = 0.45) {
  if (p <= 0 || p >= 1) return;
  const gx = x - w * 0.4 + (w * 1.8) * p;
  const g = ctx.createLinearGradient(gx - 80, y, gx + 80, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Logo de la app: baldosa terracota con "M" crema (o invertido). */
export function logoTile(ctx, cx, cy, size, { bg = C.terra, fg = C.onTerra, shadow = true, rot = 0, scale = 1 } = {}) {
  if (scale <= 0.001) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  const r = size * 0.29;
  if (shadow) {
    ctx.save();
    applyShadow(ctx, { color: 'rgba(40,22,14,0.35)', blur: size * 0.35, y: size * 0.12 });
    rr(ctx, -size / 2, -size / 2, size, size, r);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();
  }
  rr(ctx, -size / 2, -size / 2, size, size, r);
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, bg);
  g.addColorStop(1, bg);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.font = `${size * 0.62}px P800`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', 0, size * 0.045);
  ctx.restore();
}

/** Burbuja de diálogo con cola. tail: {x, y} punta absoluta. */
export function speechBubble(ctx, x, y, w, h, r, tail, fill, sh) {
  ctx.save();
  if (sh) applyShadow(ctx, sh);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  // cola: triángulo curvo desde el borde inferior hacia la punta
  if (tail) {
    const bx = clamp(tail.bx ?? tail.x, x + r + 20, x + w - r - 20);
    const by = tail.y > y + h / 2 ? y + h - 2 : y + 2;
    ctx.moveTo(bx - 34, by);
    ctx.quadraticCurveTo(bx - 6, by + (tail.y - by) * 0.35, tail.x, tail.y);
    ctx.quadraticCurveTo(bx + 10, by + (tail.y - by) * 0.25, bx + 30, by);
    ctx.closePath();
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** Ajusta texto en varias líneas para un ancho máximo. */
export function wrap(ctx, str, font, size, maxW) {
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
  if (cur) lines.push(cur);
  ctx.restore();
  return lines;
}
