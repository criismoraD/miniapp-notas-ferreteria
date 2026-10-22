// Búho de GROUP CEA: PNG con transparencia en 13 expresiones (assets/cea/buho/*.png, 760 de ancho,
// mismo encuadre). Flota, rebota levemente cuando hay voz y cambia de expresión de vez en cuando
// con un "pop" (aplastar y estirar): la imagen se cambia de golpe en el punto de máximo aplastado.
import { loadImage } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, noise, TAU } from '../core.mjs';

export const EXPRESIONES = ['feliz', 'curioso', 'guino', 'sorprendido', 'serio', 'pensativo', 'emocionado',
  'confundido', 'idea', 'riendo', 'preocupado', 'confiado', 'birrete'];
const IMG = {};
const BASE = 748 / 760;   // el búho se apoya a 12 px del borde inferior del PNG

export async function loadBuho() {
  const dir = path.join(VIDEO, 'assets', 'cea', 'buho');
  for (const e of EXPRESIONES) IMG[e] = await loadImage(path.join(dir, `${e}.png`));
}

/** Expresión vigente según claves [[t, 'expresión'], ...]. */
export function exprAt(t, keys) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  return { cur: keys[i][1], prev: i > 0 ? keys[i - 1][1] : keys[i][1], t0: keys[i][0] };
}

/**
 * Dibuja el búho con la base en (x, y) y ancho w.
 * keys: [[t, 'expresión'], ...] · talk 0..1 (voz) · enter 0..1 (entrada) · glow: halo detrás.
 */
export function drawBuho(ctx, { x, y, w, t, keys, talk = 0, enter = 1, alpha = 1, glow = 1, shadow = 1 }) {
  if (enter <= 0.001 || alpha <= 0.001) return;
  const { cur, prev, t0 } = exprAt(t, keys);
  const dt = t - t0;
  const D = 0.32;
  const p = clamp(dt / D);
  const pop = dt >= 0 && dt < D ? Math.sin(Math.PI * p) : 0;
  const bob = Math.sin(t * 2.1) * 10 + noise(t * 0.6, 4) * 5;
  const rot = Math.sin(t * 1.25) * 0.035 + noise(t * 0.8, 6) * 0.025 + talk * 0.02 * Math.sin(t * 8.5);
  const sx = (1 + 0.08 * pop - 0.015 * talk) * enter;
  const sy = (1 - 0.1 * pop + 0.035 * talk) * enter;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (glow > 0) {
    const cy = y - w * 0.46 + bob;
    const g = ctx.createRadialGradient(x, cy, w * 0.1, x, cy, w * 0.68);
    g.addColorStop(0, `rgba(140,180,255,${0.26 * glow})`);
    g.addColorStop(0.6, `rgba(214,168,76,${0.1 * glow})`);
    g.addColorStop(1, 'rgba(214,168,76,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w, cy - w, w * 2, w * 2);
  }
  if (shadow > 0) {
    ctx.save();
    ctx.filter = 'blur(10px)';
    ctx.fillStyle = `rgba(0,6,20,${0.32 * shadow})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 18, w * 0.27 * (1 - bob / 160) * enter, 15, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.translate(x, y + bob);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const draw = (name, a) => {
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= a;
    // PNG de 760 de ancho; puede ser más alto (p. ej. birrete) y siempre se apoya en la misma base
    const img = IMG[name];
    const h = w * img.height / img.width;
    ctx.drawImage(img, -w / 2, -(h - w * (1 - BASE)), w, h);
    ctx.restore();
  };
  // Cambio seco (sin fundido, que mostraría dos caras a la vez) en el punto de máximo aplastado
  draw(dt >= 0 && dt < D * 0.45 && prev !== cur ? prev : cur, 1);
  ctx.restore();
}
