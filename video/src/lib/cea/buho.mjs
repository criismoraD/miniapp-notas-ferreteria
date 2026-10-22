// Búho de GROUP CEA: PNG con transparencia en 13 expresiones (assets/cea/buho/*.png, 760 de ancho,
// mismo encuadre). Flota, se balancea muy suave mientras hay voz, mueve el pico al hablar y cambia de
// expresión de vez en cuando con un "pop" leve (la imagen se cambia de golpe en el punto de máximo aplastado).
//
// Pico que habla: assets/cea/buho/boca/<expresión>.png es un parche (solo la zona del pico) con la boca en el
// otro estado — «abierta» si la expresión tiene el pico cerrado, «cerrada» si ya lo tiene abierto — y
// boca.json guarda su posición (lo genera tools/buho_boca.py). Como el resto de la cara es idéntico, el
// parche se interpola con la imagen base siguiendo las sílabas de la locución sin mostrar dos caras.
import fs from 'node:fs';
import { loadImage } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, lerp, noise, TAU } from '../core.mjs';

export const EXPRESIONES = ['feliz', 'curioso', 'guino', 'sorprendido', 'serio', 'pensativo', 'emocionado',
  'confundido', 'idea', 'riendo', 'preocupado', 'confiado', 'birrete'];
const IMG = {};
const BOCA = {};
const BASE = 748 / 760;   // el búho se apoya a 12 px del borde inferior del PNG

export async function loadBuho() {
  const dir = path.join(VIDEO, 'assets', 'cea', 'buho');
  for (const e of EXPRESIONES) IMG[e] = await loadImage(path.join(dir, `${e}.png`));
  const meta = path.join(dir, 'boca', 'boca.json');
  if (fs.existsSync(meta)) {
    for (const [e, m] of Object.entries(JSON.parse(fs.readFileSync(meta, 'utf8')))) {
      BOCA[e] = { ...m, img: await loadImage(path.join(dir, 'boca', `${e}.png`)) };
    }
  }
}

/** Expresión vigente según claves [[t, 'expresión'], ...]. */
export function exprAt(t, keys) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  return { cur: keys[i][1], prev: i > 0 ? keys[i - 1][1] : keys[i][1], t0: keys[i][0] };
}

// ------------------------------------------------------------------ curvas de voz
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** Pasa-bajos de un polo aplicado ida y vuelta (sin desfase, 2.º orden). */
function lowpass(src, fc, rate) {
  const a = 1 - Math.exp((-2 * Math.PI * fc) / rate);
  const n = src.length;
  const out = new Float32Array(n);
  let y = src[0] || 0;
  for (let i = 0; i < n; i++) { y += a * (src[i] - y); out[i] = y; }
  y = out[n - 1] || 0;
  for (let i = n - 1; i >= 0; i--) { y += a * (out[i] - y); out[i] = y; }
  return out;
}

/**
 * Curvas suaves a partir de la envolvente de la locución (tl.env.narradora, 0..1 a `rate` Hz):
 *  act(t)   1 mientras se habla (aunque haya micro-pausas entre palabras), 0 en los silencios;
 *  mouth(t) apertura del pico 0..1 por sílaba (máximos locales de la envolvente);
 *  body(t)  intensidad muy suavizada (≈1 Hz) para el leve balanceo de la cabeza.
 * Se precalculan una vez, así cada fotograma se puede dibujar en cualquier orden.
 */
export function voiceCurves(env, rate, { gate = 0.12, open = [0.68, 0.84], smooth = 18 } = {}) {
  const n = env.length;
  const e = Float32Array.from(env);
  const act = lowpass(Float32Array.from(e, (v) => (v > gate ? 1 : 0)), 2.2, rate).map((v) => sstep(0.18, 0.5, v));
  const syl = lowpass(e, 8, rate);
  const W = Math.round(0.2 * rate);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let mx = 0.22;
    for (let j = Math.max(0, i - W), j1 = Math.min(n - 1, i + W); j <= j1; j++) if (syl[j] > mx) mx = syl[j];
    raw[i] = sstep(open[0], open[1], syl[i] / mx) * act[i];
  }
  const mouth = lowpass(raw, smooth, rate);
  const body = lowpass(act, 1.0, rate);
  const at = (arr) => (t) => {
    const x = t * rate;
    const i0 = Math.floor(x);
    if (i0 < 0) return arr[0] || 0;
    if (i0 >= n - 1) return arr[n - 1] || 0;
    return lerp(arr[i0], arr[i0 + 1], x - i0);
  };
  return { act: at(act), mouth: at(mouth), body: at(body) };
}

/**
 * Dibuja el búho con la base en (x, y) y ancho w.
 * keys: [[t, 'expresión'], ...] · voice: voiceCurves(...) (balanceo y pico) · enter 0..1 (entrada) · glow: halo.
 */
export function drawBuho(ctx, { x, y, w, t, keys, voice = null, enter = 1, alpha = 1, glow = 1, shadow = 1, mouthOn = true }) {
  if (enter <= 0.001 || alpha <= 0.001) return;
  const body = voice ? voice.body(t) : 0;
  const mouth = voice && mouthOn ? voice.mouth(t) : 0;
  const act = voice && mouthOn ? voice.act(t) : 0;
  const { cur, prev, t0 } = exprAt(t, keys);
  const dt = t - t0;
  const D = 0.42;
  const p = clamp(dt / D);
  // pop suave: sin² arranca y termina sin tirón
  const pop = dt >= 0 && dt < D ? Math.sin(Math.PI * p) ** 2 : 0;
  const bob = Math.sin(t * 2.1) * 10 + noise(t * 0.6, 4) * 5 - body * 3;
  const rot = Math.sin(t * 1.25) * 0.03 + noise(t * 0.8, 6) * 0.02 + body * 0.012 * Math.sin(t * 5.2);
  const sx = (1 + 0.035 * pop - 0.005 * body) * enter;
  const sy = (1 - 0.04 * pop + 0.012 * body) * enter;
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
  // Cambio seco (sin fundido, que mostraría dos caras a la vez) en el punto de máximo aplastado
  const name = dt >= 0 && dt < D * 0.5 && prev !== cur ? prev : cur;
  const img = IMG[name];
  // PNG de 760 de ancho; puede ser más alto (p. ej. birrete) y siempre se apoya en la misma base
  const h = w * img.height / img.width;
  const top = -(h - w * (1 - BASE));
  ctx.drawImage(img, -w / 2, top, w, h);
  // pico: «abierta» se abre en cada sílaba; «cerrada» se cierra entre sílabas mientras habla
  const b = BOCA[name];
  if (b) {
    const k = w / img.width;
    const wgt = b.tipo === 'abierta' ? mouth : act * (1 - mouth);
    if (wgt > 0.004) {
      ctx.globalAlpha *= Math.min(1, wgt);
      ctx.drawImage(b.img, -w / 2 + b.x * k, top + b.y * k, b.w * k, b.h * k);
    }
  }
  ctx.restore();
}
