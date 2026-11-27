// Animaciones tranquilas para la serie «El jurado pregunta – Nivel 2» (desde el video 2, a pedido del cliente: «muchos
// pulsos muy rápido»). Sin resortes ni rebotes: las cosas entran con un deslizamiento suave y los realces suben y bajan
// despacio. Las usan v02.mjs y la plantilla de los videos 3 a 10 (plantilla.mjs).
import { clamp } from '../../core.mjs';

const eo = (k) => 1 - (1 - clamp(k)) ** 3;
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

/** 0 → 1 con salida suave en `d` segundos (sin pasarse de 1). */
export const entra = (t, t0, d = 0.5) => (t <= t0 ? 0 : eo((t - t0) / d));

/** Aparece en tIn (0,5 s) y se va en tOut (dOut). Misma firma que `vida`, pero sin resorte. */
export const aparece = (t, tIn, tOut = Infinity, dIn = 0.5, dOut = 0.35) =>
  (t <= tIn ? 0 : eo((t - tIn) / dIn) * (t < tOut ? 1 : 1 - eio((t - tOut) / dOut)));

/** Realce que sube y baja despacio (campana de ~2,4·d s, máximo 0,75). Reemplaza a los golpes de brillo rápidos. */
export const realce = (t, t0, d = 0.5) => {
  const D = Math.max(0.9, d * 2.4);
  if (t < t0 || t > t0 + D) return 0;
  const u = (t - t0) / D;
  return 0.75 * Math.sin(Math.PI * u) ** 2;
};

/** Se enciende y queda encendido (0 → 1 en d s). */
export const enciende = (t, t0, d = 0.6) => (t <= t0 ? 0 : eio((t - t0) / d));
