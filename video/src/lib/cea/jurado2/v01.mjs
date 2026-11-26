// «EL JURADO PREGUNTA – NIVEL 2» · Video 1 (versión híbrida): «¿En qué teorías se sustenta tu investigación?»
// Escenas 2D con personas que interactúan (jurado de tres miembros y el tesista) + pocas piezas 3D + el búho 3D, que es
// el mismo presentador de siempre y también entra a la escena (salta al escritorio, al atril…).
//
//  A  0 – 5,3   Sala de sustentación: el jurado mira al tesista (de espaldas). «¡Cuidado!» (señal 3D), el presidente se
//               acomoda los lentes, el vocal se cruza de brazos, la secretaria anota; se eleva el libro 3D TEORÍAS.
//  B  5,3 – 9,2 De noche, el tesista estudia; el búho salta a su escritorio y le muestra la tesis 3D, que se abre en el
//               Capítulo II · Marco teórico («2.2 Bases teóricas»). El tesista sonríe y le levanta el pulgar.
//  C  9,2 – 14  El tesista expone: citas sueltas en la diapositiva (no bastan) → TEORÍA respalda VARIABLES. El búho, sobre
//               el atril, señala la diapositiva.
//  D1/D2        Pregunta 1: el presidente levanta el índice y aparece el «?» 3D; el tesista piensa.
//  E1–E3        Respuesta 1 (tarjeta abajo): el tesista explica con la diapositiva TEORÍA → VARIABLE; el jurado asiente
//               y anota; escudo 3D con «respaldo conceptual»; lupa sobre la PROBLEMÁTICA.
//  F1/F2        Pregunta 2: el vocal levanta la mano; la diapositiva muestra dos autores y el «?» 3D.
//  G1/G2        Respuesta 2: se elige el AUTOR A (pertinencia y relevancia); el presidente aprueba con el pulgar.
//  H            Cierre: el jurado aplaude, marcador 3D «Guarda este video», el búho al centro y la tarjeta de marca.
import { clamp, lerp, prog, spring, TAU } from '../../core.mjs';
import { persona, actor, FICHAS, BRAZOS } from '../personas.mjs';
import {
  P, rr, lin, halo, sombraSuelo, paredSala, piso, focos, mesaJurado, placaNombre, microfono, vaso, papeles, pantallaProy,
  atril, paredCuarto, ventanaNoche, repisa, escritorio, laptop, lampara, pilaLibros, taza,
} from './escenas.mjs';
import { crearRodaje, rutaBuho, ESQUINA, ESQUINA_PNG } from './rodaje.mjs';

const eo = (k) => 1 - (1 - clamp(k)) ** 3;
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const golpe = (t, t0, d = 0.4) => (t < t0 || t > t0 + d ? 0 : Math.sin(((t - t0) / d) * Math.PI) * Math.exp(-((t - t0) / d) * 1.5));
const sacudir = (t, t0, d = 0.45, amp = 0.02) => (t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / d));
/** Entrada con resorte en tIn y salida suave en tOut. */
const vida = (t, tIn, tOut = Infinity, f = 2.4, z = 0.55, dOut = 0.3) => (t < tIn ? 0 : spring(t - tIn, f, z) * (t < tOut ? 1 : 1 - eio((t - tOut) / dOut)));

const TESISTA_CASA = { ...FICHAS.tesista, sueter: true, saco: '#35598F', sacoS: '#26446F', camisa: '#E9EFF8' };

// ------------------------------------------------------------------ diapositivas (2D)
function encabezadoDiapo(ctx, r, texto) {
  ctx.fillStyle = P.navy;
  ctx.fillRect(r.x, r.y, r.w, r.h * 0.17);
  ctx.fillStyle = P.oro;
  ctx.fillRect(r.x, r.y + r.h * 0.17, r.w, 5);
  ctx.font = `800 ${Math.round(r.h * 0.075)}px M800`;
  ctx.letterSpacing = '4px';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(texto, r.x + r.w * 0.05, r.y + r.h * 0.088);
  ctx.letterSpacing = '0px';
}
function chip(ctx, x, y, texto, k, { tam = 34, fondo = '#E6EEF9', tinta = P.navy, borde = 'rgba(11,46,89,0.25)', rot = 0 } = {}) {
  if (k <= 0.01) return 0;
  ctx.save();
  ctx.font = `700 ${tam}px M700`;
  const w = ctx.measureText(texto).width + tam * 1.1, h = tam * 1.7;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(Math.min(k, 1.15), Math.min(k, 1.15));
  ctx.globalAlpha *= clamp(k * 2);
  ctx.shadowColor = 'rgba(11,46,89,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = borde; ctx.stroke();
  ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 2);
  ctx.restore();
  return w;
}
function iconoLibro(ctx, x, y, s, color = P.oroL) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-22, -26, -40, -20); ctx.lineTo(-40, 22); ctx.quadraticCurveTo(-22, 16, 0, 26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(22, -26, 40, -20); ctx.lineTo(40, 22); ctx.quadraticCurveTo(22, 16, 0, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function iconoBarras(ctx, x, y, s, color = P.navy) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color;
  [[-30, 18], [-8, 32], [14, 46]].forEach(([bx, h]) => { rr(ctx, bx, 24 - h, 16, h, 4); ctx.fill(); });
  ctx.fillRect(-38, 26, 76, 5);
  ctx.restore();
}
function visto(ctx, x, y, r, k = 1, color = P.verde) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.min(1.15, k), Math.min(1.15, k));
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke();
  ctx.restore();
}
function flecha(ctx, x0, y0, x1, y1, k, { color = P.oro, ancho = 10 } = {}) {
  if (k <= 0.01) return;
  const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(ancho * 2.4, 0); ctx.lineTo(-ancho * 0.6, -ancho * 2); ctx.lineTo(-ancho * 0.6, ancho * 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function caja(ctx, cx, cy, w, h, texto, k, { fondo = P.navy, tinta = '#FFFFFF', icono = null, tam = 40, brillo = 0 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  const s = Math.min(1.12, k);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(k * 2);
  if (brillo > 0) halo(ctx, 0, 0, w * 0.9, '242,201,106', 0.45 * brillo);
  ctx.shadowColor = 'rgba(11,27,51,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = P.oro; ctx.stroke();
  if (icono) icono(ctx, 0, -h * 0.16);
  ctx.font = `800 ${tam}px M800`;
  ctx.letterSpacing = '2px';
  ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, icono ? h * 0.24 : 2);
  ctx.restore();
}

// =================================================================== escenas
export function crearEscenas({ m, sw, tFin, END, buhoPNG = true }) {
  const g = 's1_gancho', i2 = 's2_intro', d3 = 's3_info', p4 = 's4_pregunta', r5 = 's5_respuesta', q6 = 's6_pregunta2', r7 = 's7_respuesta2', c8 = 's8_cta';
  const T = {
    cuidado: m(g, 'cuidado'), jurado: m(g, 'jurado'), descubrir: m(g, 'descubrir'), realmente: m(g, 'realmente'), dominas: m(g, 'dominas'),
    teorias: m(g, 'teorias'), tesis: m(g, 'tesis'),
    quedate: m(i2, 'quedate'), aprende: m(i2, 'aprende'), defender: m(i2, 'defender'), sustento: m(i2, 'sustento'), investigacion: m(i2, 'investigacion'),
    no: m(d3, 'no'), basta: m(d3, 'basta'), mencionar: m(d3, 'mencionar'), autores: m(d3, 'autores'), debes: m(d3, 'debes'),
    teoria3: m(d3, 'teoria'), respalda: m(d3, 'respalda'), variables: m(d3, 'variables'),
    pero: m(p4, 'pero'), que4: m(p4, 'que'), responder: m(p4, 'responder'), preguntan: m(p4, 'preguntan'), por4: m(p4, 'por'),
    elegiste: m(p4, 'elegiste'), teoria4: m(p4, 'teoria'),
    puedes: m(r5, 'puedes'), elegi: m(r5, 'elegi'), teoria5: m(r5, 'teoria'), explicar5: m(r5, 'explicar'), fundamentos: m(r5, 'fundamentos'),
    variable5: m(r5, 'variable'), estudio: m(r5, 'estudio'), proporciona: m(r5, 'proporciona'), respaldo: m(r5, 'respaldo'),
    conceptual: m(r5, 'conceptual'), analizar: m(r5, 'analizar'), problematica: m(r5, 'problematica'),
    jurado6: m(q6, 'jurado'), pregunta6: m(q6, 'pregunta'), utilizaste: m(q6, 'utilizaste'), autor6: m(q6, 'autor'),
    responde: m(r7, 'responde'), planteamientos: m(r7, 'planteamientos'), pertinentes: m(r7, 'pertinentes'), variable7: m(r7, 'variable'),
    relacionan: m(r7, 'relacionan'), enfoque: m(r7, 'enfoque'), investigacion7: m(r7, 'investigacion'),
    guarda: m(c8, 'guarda'), video: m(c8, 'video'), cea: m(c8, 'cea'),
  };
  // cortes dentro de los bloques
  const tD2 = T.por4 - 0.08, tE2 = T.fundamentos - 0.1, tE3 = T.proporciona + 0.5, tF2 = T.utilizaste - 0.1, tG2 = T.relacionan + 0.7;

  // ---------------------------------------------------------------- personas
  const presidente = actor(FICHAS.presidente, {
    semilla: 2,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 } },
    claves: [
      [T.cuidado, { cejas: { y: -4, ang: -0.1 }, cabeza: { dy: -4 } }, 0.15],
      [T.jurado - 0.1, { brazoD: BRAZOS.lentes(), cejas: { y: 2, ang: -0.18 } }],
      [T.realmente, { brazoD: BRAZOS.mesa() }],
      [T.teorias - 0.15, { brazoD: BRAZOS.palma(), cejas: { y: -4, ang: 0.05 }, ojos: { mira: [0, -0.9] }, cabeza: { inc: -0.06 } }],
      [T.tesis + 0.2, { brazoD: BRAZOS.mesa(), ojos: { mira: [0, 0] }, cabeza: { inc: 0 } }],
      // pregunta 1
      [sw[3] + 0.05, { brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: -0.1 } }],
      [T.pero, { brazoD: BRAZOS.indiceArriba(), cejas: { y: -5, ang: 0.08 }, boca: 'neutra' }],
      [T.que4 + 0.05, { boca: 'o' }, 0.2],
      [T.responder, { brazoD: BRAZOS.frente(), boca: 'neutra' }],
      // respuesta 1: escucha y asiente
      [sw[4], { brazoD: BRAZOS.mesa(), brazoI: BRAZOS.mesa(), cejas: { y: 0, ang: 0 }, boca: 'neutra', cabeza: { giro: -0.2 }, ojos: { mira: [-0.3, 0.1] } }],
      [T.variable5, { boca: 'sonrisa' }],
      // pregunta 2: mira al vocal
      [sw[5], { cabeza: { giro: 0.45 }, ojos: { mira: [1, 0] }, boca: 'neutra' }],
      // respuesta 2 y cierre
      [sw[6], { cabeza: { giro: 0 }, ojos: { mira: [0, 0] } }],
      [T.investigacion7 - 0.2, { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { feliz: 1 } }],
      [sw[7], { brazoD: BRAZOS.mesa(), boca: 'amplia', ojos: { feliz: 0 } }],
    ],
    asiente: [[T.variable5 - 0.1, T.estudio + 0.6], [T.planteamientos, T.pertinentes + 0.5], [T.enfoque, T.investigacion7 + 0.3]],
    aplaude: [[sw[7] + 0.1, END]],
  });
  const secretaria = actor(FICHAS.secretaria, {
    semilla: 5,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesaPluma(0), boca: 'neutra', ojos: { mira: [0.2, 0] } },
    claves: [
      [T.cuidado, { cejas: { y: -4 }, cabeza: { dy: -3 } }, 0.15],
      [T.teorias, { cabeza: { giro: 0.3, inc: -0.05 }, ojos: { mira: [0.7, -0.8] } }],
      [T.tesis + 0.3, { cabeza: { giro: 0.1, inc: 0 }, ojos: { mira: [0.2, 0] } }],
      [sw[4], { cabeza: { giro: 0.15 }, ojos: { mira: [0.4, 0] }, boca: 'sonrisa' }],
      [sw[5], { cabeza: { giro: 0.5 }, ojos: { mira: [1, 0] }, boca: 'neutra' }],
      [sw[7], { boca: 'amplia', ojos: { feliz: 1 } }],
    ],
    escribe: [[T.realmente - 0.1, T.teorias - 0.2], [T.fundamentos + 0.4, T.proporciona], [T.pertinentes, T.relacionan]],
    asiente: [[T.respaldo, T.conceptual + 0.6]],
    aplaude: [[sw[7] + 0.2, END]],
  });
  const vocal = actor(FICHAS.vocal, {
    semilla: 8,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 } },
    claves: [
      [T.cuidado, { cejas: { y: -4 }, cabeza: { dy: -3 } }, 0.15],
      [T.descubrir - 0.1, { brazoI: BRAZOS.cruzado(), brazoD: BRAZOS.cruzado(), cejas: { y: 3, ang: -0.22 }, torso: { dy: -6 } }],
      [T.teorias - 0.05, { cabeza: { giro: -0.3, inc: -0.05 }, ojos: { mira: [-0.7, -0.8] } }],
      [T.tesis + 0.1, { cejas: { y: 2, ang: -0.15 }, cabeza: { giro: 0, inc: 0 }, ojos: { mira: [0, 0] } }],
      [sw[5], { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: 0 } }],
      [T.jurado6 - 0.15, { brazoD: BRAZOS.levanta(), cejas: { y: -4, ang: 0.1 }, cabeza: { giro: -0.2 } }],
      [T.utilizaste, { brazoD: BRAZOS.indiceArriba() }],
      [sw[6], { brazoD: BRAZOS.mesa(), cabeza: { giro: -0.15 }, boca: 'neutra', cejas: { y: 0, ang: 0 } }],
      [T.pertinentes, { boca: 'sonrisa' }],
      [sw[7], { boca: 'amplia', ojos: { feliz: 1 } }],
    ],
    habla: [[T.jurado6 + 0.25, T.utilizaste + 0.5]],
    asiente: [[T.relacionan - 0.1, T.investigacion7 + 0.4]],
    aplaude: [[sw[7] + 0.15, END]],
  });
  const tesista = actor(FICHAS.tesista, {
    semilla: 11,
    base: { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), boca: 'neutra' },
    claves: [
      [T.tesis - 0.3, { sudor: 1 }],
      // B · escritorio (de noche)
      [sw[1], { sudor: 0, brazoI: BRAZOS.mesa(), brazoD: BRAZOS.teclea(0), cabeza: { giro: 0.35, inc: 0.05 }, ojos: { mira: [0.9, 0.55] }, cejas: { y: 3, ang: 0.05 } }, 0.01],
      [T.quedate + 0.35, { cabeza: { giro: 0.55, inc: 0 }, ojos: { mira: [1, 0] }, cejas: { y: -5, ang: 0.15 }, boca: 'o' }, 0.2],
      [T.aprende + 0.25, { cabeza: { giro: 0.3, inc: -0.08 }, ojos: { mira: [0.6, -0.9] }, cejas: { y: -3, ang: 0 }, boca: 'sonrisa', brazoD: BRAZOS.mesa() }],
      [T.investigacion - 0.15, { brazoD: BRAZOS.pulgar(), cabeza: { giro: 0.45, inc: 0 }, ojos: { mira: [1, 0], feliz: 1 }, boca: 'amplia' }],
      // C · expone
      [sw[2], { brazoD: BRAZOS.senalaArriba(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.25, inc: 0 }, ojos: { mira: [0.6, -0.5], feliz: 0 }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
      [T.autores + 0.05, { brazoD: BRAZOS.baja(), cabeza: { giro: 0 }, ojos: { mira: [0, 0] }, cejas: { y: -3, ang: 0.25 }, boca: 'preocupada', sudor: 0.9 }],
      [T.debes + 0.15, { cabeza: { giro: 0.45 }, ojos: { mira: [1, 0.2] }, sudor: 0.3 }],
      [T.teoria3 - 0.1, { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.25 }, ojos: { mira: [0.6, -0.5] }, cejas: { y: 0, ang: 0 }, boca: 'sonrisa', sudor: 0 }],
      // D2 · piensa
      [tD2, { brazoD: BRAZOS.barbilla(), brazoI: BRAZOS.baja(), cabeza: { giro: -0.15, inc: 0.05 }, ojos: { mira: [-0.7, -0.8] }, cejas: { y: -2, ang: 0.25 }, boca: 'preocupada' }, 0.01],
      [T.teoria4 - 0.3, { sudor: 1 }],
      // E · responde
      [sw[4], { brazoD: BRAZOS.palma(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.2, inc: 0 }, ojos: { mira: [0.4, 0] }, cejas: { y: -1, ang: 0 }, boca: 'sonrisa', sudor: 0 }, 0.01],
      [T.fundamentos, { brazoD: BRAZOS.senalaArriba() }],
      [T.proporciona, { brazoD: BRAZOS.pecho(), cabeza: { giro: 0.05 } }],
      [T.analizar, { brazoD: BRAZOS.palma() }],
      // F2 · mira los autores
      [tF2, { brazoD: BRAZOS.baja(), cabeza: { giro: 0.2, inc: -0.06 }, ojos: { mira: [0.4, -0.9] }, boca: 'neutra', cejas: { y: -2, ang: 0.15 } }, 0.01],
      // G · responde
      [sw[6], { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.3, inc: 0 }, ojos: { mira: [0.7, -0.4] }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
      [T.relacionan, { brazoD: BRAZOS.palma(), ojos: { mira: [0.3, 0] } }],
      // H · celebra (de espaldas)
      [sw[7], { brazoD: BRAZOS.celebra(), brazoI: BRAZOS.baja(), boca: 'amplia' }],
    ],
    asiente: [[T.variables - 0.05, T.variables + 0.6], [T.estudio, T.estudio + 0.6]],
  });

  // ---------------------------------------------------------------- piezas de escena
  // A · sala con el jurado (de frente)
  const MESA_Y = 1270, CUELLO_J = 1010, SJ = 0.92;
  const XJ = { secretaria: 230, presidente: 540, vocal: 850 };
  function salaJurado(ctx, t, { pintar, tesistaEspalda = true, piezaMesa = null, piezaFrente = null, focoA = 1, letrero = true, alfaLetrero = 1 }) {
    paredSala(ctx, { y1: 1250, yLetrero: 640, t, letrero: letrero ? 'SUSTENTACIÓN DE TESIS' : null, alfaLetrero });
    piso(ctx, { y0: 1250 });
    focos(ctx, [[XJ.secretaria, -120, 1250, 40, 360, 0.8], [XJ.presidente, -120, 1250, 40, 400, 1.1], [XJ.vocal, -120, 1250, 40, 360, 0.8]], focoA);
    for (const [nombre, A] of [['secretaria', secretaria], ['presidente', presidente], ['vocal', vocal]]) {
      persona(ctx, A.P, A.pose(t), { x: XJ[nombre], y: CUELLO_J, s: SJ, partes: 'cuerpo' });
    }
    if (piezaMesa) pintar(piezaMesa);
    mesaJurado(ctx, { x0: 30, x1: 1050, y: MESA_Y, alto: 300 });
    papeles(ctx, XJ.secretaria + 10, MESA_Y - 22, { w: 120 });
    papeles(ctx, XJ.presidente, MESA_Y - 22, { w: 120, tapa: true, rot: 0.04 });
    papeles(ctx, XJ.vocal - 10, MESA_Y - 22, { w: 120, rot: 0.08 });
    vaso(ctx, 360, MESA_Y - 14);
    vaso(ctx, 712, MESA_Y - 14);
    microfono(ctx, 430, MESA_Y - 20, { lado: 1, encendido: t > sw[3] && t < sw[4] });
    microfono(ctx, 960, MESA_Y - 20, { lado: -1, encendido: t > sw[5] && t < sw[6] });
    for (const [nombre, A] of [['secretaria', secretaria], ['presidente', presidente], ['vocal', vocal]]) {
      persona(ctx, A.P, A.pose(t), { x: XJ[nombre], y: CUELLO_J, s: SJ, partes: 'brazos' });
    }
    placaNombre(ctx, XJ.secretaria, MESA_Y + 2 + 52, 'SECRETARIA');
    placaNombre(ctx, XJ.presidente, MESA_Y + 2 + 52, 'PRESIDENTE');
    placaNombre(ctx, XJ.vocal, MESA_Y + 2 + 52, 'VOCAL');
    if (piezaFrente) pintar(piezaFrente);
    if (tesistaEspalda) persona(ctx, tesista.P, tesista.pose(t), { x: 290, y: 1730, s: 1.75, vista: 'espalda' });
  }

  // B · cuarto del tesista (noche)
  function cuarto(ctx, t, { pintar }) {
    paredCuarto(ctx, { y1: 1480, t });
    ventanaNoche(ctx, { x: 80, y: 640, w: 320, h: 390, t });
    repisa(ctx, 620, 770, 400, { semilla: 3 });
    lampara(ctx, 120, 1488, { s: 1 });
    persona(ctx, TESISTA_CASA, tesista.pose(t), { x: 360, y: 1235, s: 1.05, partes: 'cuerpo' });
    escritorio(ctx, { y: 1530 });
    persona(ctx, TESISTA_CASA, tesista.pose(t), { x: 360, y: 1235, s: 1.05, partes: 'brazos' });
    laptop(ctx, 650, 1510, { s: 1 });
    taza(ctx, 772, 1522, t);
    pilaLibros(ctx, 898, 1512, { s: 1 });
    pintar('tesis');
  }

  // C · pantalla de proyección
  const PANT = { x: 100, y: 610, w: 880, h: 520 };
  function salaPantalla(ctx, t, { pintar, diapo, tesistaVisible = true }) {
    paredSala(ctx, { y1: 1330, letrero: null, t });
    piso(ctx, { y0: 1330 });
    const r = pantallaProy(ctx, PANT);
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    diapo(ctx, r, t);
    ctx.restore();
    pintar('pregunta');
    focos(ctx, [[260, -100, 1900, 40, 520, 0.9]]);
    atril(ctx, 830, 1560, { s: 0.85 });
    if (tesistaVisible) persona(ctx, tesista.P, tesista.pose(t), { x: 260, y: 1470, s: 1.25 });
  }

  // E/G · plano de respuesta (todo arriba de la tarjeta): tesista a la izquierda, diapositiva a la derecha,
  // el jurado de espaldas abajo (bajo la tarjeta) y el búho en la esquina izquierda.
  const PR = { x: 400, y: 236, w: 630, h: 380 };
  function planoRespuesta(ctx, t, { pintar, diapo, pieza = null }) {
    paredSala(ctx, { y1: 1000, letrero: null, t });
    piso(ctx, { y0: 1000 });
    const r = pantallaProy(ctx, PR);
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    diapo(ctx, r, t);
    ctx.restore();
    focos(ctx, [[220, -100, 1000, 40, 420, 1]]);
    persona(ctx, tesista.P, tesista.pose(t), { x: 220, y: 860, s: 1.2 });
    if (pieza) pintar(pieza);
    // jurado de espaldas (primer plano, bajo la tarjeta)
    persona(ctx, FICHAS.presidente, presidente.pose(t), { x: 760, y: 1850, s: 1.3, vista: 'espalda' });
    persona(ctx, FICHAS.vocal, vocal.pose(t), { x: 1040, y: 1880, s: 1.3, vista: 'espalda' });
  }

  // ---------------------------------------------------------------- diapositivas
  function diapoCitas(ctx, r, t) {
    // «No basta con mencionar autores» → «Debes explicar qué teoría respalda tus variables»
    const kB = eio(prog(t, T.debes - 0.1, 0.45));   // barrido a la segunda diapositiva
    ctx.save();
    ctx.translate(-kB * r.w, 0);
    encabezadoDiapo(ctx, r, 'MARCO TEÓRICO');
    const citas = [['(Autor, 2019)', 0.27, 0.36, -0.06, T.no - 0.05], ['(Autor, 2021)', 0.7, 0.42, 0.05, T.basta], ['(Autor, 2017)', 0.33, 0.66, 0.04, T.mencionar],
      ['(Autor, 2020)', 0.72, 0.73, -0.05, T.autores - 0.12], ['(Autor, 2018)', 0.5, 0.53, 0.02, T.autores + 0.08]];
    const kX = eo(prog(t, T.autores + 0.3, 0.35));
    for (const [txt, fx, fy, rot, t0] of citas) {
      const k = t < t0 ? 0 : spring(t - t0, 2.6, 0.5);
      ctx.save();
      ctx.globalAlpha *= 1 - 0.45 * kX;
      chip(ctx, r.x + fx * r.w, r.y + fy * r.h, txt, k, { tam: 34, rot });
      ctx.restore();
    }
    // «no basta»: las citas quedan tachadas
    if (kX > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(224,86,75,0.9)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.16, r.y + r.h * 0.3); ctx.lineTo(r.x + r.w * lerp(0.16, 0.86, kX), r.y + r.h * lerp(0.3, 0.84, kX)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.86, r.y + r.h * 0.3); ctx.lineTo(r.x + r.w * lerp(0.86, 0.16, kX), r.y + r.h * lerp(0.3, 0.84, kX)); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    if (kB <= 0) return;
    ctx.save();
    ctx.translate((1 - kB) * r.w, 0);
    diapoTeoriaVariable(ctx, r, t, { tT: T.teoria3, tA: T.respalda, tV: T.variables, etiqueta: 'respalda' });
    ctx.restore();
  }
  function diapoTeoriaVariable(ctx, r, t, { tT, tA, tV, etiqueta = 'respalda', sub = null, tit = 'TEORÍA → VARIABLE' }) {
    encabezadoDiapo(ctx, r, tit);
    const cy = r.y + r.h * 0.6, bw = r.w * 0.34, bh = r.h * 0.5;
    const xT = r.x + r.w * 0.22, xV = r.x + r.w * 0.78;
    const kT = t < tT - 0.1 ? 0 : spring(t - tT + 0.1, 2.4, 0.55);
    const kV = t < tV - 0.1 ? 0 : spring(t - tV + 0.1, 2.4, 0.55);
    const kA = eo(prog(t, tA - 0.1, 0.5));
    const tam = Math.round(r.h * 0.072);
    caja(ctx, xT, cy, bw, bh, 'TEORÍA', kT, { icono: (c, x, y) => iconoLibro(c, x, y, r.h / 300), tam, brillo: golpe(t, tT, 0.8) });
    flecha(ctx, xT + bw / 2 + 12, cy, xV - bw / 2 - 18, cy, kA, { ancho: r.h * 0.022 });
    if (kA > 0.5) {
      ctx.save();
      ctx.globalAlpha *= clamp((kA - 0.5) * 2);
      ctx.font = `700 ${Math.round(r.h * 0.055)}px M700`;
      ctx.fillStyle = P.oroD; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(etiqueta, (xT + xV) / 2, cy - r.h * 0.05);
      ctx.restore();
    }
    caja(ctx, xV, cy, bw, bh, 'VARIABLE', kV, { fondo: P.oroL, tinta: P.navy, icono: (c, x, y) => iconoBarras(c, x, y, r.h / 300), tam, brillo: golpe(t, tV, 0.8) });
    if (kV > 0.4) visto(ctx, xV + bw / 2 - 6, cy - bh / 2 + 6, r.h * 0.05, clamp((kV - 0.4) * 2));
    if (sub) for (const [txt, t0, fy] of sub) chip(ctx, (xT + xV) / 2, r.y + r.h * fy, txt, t < t0 ? 0 : spring(t - t0, 2.6, 0.5), { tam: Math.round(r.h * 0.055), fondo: P.navy, tinta: '#FFFFFF', borde: P.oro });
  }
  function diapoRespuesta1(ctx, r, t) {
    const kP = eio(prog(t, T.analizar - 0.15, 0.4));
    ctx.save();
    ctx.translate(-kP * r.w, 0);
    diapoTeoriaVariable(ctx, r, t, { tT: T.teoria5, tA: T.explicar5, tV: T.variable5, etiqueta: 'explica',
      sub: [['fundamentos', T.fundamentos, 0.9], ['respaldo conceptual', T.respaldo, 0.9]] });
    ctx.restore();
    if (kP <= 0) return;
    ctx.save();
    ctx.translate((1 - kP) * r.w, 0);
    encabezadoDiapo(ctx, r, 'ANÁLISIS');
    const kW = t < T.problematica - 0.1 ? 0 : spring(t - T.problematica + 0.1, 2.4, 0.55);
    caja(ctx, r.x + r.w / 2, r.y + r.h * 0.6, r.w * 0.7, r.h * 0.34, 'PROBLEMÁTICA', Math.max(0.6, kW), { tam: Math.round(r.h * 0.08), brillo: golpe(t, T.problematica, 0.8) });
    // lupa que analiza
    const a = (t - T.analizar) * 2.2;
    const lx = r.x + r.w * (0.5 + 0.22 * Math.cos(a)), ly = r.y + r.h * (0.6 + 0.12 * Math.sin(a * 1.3));
    ctx.save();
    ctx.translate(lx, ly);
    ctx.strokeStyle = P.oro; ctx.lineWidth = r.h * 0.03;
    ctx.beginPath(); ctx.arc(0, 0, r.h * 0.12, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(200,230,255,0.25)'; ctx.fill();
    ctx.lineCap = 'round'; ctx.lineWidth = r.h * 0.045;
    ctx.beginPath(); ctx.moveTo(r.h * 0.09, r.h * 0.09); ctx.lineTo(r.h * 0.2, r.h * 0.2); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  function tarjetaAutor(ctx, cx, cy, w, h, nombre, anio, { k = 1, elegido = 0, apagado = 0 } = {}) {
    if (k <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    const s = Math.min(1.1, k) * (1 + 0.06 * elegido);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(k * 2) * clamp(1 - 0.6 * apagado);
    if (elegido > 0) halo(ctx, 0, 0, w, '242,201,106', 0.5 * elegido);
    ctx.shadowColor = 'rgba(11,27,51,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rr(ctx, -w / 2, -h / 2, w, h, 16);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3 + 4 * elegido; ctx.strokeStyle = elegido > 0.3 ? P.oro : 'rgba(11,46,89,0.3)'; ctx.stroke();
    ctx.fillStyle = P.navy;
    rr(ctx, -w / 2, -h / 2, w, h * 0.42, 16); ctx.fill();
    ctx.fillRect(-w / 2, -h / 2 + h * 0.3, w, h * 0.12);
    // pluma
    ctx.save();
    ctx.translate(0, -h * 0.29);
    ctx.rotate(-0.6);
    ctx.fillStyle = P.oroL;
    ctx.beginPath(); ctx.moveTo(0, -h * 0.13); ctx.quadraticCurveTo(h * 0.07, 0, 0, h * 0.13); ctx.quadraticCurveTo(-h * 0.07, 0, 0, -h * 0.13); ctx.fill();
    ctx.restore();
    ctx.fillStyle = P.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(h * 0.13)}px M800`;
    ctx.fillText(nombre, 0, h * 0.12);
    ctx.font = `600 ${Math.round(h * 0.1)}px M600`;
    ctx.fillStyle = 'rgba(11,46,89,0.6)';
    ctx.fillText(anio, 0, h * 0.3);
    ctx.restore();
  }
  function diapoAutores(ctx, r, t, { elegir = Infinity, pills = [] } = {}) {
    encabezadoDiapo(ctx, r, 'AUTORES');
    const kA = spring(t - (sw[5] - 0.2), 2.4, 0.6), kB = spring(t - (sw[5] - 0.05), 2.4, 0.6);
    const kE = eio(prog(t, elegir, 0.5));
    const w = r.w * 0.3, h = r.h * 0.62;
    const xa = r.x + r.w * lerp(0.25, 0.3, kE), xb = r.x + r.w * lerp(0.75, 0.98, kE), cy = r.y + r.h * 0.6;
    tarjetaAutor(ctx, xa, cy, w, h, 'AUTOR A', '2018', { k: kA, elegido: kE });
    // el autor B se aparta y se apaga: su lugar lo ocupan los criterios
    tarjetaAutor(ctx, xb, cy, w, h, 'AUTOR B', '2021', { k: kB * lerp(1, 0.75, kE), apagado: kE * 1.5 });
    pills.forEach(([txt, t0], i) => {
      const k = t < t0 ? 0 : spring(t - t0, 2.6, 0.5);
      const px = r.x + r.w * 0.72, py = r.y + r.h * (0.42 + i * 0.3);
      if (k > 0.01) {
        const wc = chip(ctx, px, py, txt, k, { tam: Math.round(r.h * 0.06), fondo: P.navy, tinta: '#FFFFFF', borde: P.oro });
        visto(ctx, px - wc / 2 - 4, py, r.h * 0.045, k);
      }
    });
  }

  // ---------------------------------------------------------------- tomas
  const tomas = [
    { // A · el jurado
      id: 'A', desde: 0, entrada: 'corte', foco: [540, 720],   // al salir se zambulle en el libro TEORÍAS
      camara: (t) => {
        const k = eio(prog(t, 0.45, 4.2));
        return { x: 540, y: lerp(990, 1010, k), z: lerp(1.0, 1.1, k) + 0.07 * golpe(t, T.cuidado - 0.03, 0.5), rot: sacudir(t, T.cuidado, 0.5, 0.012) };
      },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, piezaFrente: 'teorias', alfaLetrero: 1 - 0.85 * eio(prog(t, T.teorias, 0.5)) }),
      piezas: (t) => {
        const kS = eio(prog(t, T.teorias - 0.15, 0.7));
        return [
          t < T.jurado + 0.4 ? { id: 'alerta', rect: [410, 600, 260, 260], p: { k: vida(t, T.cuidado - 0.06, T.jurado, 2.6, 0.42), sacude: sacudir(t, T.cuidado, 0.5, 0.15) } } : null,
          t > T.teorias - 0.3 ? { id: 'teorias', rect: [lerp(450, 390, kS), lerp(1090, 590, kS), lerp(180, 300, kS), lerp(160, 260, kS)],
            p: { k: vida(t, T.teorias - 0.2, Infinity, 2.2, 0.55), brillo: 0.3 + 0.35 * golpe(t, T.tesis, 0.6), pulso: golpe(t, T.tesis, 0.6), giro: (1 - kS) * 0.5 } } : null,
        ];
      },
    },
    { // B · el cuarto del tesista
      id: 'B', desde: sw[1], entrada: 'zoom',
      camara: (t) => { const k = eio(prog(t, sw[1], sw[2] - sw[1])); return { x: lerp(540, 580, k), y: lerp(1000, 960, k), z: lerp(1.0, 1.08, k) }; },
      dibujar: (ctx, t, cam, pintar) => cuarto(ctx, t, { pintar }),
      piezas: (t) => {
        const kS = eio(prog(t, T.aprende - 0.15, 0.6));
        return [{ id: 'tesis', rect: [lerp(800, 410, kS), lerp(1250, 570, kS), lerp(140, 460, kS), lerp(160, 520, kS)],
          p: { k: Math.min(1, kS * 1.4), abrir: eio(prog(t, T.aprende + 0.15, 0.8)), hojear: eo(prog(t, T.aprende + 0.3, 1.0)),
            resalte: vida(t, T.sustento - 0.1, Infinity, 2.0, 0.55), halo: eo(prog(t, T.aprende, 0.6)), destello: golpe(t, T.investigacion - 0.05, 0.7) } }];
      },
    },
    { // C · expone frente a la pantalla
      id: 'C', desde: sw[2], entrada: 'barrido',
      camara: (t) => {
        const k1 = eio(prog(t, T.debes - 0.2, 0.9)), k2 = eio(prog(t, T.respalda - 0.2, 1.2));
        return { x: 540, y: lerp(lerp(990, 930, k1), 900, k2), z: lerp(lerp(1.0, 1.06, k1), 1.12, k2) };
      },
      dibujar: (ctx, t, cam, pintar) => salaPantalla(ctx, t, { pintar, diapo: diapoCitas }),
    },
    { // D1 · el presidente pregunta
      id: 'D1', desde: sw[3], entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, sw[3], tD2 - sw[3])); return { x: lerp(560, 540, k), y: 1005, z: lerp(2.2, 2.4, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, piezaFrente: 'pregunta', letrero: false }),
      piezas: (t) => [{ id: 'pregunta', rect: [318, 838, 150, 180], p: { k: vida(t, T.que4 - 0.05, Infinity, 2.3, 0.5) } }],
    },
    { // D2 · el tesista piensa
      id: 'D2', desde: tD2, entrada: 'barrido', dir: -1,
      camara: (t) => { const k = eio(prog(t, tD2, sw[4] - tD2)); return { x: 540, y: 960, z: lerp(1.0, 1.06, k) }; },
      dibujar: (ctx, t, cam, pintar) => {
        paredSala(ctx, { y1: 1500, letrero: null, t });
        piso(ctx, { y0: 1500 });
        focos(ctx, [[540, -100, 1500, 40, 600, 1.2]]);
        halo(ctx, 540, 1150, 520, '120,170,255', 0.12);
        persona(ctx, tesista.P, tesista.pose(t), { x: 470, y: 1420, s: 2.0 });
        pintar('pregunta');
      },
      piezas: (t) => [{ id: 'pregunta', rect: [650, 640, 300, 360], p: { k: vida(t, tD2 + 0.12, Infinity, 2.3, 0.5), destello: golpe(t, T.teoria4, 0.6) } }],
    },
    { // E1 · responde (TEORÍA → VARIABLE)
      id: 'E1', desde: sw[4], entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, sw[4], tE2 - sw[4])); return { x: 540, y: lerp(950, 930, k), z: lerp(1.0, 1.05, k) }; },
      dibujar: (ctx, t, cam, pintar) => planoRespuesta(ctx, t, { pintar, diapo: diapoRespuesta1 }),
    },
    { // E2 · el jurado asiente y anota
      id: 'E2', desde: tE2, entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, tE2, tE3 - tE2)); return { x: lerp(420, 380, k), y: 1300, z: lerp(1.55, 1.62, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false }),
    },
    { // E3 · respaldo conceptual (escudo 3D) y la problemática
      id: 'E3', desde: tE3, entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, tE3, sw[5] - tE3)); return { x: lerp(540, 560, k), y: 930, z: lerp(1.05, 1.08, k) }; },
      dibujar: (ctx, t, cam, pintar) => planoRespuesta(ctx, t, { pintar, diapo: diapoRespuesta1, pieza: 'escudo' }),
      piezas: (t) => [{ id: 'escudo', rect: [80, 262, 230, 250], p: { k: vida(t, T.respaldo - 0.1, Infinity, 2.3, 0.5), destello: golpe(t, T.conceptual, 0.6) } }],
    },
    { // F1 · el vocal pregunta
      id: 'F1', desde: sw[5], entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, sw[5], tF2 - sw[5])); return { x: lerp(690, 710, k), y: 1080, z: lerp(1.28, 1.34, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false }),
    },
    { // F2 · dos autores y el «?»
      id: 'F2', desde: tF2, entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, tF2, sw[6] - tF2)); return { x: 540, y: lerp(900, 880, k), z: lerp(1.14, 1.2, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaPantalla(ctx, t, { pintar, diapo: (c, r, tt) => diapoAutores(c, r, tt) }),
      piezas: (t) => [{ id: 'pregunta', rect: [470, 690, 140, 170], p: { k: vida(t, T.autor6 - 0.25, Infinity, 2.3, 0.5) } }],
    },
    { // G1 · responde: se elige el AUTOR A
      id: 'G1', desde: sw[6], entrada: 'zoom',
      camara: (t) => { const k = eio(prog(t, sw[6], tG2 - sw[6])); return { x: lerp(540, 560, k), y: lerp(960, 930, k), z: lerp(1.0, 1.06, k) }; },
      dibujar: (ctx, t, cam, pintar) => planoRespuesta(ctx, t, { pintar, diapo: (c, r, tt) => diapoAutores(c, r, tt, { elegir: T.planteamientos - 0.1, pills: [['PERTINENCIA', T.pertinentes - 0.05], ['RELEVANCIA', T.relacionan - 0.05]] }) }),
    },
    { // G2 · el jurado aprueba
      id: 'G2', desde: tG2, entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, tG2, sw[7] - tG2)); return { x: lerp(720, 690, k), y: 1300, z: lerp(1.55, 1.6, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false }),
    },
    { // H · cierre: aplausos y «Guarda este video»
      id: 'H', desde: sw[7], entrada: 'barrido',
      camara: (t) => { const k = eio(prog(t, sw[7], 2.5)); return { x: 540, y: lerp(1000, 960, k), z: lerp(1.08, 1.0, k) }; },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, piezaFrente: 'marcador', focoA: 1.2 }),
      piezas: (t) => [t < tFin + 0.8 ? { id: 'marcador', rect: [410, 600, 260, 300], p: { k: vida(t, T.guarda - 0.1, tFin + 0.3, 2.4, 0.5), destello: golpe(t, T.video, 0.6) } } : null],
    },
  ];
  const rodaje = crearRodaje(tomas);

  // ---------------------------------------------------------------- búho
  // El búho de imágenes (PNG, buhoPNG) mide su ancho en h; el 3D, la altura de su recorte.
  const ruta = rutaBuho([
    [0, { esquina: 'RD' }],
    [sw[1] - 0.12, buhoPNG ? { toma: 'B', x: 898, pie: 1378, h: 300 } : { toma: 'B', x: 898, pie: 1372, h: 380 }],   // sobre la pila de libros
    [sw[2] - 0.12, buhoPNG ? { toma: 'C', x: 830, pie: 1561, h: 300 } : { toma: 'C', x: 830, pie: 1557, h: 400 }],   // sobre el atril
    [sw[3] - 0.12, { esquina: 'RD' }],
    [sw[4] - 0.12, { esquina: 'RI' }],
    [sw[5] - 0.12, { esquina: 'RD' }],
    [sw[6] - 0.12, { esquina: 'RI' }],
    [sw[7] - 0.12, { esquina: 'RC' }],
  ], { esquinas: buhoPNG ? ESQUINA_PNG : ESQUINA });
  // el búho anclado sigue a la cámara de su toma sin los barridos (salta entre tomas por encima del corte)
  const rodajeBuho = { tomas, camara: (i, t) => ({ dx: 0, dy: 0, rot: 0, ...tomas[i].camara(t) }) };
  const buho = (t) => ruta.estado(t, rodajeBuho);

  function estado3d(t) {
    const b = buho(t);
    return { buho: buhoPNG ? null : { rect: b.rect, podio: b.podio }, piezas: rodaje.piezas(t) };
  }

  return { rodaje, estado3d, buho, saltosBuho: ruta.saltos, tomas };
}
