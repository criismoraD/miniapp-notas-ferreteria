// Utilidades de animación: interpolación, curvas de easing, resortes y ruido.

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
/** Progreso 0..1 de t dentro de [t0, t0 + dur]. */
export const prog = (t, t0, dur) => (dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur));
/** Progreso 0..1 de t dentro de [t0, t1]. */
export const span = (t, t0, t1) => prog(t, t0, t1 - t0);
export const smooth = (x) => x * x * (3 - 2 * x);
export const TAU = Math.PI * 2;

export const E = {
  lin: (x) => x,
  inQuad: (x) => x * x,
  outQuad: (x) => 1 - (1 - x) * (1 - x),
  inOutQuad: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  inCubic: (x) => x * x * x,
  outCubic: (x) => 1 - Math.pow(1 - x, 3),
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outQuart: (x) => 1 - Math.pow(1 - x, 4),
  inQuart: (x) => x * x * x * x,
  inOutQuart: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
  outQuint: (x) => 1 - Math.pow(1 - x, 5),
  inQuint: (x) => x * x * x * x * x,
  inOutQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inExpo: (x) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  inOutExpo: (x) =>
    x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  outBack: (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  inBack: (x, s = 1.70158) => (s + 1) * x * x * x - s * x * x,
  inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  outSine: (x) => Math.sin((x * Math.PI) / 2),
  outElastic: (x) =>
    x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
};

/** Respuesta de un resorte (0 → 1 con rebote) para dt segundos transcurridos. */
export function spring(dt, f = 3.0, z = 0.45) {
  if (dt <= 0) return 0;
  const w = TAU * f;
  if (z >= 1) return 1 - Math.exp(-w * dt) * (1 + w * dt);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + ((z * w) / wd) * Math.sin(wd * dt));
}

/** Entrada con rebote y salida suave: devuelve escala 0..1 */
export function popInOut(t, tIn, tOut, f = 3.2, z = 0.42, outDur = 0.3) {
  const a = spring(t - tIn, f, z);
  if (tOut == null) return Math.max(0, a);
  const b = 1 - E.inBack(prog(t, tOut, outDur), 1.4);
  return Math.max(0, Math.min(a, b));
}

/** Fotogramas clave: [[t, valor, easing?], ...] */
export function keys(t, frames) {
  if (t <= frames[0][0]) return frames[0][1];
  for (let i = 0; i < frames.length - 1; i++) {
    const [t0, v0] = frames[i];
    const [t1, v1, ease] = frames[i + 1];
    if (t <= t1) {
      const p = (ease || E.inOutCubic)(clamp((t - t0) / (t1 - t0)));
      return lerp(v0, v1, p);
    }
  }
  return frames[frames.length - 1][1];
}

/** Generador pseudoaleatorio determinista (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Ruido suave 1D en [-1, 1]. */
export function noise(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), smooth(f)) * 2 - 1;
}

// ------------------------------- colores -------------------------------
const cache = new Map();
export function rgb(hex) {
  if (cache.has(hex)) return cache.get(hex);
  const h = hex.replace('#', '');
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  cache.set(hex, v);
  return v;
}
export function rgba(hex, a = 1) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function mix(hexA, hexB, t, a = 1) {
  const A = rgb(hexA);
  const B = rgb(hexB);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

/** Formato de soles: 95.5 -> "S/ 95.50" */
export const soles = (v) => 'S/ ' + v.toFixed(2);
