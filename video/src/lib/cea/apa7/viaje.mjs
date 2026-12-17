// Profundidad y narrador móvil de «BÚHO CEA TE ENSEÑA – NORMAS APA 7».
//  · mundoHojas: hojas de la tesis flotando en 3D (perspectiva real: tamaño = 1 / distancia, las cercanas desenfocadas)
//    que pasan junto a la cámara cuando ésta avanza. camaraViaje: avance lento y «saltos» rápidos (warp) en los cambios
//    de escena (con estelas de luz); un salto negativo retrocede (salimos de la tesis).
//  · directorBuho: el búho narrador cambia de lugar con claves de posición (x, y, ancho = profundidad), en arco, con
//    aplastado al aterrizar, saltos en el sitio, «no» con la cabeza, recorridos (ruta) y capa: 'detras' (se asoma
//    detrás de una tarjeta; la escena lo dibuja antes de la tarjeta) o 'frente'.
//  · dibujarBuho: el PNG original del búho (pico con la voz, expresiones con cambio seco) con estela de velocidad y lupa
//    con el ojo aumentado.
//  · libro (la fuente que se abre), desdeFondo (entrada desde el punto de fuga) e hiloDorado (une cita y referencia).
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU, noise } from '../../core.mjs';
import { W, H, A, azar, eo, eio, sstep, rr, lin, sombra, sinSombra, texto, escalarEn, lupa } from './base.mjs';
import { drawBuho } from '../buho.mjs';

/** Punto de fuga del viaje (centro del escenario, un poco abajo). */
export const VP = { x: 540, y: 860 };

// ------------------------------------------------------------------ cámara del viaje
/** saltos: [[t0, dz, dur]] (dz > 0 avanza, dz < 0 retrocede). Devuelve { z(t), warp(t) }. */
export function camaraViaje(saltos = [], { v = 0.16 } = {}) {
  const z = (t) => {
    let s = v * t;
    for (const [a, dz, d = 0.7] of saltos) s += dz * sstep((t - a) / d);
    return s;
  };
  const warp = (t) => {
    let k = 0;
    for (const [a, dz, d = 0.7] of saltos) {
      if (dz <= 0) continue;
      const u = (t - a) / d;
      if (u > 0 && u < 1) k = Math.max(k, Math.sin(Math.PI * u) * Math.min(1, dz / 2.2));
    }
    return k;
  };
  return { z, warp };
}

// ------------------------------------------------------------------ hojas de la tesis en 3D
const ZH = 7, DMIN = 0.3;
let HOJAS = null;
function hojaSprite(variante, blur) {
  const pw = 240, ph = 312, m = Math.ceil(blur * 3) + 2;
  const c = createCanvas(pw + m * 2, ph + m * 2);
  const g = c.getContext('2d');
  if (blur > 0) g.filter = `blur(${blur}px)`;
  g.translate(m, m);
  rr(g, 0, 0, pw, ph, 12);
  g.fillStyle = '#F3F6FB'; g.fill();
  g.fillStyle = 'rgba(11,46,89,0.32)';
  rr(g, 26, 24, 120, 13, 6); g.fill();
  for (let i = 0; i < 10; i++) {
    const ww = i % 4 === 3 ? 110 : 188 - ((i * 37) % 46);
    rr(g, 26, 60 + i * 23, ww, 8, 4); g.fill();
  }
  if (variante === 1) { g.fillStyle = 'rgba(242,201,106,0.9)'; rr(g, 22, 60 + 3 * 23 - 5, 150, 18, 5); g.fill(); }
  if (variante === 2) {
    g.strokeStyle = 'rgba(224,49,43,0.85)'; g.lineWidth = 3.2;
    g.beginPath();
    for (let x = 26, i = 0; x <= 206; x += 7, i++) g.lineTo(x, 60 + 6 * 23 + 14 + (i % 2 ? 3 : -3));
    g.stroke();
  }
  return c;
}
function hojas() {
  if (HOJAS) return HOJAS;
  const sprites = [0, 1, 2].map((v) => [hojaSprite(v, 0), hojaSprite(v, 6)]);
  const datos = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    let x = (azar(i, 31) * 2 - 1) * 1.75, y = (azar(i, 37) * 2 - 1) * 2.1;
    if (Math.abs(x) < 0.45 && Math.abs(y) < 0.7) x = (x < 0 ? -1 : 1) * (0.45 + azar(i, 41) * 0.6);
    const r = azar(i, 59);
    datos.push({ x, y, z: (i / N) * ZH + azar(i, 43) * 0.25, rot: (azar(i, 47) - 0.5) * 0.9, giro: (azar(i, 53) - 0.5) * 0.18,
      v: r < 0.6 ? 0 : r < 0.82 ? 1 : 2 });
  }
  HOJAS = { sprites, datos };
  return HOJAS;
}
/** Hojas de la tesis en profundidad. camZ: posición de la cámara (avanza con el viaje); camX/camY: deriva lateral. */
export function mundoHojas(ctx, t, { camZ = 0, camX = 0, camY = 0, a = 1 } = {}) {
  if (a <= 0.01) return;
  const { sprites, datos } = hojas();
  const lst = datos.map((h) => ({ h, d: ((((h.z - camZ) % ZH) + ZH) % ZH) + DMIN })).sort((p, q) => q.d - p.d);
  ctx.save();
  for (const { h, d } of lst) {
    const s = 1 / d;
    const px = VP.x + (h.x - camX) * 620 * s, py = VP.y + (h.y - camY) * 620 * s;
    const wpx = 150 * s, hpx = wpx * 1.3;
    if (px < -wpx || px > W + wpx || py < -hpx || py > H + hpx) continue;
    const lejos = 1 - sstep((d - (ZH + DMIN - 1.8)) / 1.6);
    const cerca = sstep((d - DMIN) / 0.5);
    const al = a * lejos * cerca * (s > 1.6 ? 0.2 : 0.3);
    if (al <= 0.01) continue;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(px, py);
    ctx.rotate(h.rot + t * h.giro);
    ctx.drawImage(sprites[h.v][s > 1.6 ? 1 : 0], -wpx / 2, -hpx / 2, wpx, hpx);
    ctx.restore();
  }
  ctx.restore();
}
/** Estelas de luz que salen del punto de fuga durante un salto (k 0..1). */
export function lineasWarp(ctx, t, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.lineCap = 'round';
  const R = 1500;
  for (let i = 0; i < 46; i++) {
    const ang = azar(i, 61) * TAU;
    const vel = 1700 + azar(i, 67) * 2300;
    const r0 = ((azar(i, 71) * R + t * vel) % R) + 70;
    const len = (90 + azar(i, 73) * 280) * k * (0.4 + r0 / 900);
    const a = k * 0.3 * clamp(r0 / 320);
    ctx.strokeStyle = i % 3 === 0 ? `rgba(242,201,106,${a})` : `rgba(200,225,255,${a})`;
    ctx.lineWidth = 1.4 + 3.2 * (r0 / R);
    ctx.beginPath();
    ctx.moveTo(VP.x + Math.cos(ang) * r0, VP.y + Math.sin(ang) * r0);
    ctx.lineTo(VP.x + Math.cos(ang) * (r0 + len), VP.y + Math.sin(ang) * (r0 + len));
    ctx.stroke();
  }
  ctx.restore();
}

/** Entrada desde el fondo: el elemento (centro cx, cy) viaja desde el punto de fuga y crece hasta su lugar. */
export function desdeFondo(ctx, cx, cy, k, { s0 = 0.48 } = {}) {
  const e = eo(clamp(k));
  const sc = lerp(s0, 1, e);
  ctx.translate((VP.x - cx) * (1 - sc), (VP.y - cy) * (1 - sc));
  escalarEn(ctx, cx, cy, sc);
  ctx.globalAlpha *= clamp(k * 1.8);
}
/** Salida hacia el fondo (k 0..1): se aleja hacia el punto de fuga y se desvanece. */
export function haciaFondo(ctx, cx, cy, k, { s1 = 0.4 } = {}) {
  if (k <= 0) return;
  const e = eio(clamp(k));
  const sc = lerp(1, s1, e);
  ctx.translate((VP.x - cx) * (1 - sc), (VP.y - cy) * (1 - sc));
  escalarEn(ctx, cx, cy, sc);
  ctx.globalAlpha *= 1 - sstep(k);
}

// ------------------------------------------------------------------ búho narrador
const DEF = { x: 540, y: 1800, w: 480, rot: 0, alpha: 1, lupa: 0, glow: 1, capa: 'frente', piso: 1 };
const NUM = ['x', 'y', 'rot', 'alpha', 'lupa', 'glow'];
const curva = (c, u) => (c === 'entra' ? u * u * u : c === 'sale' ? 1 - (1 - u) ** 3 : c === 'lineal' ? u : eio(u));

/**
 * claves: [[t, destino, dur = 0.45, { arco, curva: 'entra'|'sale'|'lineal', ruta(e, u) → {x, y}, cambio, rebote }]].
 * destino: { x, y, w, rot, alpha, lupa, glow, capa, piso } (lo que no se indica sigue hacia el destino anterior).
 * dur 0 = salto instantáneo (fuera de cuadro). arco < 0 = sube a mitad de camino. cambio: cuándo cambian capa/piso.
 * saltos: [[t, alto, dur = 0.32]] (brinco en el sitio) · niega: [[a, b]] (mueve la cabeza: «no»).
 */
export function directorBuho(claves, { saltos = [], niega = [], base = {} } = {}) {
  const cl = claves.map(([t, d, dur = 0.45, op = {}]) => ({ t, d, dur, op })).sort((a, b) => a.t - b.t);
  const cur = { ...DEF, ...base };
  if (cl.length && cl[0].t <= 0) Object.assign(cur, cl[0].d);   // sin «velocidad» falsa (estela) en el fotograma 0
  const ini = [], fin = [];
  function evalTramo(i, t) {
    const { t: t0, dur, op } = cl[i];
    const a = ini[i], b = fin[i];
    if (dur <= 0 || t >= t0 + dur) return { ...b };
    const u = clamp((t - t0) / dur);
    const e = curva(op.curva, u);
    const o = { ...(u < (op.cambio ?? 0.5) ? a : b) };
    for (const k of NUM) o[k] = lerp(a[k], b[k], e);
    o.w = a.w * Math.pow(b.w / a.w, e);
    if (op.ruta) { const p = op.ruta(e, u); o.x = p.x; o.y = p.y; if (p.w) o.w = p.w; }
    o.y += (op.arco ?? 0) * Math.sin(Math.PI * u);
    return o;
  }
  for (let i = 0; i < cl.length; i++) {
    ini[i] = i === 0 ? { ...cur } : evalTramo(i - 1, cl[i].t);
    const prevFin = i === 0 ? cur : fin[i - 1];
    fin[i] = { ...prevFin, ...cl[i].d };
    if (cl[i].op.ruta) Object.assign(fin[i], cl[i].op.ruta(1, 1));
  }
  function crudo(t) {
    let i = -1;
    while (i + 1 < cl.length && cl[i + 1].t <= t) i++;
    return i < 0 ? { ...cur } : evalTramo(i, t);
  }
  function estado(t) {
    const o = crudo(t);
    o.sq = 0;
    for (const [ts, alto = 60, d = 0.32] of saltos) {
      const u = (t - ts) / d;
      if (u > 0 && u < 1) o.y -= alto * Math.sin(Math.PI * u);
      else if (u >= 1 && u < 1 + 0.3 / d) { const v = t - ts - d; o.sq += 0.07 * Math.exp(-v * 10) * Math.cos(v * 26); }
    }
    for (const [a, b] of niega) {
      const k = Math.min(sstep((t - a) / 0.12), 1 - sstep((t - b) / 0.12));
      if (k > 0) o.rot += 0.14 * Math.sin((t - a) * TAU * 2.6) * k;
    }
    // aterrizaje: aplastado breve al terminar un desplazamiento que se apoya (en el piso o sobre algo)
    for (let i = 0; i < cl.length; i++) {
      const t1 = cl[i].t + cl[i].dur;
      if (t < t1 || t > t1 + 0.4 || cl[i].dur <= 0) continue;
      const rb = cl[i].op.rebote;
      if (rb === 0) continue;
      const dist = Math.hypot(fin[i].x - ini[i].x, fin[i].y - ini[i].y);
      if (!rb && (dist < 60 || !fin[i].piso)) continue;
      const v = t - t1;
      o.sq += 0.11 * Math.exp(-v * 9) * Math.cos(v * 26);
    }
    // velocidad del desplazamiento (sin los brincos en el sitio, que no dejan estela)
    const p = crudo(t - 1 / 60), c = crudo(t);
    o.vel = Math.hypot(c.x - p.x, c.y - p.y) * 60 + Math.abs(Math.log(c.w / p.w)) * 60 * 260;
    o.pasado = (dt) => crudo(t - dt);
    return o;
  }
  return { estado, crudo };
}

/** Dibuja el búho según el estado del director (estela, aplastado, giro, lupa). */
export function dibujarBuho(ctx, t, est, { claves, voz = null, glow = 0.85 } = {}) {
  if (!est || est.alpha <= 0.01 || est.w < 4) return;
  const v = est.vel || 0;
  // estela de velocidad (copias tenues en posiciones anteriores) y líneas de movimiento
  if (v > 1100) {
    const kv = clamp((v - 1100) / 1600);
    for (let i = 4; i >= 1; i--) {
      const p = est.pasado(i * 0.024);
      if (p.alpha <= 0.01 || p.w < 4) continue;
      drawBuho(ctx, { x: p.x, y: p.y, w: p.w, t, keys: claves, glow: 0, shadow: 0, alpha: est.alpha * p.alpha * kv * 0.2 * (1 - i / 5.5), mouthOn: false });
    }
    const p = est.pasado(0.06);
    const dx = est.x - p.x, dy = est.y - p.y, L = Math.hypot(dx, dy);
    if (L > 8) {
      const ux = dx / L, uy = dy / L, cy = est.y - est.w * 0.43;
      ctx.save();
      ctx.lineCap = 'round';
      for (let j = -2; j <= 2; j++) {
        const off = j * est.w * 0.17;
        const x0 = est.x - ux * est.w * 0.45 - uy * off, y0 = cy - uy * est.w * 0.45 + ux * off;
        const len = Math.min(L * 2.2, est.w * 1.4) * (1 - Math.abs(j) * 0.18);
        ctx.strokeStyle = `rgba(220,235,255,${0.32 * kv * est.alpha})`;
        ctx.lineWidth = Math.max(2, est.w * 0.012);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - ux * len, y0 - uy * len); ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.save();
  const sq = est.sq || 0;
  if (sq) { ctx.translate(est.x, est.y); ctx.scale(1 + sq, 1 - sq); ctx.translate(-est.x, -est.y); }
  if (est.rot) { const cy = est.y - 0.43 * est.w; ctx.translate(est.x, cy); ctx.rotate(est.rot); ctx.translate(-est.x, -cy); }
  drawBuho(ctx, { x: est.x, y: est.y, w: est.w, t, keys: claves, voice: voz, glow: glow * (est.glow ?? 1), shadow: est.piso ? 1 : 0, alpha: est.alpha });
  if (est.lupa > 0.01) lupaOjo(ctx, t, est, claves, voz);
  ctx.restore();
}
/** Lupa delante del ojo derecho (de la pantalla), con el ojo aumentado dentro del lente. */
function lupaOjo(ctx, t, est, claves, voz) {
  const { x, y, w } = est;
  const body = voz ? voz.body(t) : 0;
  const bob = Math.sin(t * 2.1) * 10 + noise(t * 0.6, 4) * 5 - body * 3;   // mismo vaivén que drawBuho
  const ex = x + 0.165 * w, ey = y + bob - 0.40 * w;
  const k = eo(clamp(est.lupa));
  const r = 0.18 * w;
  const lx = ex + (1 - k) * 0.55 * w, ly = ey + (1 - k) * 0.7 * w;
  ctx.save();
  ctx.globalAlpha *= clamp(est.lupa * 2.2) * est.alpha;
  ctx.save();
  ctx.beginPath(); ctx.arc(lx, ly, r * 0.93, 0, TAU); ctx.clip();
  const w2 = w * 1.6;
  drawBuho(ctx, { x: x - 0.165 * (w2 - w) + (lx - ex), y: y + 0.40 * (w2 - w) + (ly - ey), w: w2, t, keys: claves, voice: voz, glow: 0, shadow: 0 });
  ctx.restore();
  lupa(ctx, lx, ly, r, { ang: 0.72 });
  ctx.restore();
}

// ------------------------------------------------------------------ utilería de la historia
/** Libro (la fuente) con el lomo en (x, y): cerrado (tapa azul) → abierto (abre 0..1) en la página con la cita. */
export function libro(ctx, x, y, s, { abre = 0, autor = 'Pérez', anio = '2023', pag = '25', brillo = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01 || s <= 0.01) return;
  const Wp = 200, Hp = 270;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(s, s);
  // página derecha (la de la cita)
  sombra(ctx, 'rgba(0,6,22,0.5)', 30, 14);
  rr(ctx, 0, -Hp / 2, Wp, Hp, 10);
  ctx.fillStyle = '#FFFDF8'; ctx.fill();
  sinSombra(ctx);
  ctx.fillStyle = 'rgba(11,46,89,0.22)';
  for (let i = 0; i < 8; i++) if (i !== 3) { rr(ctx, 22, -Hp / 2 + 34 + i * 24, i % 3 === 2 ? 110 : 150, 8, 4); ctx.fill(); }
  // renglón de la cita (resaltado en dorado al brillar)
  ctx.fillStyle = `rgba(242,201,106,${0.35 + 0.6 * clamp(brillo)})`;
  rr(ctx, 16, -Hp / 2 + 34 + 3 * 24 - 6, 168, 20, 6); ctx.fill();
  ctx.fillStyle = 'rgba(11,46,89,0.45)'; rr(ctx, 22, -Hp / 2 + 34 + 3 * 24, 150, 8, 4); ctx.fill();
  texto(ctx, pag, Wp - 22, Hp / 2 - 22, { f: 'T700', size: 26, color: A.tinta, align: 'right', alpha: 0.75 + 0.25 * clamp(brillo) });
  if (brillo > 0.01) {
    ctx.save();
    ctx.globalAlpha *= clamp(brillo);
    ctx.lineWidth = 4; ctx.strokeStyle = A.oro;
    ctx.beginPath(); ctx.arc(Wp - 38, Hp / 2 - 22, 26, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  const c = Math.cos(clamp(abre) * Math.PI);
  if (c > 0) {
    // tapa (se abre girando sobre el lomo)
    ctx.save();
    ctx.scale(c, 1);
    sombra(ctx, 'rgba(0,6,22,0.4)', 16, 6);
    rr(ctx, -4, -Hp / 2 - 8, Wp + 12, Hp + 16, 12);
    ctx.fillStyle = lin(ctx, 0, -Hp / 2, Wp, Hp / 2, [[0, '#1B4F92'], [1, A.navyD]]); ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 4; ctx.strokeStyle = A.oro;
    rr(ctx, 16, -Hp / 2 + 14, Wp - 24, Hp - 28, 8); ctx.stroke();
    texto(ctx, autor, Wp / 2 + 4, -26, { f: 'M900', size: 34, color: A.oroL, align: 'center' });
    texto(ctx, `(${anio})`, Wp / 2 + 4, 18, { f: 'M800', size: 28, color: A.blanco, align: 'center' });
    ctx.restore();
  } else {
    // página izquierda (abierta)
    ctx.save();
    ctx.scale(-c, 1);
    sombra(ctx, 'rgba(0,6,22,0.4)', 20, 8);
    rr(ctx, -Wp, -Hp / 2, Wp, Hp, 10);
    ctx.fillStyle = '#F6F2EA'; ctx.fill();
    sinSombra(ctx);
    ctx.fillStyle = 'rgba(11,46,89,0.2)';
    for (let i = 0; i < 9; i++) { rr(ctx, -Wp + 26, -Hp / 2 + 34 + i * 24, i % 4 === 3 ? 90 : 148, 8, 4); ctx.fill(); }
    ctx.restore();
  }
  // lomo
  ctx.fillStyle = lin(ctx, -8, 0, 8, 0, [[0, 'rgba(0,0,0,0.25)'], [0.5, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.2)']]);
  ctx.fillRect(-5, -Hp / 2, 10, Hp);
  ctx.restore();
}

export const bez = (p0, p1, p2, p3, u) => {
  const v = 1 - u;
  return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
    v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
};
/** Hilo dorado que se dibuja de p0 a p3 (k 0..1), con resplandor y guiones que avanzan. */
export function hiloDorado(ctx, P, k, t, { ancho = 6, alpha = 1 } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return;
  const N = 48;
  const pts = [];
  for (let i = 0; i <= Math.round(N * clamp(k)); i++) pts.push(bez(P[0], P[1], P[2], P[3], i / N));
  if (pts.length < 2) return;
  const camino = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); };
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  camino(); ctx.strokeStyle = 'rgba(242,201,106,0.28)'; ctx.lineWidth = ancho * 3.4; ctx.stroke();
  camino(); ctx.strokeStyle = A.oroL; ctx.lineWidth = ancho; ctx.setLineDash([18, 11]); ctx.lineDashOffset = -t * 70; ctx.stroke();
  ctx.setLineDash([]);
  const [hx, hy] = pts[pts.length - 1];
  ctx.fillStyle = A.oroL; ctx.beginPath(); ctx.arc(hx, hy, ancho * 1.3, 0, TAU); ctx.fill();
  ctx.restore();
}
