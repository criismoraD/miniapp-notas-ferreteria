// Rodaje 2D de la serie Nivel 2 (versión híbrida): tomas con cámara 2D, transiciones (barrido con desenfoque de
// movimiento, zoom que se «zambulle» con destello, corte), y la ruta del búho: en una esquina como presentador
// (con su podio) o DENTRO de la escena (parado sobre un escritorio, un atril o la mesa), saltando de un lugar a otro.
//
// Modo tranquilo (crearRodaje(tomas, { calma: true }), desde el video 2): el barrido pasa a «desliza» (más lento, curva
// suave y la mitad de desenfoque), el zoom con destello blanco pasa a «suave» (acercamiento leve y fundido a azul
// marino) y los cortes quedan limpios (sin el fotograma barrido). El video 1 no lo usa y queda igual.
//
// Una toma: { id, desde, hasta, entrada ('barrido' | 'zoom' | 'corte' | 'desliza' | 'suave'), dir (±1, sentido del barrido), foco [x, y]
//   (velo: opacidad máxima del fundido «suave», 0,94 por defecto; menos si la toma sigue en la misma escena),
//   (punto de escena hacia donde se zambulle el zoom de salida), camara(t) → { x, y, z, rot },
//   dibujar(ctx, t, cam, pintar), piezas(t) → [{ id, rect (escena), p }] }.
// Dentro de dibujar(), pintar(id) compone la pieza 3D ya dibujada (la capa la decide la toma).
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp } from '../../core.mjs';
import { aplicarCamara, aPantalla } from './escenas.mjs';

export const PIE_BUHO = 0.889;   // los pies del búho quedan a esta fracción de la altura de su rectángulo
/** Rectángulo del búho con los pies en (cx, pie) y alto h (ancho = alto: deja sitio a las alas). */
export function rectBuho(cx, pie, h) { return [cx - h / 2, pie - PIE_BUHO * h, h, h]; }
/** Esquinas del presentador: abajo a la derecha · abajo a la izquierda (respuestas) · centro (cierre). */
export const ESQUINA = { RD: { cx: 840, pie: 1837, h: 460 }, RI: { cx: 166, pie: 1878, h: 326 }, RC: { cx: 540, pie: 1817, h: 460 } };
/** Las mismas esquinas para el búho de imágenes (PNG de src/lib/cea/buho.mjs): h = ancho del PNG; la base va sobre
 *  su podio 2D (que ocupa ~0,23·h por debajo de la base). */
export const ESQUINA_PNG = { RD: { cx: 850, pie: 1834, h: 330 }, RI: { cx: 152, pie: 1860, h: 250 }, RC: { cx: 540, pie: 1834, h: 340 } };

const eIn = (k) => { k = clamp(k); return k * k * k; };
const eOut = (k) => { k = clamp(k); return 1 - (1 - k) ** 3; };
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

const e2In = (k) => { k = clamp(k); return k * k; };
const e2Out = (k) => { k = clamp(k); return 1 - (1 - k) * (1 - k); };

const TR = { barrido: [0.2, 0.26], zoom: [0.36, 0.42], corte: [0, 0], desliza: [0.4, 0.48], suave: [0.5, 0.6] };
const DESLIZA = 920;        // recorrido del deslizamiento (px)
const DESENFOQUE_CALMA = 0.55;   // fracción del desenfoque de movimiento en modo tranquilo

export function crearRodaje(tomas, opciones = {}) {
  const calma = !!opciones.calma;
  if (calma) {
    for (const tm of tomas) {
      if (tm.entrada === 'barrido') tm.entrada = 'desliza';
      else if (tm.entrada === 'zoom') tm.entrada = 'suave';
    }
  }
  tomas.forEach((tm, i) => { tm.hasta = tm.hasta ?? (tomas[i + 1] ? tomas[i + 1].desde : 1e9); });
  function tomaEn(t) {
    let i = 0;
    while (i + 1 < tomas.length && tomas[i + 1].desde <= t) i++;
    return i;
  }
  /** Cámara de la toma i en t con los movimientos de entrada y salida de las transiciones. */
  function camara(i, t) {
    const tm = tomas[i];
    const c = { dx: 0, dy: 0, rot: 0, ...tm.camara(t) };
    // entrada
    const [, dIn] = TR[tm.entrada || 'corte'];
    if (i > 0 && dIn > 0 && t < tm.desde + dIn) {
      const u = (t - tm.desde) / dIn;
      if (tm.entrada === 'barrido') c.dx += (tm.dir ?? 1) * 1000 * (1 - eOut(u));
      if (tm.entrada === 'zoom') c.z *= 1 + 0.35 * (1 - eOut(u));
      if (tm.entrada === 'desliza') c.dx += (tm.dir ?? 1) * DESLIZA * (1 - e2Out(u));
      if (tm.entrada === 'suave') c.z *= 1 + 0.06 * (1 - eOut(u));
    }
    // salida (la define la entrada de la toma siguiente)
    const sig = tomas[i + 1];
    if (sig) {
      const [dOut] = TR[sig.entrada || 'corte'];
      if (dOut > 0 && t > sig.desde - dOut) {
        const u = (t - (sig.desde - dOut)) / dOut;
        if (sig.entrada === 'barrido') c.dx -= (sig.dir ?? 1) * 1000 * eIn(u);
        if (sig.entrada === 'zoom') {
          const f = tm.foco || [c.x, c.y];
          const k = eIn(u);
          c.x = lerp(c.x, f[0], eio(u));
          c.y = lerp(c.y, f[1], eio(u));
          c.z *= 1 + 2.4 * k;
        }
        if (sig.entrada === 'desliza') c.dx -= (sig.dir ?? 1) * DESLIZA * e2In(u);
        if (sig.entrada === 'suave') {
          const f = tm.foco || [c.x, c.y];
          const k = eio(u);
          c.x = lerp(c.x, f[0], 0.5 * k);
          c.y = lerp(c.y, f[1], 0.5 * k);
          c.z *= 1 + 0.14 * k;
        }
      }
    }
    return c;
  }
  /** Fundido a azul marino que cubre los cambios «suave» (0..1, con curva suave). */
  function veloEn(t) {
    let a = 0;
    const [dOut, dIn] = TR.suave;
    for (const tm of tomas) {
      if (tm.entrada !== 'suave') continue;
      const u = clamp(t < tm.desde ? 1 - (tm.desde - t) / (0.8 * dOut) : 1 - (t - tm.desde) / (0.8 * dIn));
      a = Math.max(a, (tm.velo ?? 0.94) * u * u * (3 - 2 * u));
    }
    return a;
  }
  /** Destello que tapa los cortes de tipo «zoom» (0..1). */
  function destelloEn(t) {
    let a = 0;
    for (const tm of tomas) if (tm.entrada === 'zoom') a = Math.max(a, 1 - Math.abs(t - tm.desde) / 0.18);
    return clamp(a);
  }
  /** Velocidad horizontal de la cámara en px por fotograma (para el desenfoque de movimiento). */
  function velocidad(t, fps = 30) {
    const i = tomaEn(t), j = tomaEn(t - 1 / fps);
    if (i !== j) {
      if (!calma) return 1000 / 3;   // fotograma del corte: desenfoque fuerte
      // modo tranquilo: solo el deslizamiento se desenfoca (con su velocidad real); los demás cortes quedan limpios
      if (tomas[i].entrada !== 'desliza') return 0;
      return DESENFOQUE_CALMA * (camara(i, t + 1 / fps).dx - camara(i, t).dx);
    }
    const v = camara(i, t).dx - camara(i, t - 1 / fps).dx;
    return calma ? DESENFOQUE_CALMA * v : v;
  }
  /** Piezas 3D visibles en t con su rectángulo de pantalla. */
  function piezas(t) {
    const i = tomaEn(t);
    const tm = tomas[i];
    const cam = camara(i, t);
    return (tm.piezas ? tm.piezas(t) : []).filter((p) => p && p.rect).map((p) => ({ id: p.id, rect: aPantalla(cam, p.rect), p: p.p || {} }));
  }
  function dibujar(ctx, t, capas) {
    const i = tomaEn(t);
    const tm = tomas[i];
    const cam = camara(i, t);
    const porId = Object.fromEntries((capas || []).map((c) => [c.id, c]));
    const pintadas = new Set(['buho']);
    const pintar = (id, alpha = 1) => {
      const c = porId[id];
      if (!c || pintadas.has(id)) return;
      pintadas.add(id);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha *= alpha;
      ctx.drawImage(c.img, c.rect[0], c.rect[1], c.rect[2], c.rect[3]);
      ctx.restore();
    };
    ctx.save();
    aplicarCamara(ctx, cam);
    tm.dibujar(ctx, t, cam, pintar);
    ctx.restore();
    // las piezas que la toma no ubicó en una capa van encima de toda la escena
    for (const c of capas || []) pintar(c.id);
    return { toma: tm, cam };
  }
  return { tomas, tomaEn, camara, destelloEn, veloEn, velocidad, piezas, dibujar, calma };
}

/**
 * Ruta del búho. lugares: [[t, lugar]] con lugar = { esquina: 'RD' | 'RI' | 'RC' } o { toma: id, x, pie, h }
 * (anclado a la cámara de esa toma). Entre dos lugares salta en `dur` s (arco, aleteo y el podio que aparece o
 * desaparece). Devuelve { estado(t, rodaje) → { rect, podio }, saltos: [[a, b]] (para el gesto «vuela») }.
 */
export function rutaBuho(lugares, { dur = 0.55, alto = 230, esquinas = ESQUINA } = {}) {
  const L = [...lugares].sort((a, b) => a[0] - b[0]);
  function ubicar(lugar, t, rodaje) {
    if (lugar.esquina) {
      const e = esquinas[lugar.esquina];
      return { cx: e.cx, pie: e.pie, h: e.h, podio: 1 };
    }
    const i = rodaje.tomas.findIndex((tm) => tm.id === lugar.toma);
    if (i < 0) throw new Error(`Toma desconocida para el búho: ${lugar.toma}`);
    const cam = rodaje.camara(i, t);
    const r = aPantalla(cam, [lugar.x, lugar.pie, lugar.h, lugar.h]);
    return { cx: r[0], pie: r[1], h: r[2], podio: 0 };
  }
  function estado(t, rodaje) {
    let i = 0;
    while (i + 1 < L.length && L[i + 1][0] <= t) i++;
    const [t0, lug] = L[i];
    const prev = i > 0 ? L[i - 1][1] : null;
    let u = prev ? clamp((t - t0) / dur) : 1;
    const B = ubicar(lug, t, rodaje);
    if (u >= 1) return { cx: B.cx, pie: B.pie, suelo: B.pie, h: B.h, podio: B.podio, podios: B.podio ? [{ ...B, k: 1 }] : [], volando: false, u: 1, sentido: 0, rect: rectBuho(B.cx, B.pie, B.h) };
    const A = ubicar(prev, t, rodaje);
    const k = eio(u);
    const cx = lerp(A.cx, B.cx, k);
    const suelo = lerp(A.pie, B.pie, k);
    const pie = suelo - Math.sin(u * Math.PI) * alto;
    const h = lerp(A.h, B.h, k);
    // el podio se encoge al despegar o crece al aterrizar (se queda en su lugar, no vuela con el búho)
    const podio = A.podio && !B.podio ? 1 - clamp(u * 3) : !A.podio && B.podio ? clamp((u - 0.6) / 0.4) : A.podio;
    // podios 2D: el de salida se encoge en su lugar y el de llegada crece antes del aterrizaje
    const podios = [];
    if (A.podio) podios.push({ ...A, k: 1 - clamp(u * 3) });
    if (B.podio) podios.push({ ...B, k: clamp((u - 0.55) / 0.4) });
    return { cx, pie, suelo, h, podio, podios, volando: true, u, sentido: Math.sign(B.cx - A.cx), rect: rectBuho(cx, pie, h) };
  }
  const saltos = L.slice(1).map(([t]) => [t, t + dur]);
  return { estado, saltos };
}

// ------------------------------------------------------------------ desenfoque de movimiento
let LZ = null;
/** Compone el lienzo de escena en ctx con desenfoque horizontal según la velocidad (px/fotograma). */
export function componerDesenfoque(ctx, lienzo, vx) {
  const v = Math.abs(vx);
  if (v < 6) { ctx.drawImage(lienzo, 0, 0); return; }
  const n = Math.min(9, Math.ceil(v / 26) + 1);
  const paso = Math.min(v, 340) / n;
  if (!LZ) LZ = createCanvas(lienzo.width, lienzo.height);
  const g = LZ.getContext('2d');
  g.globalAlpha = 1;
  g.clearRect(0, 0, LZ.width, LZ.height);
  for (let k = 0; k < n; k++) {
    g.globalAlpha = 1 / (k + 1);
    g.drawImage(lienzo, (k - (n - 1) / 2) * paso * Math.sign(vx || 1), 0);
  }
  g.globalAlpha = 1;
  ctx.drawImage(LZ, 0, 0);
}
