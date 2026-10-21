// "Don José", el ferretero: personaje vectorial plano con lip-sync,
// parpadeo, mirada y expresiones (frustrado / feliz).
import { C } from './assets.mjs';
import { clamp, TAU } from './core.mjs';
import { rr } from './draw.mjs';

const SKIN = '#D9A27A';
const SKIN_SH = '#C08260';
const SKIN_DK = '#A86E4F';
const HAIR = '#B3ACA5';
const HAIR_DK = '#8F8882';
const BROW = '#6E6660';
const STACHE = '#9A938C';
const SHIRT = '#3F6E8C';
const SHIRT_LT = '#5B8CAB';
const SHIRT_DK = '#335C76';

/**
 * Dibuja a Don José. (x, y) = centro de la cabeza; s = escala (cabeza ≈ 250·s px de alto).
 * o.mouth 0..1 apertura, o.mood 'happy' | 'frustrated' | 'neutral', o.blink 0..1,
 * o.lookX/lookY -1..1, o.tilt rad, o.sweat 0..1, o.scribble 0..1, o.t tiempo.
 */
export function drawDonJose(ctx, o) {
  const { x, y, s = 1, t = 0, mouth = 0, mood = 'neutral', blink = 0, lookX = 0, lookY = 0, tilt = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // ---------------- cuerpo ----------------
  ctx.save();
  ctx.rotate(tilt * 0.25);
  // torso (camisa)
  ctx.beginPath();
  ctx.moveTo(-270, 560);
  ctx.lineTo(-262, 270);
  ctx.bezierCurveTo(-258, 190, -205, 162, -140, 150);
  ctx.lineTo(140, 150);
  ctx.bezierCurveTo(205, 162, 258, 190, 262, 270);
  ctx.lineTo(270, 560);
  ctx.closePath();
  const gs = ctx.createLinearGradient(-260, 0, 260, 0);
  gs.addColorStop(0, SHIRT_LT);
  gs.addColorStop(0.55, SHIRT);
  gs.addColorStop(1, SHIRT_DK);
  ctx.fillStyle = gs;
  ctx.fill();
  // cuello (piel)
  ctx.fillStyle = SKIN_SH;
  rr(ctx, -50, 70, 100, 110, 30);
  ctx.fill();
  // cuello de camisa
  ctx.fillStyle = '#EDE6DE';
  ctx.beginPath();
  ctx.moveTo(-62, 140); ctx.lineTo(0, 196); ctx.lineTo(-30, 222); ctx.lineTo(-92, 160); ctx.closePath();
  ctx.moveTo(62, 140); ctx.lineTo(0, 196); ctx.lineTo(30, 222); ctx.lineTo(92, 160); ctx.closePath();
  ctx.fill();
  // mandil terracota
  ctx.beginPath();
  ctx.moveTo(-98, 228);
  ctx.lineTo(98, 228);
  ctx.lineTo(104, 330);
  ctx.bezierCurveTo(150, 340, 168, 360, 172, 400);
  ctx.lineTo(182, 560);
  ctx.lineTo(-182, 560);
  ctx.lineTo(-172, 400);
  ctx.bezierCurveTo(-168, 360, -150, 340, -104, 330);
  ctx.closePath();
  ctx.fillStyle = C.terra;
  ctx.fill();
  // tirantes
  ctx.strokeStyle = C.terraDeep;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-86, 236); ctx.lineTo(-128, 156); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(86, 236); ctx.lineTo(128, 156); ctx.stroke();
  // parche con logo
  ctx.fillStyle = C.onTerra;
  rr(ctx, -30, 250, 60, 60, 16);
  ctx.fill();
  ctx.font = '44px P800';
  ctx.fillStyle = C.terra;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', 0, 283);
  // bolsillo con lápiz
  ctx.save();
  ctx.translate(96, 404);
  ctx.rotate(0.18);
  ctx.fillStyle = '#E8B54A';
  rr(ctx, -9, -80, 18, 90, 4); ctx.fill();
  ctx.fillStyle = '#F3D9B8';
  ctx.beginPath(); ctx.moveTo(-9, -80); ctx.lineTo(9, -80); ctx.lineTo(0, -102); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3A2E28';
  ctx.beginPath(); ctx.moveTo(-3, -95); ctx.lineTo(3, -95); ctx.lineTo(0, -102); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.terraDeep;
  rr(ctx, 50, 380, 100, 74, 14); ctx.fill();
  ctx.restore();

  // ---------------- cabeza ----------------
  ctx.save();
  ctx.translate(0, 120);
  ctx.rotate(tilt);
  ctx.translate(0, -120);

  // orejas
  for (const sx of [-1, 1]) {
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.ellipse(sx * 104, 14, 22, 32, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = SKIN_SH;
    ctx.beginPath(); ctx.ellipse(sx * 107, 15, 10, 18, 0, 0, TAU); ctx.fill();
  }
  // cara
  headPath(ctx);
  ctx.fillStyle = SKIN;
  ctx.fill();
  // sombreado lateral
  ctx.save();
  headPath(ctx);
  ctx.clip();
  ctx.fillStyle = 'rgba(168,110,79,0.20)';
  ctx.beginPath(); ctx.ellipse(70, 30, 70, 150, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,210,0.20)';
  ctx.beginPath(); ctx.ellipse(-50, -40, 45, 60, -0.3, 0, TAU); ctx.fill();
  ctx.restore();

  // pelo canoso con entradas
  ctx.save();
  headPath(ctx, 1.06);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(-130, 30);
  ctx.lineTo(-130, -160);
  ctx.lineTo(130, -160);
  ctx.lineTo(130, 30);
  ctx.lineTo(100, 30);
  ctx.bezierCurveTo(98, -10, 92, -48, 74, -70);
  ctx.bezierCurveTo(56, -88, 36, -84, 16, -92);
  ctx.bezierCurveTo(0, -98, -14, -96, -28, -90);
  ctx.bezierCurveTo(-50, -84, -66, -88, -78, -70);
  ctx.bezierCurveTo(-94, -48, -98, -10, -100, 30);
  ctx.closePath();
  const gh = ctx.createLinearGradient(0, -150, 0, 30);
  gh.addColorStop(0, HAIR);
  gh.addColorStop(1, HAIR_DK);
  ctx.fillStyle = gh;
  ctx.fill();
  ctx.restore();

  // mejillas
  ctx.fillStyle = 'rgba(229,128,104,0.30)';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 64, 36, 20, 12, 0, 0, TAU); ctx.fill(); }

  // cejas según el ánimo
  const browY = mood === 'happy' ? -50 : -44;
  for (const sx of [-1, 1]) {
    let rot = 0;
    if (mood === 'frustrated') rot = sx * 0.32;      // extremos internos arriba (preocupado)
    if (mood === 'happy') rot = -sx * 0.12;
    const wob = mood === 'frustrated' ? Math.sin(t * 9) * 2 : 0;
    ctx.save();
    ctx.translate(sx * 42, browY + wob);
    ctx.rotate(rot);
    ctx.fillStyle = BROW;
    rr(ctx, -27, -8, 54, 15, 8);
    ctx.fill();
    ctx.restore();
  }

  // ojos
  for (const sx of [-1, 1]) {
    const ex = sx * 40, ey = -8;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ex, ey, 17, 19, 0, 0, TAU);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#3B2A22';
    ctx.beginPath(); ctx.arc(ex + lookX * 6, ey + 2 + lookY * 5, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(ex + lookX * 6 - 3.5, ey - 2 + lookY * 5, 3.4, 0, TAU); ctx.fill();
    // párpado (parpadeo + gesto)
    const lid = clamp(blink + (mood === 'happy' ? 0.18 : 0.08));
    ctx.fillStyle = SKIN;
    ctx.fillRect(ex - 20, ey - 22, 40, 44 * lid);
    ctx.strokeStyle = SKIN_DK;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ex - 20, ey - 22 + 44 * lid); ctx.lineTo(ex + 20, ey - 22 + 44 * lid); ctx.stroke();
    ctx.restore();
  }
  // lentes
  ctx.strokeStyle = '#3A2E28';
  ctx.lineWidth = 4.5;
  for (const sx of [-1, 1]) { rr(ctx, sx * 40 - 31, -33, 62, 50, 18); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-9, -14); ctx.quadraticCurveTo(0, -20, 9, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-71, -14); ctx.lineTo(-98, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(71, -14); ctx.lineTo(98, -6); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (const sx of [-1, 1]) { rr(ctx, sx * 40 - 26, -29, 22, 14, 7); ctx.fill(); }

  // nariz
  ctx.fillStyle = SKIN_SH;
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.bezierCurveTo(-8, 18, -24, 30, -16, 40);
  ctx.bezierCurveTo(-8, 48, 8, 48, 16, 40);
  ctx.bezierCurveTo(24, 30, 8, 18, 4, 4);
  ctx.closePath();
  ctx.fill();

  // boca (lip-sync)
  const m = clamp(mouth);
  const mx = 0, my = 78;
  if (m > 0.06) {
    const mw = 44 - m * 8, mh = 6 + m * 30;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.3, mw / 2, mh / 2, 0, 0, TAU);
    ctx.fillStyle = '#5B2620';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#C9544C';
    ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.75, mw * 0.36, mh * 0.35, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(mx - mw / 2, my + mh * 0.3 - mh / 2, mw, Math.min(8, mh * 0.3));
    ctx.restore();
  } else {
    ctx.strokeStyle = '#5B2620';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'happy') { ctx.moveTo(mx - 22, my - 2); ctx.quadraticCurveTo(mx, my + 16, mx + 22, my - 2); }
    else if (mood === 'frustrated') { ctx.moveTo(mx - 20, my + 6); ctx.quadraticCurveTo(mx - 7, my - 2, mx, my + 4); ctx.quadraticCurveTo(mx + 7, my + 10, mx + 20, my + 2); }
    else { ctx.moveTo(mx - 18, my + 2); ctx.quadraticCurveTo(mx, my + 8, mx + 18, my + 2); }
    ctx.stroke();
  }
  // bigote
  ctx.fillStyle = STACHE;
  ctx.beginPath();
  ctx.moveTo(0, 50);
  ctx.bezierCurveTo(-20, 42, -48, 46, -62, 62);
  ctx.bezierCurveTo(-68, 70, -66, 80, -58, 82);
  ctx.bezierCurveTo(-48, 72, -24, 70, 0, 68);
  ctx.bezierCurveTo(24, 70, 48, 72, 58, 82);
  ctx.bezierCurveTo(66, 80, 68, 70, 62, 62);
  ctx.bezierCurveTo(48, 46, 20, 42, 0, 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.ellipse(-26, 54, 16, 5, -0.2, 0, TAU); ctx.fill();

  // gota de sudor
  if (o.sweat > 0) {
    const sp = o.sweat;
    const dy = (t * 40) % 50;
    ctx.save();
    ctx.globalAlpha *= clamp(sp);
    ctx.translate(98, -78 + dy);
    ctx.fillStyle = '#8FD3F4';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(8, -6, 13, 2, 13, 8);
    ctx.arc(0, 8, 13, 0, Math.PI);
    ctx.bezierCurveTo(-13, 2, -8, -6, 0, -20);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(-4, 6, 3, 5, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // garabato de frustración sobre la cabeza (nube de rayones)
  if (o.scribble > 0) {
    ctx.save();
    ctx.globalAlpha *= clamp(o.scribble * 1.5);
    ctx.translate(18, -186);
    ctx.rotate(Math.sin(t * 3) * 0.06);
    ctx.strokeStyle = '#3A2E28';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const n = 34;
    const shown = Math.floor(n * clamp(o.scribble * 1.3));
    for (let i = 0; i <= shown; i++) {
      const a = i * 0.78 + Math.floor(t * 8) * 0.35;
      const r = 30 + ((i * 37) % 17);
      const px = Math.cos(a) * r * 1.5 + (i - n / 2) * 1.6;
      const py = Math.sin(a) * r * 0.62;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

function headPath(ctx, k = 1) {
  ctx.beginPath();
  ctx.moveTo(0, -132 * k);
  ctx.bezierCurveTo(66 * k, -132 * k, 104 * k, -92 * k, 106 * k, -20 * k);
  ctx.bezierCurveTo(108 * k, 50 * k, 92 * k, 108 * k, 50 * k, 128 * k);
  ctx.bezierCurveTo(26 * k, 138 * k, -26 * k, 138 * k, -50 * k, 128 * k);
  ctx.bezierCurveTo(-92 * k, 108 * k, -108 * k, 50 * k, -106 * k, -20 * k);
  ctx.bezierCurveTo(-104 * k, -92 * k, -66 * k, -132 * k, 0, -132 * k);
  ctx.closePath();
}

/** Parpadeo natural: devuelve 0..1 según el tiempo. */
export function blinkAt(t, seed = 0) {
  const period = 3.1;
  const ph = (t + seed) % period;
  const d = 0.16;
  if (ph < d) return Math.sin((ph / d) * Math.PI);
  // doble parpadeo ocasional
  const ph2 = (t + seed + 1.7) % 7.3;
  if (ph2 < d) return Math.sin((ph2 / d) * Math.PI);
  return 0;
}
