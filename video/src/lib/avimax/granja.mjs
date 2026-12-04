// AviMax · ilustraciones de la granja: galpón por dentro (perspectiva real, cortinas, comederos rojos, viruta, luz de
// tarde o de noche), pollos de engorde animados, granja por fuera al atardecer (naves de techo curvo, palmeras y campos,
// como la foto de la web), cuaderno con letra a mano, planilla en la laptop, calendario, gráfico de bajas y sello.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU, rng } from '../core.mjs';
import { TK, txt, rr, eo, eback, medir, sombra, sinSombra } from './marca.mjs';

const W = 1920, H = 1080;

// ------------------------------------------------------------------ cámara del galpón
const VP = [960, 455], FOC = 900, HC = 1.6;
const P = (X, Y, z) => [VP[0] + (FOC * X) / z, VP[1] - (FOC * (Y - HC)) / z];
const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };

// ------------------------------------------------------------------ pollo
/**
 * Pollo de engorde (blanco) con los pies en (x, y) y alto h px. dir 1 = mira a la derecha. pic 0…1 = picoteando.
 * tono: 0 = luz de tarde, 1 = noche (más azulado y oscuro).
 */
export function pollo(ctx, x, y, h, { dir = 1, pic = 0, tono = 0, alpha = 1, paso = 0 } = {}) {
  if (h < 3 || alpha <= 0.01) return;
  const u = h;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const blanco = tono ? '#9aa3b5' : '#fbf7ef', sombraC = tono ? '#6d7486' : '#d9cfbf', ala = tono ? '#8a92a4' : '#ece4d6';
  // sombra en el piso
  ctx.fillStyle = 'rgba(60,40,15,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 0, u * 0.36, u * 0.07, 0, 0, TAU); ctx.fill();
  // patas
  ctx.strokeStyle = tono ? '#a08a4a' : '#e8b33c'; ctx.lineWidth = Math.max(1, u * 0.035); ctx.lineCap = 'round';
  const pz = Math.sin(paso) * u * 0.03;
  ctx.beginPath(); ctx.moveTo(-u * 0.06, -u * 0.2); ctx.lineTo(-u * 0.08 + pz, 0); ctx.moveTo(u * 0.07, -u * 0.2); ctx.lineTo(u * 0.06 - pz, 0); ctx.stroke();
  // cola
  ctx.fillStyle = sombraC;
  ctx.beginPath(); ctx.ellipse(-u * 0.3, -u * 0.52, u * 0.12, u * 0.16, -0.5, 0, TAU); ctx.fill();
  // cuerpo
  const g = ctx.createLinearGradient(0, -u * 0.7, 0, -u * 0.16);
  g.addColorStop(0, blanco); g.addColorStop(1, sombraC);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, -u * 0.42, u * 0.37, u * 0.27, 0, 0, TAU); ctx.fill();
  // ala
  ctx.fillStyle = ala;
  ctx.beginPath(); ctx.ellipse(-u * 0.05, -u * 0.43, u * 0.2, u * 0.12, 0.15, 0, TAU); ctx.fill();
  // cuello y cabeza (bajan al picotear)
  const k = clamp(pic);
  const hx = lerp(u * 0.27, u * 0.44, k), hy = lerp(-u * 0.78, -u * 0.22, k);
  ctx.fillStyle = blanco;
  ctx.beginPath();
  ctx.moveTo(u * 0.12, -u * 0.6); ctx.lineTo(hx - u * 0.08, hy); ctx.lineTo(hx + u * 0.08, hy + u * 0.04); ctx.lineTo(u * 0.3, -u * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(hx, hy, u * 0.125, 0, TAU); ctx.fill();
  // cresta, barba y pico
  const rojo = tono ? '#8e3a3a' : '#e0352b';
  ctx.fillStyle = rojo;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(hx - u * 0.06 + i * u * 0.055, hy - u * 0.12 - (i === 1 ? u * 0.02 : 0), u * 0.042, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(hx + u * 0.07, hy + u * 0.1, u * 0.03, u * 0.05, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = tono ? '#b39a52' : '#f2b631';
  ctx.beginPath(); ctx.moveTo(hx + u * 0.1, hy - u * 0.03); ctx.lineTo(hx + u * 0.2, hy + u * 0.01); ctx.lineTo(hx + u * 0.1, hy + u * 0.04); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d1712';
  ctx.beginPath(); ctx.arc(hx + u * 0.04, hy - u * 0.02, Math.max(0.8, u * 0.019), 0, TAU); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ galpón (fondo estático en caché)
const CACHE = new Map();

function galponBase(luz) {
  const noche = luz === 'noche';
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const R = rng(7);
  // techo (fondo general)
  ctx.fillStyle = noche ? '#0b0d14' : '#2b2218';
  ctx.fillRect(0, 0, W, H);
  // pared del fondo (portón abierto con luz de afuera)
  const zB = 16;
  poly(ctx, [P(-6, 0, zB), P(6, 0, zB), P(6, 2.6, zB), P(0, 4, zB), P(-6, 2.6, zB)]);
  const gB = ctx.createRadialGradient(VP[0], VP[1] + 40, 10, VP[0], VP[1] + 40, 420);
  if (noche) { gB.addColorStop(0, '#2a3550'); gB.addColorStop(1, '#141a28'); }
  else { gB.addColorStop(0, '#fff6d8'); gB.addColorStop(0.5, '#f7d98e'); gB.addColorStop(1, '#c79a4e'); }
  ctx.fillStyle = gB; ctx.fill();
  // techo: dos aguas con cerchas
  const zN = 1.1;
  poly(ctx, [P(-6, 2.6, zN), P(0, 4, zN), P(0, 4, zB), P(-6, 2.6, zB)]);
  ctx.fillStyle = noche ? '#10131c' : '#3a2e20'; ctx.fill();
  poly(ctx, [P(6, 2.6, zN), P(0, 4, zN), P(0, 4, zB), P(6, 2.6, zB)]);
  ctx.fillStyle = noche ? '#0d1018' : '#33281c'; ctx.fill();
  // piso de viruta
  poly(ctx, [P(-6, 0, zN), P(6, 0, zN), P(6, 0, zB), P(-6, 0, zB)]);
  const gP = ctx.createLinearGradient(0, H, 0, P(0, 0, zB)[1]);
  if (noche) { gP.addColorStop(0, '#4a4234'); gP.addColorStop(1, '#262420'); }
  else { gP.addColorStop(0, '#d9b57a'); gP.addColorStop(0.6, '#c49a5c'); gP.addColorStop(1, '#a8834c'); }
  ctx.fillStyle = gP; ctx.fill();
  // textura de viruta
  for (let i = 0; i < 2600; i++) {
    const z = 1.6 + R() ** 1.6 * 14, X = (R() * 2 - 1) * 6;
    const [x, y] = P(X, 0, z);
    const l = (FOC * 0.06) / z;
    ctx.strokeStyle = noche ? `rgba(160,150,120,${0.1 + R() * 0.12})` : `rgba(${R() < 0.5 ? '255,236,190' : '140,100,50'},${0.18 + R() * 0.2})`;
    ctx.lineWidth = Math.max(0.6, (FOC * 0.012) / z);
    const a = R() * TAU;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4); ctx.stroke();
  }
  // paredes: murete y cortinas (izquierda con sol, derecha en sombra)
  for (const s of [-1, 1]) {
    poly(ctx, [P(6 * s, 0, zN), P(6 * s, 0.5, zN), P(6 * s, 0.5, zB), P(6 * s, 0, zB)]);
    ctx.fillStyle = noche ? '#1a1c22' : (s < 0 ? '#bfae90' : '#8f7f63'); ctx.fill();
    poly(ctx, [P(6 * s, 0.5, zN), P(6 * s, 2.6, zN), P(6 * s, 2.6, zB), P(6 * s, 0.5, zB)]);
    const a0 = P(6 * s, 1.5, zN), a1 = P(6 * s, 1.5, zB);
    const gC = ctx.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
    if (noche) { gC.addColorStop(0, '#1d2433'); gC.addColorStop(1, '#2b3550'); }
    else if (s < 0) { gC.addColorStop(0, '#ffe08a'); gC.addColorStop(0.5, '#ffd25a'); gC.addColorStop(1, '#f3bb3c'); }
    else { gC.addColorStop(0, '#d9a94a'); gC.addColorStop(1, '#e8bd5c'); }
    ctx.fillStyle = gC; ctx.fill();
    // pliegues de la cortina
    for (let z = 1.3; z < zB; z *= 1.075) {
      const p0 = P(6 * s, 0.5, z), p1 = P(6 * s, 2.6, z);
      ctx.strokeStyle = noche ? 'rgba(0,0,0,0.25)' : `rgba(160,100,10,${0.16 + 0.08 * Math.sin(z * 9)})`;
      ctx.lineWidth = Math.max(1, (FOC * 0.05) / z);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
    // postes
    for (let z = 2; z <= zB; z += 2) {
      const p0 = P(6 * s, 0, z), p1 = P(6 * s, 2.7, z);
      ctx.strokeStyle = noche ? '#0a0b0f' : '#4a3a28'; ctx.lineWidth = Math.max(2, (FOC * 0.12) / z);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
  }
  // cerchas del techo
  for (let z = 2; z <= zB; z += 2) {
    const a = P(-6, 2.6, z), b = P(0, 4, z), d = P(6, 2.6, z);
    ctx.strokeStyle = noche ? '#05070b' : '#21180f'; ctx.lineWidth = Math.max(2, (FOC * 0.14) / z); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(a[0], a[1]); ctx.stroke();
    ctx.lineWidth = Math.max(1, (FOC * 0.06) / z);
    for (const xx of [-3, 0, 3]) {
      const p0 = P(xx, 2.6, z), p1 = P(xx * 0.5, 4 - Math.abs(xx) * 0.23, z);
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
  }
  // líneas de bebederos
  for (const X of [-3.6, 3.6]) {
    const a = P(X, 0.32, zN + 0.5), b = P(X, 0.32, zB);
    ctx.strokeStyle = noche ? 'rgba(120,130,150,0.5)' : 'rgba(90,80,70,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  // pollos lejanos (estáticos) y comederos, de atrás hacia adelante
  const cosas = [];
  for (let i = 0; i < 260; i++) {
    const z = 4.2 + R() ** 0.8 * 11.5, X = (R() * 2 - 1) * 5.6;
    cosas.push({ z, X, tipo: 'pollo', dir: R() < 0.5 ? -1 : 1, pic: R() < 0.3 ? 0.7 + R() * 0.3 : 0 });
  }
  for (const X of [-2.2, 2.2]) for (let z = 3; z <= 15; z += 2) cosas.push({ z, X, tipo: 'comedero' });
  cosas.sort((a, b) => b.z - a.z);
  for (const o of cosas) {
    if (o.tipo === 'pollo') {
      const [x, y] = P(o.X, 0, o.z);
      pollo(ctx, x, y, (FOC * 0.42) / o.z, { dir: o.dir, pic: o.pic, tono: noche ? 1 : 0 });
    } else comedero(ctx, o.X, o.z, noche);
  }
  // luz: rayos de tarde que entran por la cortina izquierda
  if (!noche) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [z0, z1, a] of [[2.2, 3.4, 0.10], [4.5, 5.6, 0.08], [7, 8, 0.07], [10, 11, 0.05]]) {
      poly(ctx, [P(-6, 2.3, z0), P(-6, 2.3, z1), P(1.5, 0, z1 + 0.6), P(0.5, 0, z0 + 0.6)]);
      const p0 = P(-6, 2.3, z0), p1 = P(1, 0, z0 + 0.6);
      const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      g.addColorStop(0, `rgba(255,226,150,${a * 1.6})`); g.addColorStop(1, 'rgba(255,226,150,0)');
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  } else {
    // focos colgantes encendidos
    for (const z of [3, 6, 9, 12]) {
      const [x, y] = P(0, 3.4, z);
      const r = (FOC * 1.6) / z;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, (FOC * 0.08) / z), 0, TAU); ctx.fill();
    }
  }
  return c;
}

function comedero(ctx, X, z, noche) {
  const top = P(X, 2.6, z), a = P(X, 0.62, z);
  ctx.strokeStyle = noche ? 'rgba(90,95,110,0.8)' : 'rgba(70,55,40,0.85)'; ctx.lineWidth = Math.max(1, (FOC * 0.02) / z);
  ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(a[0], a[1]); ctx.stroke();
  const s = FOC / z;
  const [cx, cy] = P(X, 0.36, z);
  ctx.fillStyle = noche ? '#5e2a2a' : '#d2402f';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.11, cy - s * 0.26); ctx.lineTo(cx + s * 0.11, cy - s * 0.26); ctx.lineTo(cx + s * 0.07, cy); ctx.lineTo(cx - s * 0.07, cy);
  ctx.closePath(); ctx.fill();
  const [px, py] = P(X, 0.06, z);
  ctx.fillStyle = noche ? '#4a2020' : '#b7301f';
  ctx.beginPath(); ctx.ellipse(px, py, s * 0.26, s * 0.07, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = noche ? '#6e3030' : '#e65340';
  ctx.beginPath(); ctx.ellipse(px, py - s * 0.02, s * 0.24, s * 0.055, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = noche ? '#3b3527' : '#c9a15a';
  ctx.beginPath(); ctx.ellipse(px, py - s * 0.025, s * 0.15, s * 0.03, 0, 0, TAU); ctx.fill();
}

/** Galpón completo: fondo en caché + pollos cercanos animados + motas de polvo. cam: { zoom, fx, fy }. */
export function galpon(ctx, t, { luz = 'tarde', zoom = 1, fx = 0.5, fy = 0.5, cercanos = true, desenfoque = 0, oscuro = 0 } = {}) {
  const key = `${luz}`;
  if (!CACHE.has(key)) CACHE.set(key, galponBase(luz));
  const img = CACHE.get(key);
  ctx.save();
  ctx.translate(fx * W, fy * H);
  ctx.scale(zoom, zoom);
  ctx.translate(-fx * W, -fy * H);
  ctx.drawImage(img, 0, 0);
  if (cercanos) {
    const noche = luz === 'noche';
    const R = rng(31);
    const ps = [];
    for (let i = 0; i < 16; i++) ps.push({ z: 2.3 + R() * 2.0, X: (R() * 2 - 1) * 4.6, dir: R() < 0.5 ? -1 : 1, f: R() * 10, v: 0.6 + R() * 0.8 });
    ps.sort((a, b) => b.z - a.z);
    for (const o of ps) {
      const ciclo = (t * 0.35 * o.v + o.f) % 3;
      const pic = ciclo < 0.5 ? Math.sin((ciclo / 0.5) * Math.PI) : 0;
      const dx = Math.sin(t * 0.4 * o.v + o.f) * 0.18;
      const [x, y] = P(o.X + dx, 0, o.z);
      pollo(ctx, x, y, (FOC * 0.42) / o.z, { dir: o.dir, pic, tono: noche ? 1 : 0, paso: t * 6 * o.v + o.f });
    }
  }
  ctx.restore();
  // motas de polvo en la luz
  if (luz === 'tarde') {
    const R = rng(77);
    ctx.save();
    for (let i = 0; i < 60; i++) {
      const x0 = R() * W, y0 = R() * H * 0.8, v = 8 + R() * 18, ph = R() * TAU;
      const x = (x0 + t * v) % W, y = y0 + Math.sin(t * 0.7 + ph) * 18;
      ctx.fillStyle = `rgba(255,236,180,${0.25 + 0.35 * Math.sin(t * 1.3 + ph) ** 2})`;
      ctx.beginPath(); ctx.arc(x, y, 1.2 + R() * 1.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  if (desenfoque > 0 || oscuro > 0) {
    ctx.fillStyle = `rgba(15,13,8,${clamp(oscuro)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ------------------------------------------------------------------ granja por fuera (atardecer)
function granjaBase() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const R = rng(19);
  // cielo
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#5b3a6e'); g.addColorStop(0.35, '#c46a5a'); g.addColorStop(0.7, '#f6a85a'); g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sol
  const gs = ctx.createRadialGradient(1420, 560, 10, 1420, 560, 420);
  gs.addColorStop(0, 'rgba(255,244,200,1)'); gs.addColorStop(0.12, 'rgba(255,232,160,0.95)'); gs.addColorStop(0.4, 'rgba(255,200,110,0.35)'); gs.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = gs; ctx.fillRect(0, 0, W, H);
  // cerros lejanos
  for (const [y0, col, amp] of [[600, '#8a5a78', 40], [630, '#6e4a63', 26]]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + y0)) - 18 * Math.sin(x * 0.013));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  // campos
  ctx.fillStyle = '#6f7d3c'; ctx.fillRect(0, 650, W, H - 650);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(214,190,90,0.35)' : 'rgba(80,110,50,0.3)';
    ctx.beginPath(); ctx.moveTo(-200 + i * 260, H); ctx.lineTo(760 + i * 60, 650); ctx.lineTo(800 + i * 60, 650); ctx.lineTo(-40 + i * 260, H); ctx.closePath(); ctx.fill();
  }
  // naves de techo curvo (blancas), en fila hacia el fondo
  for (let i = 4; i >= 0; i--) {
    const x = 120 + i * 230, y = 660 - i * 6, w = 520 - i * 50, h = 70 - i * 6;
    ctx.fillStyle = '#e9e2d6';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y - h * 0.45); ctx.quadraticCurveTo(x + w / 2, y - h * 1.35, x, y - h * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,120,0.35)';
    ctx.beginPath(); ctx.moveTo(x + w * 0.55, y - h * 0.9); ctx.quadraticCurveTo(x + w * 0.85, y - h * 0.8, x + w, y - h * 0.45); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.55, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(80,60,60,0.35)';
    ctx.fillRect(x + 10, y - h * 0.32, w - 20, h * 0.12);
  }
  // palmeras
  for (const [x, y, s] of [[80, 700, 1.25], [1780, 690, 1.05], [1620, 670, 0.8]]) palmera(ctx, x, y, s);
  return c;
}

function palmera(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#3a2a2e'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(18, -160, -6, -330); ctx.stroke();
  ctx.fillStyle = '#2f3a2a';
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.42;
    ctx.save(); ctx.translate(-6, -330); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(70, -26, 150, 18); ctx.quadraticCurveTo(70, -2, 0, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function granjaExterior(ctx, t, { zoom = 1 } = {}) {
  if (!CACHE.has('exterior')) CACHE.set('exterior', granjaBase());
  ctx.save();
  ctx.translate(W / 2, H * 0.6); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.6);
  ctx.drawImage(CACHE.get('exterior'), 0, 0);
  ctx.restore();
}

// ------------------------------------------------------------------ cuaderno
/**
 * Hoja de cuaderno (centro cx, cy; ancho w; giro rot). lineas: [{ s, size?, color?, k? }] con k = 0…1 cuánto se ha
 * escrito (letra a mano «Caveat»). circulo: { linea, k } dibuja el círculo rojo alrededor de esa línea.
 */
export function cuaderno(ctx, cx, cy, w, { rot = -0.04, lineas = [], circulo = null, alpha = 1, h = null } = {}) {
  const hh = h ?? w * 1.25;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  sombra(ctx, 'rgba(0,0,0,0.45)', 40, 20);
  ctx.fillStyle = '#fbf5e4';
  rr(ctx, -w / 2, -hh / 2, w, hh, 10); ctx.fill();
  sinSombra(ctx);
  // renglones y margen
  const paso = w * 0.085;
  ctx.strokeStyle = 'rgba(80,130,200,0.32)'; ctx.lineWidth = 2;
  for (let y = -hh / 2 + paso * 2.2; y < hh / 2 - paso * 0.5; y += paso) { ctx.beginPath(); ctx.moveTo(-w / 2 + 8, y); ctx.lineTo(w / 2 - 8, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(220,70,70,0.45)';
  ctx.beginPath(); ctx.moveTo(-w / 2 + w * 0.14, -hh / 2 + 6); ctx.lineTo(-w / 2 + w * 0.14, hh / 2 - 6); ctx.stroke();
  // espiral
  for (let i = 0; i < 9; i++) {
    const x = -w / 2 + w * 0.1 + i * (w * 0.8) / 8;
    ctx.fillStyle = '#d8cfb8'; ctx.beginPath(); ctx.arc(x, -hh / 2 + paso * 0.7, w * 0.014, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = w * 0.009;
    ctx.beginPath(); ctx.ellipse(x, -hh / 2 + paso * 0.45, w * 0.012, w * 0.03, 0, 0, TAU); ctx.stroke();
  }
  // texto a mano
  const x0 = -w / 2 + w * 0.18;
  lineas.forEach((L, i) => {
    const k = clamp(L.k ?? 1);
    if (k <= 0) return;
    const y = -hh / 2 + paso * (2.2 + (L.fila ?? i)) - paso * 0.18;
    const size = (L.size ?? 0.07) * w;
    ctx.save();
    const tw = medir(ctx, L.s, 'CV700', size);
    ctx.beginPath(); ctx.rect(x0 - 10, y - size * 1.2, (tw + 20) * k, size * 1.7); ctx.clip();
    txt(ctx, L.s, x0, y, { f: 'CV700', size, color: L.color ?? '#2b3a5c' });
    ctx.restore();
    if (circulo && circulo.linea === i && circulo.k > 0) {
      const kc = clamp(circulo.k);
      ctx.save();
      ctx.strokeStyle = '#d6332b'; ctx.lineWidth = w * 0.012; ctx.lineCap = 'round';
      ctx.beginPath();
      const rx = tw * 0.62 + w * 0.04, ry = size * 0.95;
      const ccx = x0 + tw / 2, ccy = y - size * 0.32;
      for (let s = 0; s <= 60 * kc; s++) {
        const a = -2.6 + (s / 60) * TAU * 1.08;
        const px = ccx + Math.cos(a) * rx * (1 + 0.04 * Math.sin(a * 3)), py = ccy + Math.sin(a) * ry;
        if (s) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
  });
  ctx.restore();
}

// ------------------------------------------------------------------ planilla en la laptop
/** Laptop con una planilla que se va llenando (k 0…1). */
export function laptopPlanilla(ctx, cx, cy, w, k, { alpha = 1, t = 0 } = {}) {
  const h = w * 0.62;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  // pantalla
  sombra(ctx, 'rgba(0,0,0,0.5)', 50, 24);
  ctx.fillStyle = '#1b1c20'; rr(ctx, -w / 2, -h, w, h, 18); ctx.fill();
  sinSombra(ctx);
  const m = w * 0.03;
  const sx = -w / 2 + m, sy = -h + m, sw = w - m * 2, sh = h - m * 2;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, sw, sh);
  // barra de la aplicación de hojas de cálculo (genérica)
  ctx.fillStyle = '#2f7d4f'; ctx.fillRect(sx, sy, sw, sh * 0.1);
  txt(ctx, 'planilla_lote4.xlsx', sx + sw * 0.03, sy + sh * 0.068, { f: 'I600', size: sh * 0.045, color: '#ffffff' });
  // cuadrícula
  const cols = 6, filas = 12, cw = sw / cols, ch = (sh * 0.9) / (filas + 1);
  const y0 = sy + sh * 0.1;
  ctx.fillStyle = '#f1f3f4'; ctx.fillRect(sx, y0, sw, ch);
  ctx.strokeStyle = '#d5d9dd'; ctx.lineWidth = 1;
  for (let i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(sx + i * cw, y0); ctx.lineTo(sx + i * cw, sy + sh); ctx.stroke(); }
  for (let j = 0; j <= filas + 1; j++) { ctx.beginPath(); ctx.moveTo(sx, y0 + j * ch); ctx.lineTo(sx + sw, y0 + j * ch); ctx.stroke(); }
  const cab = ['Día', 'Bajas', 'Alimento', 'Peso', 'Agua', 'Obs.'];
  cab.forEach((c, i) => txt(ctx, c, sx + i * cw + cw * 0.08, y0 + ch * 0.7, { f: 'I700', size: ch * 0.5, color: '#3c4043' }));
  const R = rng(5);
  const total = filas * cols;
  const llenas = Math.floor(total * clamp(k));
  for (let n = 0; n < llenas; n++) {
    const j = Math.floor(n / cols), i = n % cols;
    const v = i === 0 ? String(12 + j) : i === 1 ? String(1 + Math.floor(R() * 5)) : i === 2 ? (480 + Math.floor(R() * 90)) + '' : i === 3 ? (380 + j * 46) + '' : i === 4 ? (900 + Math.floor(R() * 120)) + '' : (R() < 0.3 ? '?' : '');
    txt(ctx, v, sx + i * cw + cw * 0.1, y0 + (j + 1) * ch + ch * 0.7, { f: 'I500', size: ch * 0.5, color: '#202124' });
  }
  // celda activa
  if (k < 1) {
    const j = Math.floor(llenas / cols), i = llenas % cols;
    ctx.strokeStyle = '#1a73e8'; ctx.lineWidth = 3;
    ctx.strokeRect(sx + i * cw, y0 + (j + 1) * ch, cw, ch);
  }
  // base
  ctx.fillStyle = '#2a2b30';
  ctx.beginPath(); ctx.moveTo(-w * 0.56, 0); ctx.lineTo(w * 0.56, 0); ctx.lineTo(w * 0.6, w * 0.035); ctx.lineTo(-w * 0.6, w * 0.035); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3b42'; ctx.fillRect(-w * 0.56, -2, w * 1.12, 6);
  ctx.restore();
}

// ------------------------------------------------------------------ calendario «DOMINGO»
export function calendario(ctx, cx, cy, s, { dia = 'DOMINGO', num = '7', k = 1, alpha = 1, rot = 0.05 } = {}) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha * clamp(k * 3);
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const e = eback(k);
  ctx.scale(e, e);
  sombra(ctx, 'rgba(0,0,0,0.45)', 30, 14);
  ctx.fillStyle = '#ffffff'; rr(ctx, -s / 2, -s * 0.6, s, s * 1.2, s * 0.1); ctx.fill();
  sinSombra(ctx);
  ctx.fillStyle = '#d6332b'; rr(ctx, -s / 2, -s * 0.6, s, s * 0.34, s * 0.1); ctx.fill();
  ctx.fillRect(-s / 2, -s * 0.38, s, s * 0.12);
  txt(ctx, dia, 0, -s * 0.35, { f: 'I800', size: s * 0.15, color: '#ffffff', align: 'center', ls: s * 0.01 });
  txt(ctx, num, 0, s * 0.42, { f: 'I900', size: s * 0.62, color: '#2a2a2a', align: 'center' });
  for (const x of [-s * 0.28, s * 0.28]) { ctx.fillStyle = '#8a8f99'; rr(ctx, x - s * 0.03, -s * 0.68, s * 0.06, s * 0.16, s * 0.03); ctx.fill(); }
  ctx.restore();
}

// ------------------------------------------------------------------ reloj que gira (el tiempo que se va)
export function relojPared(ctx, cx, cy, r, ang, { alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  sombra(ctx, 'rgba(0,0,0,0.4)', 24, 10);
  ctx.fillStyle = '#f7f1e3'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#3a2f22'; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.strokeStyle = '#3a2f22'; ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.stroke();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = r * 0.08;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang / 12 - Math.PI / 2) * r * 0.45, Math.sin(ang / 12 - Math.PI / 2) * r * 0.45); ctx.stroke();
  ctx.strokeStyle = '#d6332b'; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang - Math.PI / 2) * r * 0.7, Math.sin(ang - Math.PI / 2) * r * 0.7); ctx.stroke();
  ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, TAU); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ gráfico de bajas por día
/** Bajas por día (1…42) que se dibujan hasta prog (0…1); pico en el día 18. pico 0…1 revela la marca roja. */
export function graficoBajas(ctx, x, y, w, h, prog, { pico = 0, alpha = 1 } = {}) {
  const dias = 42;
  const val = (d) => 2 + Math.sin(d * 0.9) * 0.8 + (d > 30 ? 1 : 0) + 9 * Math.exp(-((d - 18) ** 2) / 3.2);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(23,20,12,0.92)';
  rr(ctx, x, y, w, h, 24); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = TK.borde; ctx.stroke();
  txt(ctx, 'Bajas por día · lote 4', x + 34, y + 54, { f: 'I700', size: 28, color: TK.texto });
  const gx = x + 60, gy = y + 90, gw = w - 100, gh = h - 160;
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh * i) / 4); ctx.lineTo(gx + gw, gy + (gh * i) / 4); ctx.stroke(); }
  for (const d of [1, 7, 14, 21, 28, 35, 42]) txt(ctx, `día ${d}`, gx + ((d - 1) / (dias - 1)) * gw, gy + gh + 38, { f: 'I500', size: 20, color: TK.textoTenue, align: 'center' });
  const px = (d) => gx + ((d - 1) / (dias - 1)) * gw, py = (v) => gy + gh - (v / 12) * gh;
  const dmax = 1 + (dias - 1) * clamp(prog);
  ctx.beginPath();
  for (let d = 1; d <= dmax; d += 0.25) { const X = px(d), Y = py(val(d)); if (d === 1) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
  ctx.strokeStyle = TK.textoSuave; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
  // cabezal del día actual
  if (prog > 0 && prog < 1) {
    const X = px(dmax);
    ctx.strokeStyle = 'rgba(255,210,63,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X, gy); ctx.lineTo(X, gy + gh); ctx.stroke();
    ctx.fillStyle = TK.marca; ctx.beginPath(); ctx.arc(X, py(val(dmax)), 8, 0, TAU); ctx.fill();
  }
  if (pico > 0) {
    const X = px(18), Y = py(val(18));
    const k = eo(pico);
    ctx.save();
    ctx.globalAlpha *= clamp(pico * 2);
    ctx.fillStyle = 'rgba(255,90,78,0.18)'; ctx.beginPath(); ctx.arc(X, Y, 50 * k, 0, TAU); ctx.fill();
    ctx.fillStyle = TK.rojo; ctx.beginPath(); ctx.arc(X, Y, 11, 0, TAU); ctx.fill();
    ctx.strokeStyle = TK.rojo; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 22 + 8 * k, 0, TAU); ctx.stroke();
    txt(ctx, 'Pico de bajas · día 18', X + 34, Y - 6, { f: 'I800', size: 28, color: TK.rojo });
    txt(ctx, 'visto recién el día 42', X + 34, Y + 28, { f: 'I600', size: 22, color: TK.textoSuave });
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ sello rojo
export function sello(ctx, cx, cy, s, k, { texto = 'CICLO CERRADO', rot = -0.12 } = {}) {
  if (k <= 0) return;
  const e = k < 1 ? lerp(2.4, 1, eo(k)) : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(e, e);
  ctx.globalAlpha *= clamp(k * 2.5);
  const tw = medir(ctx, texto, 'I900', s) + s * 1.1, th = s * 1.7;
  ctx.strokeStyle = '#e0352b'; ctx.lineWidth = s * 0.12;
  rr(ctx, -tw / 2, -th / 2, tw, th, s * 0.25); ctx.stroke();
  ctx.lineWidth = s * 0.04;
  rr(ctx, -tw / 2 + s * 0.16, -th / 2 + s * 0.16, tw - s * 0.32, th - s * 0.32, s * 0.16); ctx.stroke();
  ctx.fillStyle = 'rgba(224,53,43,0.08)'; rr(ctx, -tw / 2, -th / 2, tw, th, s * 0.25); ctx.fill();
  txt(ctx, texto, 0, s * 0.36, { f: 'I900', size: s, color: '#e0352b', align: 'center', ls: s * 0.03 });
  ctx.restore();
}
