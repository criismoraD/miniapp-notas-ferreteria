// Piezas comunes de los videos 2–11 de «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (el video 1 las tiene en v01.mjs):
//  · tiempos — marcas de la voz y cambios de escena (sw) a partir de timeline.json
//  · EST — puestos del búho narrador (esquina, abajo a la izquierda, primeros planos)
//  · invitaComentar — panel tipo red social para la invitación a comentar: «¡COMENTA!», la pregunta, encuesta con
//    barras que se llenan (si hay opciones), comentarios de ejemplo que aparecen y la caja «Añade un comentario…» en la
//    que se escribe una respuesta que sale volando al enviarla
//  · llamadaFinal / clavesCTA / cuesCTA — SÍGUENOS (se vuelve SIGUIENDO) y COMPARTE con corazones; el búho los pulsa con
//    un cabezazo; chips TESIS y NORMAS APA 7
//  · lema / cuesMarca — firma «GROUP CEA – lema» de la tarjeta de marca
//  · viajeTesis / camaraSerie — hojas de la tesis en 3D con saltos de viaje y cámara que respira, golpea y deriva
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, envolver, rr, lin, sombra, sinSombra, eo, eio, sstep, resorte, ventana, pulso, sacudida, insignia,
  trazoVisto, icoChat, icoCorazon, icoCompartir, icoMas, icoLibro, halo, escalarEn, oroGrad, toque } from './base.mjs';
import { onda, brillitos } from './fondo.mjs';
import { pildora, botonCTA, corazones } from './piezas.mjs';
import { camaraViaje, mundoHojas, lineasWarp } from './viaje.mjs';

/** Puestos del búho: esquina del gancho, abajo a la izquierda y primeros planos (la cabeza bajo los subtítulos). */
export const EST = {
  ESQ: { x: 262, y: 1756, w: 455 },
  BI: { x: 215, y: 1800, w: 400 },
  PRI: { x: 250, y: 1960, w: 600 },
  PRC: { x: 540, y: 1975, w: 640 },
};

/**
 * Marcas de la voz y cambios de escena. FRAC[id] = fracción de la pausa previa en la que cambia la escena (por defecto
 * 0,25 s antes de la frase). Devuelve { S, END, porId, mk(id)(clave), sw[k] (inicio de la escena k), idx[id] }.
 */
export function tiempos(tl, FRAC = {}) {
  const S = tl.segments, END = tl.duration;
  const porId = Object.fromEntries(S.map((s) => [s.id, s]));
  const mk = (id) => {
    if (!porId[id]) throw new Error(`Falta la escena ${id}`);
    return (k) => {
      const v = porId[id].marks?.[k];
      if (v == null) throw new Error(`Falta la marca ${id}.${k}`);
      return v;
    };
  };
  const sw = [0];
  for (let k = 1; k < S.length; k++) {
    const a = S[k - 1].speechEnd, b = S[k].speechStart;
    sw.push(FRAC[S[k].id] != null ? a + FRAC[S[k].id] * (b - a) : Math.max(a + 0.05, b - 0.25));
  }
  sw.push(END);
  const idx = Object.fromEntries(S.map((s, k) => [s.id, k]));
  return { S, END, porId, mk, sw, idx };
}

/** Golpe de zoom breve. */
export const punch = (t, t0, a = 0.06, d = 0.55) => {
  if (t < t0 || t > t0 + d) return 1;
  const u = (t - t0) / d;
  return 1 + a * (u < 0.12 ? sstep(u / 0.12) : (1 - (u - 0.12) / 0.88) ** 2);
};

/**
 * Cámara del escenario: golpes de zoom [[t, a, d]], sacudidas [[t, amp]], respira dentro de cada capítulo [[a, b]] y
 * deriva suave (paralaje) entre deriva[0] y deriva[1].
 */
export function camaraSerie({ punches = [], golpes = [], respira = [], deriva = null }) {
  return (t) => {
    let z = 1;
    for (const [t0, a, d] of punches) z *= punch(t, t0, a, d);
    for (const [a, b] of respira) if (t >= a && t < b) z *= 1 + 0.022 * Math.sin(Math.PI * clamp((t - a) / (b - a)));
    let sx = 0, sy = 0;
    golpes.forEach(([t0, amp], i) => { const [dx, dy] = sacudida(t, t0, 0.38, amp, i + 1); sx += dx; sy += dy; });
    if (deriva) {
      const kd = sstep((t - deriva[0]) / 1.2) * (1 - sstep((t - (deriva[1] - 0.3)) / 0.6));
      sx += kd * (Math.sin(t * 0.47) * 11 + Math.sin(t * 0.19 + 2) * 7);
      sy += kd * Math.sin(t * 0.37 + 1) * 8;
    }
    return { z, sx, sy };
  };
}

/** Hojas de la tesis en 3D y estelas de luz en cada salto del viaje. saltos: [[t0, dz, dur]]. */
export function viajeTesis(saltos, { desde, hasta, v = 0.12 }) {
  const viaje = camaraViaje(saltos, { v });
  const aMundo = (t) => Math.min(sstep((t - (desde - 0.4)) / 0.6), 1 - sstep((t - (hasta - 0.15)) / 0.5));
  return function mundo(ctx, t, cam) {
    const a = aMundo(t);
    if (a <= 0.01) return;
    mundoHojas(ctx, t, { camZ: viaje.z(t), camX: -cam.sx / 620, camY: -cam.sy / 620, a });
    lineasWarp(ctx, t, viaje.warp(t) * a);
  };
}

// ------------------------------------------------------------------ invitación a comentar
const COLS = ['#2F6BC4', '#8C2F4B', '#2E7D7A', '#C9973F', '#5B3FA8', '#1E9E5E'];
function avatarLetra(ctx, x, y, r, letra, col) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  texto(ctx, letra, x, y + 1, { f: 'M900', size: r * 1.05, color: A.blanco, align: 'center' });
}
/** Flecha de enviar (avión de papel simplificado). */
function icoEnviar(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s / 24, s / 24); ctx.translate(-12, -12);
  ctx.beginPath(); ctx.moveTo(3, 11); ctx.lineTo(21, 3); ctx.lineTo(14, 21); ctx.lineTo(11.5, 13.5); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

/**
 * Panel de invitación a comentar (y0…y1 del escenario). o: {
 *   t0 (entra), tOut, pregunta ('¿CUÁL USAS MÁS?'), tPreg,
 *   opciones [{ txt, t, pct }] (encuesta; las barras se llenan hasta pct),
 *   burbujas [{ user, txt, t }] (comentarios de ejemplo; solo sin encuesta),
 *   escribe { txt, t0, t1, tEnvia } (respuesta que se escribe en la caja y se envía) }
 */
export function invitaComentar(ctx, t, o) {
  const { t0, tOut = Infinity, pregunta, tPreg = t0, opciones = [], burbujas = [], escribe = null, y0 = 340, y1 = 1120 } = o;
  if (t < t0 - 0.05 || t > tOut + 0.4) return;
  const kOut = 1 - sstep((t - tOut) / 0.35);
  ctx.save();
  ctx.globalAlpha *= kOut;
  ctx.translate(0, (1 - kOut) * -60);
  // ---- «¡COMENTA!» con el ícono de chat (los puntitos de «escribiendo…» laten)
  const kH = resorte(t, t0, Infinity, 3, 0.5);
  if (kH > 0.01) {
    const yH = y0 + 62;
    const wT = medir('¡COMENTA!', 'M900', 84, 3);
    const xI = 540 - (wT + 150) / 2 + 56;
    ctx.save();
    escalarEn(ctx, 540, yH, kH);
    halo(ctx, xI, yH, 170, '242,201,106', 0.45);
    ctx.save();
    ctx.translate(xI, yH); ctx.rotate(Math.sin(t * 5) * 0.06);
    sombra(ctx, 'rgba(0,4,16,0.5)', 20, 8);
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU);
    ctx.fillStyle = oroGrad(ctx, -58, -58, 58, 58); ctx.fill();
    sinSombra(ctx);
    icoChat(ctx, 0, 2, 70, A.navyD);
    for (let i = 0; i < 3; i++) {
      const a = 0.45 + 0.55 * Math.max(0, Math.sin(t * 7 - i * 0.9));
      ctx.beginPath(); ctx.arc(-14 + i * 14, 0, 4.6, 0, TAU);
      ctx.fillStyle = `rgba(242,201,106,${a})`; ctx.fill();
    }
    ctx.restore();
    texto(ctx, '¡COMENTA!', xI + 92, yH + 4, { f: 'M900', size: 84, ls: 3, color: A.blanco, trazo: A.navyN, grosor: 16,
      sombra: ['rgba(0,4,16,0.55)', 18, 6] });
    ctx.restore();
  }
  // ---- la pregunta
  const kP = eo(clamp((t - (tPreg - 0.08)) / 0.3));
  let yy = y0 + 170;
  if (kP > 0.01) {
    const lineas = envolver(pregunta, 'M900', 56, 900, 1);
    lineas.forEach((ln, i) => texto(ctx, ln, 540, yy + i * 64 + (1 - kP) * 30, { f: 'M900', size: 56, ls: 1, color: i % 2 ? A.oroL : A.blanco,
      align: 'center', alpha: kP, trazo: A.navyN, grosor: 10 }));
    yy += lineas.length * 64 + 36;
  } else yy += 100;
  // ---- encuesta
  opciones.forEach((op, i) => {
    const k = resorte(t, op.t - 0.06, Infinity, 3, 0.55);
    if (k <= 0.01) return;
    const y = yy + 70 + i * 150, x = 100, w = 880, h = 124;
    const tL = op.tLlena ?? op.t + 0.25;
    const kB = eio(clamp((t - tL) / 0.9));
    ctx.save();
    escalarEn(ctx, 540, y, k * (1 + 0.05 * pulso(t, op.t, 0.35) + 0.06 * pulso(t, tL, 0.4)));
    sombra(ctx, 'rgba(0,4,16,0.45)', 22, 8);
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.fillStyle = A.blanco; ctx.fill();
    sinSombra(ctx);
    ctx.save();
    rr(ctx, x, y - h / 2, w, h, h / 2); ctx.clip();
    ctx.fillStyle = i === 0 ? 'rgba(242,201,106,0.55)' : 'rgba(156,195,255,0.55)';
    ctx.fillRect(x, y - h / 2, w * (op.pct ?? 0.5) * kB, h);
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = i === 0 ? A.oro : A.azul;
    rr(ctx, x, y - h / 2, w, h, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 62, y, 38, 0, TAU);
    ctx.fillStyle = i === 0 ? oroGrad(ctx, x + 24, y - 38, x + 100, y + 38) : A.azul; ctx.fill();
    texto(ctx, String.fromCharCode(65 + i), x + 62, y + 2, { f: 'M900', size: 40, color: i === 0 ? A.navyD : A.blanco, align: 'center' });
    texto(ctx, op.txt, x + 124, y + 3, { f: 'M900', size: 46, ls: 1.5, color: A.navy });
    if (kB > 0.05) texto(ctx, `${Math.round((op.pct ?? 0.5) * 100 * kB)}%`, x + w - 40, y + 3, { f: 'M900', size: 40, color: A.navy, align: 'right', alpha: clamp(kB * 3) });
    ctx.restore();
    toque(ctx, x + w * 0.5, y, t, tL + 0.05, { color: '242,201,106', r1: 110 });
    if (kB > 0 && kB < 1) halo(ctx, x + w * (op.pct ?? 0.5) * kB, y, 90, '255,230,160', 0.6);
  });
  // ---- comentarios de ejemplo (aparecen encima de la caja)
  const yCaja = y1 - 58;
  if (!opciones.length) {
    const vis = burbujas.filter((b) => t >= b.t - 0.05);
    // cada comentario nuevo (y la respuesta enviada) empuja hacia arriba a los anteriores, con suavidad
    const sube = escribe ? eo(clamp((t - escribe.tEnvia) / 0.45)) : 0;
    vis.forEach((b, j) => {
      const fila = vis.slice(j + 1).reduce((a, b2) => a + eo(clamp((t - (b2.t - 0.05)) / 0.35)), 0) + sube;
      const y = yCaja - 150 - fila * 128;
      const k = resorte(t, b.t - 0.05, Infinity, 3, 0.55) * clamp((y - (yy - 20)) / 70);
      if (k <= 0.01) return;
      const wTxt = Math.min(700, medir(b.txt, 'M700', 34) + 10);
      const w = Math.max(wTxt, medir(b.user, 'M800', 26) + 10) + 150;
      const x = 90;
      ctx.save();
      escalarEn(ctx, x, y, k);
      sombra(ctx, 'rgba(0,4,16,0.4)', 18, 6);
      rr(ctx, x, y - 54, w, 108, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.fill();
      sinSombra(ctx);
      avatarLetra(ctx, x + 56, y, 34, b.user.replace('@', '')[0].toUpperCase(), COLS[(j + 1) % COLS.length]);
      texto(ctx, b.user, x + 106, y - 22, { f: 'M800', size: 26, color: A.tinta2 });
      texto(ctx, b.txt, x + 106, y + 18, { f: 'M700', size: 34, color: A.tinta, maxW: 700 });
      icoCorazon(ctx, x + w - 34, y - 6, 30, t > b.t + 0.6 ? '#FF3B5C' : '#C5CEDD');
      ctx.restore();
    });
  }
  // ---- caja «Añade un comentario…» con la respuesta que se escribe y se envía
  const kC = resorte(t, t0 + 0.15, Infinity, 3, 0.55);
  if (kC > 0.01) {
    const x = 70, w = 940, h = 104;
    ctx.save();
    escalarEn(ctx, 540, yCaja, kC);
    sombra(ctx, 'rgba(0,4,16,0.5)', 26, 10);
    rr(ctx, x, yCaja - h / 2, w, h, h / 2);
    ctx.fillStyle = A.blanco; ctx.fill();
    sinSombra(ctx);
    avatarLetra(ctx, x + 58, yCaja, 36, 'T', A.navy);
    let txt = '', vis = 0;
    if (escribe) {
      vis = clamp((t - escribe.t0) / Math.max(0.2, escribe.t1 - escribe.t0));
      txt = escribe.txt.slice(0, Math.round(escribe.txt.length * vis));
    }
    const enviado = escribe && t >= escribe.tEnvia;
    if (!txt || enviado) texto(ctx, 'Añade un comentario…', x + 116, yCaja + 2, { f: 'M600', size: 36, color: '#8A97AD' });
    else {
      const wt = texto(ctx, txt, x + 116, yCaja + 2, { f: 'M800', size: 38, color: A.navy, maxW: 640 });
      if (Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = A.navy; ctx.fillRect(x + 120 + wt, yCaja - 22, 4, 44); }
    }
    const pE = escribe ? pulso(t, escribe.tEnvia, 0.35) : 0;
    const listo = escribe && vis >= 1 && !enviado;
    ctx.save();
    escalarEn(ctx, x + w - 60, yCaja, 1 + 0.25 * pE + (listo ? 0.06 * Math.sin(t * 14) : 0));
    ctx.beginPath(); ctx.arc(x + w - 60, yCaja, 38, 0, TAU);
    ctx.fillStyle = listo || pE > 0 ? '#FF3B5C' : '#E6EBF3'; ctx.fill();
    icoEnviar(ctx, x + w - 58, yCaja, 40, listo || pE > 0 ? A.blanco : '#8A97AD');
    ctx.restore();
    ctx.restore();
    // la respuesta enviada sube como burbuja y recibe corazones
    if (enviado) {
      const u = clamp((t - escribe.tEnvia) / 0.55);
      const yB = lerp(yCaja, yCaja - 150, eo(u));
      const w2 = medir(escribe.txt, 'M800', 38) + 170;
      const xB = 540 - w2 / 2;
      ctx.save();
      ctx.globalAlpha *= clamp(u * 3);
      escalarEn(ctx, 540, yB, lerp(0.85, 1, eo(u)) * (1 + 0.06 * pulso(t, escribe.tEnvia + 0.55, 0.3)));
      sombra(ctx, 'rgba(0,4,16,0.45)', 22, 8);
      rr(ctx, xB, yB - 50, w2, 100, 50);
      ctx.fillStyle = oroGrad(ctx, xB, yB - 50, xB + w2, yB + 50); ctx.fill();
      sinSombra(ctx);
      avatarLetra(ctx, xB + 52, yB, 32, 'T', A.navy);
      texto(ctx, escribe.txt, xB + 100, yB + 3, { f: 'M800', size: 38, color: A.navyD });
      icoCorazon(ctx, xB + w2 - 36, yB - 2, 34, '#FF3B5C');
      ctx.restore();
      corazones(ctx, t, escribe.tEnvia + 0.4, escribe.tEnvia + 1.8, { x: xB + w2 - 36, y: yB - 20, n: 9, semilla: 7 });
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ llamada final
/** SÍGUENOS (se vuelve SIGUIENDO al pulsarlo) y COMPARTE con corazones; chips TESIS y NORMAS APA 7. */
export function llamadaFinal(ctx, t, { tSig, tCom, tTes, tApa, tapS, tapC, tOut = Infinity }) {
  if (t < tSig - 0.2 || t > tOut + 0.4) return;
  ctx.save();
  ctx.globalAlpha *= 1 - sstep((t - tOut) / 0.3);
  const kS = resorte(t, tSig - 0.12, Infinity, 3, 0.5);
  const siguiendo = t >= tapS + 0.06;
  botonCTA(ctx, siguiendo ? 'SIGUIENDO' : 'SÍGUENOS', 540, 580, { k: kS, w: 640, h: 134, estilo: siguiendo ? 'verde' : 'oro', press: pulso(t, tapS, 0.28),
    icono: siguiendo ? (c, x, y, s, col) => trazoVisto(c, x, y, s * 1.1, 1, col, s * 0.2) : (c, x, y, s, col) => icoMas(c, x, y, s, col) });
  onda(ctx, 540, 590, t, tapS, { r0: 120, r1: 460, achata: 0.32, color: '30,200,120', ancho: 12 });
  const kC = resorte(t, tCom - 0.1, Infinity, 3, 0.5);
  botonCTA(ctx, 'COMPARTE', 540, 790, { k: kC, w: 640, h: 134, estilo: 'blanco', press: pulso(t, tapC, 0.28),
    icono: (c, x, y, s, col) => icoCompartir(c, x, y, s, col) });
  onda(ctx, 540, 800, t, tapC, { r0: 120, r1: 460, achata: 0.32, color: '242,201,106', ancho: 12 });
  toque(ctx, 812, 580, t, tapS, { color: '255,255,255', r1: 80 });
  toque(ctx, 812, 790, t, tapC, { color: '242,201,106', r1: 80 });
  corazones(ctx, t, tapC + 0.05, tapC + 2.4, { x: 860, y: 1010, n: 16 });
  const kT = resorte(t, tTes - 0.06, Infinity, 3, 0.55), kA = resorte(t, tApa - 0.06, Infinity, 3, 0.55);
  pildora(ctx, 'TESIS', 330, 985, { k: kT, bg: A.blanco, fg: A.navy, size: 36, h: 72, f: 'M900', icono: (c, x, y, s) => icoLibro(c, x, y, s * 1.1, A.navy) });
  pildora(ctx, 'NORMAS APA 7', 690, 985, { k: kA, bg: oroGrad(ctx, 480, 950, 900, 1020), fg: A.navyD, size: 36, h: 72, f: 'M900' });
  ctx.restore();
}

/** Momentos de los toques del búho en la llamada final (m = marcas de la escena CTA). */
export function toquesCTA(m) {
  return { tapS: m('siguenos') + 0.3, tapC: m('comparte') + 0.36 };
}

/** Claves del director: el búho pulsa SÍGUENOS y COMPARTE con un cabezazo, baja y se va a la esquina para la marca. */
export function clavesCTA({ tapS, tapC, tPara, tMarca }) {
  const tBaja = Math.max(tapC + 0.3, tPara - 0.15);
  return [
    [tapS - 0.5, { x: 905, y: 655, w: 250, piso: 0, rot: 0, lupa: 0 }, 0.42, { arco: -60 }],
    [tapS - 0.05, { x: 866 }, 0.06, { curva: 'lineal', rebote: 0 }],
    [tapS + 0.02, { x: 905 }, 0.16, { rebote: 0 }],
    [Math.max(tapS + 0.2, tapC - 0.42), { y: 865 }, 0.3, { arco: -40, rebote: 0 }],
    [tapC - 0.05, { x: 866 }, 0.06, { curva: 'lineal', rebote: 0 }],
    [tapC + 0.02, { x: 905 }, 0.16, { rebote: 0 }],
    [tBaja, { x: 540, y: 1840, w: 440, piso: 1 }, 0.5, { arco: -60 }],
    [tMarca - 0.12, { ...EST.ESQ }, 0.5, { arco: -80 }],
  ];
}

const C = (t, type, gain = 1, pan = 0) => ({ t, type, gain, pan });
/** Efectos de la llamada final. */
export function cuesCTA(m, { tapS, tapC }) {
  return [
    C(m('siguenos') - 0.12, 'pop_big', 0.7), C(tapS, 'tap', 0.7), C(tapS + 0.04, 'ding', 0.5),
    C(m('comparte') - 0.1, 'pop_big', 0.6), C(tapC, 'tap', 0.7), C(tapC + 0.04, 'shimmer', 0.5),
    C(m('tesis') - 0.06, 'pop', 0.55, -0.3), C(m('apa') - 0.06, 'pop', 0.6, 0.3),
    C(tapS - 0.5, 'whoosh', 0.4, 0.4), C(tapC - 0.42, 'swipe', 0.35, 0.4), C(m('para') - 0.15, 'whoosh', 0.35),
  ];
}

/** Palabras del lema (después de «Grupo Cea.») para la tarjeta de marca; las últimas nOro van en dorado. */
export function lema(seg, nOro = 2) {
  const toks = String(seg.sub).split(/\s+/).filter(Boolean);
  const pals = seg.words.slice(2).map(([, tt], i) => ({ t: tt, txt: toks[i + 2] }));
  pals.forEach((p, i) => { p.oro = i >= pals.length - nOro; });
  return pals;
}

/** Efectos de la tarjeta de marca. */
export function cuesMarca(sw, m, idUlt) {
  const tU = m(idUlt);
  return [C(sw - 0.05, 'whoosh', 0.7), C(m('grupo') - 0.05, 'logo', 0.8), C(m('grupo') + 0.1, 'confetti', 0.5),
    C(tU + 0.2, 'pop', 0.55), C(tU + 0.55, 'pop', 0.5)];
}

export { C as cue };

/** Escribe los tramos uno tras otro (p = 0..1 del total de letras): devuelve copias con vis por tramo. */
export function seguidas(partes, p) {
  let n = clamp(p) * partes.reduce((a, q) => a + q.s.length, 0);
  return partes.map((q) => { const vis = clamp(n / q.s.length); n -= q.s.length; return { ...q, vis }; });
}

/** Ficha grande con número y rótulo (intro de los videos con pasos o ejemplos). kGiro 0..1 = volteo de entrada. */
export function fichaNumero(ctx, x, y, { n, lbl, oro = false, k = 1, w = 400, h = 330, rot = 0, alpha = 1, sub = null } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha * clamp(k * 1.5);
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.02, Math.min(1.08, k)), Math.min(1.08, 0.7 + 0.3 * k));
  sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
  rr(ctx, -w / 2, -h / 2, w, h, 34);
  ctx.fillStyle = oro ? oroGrad(ctx, -w / 2, -h / 2, w / 2, h / 2) : lin(ctx, 0, -h / 2, 0, h / 2, [[0, '#1C5CA8'], [1, A.navyD]]);
  ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 5; ctx.strokeStyle = oro ? '#FFF1C9' : oroGrad(ctx, -w / 2, -h / 2, w / 2, h / 2); ctx.stroke();
  texto(ctx, n, 0, -h * 0.13, { f: 'M900', size: h * 0.46, color: oro ? A.navyD : A.oroL, align: 'center' });
  texto(ctx, lbl, 0, h * 0.27, { f: 'M900', size: 44, ls: 1.5, color: oro ? A.navyD : A.blanco, align: 'center', maxW: w - 40 });
  if (sub) texto(ctx, sub, 0, h * 0.4, { f: 'M700', size: 26, color: oro ? A.navy : A.celeste, align: 'center', maxW: w - 40 });
  ctx.restore();
}

/** Tecla 3D de teclado con su rótulo; press 0..1 la hunde, glow la ilumina. */
export function tecla(ctx, x, y, w, h, txt, { press = 0, k = 1, glow = 0, size = null, rot = 0, escX = 1 } = {}) {
  if (k <= 0.01) return;
  const lift = 18 * (1 - clamp(press));
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * Math.max(0.02, escX), k);
  ctx.globalAlpha *= clamp(k * 1.6);
  if (glow > 0.01) halo(ctx, 0, 0, Math.max(w, h) * 0.95, '242,201,106', 0.6 * glow);
  sombra(ctx, 'rgba(0,4,16,0.6)', 28, 14 - 8 * clamp(press));
  rr(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = lin(ctx, 0, -h / 2, 0, h / 2, [[0, '#2A3B5C'], [1, '#121D33']]); ctx.fill();
  sinSombra(ctx);
  const tx = -w / 2 + 9, ty = -h / 2 - lift + 4, tw = w - 18, th = h - 24;
  rr(ctx, tx, ty, tw, th, 20);
  ctx.fillStyle = lin(ctx, 0, ty, 0, ty + th, [[0, '#FFFFFF'], [1, '#D5DDEA']]); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = glow > 0.3 ? A.oro : 'rgba(11,46,89,0.25)'; ctx.stroke();
  texto(ctx, txt, 0, ty + th / 2 + 3, { f: 'M900', size: size ?? h * 0.36, color: A.navy, align: 'center', ls: 1 });
  ctx.restore();
}

/** Baliza de alarma (sirena giratoria) con dos haces de luz que barren la pantalla. on 0..1 enciende los haces. */
export function baliza(ctx, t, x, y, s, { on = 1, k = 1, color = '255,60,50', vel = 7.5 } = {}) {
  if (k <= 0.01) return;
  const a = t * vel;
  if (on > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const da of [0, Math.PI]) {
      ctx.save();
      ctx.translate(x, y - s * 0.32);
      ctx.rotate(a + da);
      const g = ctx.createLinearGradient(0, 0, 1500, 0);
      g.addColorStop(0, `rgba(${color},${0.62 * on})`); g.addColorStop(0.7, `rgba(${color},${0.12 * on})`); g.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -300); ctx.lineTo(1500, 300); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y); ctx.scale((k * s) / 100, (k * s) / 100);
  sombra(ctx, 'rgba(0,4,16,0.55)', 20, 8);
  rr(ctx, -74, 18, 148, 38, 10); ctx.fillStyle = lin(ctx, 0, 18, 0, 56, [[0, '#4A5568'], [1, '#1F2733']]); ctx.fill();
  sinSombra(ctx);
  ctx.beginPath(); ctx.moveTo(-58, 20); ctx.lineTo(-58, -28); ctx.arc(0, -28, 58, Math.PI, 0); ctx.lineTo(58, 20); ctx.closePath();
  const fl = 0.6 + 0.4 * Math.abs(Math.sin(a));
  ctx.fillStyle = lin(ctx, 0, -86, 0, 20, [[0, `rgba(255,${150 * fl | 0},${130 * fl | 0},1)`], [1, '#B3140D']]); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
  // reflejo del foco que gira
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-58, 20); ctx.lineTo(-58, -28); ctx.arc(0, -28, 58, Math.PI, 0); ctx.lineTo(58, 20); ctx.closePath(); ctx.clip();
  const fx = Math.sin(a) * 50;
  ctx.fillStyle = `rgba(255,240,220,${0.55 * on})`;
  ctx.beginPath(); ctx.ellipse(fx, -20, 18, 44, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
  if (on > 0.01) halo(ctx, x, y - s * 0.3, s * 1.6, color, 0.45 * on * fl);
}
