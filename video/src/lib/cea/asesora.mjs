// «La asesora» de GROUP CEA: personaje vectorial plano con lip-sync, parpadeo, cejas y mirada,
// un brazo de gestos resuelto con cinemática inversa (contar 1-2-3, señalar, palma, pulgar arriba,
// saludo, pensar) y un libro en el otro brazo. Blazer azul marino con el isotipo como prendedor.
import { clamp, lerp, E, TAU, noise } from '../core.mjs';
import { rr } from '../draw.mjs';
import { CEA, LOGO, goldGrad } from './brand.mjs';

const SKIN = '#C68B67';
const SKIN_SH = '#AE7152';
const SKIN_DK = '#8C573E';
const HAIR = '#2B1B15';
const HAIR_HI = '#4D3329';
const BROW = '#2A1913';
const LIPS = '#B4475A';
const LIPS_DK = '#7E2C3B';
const BLAZER = '#0B2F6E';
const BLAZER_LT = '#174592';
const BLAZER_DK = '#061E4A';
const SLEEVE = '#113A80';
const BLOUSE = '#F4F7FC';
const BLOUSE_SH = '#D6DEEB';

// Hombros y longitudes del brazo (coordenadas de la cabeza, escala 1)
const SH_G = [212, 236];     // brazo de gestos (lado derecho de la pantalla)
const SH_B = [-212, 236];    // brazo del libro
const L1 = 180;
const L2 = 162;

/** Poses del brazo de gestos: objetivo de la mano, codo preferido, tipo de mano y giro (null = sigue el antebrazo). */
export const POSES = {
  rest: { hand: [268, 566], elbow: 'out', type: 'relaxed', rot: null },
  count1: { hand: [350, -6], elbow: 'out', type: 'count1', rot: -Math.PI / 2 },
  count2: { hand: [350, -6], elbow: 'out', type: 'count2', rot: -Math.PI / 2 },
  count3: { hand: [350, -6], elbow: 'out', type: 'count3', rot: -Math.PI / 2 },
  idea: { hand: [330, -70], elbow: 'out', type: 'count1', rot: -Math.PI / 2 - 0.08 },
  point: { hand: [418, -36], elbow: 'out', type: 'point', rot: -1.0 },
  pointUp: { hand: [372, -96], elbow: 'out', type: 'point', rot: -1.32 },
  palmUp: { hand: [350, 330], elbow: 'out', type: 'open', rot: -0.42 },
  present: { hand: [404, 150], elbow: 'out', type: 'open', rot: -0.92 },
  think: { hand: [44, 188], elbow: 'down', type: 'point', rot: -Math.PI / 2 - 0.2 },
  thumb: { hand: [346, 150], elbow: 'out', type: 'thumb', rot: -Math.PI / 2 },
  wave: { hand: [362, -34], elbow: 'out', type: 'open', rot: -Math.PI / 2, wave: 1 },
  stop: { hand: [372, 92], elbow: 'out', type: 'open', rot: -Math.PI / 2 + 0.1 },
};

const lerpAngle = (a, b, p) => {
  let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
  return a + d * p;
};

/**
 * Estado del brazo para el tiempo t a partir de claves [[t, 'pose'], ...].
 * Cada cambio de pose dura `dur` s (easing suave); el tipo de mano cambia a mitad de camino.
 */
export function armAt(t, keys, dur = 0.36) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const [t1, name] = keys[i];
  const cur = POSES[name];
  const prev = i > 0 ? POSES[keys[i - 1][1]] : cur;
  const p = t < t1 ? 0 : E.inOutCubic(clamp((t - t1) / dur));
  const swap = p >= 0.5;
  return {
    hand: [lerp(prev.hand[0], cur.hand[0], p), lerp(prev.hand[1], cur.hand[1], p)],
    elbow: swap ? cur.elbow : prev.elbow,
    rotA: prev.rot, rotB: cur.rot, p,
    type: swap ? cur.type : prev.type,
    pop: 1 - 0.18 * Math.sin(Math.PI * clamp((p - 0.35) / 0.45)),
    wave: lerp(prev.wave || 0, cur.wave || 0, p),
  };
}

function ik(S, P, prefer) {
  let dx = P[0] - S[0];
  let dy = P[1] - S[1];
  let d = Math.hypot(dx, dy);
  const dMax = L1 + L2 - 2;
  const dMin = Math.abs(L1 - L2) + 2;
  if (d > dMax) { dx *= dMax / d; dy *= dMax / d; d = dMax; }
  if (d < dMin) { dx *= dMin / d; dy *= dMin / d; d = dMin; }
  const T = [S[0] + dx, S[1] + dy];
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const cands = [base + a, base - a].map((th) => [S[0] + Math.cos(th) * L1, S[1] + Math.sin(th) * L1]);
  const score = (e) => (prefer === 'down' ? e[1] : prefer === 'left' ? -e[0] + e[1] * 0.6 : e[0] + e[1] * 0.6);
  const El = score(cands[0]) >= score(cands[1]) ? cands[0] : cands[1];
  return { E: El, P: T };
}

// ------------------------------------------------------------------ manos
function capsule(ctx, x, y, w, len, ang) {
  // dedo desde la base (x, y) hacia arriba (−y), girado `ang` alrededor de la base
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -len, w, len + w * 0.6, w / 2);
  ctx.restore();
}

function handShape(ctx, type) {
  // Mano en marco local: muñeca en (0, 0), dedos hacia −y. Pulgar del lado −x.
  const fingers = [];
  const ext = { count1: [1, 0, 0, 0], count2: [1, 1, 0, 0], count3: [1, 1, 1, 0], point: [1, 0, 0, 0], open: [1, 1, 1, 1] }[type];
  if (type === 'thumb') {
    ctx.beginPath(); ctx.roundRect(-27, -54, 54, 56, 18);                 // puño
    fingers.push(() => { ctx.beginPath(); ctx.roundRect(-30, -96, 21, 56, 10.5); });   // pulgar arriba
    return { palm: true, fingers, grooves: [[-6, -44, 22], [-6, -31, 22], [-6, -18, 20]] };
  }
  if (type === 'relaxed') {
    ctx.beginPath(); ctx.roundRect(-25, -54, 50, 58, 19);
    fingers.push(() => { ctx.beginPath(); ctx.roundRect(-24, -74, 48, 30, 14); });
    fingers.push(() => capsule(ctx, -23, -22, 15, 24, -0.55));
    return { palm: true, fingers, grooves: [[-10, -60, 0], [4, -60, 0], [16, -60, 0]].map(([x, y]) => [x, y, -1]) };
  }
  ctx.beginPath(); ctx.roundRect(-27, -58, 54, 62, 19);
  const cols = [[-19, 52, -0.12], [-6, 58, -0.03], [7, 53, 0.06], [19, 42, 0.15]];
  cols.forEach(([x, len, ang], i) => {
    if (ext[i]) fingers.push(() => capsule(ctx, x, -52, 13.5, len, type === 'count2' && i === 0 ? -0.2 : type === 'count2' && i === 1 ? 0.12 : ang));
  });
  if (!ext.every(Boolean)) {
    // dedos doblados: nudillos
    const x0 = ext[2] ? 13 : ext[1] ? 0 : -12;
    fingers.push(() => { ctx.beginPath(); ctx.roundRect(x0 - 1, -70, 27 - x0 + 1, 22, 11); });
  }
  if (type === 'open') fingers.push(() => capsule(ctx, -25, -20, 15, 36, -1.05));
  else fingers.push(() => { ctx.beginPath(); ctx.roundRect(-30, -40, 40, 15, 7.5); });  // pulgar cruzado
  return { palm: true, fingers, grooves: [] };
}

function drawHand(ctx, x, y, rot, type, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot + Math.PI / 2);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  // contorno: se dibuja todo con trazo oscuro grueso y luego el relleno encima
  const passes = [
    () => { ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; },
    () => { ctx.fillStyle = SKIN; },
  ];
  for (let k = 0; k < 2; k++) {
    passes[k]();
    const shp = handShape(ctx, type);
    if (k === 0) ctx.stroke(); else ctx.fill();
    for (const f of shp.fingers) { f(); if (k === 0) ctx.stroke(); else ctx.fill(); }
    if (k === 1) {
      ctx.strokeStyle = 'rgba(140,87,62,0.55)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (const [gx, gy, len] of shp.grooves) {
        if (len < 0) continue;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + len, gy); ctx.stroke();
      }
    }
  }
  // brillo en el dorso
  ctx.fillStyle = 'rgba(255,225,200,0.18)';
  ctx.beginPath(); ctx.ellipse(-6, -30, 12, 18, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

function sleeve(ctx, S, El, P) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = BLAZER_DK;
  ctx.lineWidth = 82;
  ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(El[0], El[1]); ctx.stroke();
  ctx.lineWidth = 72;
  ctx.beginPath(); ctx.moveTo(El[0], El[1]); ctx.lineTo(P[0], P[1]); ctx.stroke();
  ctx.strokeStyle = SLEEVE;
  ctx.lineWidth = 72;
  ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(El[0], El[1]); ctx.stroke();
  ctx.lineWidth = 62;
  ctx.beginPath(); ctx.moveTo(El[0], El[1]); ctx.lineTo(P[0], P[1]); ctx.stroke();
  // brillo
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(S[0] - 10, S[1] - 14); ctx.lineTo(El[0] - 10, El[1] - 14); ctx.stroke();
  // puño de la blusa
  const k0 = 0.8, k1 = 0.93;
  ctx.strokeStyle = BLOUSE;
  ctx.lineWidth = 56;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(lerp(El[0], P[0], k0), lerp(El[1], P[1], k0));
  ctx.lineTo(lerp(El[0], P[0], k1), lerp(El[1], P[1], k1));
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ cabeza
function headPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -126);
  ctx.bezierCurveTo(62, -126, 98, -88, 99, -22);
  ctx.bezierCurveTo(100, 42, 84, 92, 48, 117);
  ctx.bezierCurveTo(27, 131, -27, 131, -48, 117);
  ctx.bezierCurveTo(-84, 92, -100, 42, -99, -22);
  ctx.bezierCurveTo(-98, -88, -62, -126, 0, -126);
  ctx.closePath();
}

function hairBack(ctx) {
  ctx.beginPath();
  ctx.moveTo(-120, -36);
  ctx.bezierCurveTo(-134, -168, 134, -168, 120, -36);
  ctx.bezierCurveTo(128, 44, 128, 120, 152, 170);
  ctx.bezierCurveTo(124, 196, 74, 192, 50, 164);
  ctx.lineTo(-50, 164);
  ctx.bezierCurveTo(-74, 192, -124, 196, -152, 170);
  ctx.bezierCurveTo(-128, 120, -128, 44, -120, -36);
  ctx.closePath();
}

function hairFront(ctx) {
  ctx.beginPath();
  ctx.moveTo(-30, -136);
  ctx.bezierCurveTo(40, -156, 116, -112, 111, -26);
  ctx.bezierCurveTo(110, 14, 108, 52, 98, 84);
  ctx.bezierCurveTo(90, 30, 84, -26, 56, -58);
  ctx.bezierCurveTo(26, -90, -8, -88, -32, -80);
  ctx.bezierCurveTo(-60, -70, -82, -46, -94, -8);
  ctx.bezierCurveTo(-100, 30, -100, 62, -96, 86);
  ctx.bezierCurveTo(-114, 32, -118, -40, -104, -88);
  ctx.bezierCurveTo(-90, -120, -62, -138, -30, -136);
  ctx.closePath();
}

function drawHead(ctx, o) {
  const { t, mouth = 0, blink = 0, lookX = 0, lookY = 0, brow = 0, browTilt = 0, smile = 0.6 } = o;
  // cuello
  ctx.fillStyle = SKIN_SH;
  rr(ctx, -33, 84, 66, 120, 26);
  ctx.fill();
  // cara
  headPath(ctx);
  ctx.fillStyle = SKIN;
  ctx.fill();
  ctx.save();
  headPath(ctx);
  ctx.clip();
  ctx.fillStyle = 'rgba(140,87,62,0.16)';
  ctx.beginPath(); ctx.ellipse(74, 24, 60, 150, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,228,206,0.16)';
  ctx.beginPath(); ctx.ellipse(-46, -30, 40, 56, -0.3, 0, TAU); ctx.fill();
  ctx.restore();
  // mejillas
  ctx.fillStyle = 'rgba(222,104,96,0.26)';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 56, 44, 21, 12, 0, 0, TAU); ctx.fill(); }
  // ojos
  for (const sx of [-1, 1]) {
    const ex = sx * 39, ey = -8;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ex, ey, 16.5, 15, 0, 0, TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#4A2C1C';
    ctx.beginPath(); ctx.arc(ex + lookX * 6, ey + 1.5 + lookY * 4.5, 10.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#140B07';
    ctx.beginPath(); ctx.arc(ex + lookX * 6, ey + 1.5 + lookY * 4.5, 5.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(ex + lookX * 6 - 3.6, ey - 2.5 + lookY * 4.5, 3.4, 0, TAU); ctx.fill();
    const lid = clamp(blink + 0.06);
    ctx.fillStyle = SKIN;
    ctx.fillRect(ex - 20, ey - 18, 40, 36 * lid);
    ctx.restore();
    // línea superior con pestañas
    ctx.save();
    ctx.strokeStyle = '#1C110C';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    const ly = ey - 15 + 30 * clamp(blink + 0.06);
    ctx.beginPath();
    if (blink > 0.8) { ctx.moveTo(ex - 16, ey + 2); ctx.quadraticCurveTo(ex, ey + 9, ex + 16, ey + 2); }
    else { ctx.moveTo(ex - 17, ly + 8); ctx.quadraticCurveTo(ex, ly - 2, ex + 17, ly + 8); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex + sx * 16, (blink > 0.8 ? ey + 2 : ly + 7)); ctx.lineTo(ex + sx * 23, (blink > 0.8 ? ey - 2 : ly + 1)); ctx.stroke();
    ctx.restore();
  }
  // cejas
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * 41, -46 - brow * 11);
    ctx.rotate(sx * (-0.08 + browTilt * 0.22));
    ctx.strokeStyle = BROW;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-sx * 22, 5);
    ctx.quadraticCurveTo(sx * 2, -9, sx * 24, 1);
    ctx.stroke();
    ctx.restore();
  }
  // lentes dorados
  ctx.save();
  ctx.strokeStyle = goldGrad(ctx, -80, 0, 80, 0);
  ctx.lineWidth = 4.2;
  for (const sx of [-1, 1]) { rr(ctx, sx * 39 - 31, -32, 62, 46, 17); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-8, -13); ctx.quadraticCurveTo(0, -19, 8, -13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, -16); ctx.lineTo(-97, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, -16); ctx.lineTo(97, -10); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (const sx of [-1, 1]) { rr(ctx, sx * 39 - 26, -28, 20, 12, 6); ctx.fill(); }
  ctx.restore();
  // nariz
  ctx.save();
  ctx.strokeStyle = SKIN_DK;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, 8); ctx.quadraticCurveTo(-6, 30, -10, 38); ctx.quadraticCurveTo(-2, 44, 9, 40); ctx.stroke();
  ctx.restore();
  // boca (lip-sync)
  const m = clamp(mouth);
  const mx = 0, my = 80;
  if (m > 0.06) {
    const mw = 46 - m * 9 + noise(t * 9, 4) * 3;
    const mh = 9 + m * 28;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.22, mw / 2 + 4, mh / 2 + 4, 0, 0, TAU);
    ctx.fillStyle = LIPS;
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.22, mw / 2 - 2, mh / 2 - 2, 0, 0, TAU);
    ctx.fillStyle = '#4E1820';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#C9566A';
    ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.7, mw * 0.34, mh * 0.34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mx - mw / 2, my + mh * 0.22 - mh / 2, mw, Math.min(8, mh * 0.28));
    ctx.restore();
  } else {
    const k = 8 + smile * 7;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx - 25, my - 1);
    ctx.quadraticCurveTo(mx, my + k + 8, mx + 25, my - 1);
    ctx.quadraticCurveTo(mx, my + k * 0.45, mx - 25, my - 1);
    ctx.fillStyle = LIPS;
    ctx.fill();
    ctx.strokeStyle = LIPS_DK;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(mx - 25, my - 1); ctx.quadraticCurveTo(mx, my + k * 0.75, mx + 25, my - 1); ctx.stroke();
    ctx.restore();
  }
  // pelo delantero (flequillo de lado) + brillo
  hairFront(ctx);
  ctx.fillStyle = HAIR;
  ctx.fill();
  ctx.save();
  ctx.strokeStyle = HAIR_HI;
  ctx.globalAlpha *= 0.75;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -122); ctx.bezierCurveTo(30, -134, 82, -104, 92, -48); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-70, -108); ctx.quadraticCurveTo(-92, -70, -96, -20); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ cuerpo
function drawTorso(ctx) {
  ctx.beginPath();
  ctx.moveTo(-252, 640);
  ctx.lineTo(-248, 306);
  ctx.bezierCurveTo(-246, 226, -196, 192, -128, 180);
  ctx.lineTo(128, 180);
  ctx.bezierCurveTo(196, 192, 246, 226, 248, 306);
  ctx.lineTo(252, 640);
  ctx.closePath();
  const g = ctx.createLinearGradient(-250, 0, 250, 0);
  g.addColorStop(0, BLAZER_LT);
  g.addColorStop(0.5, BLAZER);
  g.addColorStop(1, BLAZER_DK);
  ctx.fillStyle = g;
  ctx.fill();
  // blusa en V
  ctx.fillStyle = BLOUSE;
  ctx.beginPath(); ctx.moveTo(-62, 178); ctx.lineTo(62, 178); ctx.lineTo(0, 352); ctx.closePath(); ctx.fill();
  ctx.fillStyle = BLOUSE_SH;
  ctx.beginPath(); ctx.moveTo(-34, 178); ctx.lineTo(34, 178); ctx.lineTo(0, 214); ctx.closePath(); ctx.fill();
  // solapas con ribete dorado
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * 60, 176);
    ctx.lineTo(sx * 116, 194);
    ctx.lineTo(sx * 88, 262);
    ctx.lineTo(sx * 58, 252);
    ctx.lineTo(sx * 6, 372);
    ctx.lineTo(sx * 2, 352);
    ctx.closePath();
    ctx.fillStyle = BLAZER_DK;
    ctx.fill();
    ctx.strokeStyle = 'rgba(214,168,76,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx * 116, 194); ctx.lineTo(sx * 88, 262); ctx.lineTo(sx * 58, 252); ctx.lineTo(sx * 6, 372); ctx.stroke();
  }
  // prendedor con el isotipo
  if (LOGO.isoNeg) {
    const w = 50, h = (w * LOGO.isoNeg.height) / LOGO.isoNeg.width;
    ctx.drawImage(LOGO.isoNeg, 132 - w / 2, 262 - h / 2, w, h);
  }
  // botones dorados
  for (const by of [430, 510]) {
    ctx.beginPath(); ctx.arc(0, by, 9, 0, TAU);
    ctx.fillStyle = goldGrad(ctx, -9, by - 9, 9, by + 9);
    ctx.fill();
  }
}

function drawBook(ctx, t) {
  ctx.save();
  ctx.translate(-44, 386);
  ctx.rotate(-0.1 + Math.sin(t * 1.3) * 0.015);
  // canto de páginas
  ctx.fillStyle = '#EFE7D6';
  rr(ctx, -80, -102, 172, 212, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(150,130,100,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(86 - i * 2.5, -96); ctx.lineTo(86 - i * 2.5, 104); ctx.stroke(); }
  // tapa
  const g = ctx.createLinearGradient(-90, -110, 80, 110);
  g.addColorStop(0, '#123E86');
  g.addColorStop(1, '#06204F');
  ctx.fillStyle = g;
  rr(ctx, -92, -108, 170, 216, 10); ctx.fill();
  ctx.strokeStyle = goldGrad(ctx, -92, 0, 78, 0);
  ctx.lineWidth = 3;
  rr(ctx, -80, -96, 146, 192, 6); ctx.stroke();
  ctx.fillStyle = goldGrad(ctx, -60, 0, 50, 0);
  rr(ctx, -56, -52, 98, 12, 6); ctx.fill();
  rr(ctx, -44, -28, 74, 9, 4.5); ctx.fill();
  if (LOGO.isoNeg) {
    const w = 52, h = (w * LOGO.isoNeg.height) / LOGO.isoNeg.width;
    ctx.drawImage(LOGO.isoNeg, -7 - w / 2, 30 - h / 2, w, h);
  }
  ctx.restore();
}

/**
 * Dibuja a la asesora. (x, y) = centro de la cabeza; s = escala (cabeza ≈ 256·s px).
 * o.arm = armAt(...) · o.mouth 0..1 · o.blink · o.lookX/lookY · o.tilt · o.brow · o.browTilt · o.smile
 */
export function drawAsesora(ctx, o) {
  const { x, y, s = 1, t = 0, tilt = 0, arm, alpha = 1 } = o;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(s, s);
  const breath = Math.sin(t * 2.1) * 0.006;
  const bodyT = () => { ctx.rotate(tilt * 0.18); ctx.translate(0, 180); ctx.scale(1, 1 + breath); ctx.translate(0, -180); };

  // pelo de atrás (sigue a la cabeza)
  ctx.save();
  ctx.translate(0, 108); ctx.rotate(tilt); ctx.translate(0, -108);
  hairBack(ctx);
  ctx.fillStyle = HAIR;
  ctx.fill();
  ctx.restore();

  // cuerpo + brazo del libro + libro
  ctx.save();
  bodyT();
  drawTorso(ctx);
  const bookHand = [-128, 392];
  const kb = ik(SH_B, bookHand, 'left');
  sleeve(ctx, SH_B, kb.E, kb.P);
  drawBook(ctx, t);
  // dedos sobre la tapa (agarre)
  ctx.save();
  ctx.translate(kb.P[0] - 4, kb.P[1] - 6);
  ctx.rotate(-0.1);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.roundRect(-4, -44 + i * 21, 40, 18, 9);
    ctx.fillStyle = SKIN;
    ctx.fill();
    ctx.strokeStyle = SKIN_DK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // cabeza
  ctx.save();
  ctx.translate(0, 108); ctx.rotate(tilt); ctx.translate(0, -108);
  drawHead(ctx, o);
  ctx.restore();

  // brazo de gestos (encima de todo)
  if (arm) {
    ctx.save();
    bodyT();
    const wob = [noise(t * 0.9, 7) * 6, noise(t * 0.8, 9) * 6];
    const target = [arm.hand[0] + wob[0], arm.hand[1] + wob[1]];
    const k = ik(SH_G, target, arm.elbow);
    sleeve(ctx, SH_G, k.E, k.P);
    const fa = Math.atan2(k.P[1] - k.E[1], k.P[0] - k.E[0]);
    let rot = lerpAngle(arm.rotA ?? fa, arm.rotB ?? fa, arm.p);
    rot += arm.wave * Math.sin(t * 10) * 0.32;
    drawHand(ctx, k.P[0], k.P[1], rot, arm.type, arm.pop * 1.14);
    ctx.restore();
  }
  ctx.restore();
}
