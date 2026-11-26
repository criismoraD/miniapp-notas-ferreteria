// Curvas de animación (navegador). Todo es función del tiempo: cada fotograma se puede pedir en cualquier orden.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const eo5 = (k) => 1 - Math.pow(1 - clamp(k), 5);
export const ei = (k) => Math.pow(clamp(k), 3);
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eio5 = (k) => { k = clamp(k); return k < 0.5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2; };
export const back = (k, s = 1.7) => { k = clamp(k) - 1; return 1 + k * k * ((s + 1) * k + s); };
export const suave = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** Resorte amortiguado 0 → 1 (con rebote) a partir de t = 0 (segundos). */
export function resorte(t, f = 2.2, z = 0.5) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}

/** Entrada con resorte entre tIn y salida suave en tOut (devuelve 0..~1.1). */
export function vida(t, tIn, tOut = Infinity, { f = 2.4, z = 0.5, dOut = 0.35 } = {}) {
  if (t < tIn) return 0;
  const k = resorte(t - tIn, f, z);
  return t < tOut ? k : k * (1 - eio((t - tOut) / dOut));
}

export const mezclar = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** Rebote breve (golpe) que vale 0 fuera de [t0, t0 + d]. */
export const golpe = (t, t0, d = 0.4, amp = 1) => (t < t0 || t > t0 + d ? 0 : Math.sin(((t - t0) / d) * Math.PI) * amp * Math.exp(-((t - t0) / d) * 1.5));
/** Sacudida determinista (para «¡Cuidado!»). */
export const sacudir = (t, t0, d = 0.45, amp = 0.05) => (t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / d));
