// Maqueta vectorial de teléfono Android. La pantalla se dibuja en coordenadas
// de la app (390 × 844), igual que los renders de referencia de screenshots/.
import { rr, applyShadow } from './draw.mjs';

export const APP_W = 390;
export const APP_H = 844;

/**
 * @param {object} o
 *  cx, cy   centro del teléfono en el lienzo
 *  sw       ancho de pantalla en px
 *  rot      rotación (rad), scale escala extra, alpha opacidad
 *  screen   (ctx) => dibuja la pantalla en coords de app
 */
export function drawPhone(ctx, o) {
  const { cx, cy, sw = 500, rot = 0, scale = 1, alpha = 1, screen, shadow = 1 } = o;
  if (alpha <= 0.001 || scale <= 0.001) return;
  const s = sw / APP_W;
  const sh = APP_H * s;
  const bez = sw * 0.032;
  const bw = sw + bez * 2;
  const bh = sh + bez * 2;
  const rBody = sw * 0.155;
  const rScr = sw * 0.125;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Sombra proyectada amplia + sombra de contacto
  if (shadow > 0) {
    ctx.save();
    applyShadow(ctx, { color: `rgba(38,22,14,${0.34 * shadow})`, blur: 90, y: 48 });
    rr(ctx, -bw / 2, -bh / 2, bw, bh, rBody);
    ctx.fillStyle = '#1B1513';
    ctx.fill();
    ctx.restore();
    ctx.save();
    applyShadow(ctx, { color: `rgba(38,22,14,${0.25 * shadow})`, blur: 22, y: 10 });
    rr(ctx, -bw / 2, -bh / 2, bw, bh, rBody);
    ctx.fillStyle = '#1B1513';
    ctx.fill();
    ctx.restore();
  }

  // Botones laterales
  ctx.fillStyle = '#2C2420';
  rr(ctx, bw / 2 - 2, -bh * 0.22, 7, bh * 0.1, 3); ctx.fill();
  rr(ctx, bw / 2 - 2, -bh * 0.07, 7, bh * 0.06, 3); ctx.fill();

  // Cuerpo con borde metálico
  rr(ctx, -bw / 2, -bh / 2, bw, bh, rBody);
  const g = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
  g.addColorStop(0, '#5B4D45');
  g.addColorStop(0.25, '#2A221E');
  g.addColorStop(0.6, '#1C1614');
  g.addColorStop(1, '#4A3E37');
  ctx.fillStyle = g;
  ctx.fill();
  rr(ctx, -bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 6, rBody - 3);
  ctx.fillStyle = '#100C0B';
  ctx.fill();

  // Pantalla
  ctx.save();
  rr(ctx, -sw / 2, -sh / 2, sw, sh, rScr);
  ctx.clip();
  ctx.translate(-sw / 2, -sh / 2);
  ctx.scale(s, s);
  if (screen) screen(ctx);
  ctx.restore();

  // Cámara frontal (punch-hole)
  ctx.beginPath();
  ctx.arc(0, -sh / 2 + 15 * s, 5.2 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#0B0908';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-1.2 * s, -sh / 2 + 13.8 * s, 1.6 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(120,140,170,0.55)';
  ctx.fill();

  // Reflejo del vidrio
  ctx.save();
  rr(ctx, -sw / 2, -sh / 2, sw, sh, rScr);
  ctx.clip();
  const gl = ctx.createLinearGradient(-sw / 2, -sh / 2, sw * 0.2, sh * 0.1);
  gl.addColorStop(0, 'rgba(255,255,255,0.10)');
  gl.addColorStop(0.45, 'rgba(255,255,255,0.03)');
  gl.addColorStop(0.46, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  ctx.restore();

  ctx.restore();
}

/** Convierte un punto en coords de app al lienzo (sin rotación). */
export function appToCanvas(o, x, y) {
  const s = (o.sw || 500) / APP_W * (o.scale || 1);
  const sw = (o.sw || 500) * (o.scale || 1);
  const sh = APP_H * s;
  return { x: o.cx - sw / 2 + x * s, y: o.cy - sh / 2 + y * s, s };
}
