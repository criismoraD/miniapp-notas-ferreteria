// «EL JURADO PREGUNTA – NIVEL 2» · Video 2: «¿Cuál es la diferencia entre tu hipótesis general y las específicas?»
// Escenas 2D con personas que interactúan + piezas 3D (src/tres/jurado2/v02.js) + el búho de imágenes (PNG).
// Personas distintas de las del video 1: la tesista (coleta alta, saco camel; en casa, suéter lila), la presidenta
// (melena canosa y lentes), el secretario (pelo rizado) y el vocal (calvo, bigote blanco).
// Algo más de jugo que el video 1, pero medido: golpes de zoom cortos, chispas y ondas suaves, eslabones que se
// cierran, vistos, palabras que golpean y un poco de confeti en el cierre (src/lib/cea/jurado2/efectos.mjs).
//
//  A1 0 – 2,3    Dos documentos 3D (HIPÓTESIS GENERAL / ESPECÍFICAS) aparecen y se intercambian los títulos: alarma roja
//                suave, sello «¡ERROR!», la tesista se agarra la cara.
//  A2 2,3 – 5,2  La sala: se encienden los focos con «jurado», la presidenta se acomoda los lentes y levanta el índice
//                (líneas de foco), «?» 3D, el vocal se cruza de brazos; barrido de luz en «SUSTENTACIÓN DE TESIS».
//  B  5,2 – 8,3  De noche, la tesista estudia: caen dos recuadros (HIPÓTESIS GENERAL · HIPÓTESIS ESPECÍFICAS) con «VS»;
//                el búho salta a la pila de libros y con «un ejemplo sencillo» se enciende la bombilla 3D.
//  C1/C2         La tesista expone: PROBLEMA GENERAL ⛓ HIPÓTESIS GENERAL (3D); la general se divide en ramas de luz
//                hasta HE1, HE2, HE3, y cada una se encadena con su problema específico (PE1, PE2, PE3).
//  D1/D2         Pregunta 1: la presidenta pregunta («?» 3D, líneas de foco); se ilumina la HIPÓTESIS GENERAL y la
//                tesista piensa.
//  E1/E2         Respuesta 1: la tesista explica; dos fichas «?» se unen con un arco de luz («RELACIÓN SIGNIFICATIVA»)
//                y se voltean: CALIDAD DEL SERVICIO ↔ SATISFACCIÓN DEL CLIENTE; el jurado (de espaldas) asiente.
//  F1/F2         Pregunta 2: el vocal levanta la mano; la hipótesis general se divide en dos ramas con el «?».
//  G1–G3         Respuesta 2: la variable se divide en DIMENSIÓN 1 y 2, cada una con su arco hacia la otra variable
//                (HE1, HE2); cada HE se encadena con su PE (vistos); la presidenta aprueba con el pulgar.
//  H             Cierre: GENERAL y ESPECÍFICAS golpean la pantalla, el jurado aplaude, confeti y la tarjeta de marca.
import { clamp, lerp, prog, TAU } from '../../core.mjs';
import { persona, actor, FICHAS, BRAZOS } from '../personas.mjs';
import {
  P, rr, lin, halo, aPantalla, paredSala, piso, focos, mesaJurado, placaNombre, microfono, vaso, papeles, pantallaProy, atril,
  paredCuarto, ventanaNoche, repisa, escritorio, laptop, lampara, pilaLibros, taza,
} from './escenas.mjs';
import { crearRodaje, rutaBuho, ESQUINA, ESQUINA_PNG } from './rodaje.mjs';
import { eo, eio, chip } from './comunes.mjs';
import {
  brillitos as brillitosFx, confeti, barridoLuz, rayos, palabraGolpe, sello, insigniaVS, eslabon, vistoPop, escalaGolpe,
} from './efectos.mjs';
import { aparece, realce, entra } from './calma.mjs';

// Ritmo tranquilo (el cliente vio «muchos pulsos muy rápido»): todo entra con un deslizamiento suave, sin resortes ni
// rebotes; los brillos suben y bajan despacio; sin golpes de zoom, temblores, anillos, ráfagas, chispas, destellos ni
// líneas de foco que titilan. Se conservan los nombres de antes para no tocar cada toma.
const vida = (t, tIn, tOut = Infinity) => aparece(t, tIn, tOut);
const salta = (t, t0) => entra(t, t0, 0.45);
const golpe = (t, t0, d = 0.4) => realce(t, t0, d);
const sacudir = () => 0;
const conJugo = (cam) => cam;
const nada = () => {};
const onda = nada, rafaga = nada, chispas = nada, lineasFoco = nada, flash = nada, brillitos = nada;
const pico = () => 0;

// Encuadres de las piezas 3D (los mismos de src/tres/jurado2/v02.js · ENCUADRE): permiten ubicar efectos 2D sobre
// los nodos 3D. nodo(rect, enc, x, y) → punto de escena del punto (x, y, 0) de la pieza.
const ENC = {
  documentos: { alto: 2.3, margen: 1.12, y: 0 },
  arbol: { alto: 2.5, margen: 1.06, y: 0.1 },
  relaciones: { alto: 2.75, margen: 1.0, y: 0 },
  general: { alto: 1.0, margen: 1.45, y: 0 },
};
function nodo(rect, enc, x, y) {
  const vh = enc.alto * enc.margen, esc = rect[3] / vh;
  return [rect[0] + rect[2] / 2 + x * esc, rect[1] + rect[3] / 2 - (y - enc.y) * esc];
}
// árbol (src/tres/jurado2/v02.js): la general en y 0.85, las específicas en y −0.7
const ARBOL = { yG: 0.85, yH: -0.7, xs: { 2: [-0.86, 0.86], 3: [-1.12, 0, 1.12] }, medioG: 0.33, medioH: 0.25 };
/** Momento en que cada específica termina de salir (split lineal de t0 a t0 + d). */
const llegadas = (n, t0, d) => Array.from({ length: n }, (_, i) => t0 + (d * (1 + 0.32 * i)) / (1 + 0.32 * (n - 1)));

// Reparto del video 2 (distinto del video 1): la tesista de coleta, la presidenta, el secretario y el vocal.
const REPARTO = { tesista: FICHAS.tesista2, presidenta: FICHAS.presidenta, secretario: FICHAS.secretario, vocal: FICHAS.vocal2 };
// la tesista en casa, de noche: suéter lila con cuello de blusa
const TESISTA_CASA = { ...FICHAS.tesista2, sueter: true, saco: '#8A78B4', sacoS: '#685693', camisa: '#FBF8F2' };

// manos en la cara (pánico): el antebrazo sube junto a la mejilla
const MANOS_CARA = () => ({ c: [150, 128], m: [66, -66], mano: 'abierta', capa: 'delante', rm: -0.5 });

/** Texto que se ajusta a un ancho máximo (reduce el tamaño). Devuelve el tamaño usado. */
function ajustar(ctx, texto, maxW, tam, peso = 900, ls = 0) {
  let s = tam;
  for (; s > 12; s -= 1) {
    ctx.font = `${peso} ${s}px M${peso}`;
    ctx.letterSpacing = `${ls}px`;
    if (ctx.measureText(texto).width <= maxW) break;
  }
  return s;
}

/** Recuadro de hipótesis (B): cae y golpea; ícono a la izquierda (un blanco / tres puntos) y dos líneas de texto. */
function recuadroHip(ctx, cx, cy, w, h, l1, l2, t, t0, { fondo, tinta, borde, sub, icono = 'uno', rot = 0 } = {}) {
  const tau = t - t0;
  if (tau <= 0) return;
  const s = escalaGolpe(tau, 1.3, 0.14);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(tau / 0.06);
  ctx.shadowColor = 'rgba(0,6,22,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  rr(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = borde; ctx.stroke();
  rr(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 18);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke();
  // ícono
  const ix = -w / 2 + 70;
  ctx.save();
  ctx.translate(ix, 0);
  if (icono === 'uno') {
    ctx.lineWidth = 6; ctx.strokeStyle = sub;
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.stroke();
    ctx.fillStyle = sub; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
  } else {
    for (let i = 0; i < 3; i++) {
      const y = -32 + i * 32;
      ctx.fillStyle = sub; ctx.beginPath(); ctx.arc(-14, y, 10, 0, TAU); ctx.fill();
      rr(ctx, 4, y - 5, 30, 10, 5); ctx.fill();
    }
  }
  ctx.restore();
  // texto
  const x0 = ix + 56, maxW = w / 2 - 22 - x0;
  const cxT = (x0 + w / 2 - 22) / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ajustar(ctx, l1, maxW, 30, 800, 4);
  ctx.fillStyle = sub; ctx.fillText(l1, cxT, -28);
  ajustar(ctx, l2, maxW, 48, 900, 1);
  ctx.fillStyle = tinta; ctx.fillText(l2, cxT, 22);
  ctx.letterSpacing = '0px';
  // destello al golpear
  const kf = 0;
  if (kf > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= kf * 0.28;
    rr(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }
  ctx.restore();
}

/** Diapositiva oscura (fondo azul con retícula) para que brillen las piezas 3D. */
function diapoOscura(ctx, r) {
  ctx.fillStyle = lin(ctx, 0, r.y, 0, r.y + r.h, [[0, '#123A72'], [1, '#071C40']]);
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(141,194,255,0.07)'; ctx.lineWidth = 2;
  for (let x = r.x + 30; x < r.x + r.w; x += 56) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); }
  for (let y = r.y + 30; y < r.y + r.h; y += 56) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); }
  halo(ctx, r.x + r.w / 2, r.y + r.h * 0.42, r.w * 0.62, '90,150,255', 0.2);
}

/** Etiqueta dorada pequeña (leyenda). */
function leyenda(ctx, x, y, lineas, k, { tam = 24, align = 'center', color = P.oroL } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(0, (1 - clamp(k)) * 14);
  ctx.font = `800 ${tam}px M800`;
  ctx.letterSpacing = '3px';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  lineas.forEach((l, i) => ctx.fillText(l, x, y + (i - (lineas.length - 1) / 2) * tam * 1.2));
  ctx.letterSpacing = '0px';
  ctx.restore();
}

/** Píldora que golpea (spring) con el texto; devuelve su ancho. */
function pildora(ctx, x, y, texto, t, t0, { tam = 32, fondo = '#FFFFFF', tinta = P.navy, borde = P.oro } = {}) {
  if (t < t0) return 0;
  return chip(ctx, x, y, texto, salta(t, t0, 2.6, 0.45), { tam, fondo, tinta, borde });
}

// =================================================================== escenas
export function crearEscenas({ m, sw, tFin, END, buhoPNG = true }) {
  const g = 's1_gancho', i2 = 's2_intro', d3 = 's3_info', p4 = 's4_pregunta', r5 = 's5_respuesta', q6 = 's6_pregunta2', r7 = 's7_respuesta2', c8 = 's8_cta';
  const T = {
    no: m(g, 'no'), confundas: m(g, 'confundas'), hipotesis1: m(g, 'hipotesis'), el1: m(g, 'el'), jurado1: m(g, 'jurado'),
    puede: m(g, 'puede'), preguntarte: m(g, 'preguntarte'), esto: m(g, 'esto'), plena: m(g, 'plena'), sustentacion: m(g, 'sustentacion'),
    quedate: m(i2, 'quedate'), aprende: m(i2, 'aprende'), diferenciarlas: m(i2, 'diferenciarlas'), con2: m(i2, 'con'),
    ejemplo: m(i2, 'ejemplo'), sencillo: m(i2, 'sencillo'),
    hipotesis3: m(d3, 'hipotesis'), general3: m(d3, 'general'), problema3: m(d3, 'problema'), general3b: m(d3, 'general_2'),
    las3: m(d3, 'las'), especificas3: m(d3, 'especificas'), corresponden: m(d3, 'corresponden'), problemas3: m(d3, 'problemas'),
    especificos3: m(d3, 'especificos'),
    como: m(p4, 'como'), explicarias: m(p4, 'explicarias'), general4: m(p4, 'general'), jurado4: m(p4, 'jurado'),
    mi5: m(r5, 'mi'), hipotesis5: m(r5, 'hipotesis'), plantea: m(r5, 'plantea'), que5: m(r5, 'que'), existe: m(r5, 'existe'),
    relacion: m(r5, 'relacion'), significativa: m(r5, 'significativa'), calidad: m(r5, 'calidad'), servicio: m(r5, 'servicio'),
    satisfaccion: m(r5, 'satisfaccion'), cliente: m(r5, 'cliente'),
    y6: m(q6, 'y'), diferencia: m(q6, 'diferencia'), las6: m(q6, 'las'), hipotesis6: m(q6, 'hipotesis'), especificas6: m(q6, 'especificas'),
    especificas7: m(r7, 'especificas'), relaciones: m(r7, 'relaciones'), mas: m(r7, 'mas'), concretas: m(r7, 'concretas'),
    vinculadas: m(r7, 'vinculadas'), problema7: m(r7, 'problema'), especifico7: m(r7, 'especifico'), de7: m(r7, 'de'),
    investigacion: m(r7, 'investigacion'),
    guarda: m(c8, 'guarda'), este8: m(c8, 'este'), cea: m(c8, 'cea'),
  };
  // cortes dentro de los bloques
  const tA2 = T.el1 - 0.12, tC2 = T.las3 - 0.12, tD2 = T.general4 - 0.25, tE2 = T.que5 - 0.05;
  const tF2 = T.las6 - 0.1, tG2 = T.vinculadas - 0.12, tG3 = T.de7 - 0.05;
  // momentos de las divisiones del árbol (para chispas y sonidos)
  const SPLIT_C = [T.especificas3 - 0.05, 0.95], SPLIT_F = [T.especificas6 - 0.05, 0.7];
  const llegC = llegadas(3, ...SPLIT_C), llegF = llegadas(2, ...SPLIT_F);

  // ---------------------------------------------------------------- personas
  const presidente = actor(REPARTO.presidenta, {
    semilla: 2,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 } },
    claves: [
      [T.jurado1 - 0.15, { brazoD: BRAZOS.lentes(), cejas: { y: 2, ang: -0.18 } }],
      [T.puede + 0.05, { brazoD: BRAZOS.mesa() }],
      [T.preguntarte - 0.12, { brazoD: BRAZOS.indiceArriba(), cejas: { y: -5, ang: 0.08 }, cabeza: { inc: -0.04 } }],
      [T.plena, { brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: -0.1 }, cabeza: { inc: 0 } }],
      // D1 · pregunta
      [sw[3] - 0.05, { brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: -0.1 } }, 0.01],
      [T.como - 0.08, { brazoD: BRAZOS.indiceArriba(), cejas: { y: -5, ang: 0.1 } }],
      [T.general4, { brazoD: BRAZOS.frente() }],
      // E · escucha (de espaldas)
      [sw[4], { brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: 0 }, cabeza: { giro: -0.15 } }],
      // F1 · mira al vocal
      [sw[5], { cabeza: { giro: 0.45 }, ojos: { mira: [1, 0] } }],
      // G · aprueba
      [sw[6], { cabeza: { giro: 0 }, ojos: { mira: [0, 0] } }],
      [tG3 + 0.05, { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { feliz: 1 } }],
      [sw[7], { brazoD: BRAZOS.mesa(), boca: 'amplia' }],
    ],
    habla: [[T.como, T.jurado4 + 0.35]],
    asiente: [[T.calidad + 0.1, T.servicio + 0.5], [T.satisfaccion + 0.1, T.cliente + 0.6], [T.relaciones, T.concretas + 0.5], [tG3 + 0.35, sw[7] - 0.1]],
    aplaude: [[sw[7] + 0.1, END]],
  });
  const secretaria = actor(REPARTO.secretario, {
    semilla: 5,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesaPluma(0), boca: 'neutra', ojos: { mira: [0.2, 0] } },
    claves: [
      [T.jurado1 - 0.1, { cejas: { y: -4 }, cabeza: { dy: -3 } }, 0.15],
      [T.preguntarte, { cabeza: { giro: 0.3 }, ojos: { mira: [0.7, -0.2] } }],
      [T.sustentacion, { cabeza: { giro: 0.1 }, ojos: { mira: [0.2, 0] } }],
      [sw[5], { cabeza: { giro: 0.5 }, ojos: { mira: [1, 0] } }],
      [sw[6], { cabeza: { giro: 0.15 }, ojos: { mira: [0.3, 0] }, boca: 'sonrisa' }],
      [sw[7], { boca: 'amplia', ojos: { feliz: 1 } }],
    ],
    escribe: [[T.jurado1 + 0.3, T.preguntarte - 0.1], [T.esto + 0.2, sw[1]], [tG3 - 0.1, tG3 + 0.8]],
    aplaude: [[sw[7] + 0.2, END]],
  });
  const vocal = actor(REPARTO.vocal, {
    semilla: 8,
    base: { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 } },
    claves: [
      [T.jurado1 - 0.1, { cejas: { y: -4 }, cabeza: { dy: -3 } }, 0.15],
      [T.puede - 0.05, { brazoI: BRAZOS.cruzado(), brazoD: BRAZOS.cruzado(), cejas: { y: 3, ang: -0.22 }, torso: { dy: -6 } }],
      [sw[4], { brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa(), cejas: { y: 0, ang: 0 }, torso: { dy: 0 } }, 0.01],
      [sw[5] + 0.02, { brazoD: BRAZOS.levanta(), cejas: { y: -4, ang: 0.1 }, cabeza: { giro: -0.2 } }],
      [T.diferencia, { brazoD: BRAZOS.indiceArriba() }],
      [sw[6], { brazoD: BRAZOS.mesa(), cabeza: { giro: -0.15 }, boca: 'neutra', cejas: { y: 0, ang: 0 } }],
      [T.concretas, { boca: 'sonrisa' }],
      [sw[7], { boca: 'amplia', ojos: { feliz: 1 } }],
    ],
    habla: [[T.y6 + 0.05, T.especificas6 + 0.5]],
    asiente: [[T.satisfaccion, T.cliente + 0.6], [T.vinculadas, T.especifico7 + 0.4], [tG3 + 0.25, sw[7] - 0.1]],
    aplaude: [[sw[7] + 0.15, END]],
  });
  const tesista = actor(REPARTO.tesista, {
    semilla: 11,
    base: { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), boca: 'neutra', ojos: { mira: [0.15, -0.85] }, cejas: { y: -2, ang: 0 } },
    claves: [
      // A1 · mira los documentos; se sobresalta con «¡No…» y se agarra la cara cuando se cruzan los títulos
      [T.no - 0.02, { cejas: { y: -7, ang: 0.1 }, boca: 'o', cabeza: { dy: -8 }, ojos: { mira: [0, -0.9] } }, 0.1],
      [T.confundas + 0.5, { brazoI: MANOS_CARA(), brazoD: MANOS_CARA(), cejas: { y: -4, ang: 0.32 }, boca: 'preocupada', sudor: 1, cabeza: { dy: 0 } }, 0.22],
      [T.hipotesis1 + 0.17, { cabeza: { dy: 7, inc: 0.05 }, ojos: { cierre: 0.6 } }, 0.08],
      [T.hipotesis1 + 0.45, { cabeza: { dy: 0, inc: 0 }, ojos: { cierre: 0 } }, 0.2],
      // A2 · de espaldas, sudando
      [tA2, { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), sudor: 1 }, 0.01],
      [T.preguntarte, { cabeza: { inc: 0.07 } }],
      [T.plena, { cabeza: { inc: 0 } }],
      // B · escritorio (de noche)
      [sw[1], { sudor: 0, brazoI: BRAZOS.mesa(), brazoD: BRAZOS.teclea(0), cabeza: { giro: 0.35, inc: 0.05 }, ojos: { mira: [0.9, 0.55] }, cejas: { y: 3, ang: 0.05 }, boca: 'neutra' }, 0.01],
      [T.quedate + 0.08, { cabeza: { giro: -0.15, inc: -0.06 }, ojos: { mira: [-0.5, -0.9] }, cejas: { y: -6, ang: 0.15 }, boca: 'o', brazoD: BRAZOS.mesa() }, 0.18],
      [T.aprende + 0.08, { cabeza: { giro: 0.3 }, ojos: { mira: [0.7, -0.9] } }, 0.18],
      [T.diferenciarlas + 0.05, { brazoD: BRAZOS.barbilla(), cabeza: { giro: 0.05, inc: -0.04 }, ojos: { mira: [-0.6, -0.9] }, cejas: { y: -2, ang: 0.2 }, boca: 'neutra' }],
      [T.diferenciarlas + 0.42, { ojos: { mira: [0.6, -0.9] } }, 0.2],
      [T.ejemplo - 0.05, { cabeza: { giro: 0, inc: -0.1 }, ojos: { mira: [0, -1] }, cejas: { y: -6, ang: 0 }, boca: 'o', brazoD: BRAZOS.mesa() }, 0.2],
      [T.sencillo + 0.05, { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { mira: [0.2, -0.4], feliz: 1 }, cabeza: { inc: -0.04 } }],
      // C · expone frente a la pantalla
      [sw[2], { brazoD: BRAZOS.senalaArriba(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.3, inc: -0.04 }, ojos: { mira: [0.6, -0.7], feliz: 0 }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
      [T.las3, { brazoD: BRAZOS.palma(), cabeza: { giro: 0.2 } }],
      [T.problemas3 - 0.1, { brazoD: BRAZOS.palma(), cabeza: { giro: 0.3 }, boca: 'amplia' }],
      // D2 · piensa
      [tD2, { brazoD: BRAZOS.barbilla(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.15, inc: -0.05 }, ojos: { mira: [0.7, -0.8] }, cejas: { y: -2, ang: 0.25 }, boca: 'preocupada' }, 0.01],
      [T.general4 + 0.1, { cejas: { y: -5, ang: 0.1 }, boca: 'o' }, 0.15],
      [T.jurado4, { sudor: 0.8, boca: 'preocupada' }],
      // E1 · responde con seguridad
      [sw[4], { brazoD: BRAZOS.palma(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.25, inc: 0 }, ojos: { mira: [0.5, 0] }, cejas: { y: -1, ang: 0 }, boca: 'sonrisa', sudor: 0 }, 0.01],
      [T.mi5, { brazoD: BRAZOS.pecho() }],
      [T.plantea, { brazoD: BRAZOS.palma(), cabeza: { giro: 0.35 }, ojos: { mira: [0.8, -0.6] } }],
      // E2 · señala la relación
      [tE2, { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.3, inc: -0.06 }, ojos: { mira: [0.6, -0.8] } }, 0.01],
      [T.calidad - 0.1, { brazoD: BRAZOS.palma() }],
      [T.satisfaccion - 0.1, { brazoD: BRAZOS.senalaArriba() }],
      [T.cliente + 0.2, { boca: 'amplia', ojos: { feliz: 1 } }],
      // F2 · piensa frente a la pantalla
      [tF2, { brazoD: BRAZOS.barbilla(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.25, inc: -0.06 }, ojos: { mira: [0.6, -0.8], feliz: 0 }, cejas: { y: -2, ang: 0.25 }, boca: 'neutra' }, 0.01],
      // G · responde
      [sw[6], { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.3, inc: -0.06 }, ojos: { mira: [0.6, -0.8] }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
      [T.relaciones, { brazoD: BRAZOS.palma() }],
      [tG2, { brazoD: BRAZOS.senalaArriba() }, 0.01],
      // H · celebra (de espaldas)
      [sw[7], { brazoD: BRAZOS.celebra(), brazoI: BRAZOS.baja(), boca: 'amplia' }],
    ],
    asiente: [[T.corresponden, T.corresponden + 0.6], [T.concretas, T.concretas + 0.6]],
  });

  // ---------------------------------------------------------------- composiciones
  // A1 · los dos documentos que se intercambian los títulos
  const RD = [90, 520, 900, 660];
  const docEnc = ENC.documentos;
  const bandaI = nodo(RD, docEnc, -0.72, 0.5), bandaD = nodo(RD, docEnc, 0.72, 0.5);
  const centroDocs = nodo(RD, docEnc, 0, 0);
  const tSwapFin = T.confundas + 0.57, tSello = T.hipotesis1 + 0.04;
  const alarmaEn = (t) => clamp((t - (T.confundas + 0.45)) / 0.2);
  function escenaDocumentos(ctx, t, pintar) {
    paredSala(ctx, { y1: 1380, letrero: null, t });
    piso(ctx, { y0: 1380 });
    focos(ctx, [[540, -120, 1380, 50, 820, 1.1]]);
    const al = alarmaEn(t);
    if (al > 0) {
      // luz de alarma (roja, suave)
      halo(ctx, centroDocs[0], centroDocs[1], 760, '255,70,60', 0.09 * al);
    }
    halo(ctx, centroDocs[0], centroDocs[1], 640, '242,201,106', 0.14);
    pintar('documentos');
    onda(ctx, bandaI[0], centroDocs[1], t, 0.06, { r1: 300, d: 0.5, a: 0.5 });
    onda(ctx, bandaD[0], centroDocs[1], t, 0.12, { r1: 300, d: 0.5, a: 0.5 });
    // los títulos aterrizan cruzados
    chispas(ctx, bandaI[0], bandaI[1], t, tSwapFin, { n: 7, v: 420, a: 0.7, semilla: 4, colores: ['255,140,120', '255,255,255', '242,201,106'] });
    chispas(ctx, bandaD[0], bandaD[1], t, tSwapFin + 0.03, { n: 7, v: 420, a: 0.7, semilla: 7, colores: ['255,140,120', '255,255,255', '242,201,106'] });
    rafaga(ctx, centroDocs[0], bandaI[1], t, tSwapFin, { r0: 120, r1: 380, n: 10, a: 0.45, color: '255,150,130', semilla: 3 });
    persona(ctx, tesista.P, tesista.pose(t), { x: 400, y: 1520, s: 1.45 });
    sello(ctx, centroDocs[0], centroDocs[1] + 110, '¡ERROR!', t, tSello, { color: '#FF5B4F', tam: 62, rot: -0.1 });
  }

  // A2 / D1 / E2 (de espaldas) / F1 / G3 / H · la sala con el jurado
  const MESA_Y = 1270, CUELLO_J = 1010, SJ = 0.92;
  const XJ = { secretaria: 230, presidente: 540, vocal: 850 };
  function salaJurado(ctx, t, { pintar, tesistaEspalda = true, piezaFrente = null, focoA = 1, letrero = true, barrido = null, micP = false, micV = false } = {}) {
    paredSala(ctx, { y1: 1250, yLetrero: 640, t, letrero: letrero ? 'SUSTENTACIÓN DE TESIS' : null });
    if (letrero && barrido != null) {
      // barrido de luz sobre el letrero (mismas medidas que paredSala)
      ctx.save();
      ctx.font = '800 40px M800'; ctx.letterSpacing = '9px';
      const w = ctx.measureText('SUSTENTACIÓN DE TESIS').width + 110;
      ctx.letterSpacing = '0px';
      ctx.restore();
      barridoLuz(ctx, 540 - w / 2, 640 - 44, w, 88, t, barrido, { d: 0.8, r: 14, a: 0.45 });
      brillitos(ctx, 540, 640, t, barrido + 0.1, { n: 5, r: w * 0.5, d: 1.2, tam: 15, a: 0.8 });
    }
    piso(ctx, { y0: 1250 });
    focos(ctx, [[XJ.secretaria, -120, 1250, 40, 360, 0.8], [XJ.presidente, -120, 1250, 40, 400, 1.1], [XJ.vocal, -120, 1250, 40, 360, 0.8]], focoA);
    for (const [nombre, A] of [['secretaria', secretaria], ['presidente', presidente], ['vocal', vocal]]) {
      persona(ctx, A.P, A.pose(t), { x: XJ[nombre], y: CUELLO_J, s: SJ, partes: 'cuerpo' });
    }
    mesaJurado(ctx, { x0: 30, x1: 1050, y: MESA_Y, alto: 300 });
    papeles(ctx, XJ.secretaria + 10, MESA_Y - 22, { w: 120 });
    papeles(ctx, XJ.presidente, MESA_Y - 22, { w: 120, tapa: true, rot: 0.04 });
    papeles(ctx, XJ.vocal - 10, MESA_Y - 22, { w: 120, rot: 0.08 });
    vaso(ctx, 360, MESA_Y - 14);
    vaso(ctx, 712, MESA_Y - 14);
    microfono(ctx, 430, MESA_Y - 20, { lado: 1, encendido: micP });
    microfono(ctx, 960, MESA_Y - 20, { lado: -1, encendido: micV });
    for (const [nombre, A] of [['secretaria', secretaria], ['presidente', presidente], ['vocal', vocal]]) {
      persona(ctx, A.P, A.pose(t), { x: XJ[nombre], y: CUELLO_J, s: SJ, partes: 'brazos' });
    }
    placaNombre(ctx, XJ.secretaria, MESA_Y + 54, 'SECRETARIO');
    placaNombre(ctx, XJ.presidente, MESA_Y + 54, 'PRESIDENTA');
    placaNombre(ctx, XJ.vocal, MESA_Y + 54, 'VOCAL');
    if (piezaFrente) pintar(piezaFrente);
    if (tesistaEspalda) persona(ctx, tesista.P, tesista.pose(t), { x: 290, y: 1730, s: 1.75, vista: 'espalda' });
  }
  // focos que se encienden (con parpadeo) cuando se nombra al jurado
  const focosA2 = (t) => 0.35 + 0.65 * eo((t - (T.jurado1 - 0.14)) / 0.35);

  // B · el cuarto del tesista (noche) con los dos recuadros
  const BOX = { y: 720, w: 440, h: 200, xI: 300, xD: 780 };
  const RB = [270, 830, 180, 210];
  const focoBombilla = nodo(RB, { alto: 1.75, margen: 1.3, y: 0.18 }, 0, 0.42);
  function cuarto(ctx, t, pintar) {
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
    // rayos y halo de la bombilla cuando se enciende (detrás de los recuadros)
    const on = clamp((t - (T.sencillo - 0.1)) / 0.25);
    rayos(ctx, focoBombilla[0], focoBombilla[1], t, on * 0.4, { r: 480, n: 12, vel: 0.3 });
    halo(ctx, focoBombilla[0], focoBombilla[1], 300, '255,214,140', 0.26 * on);
    // recuadros: HIPÓTESIS GENERAL (azul) e HIPÓTESIS ESPECÍFICAS (dorado)
    const tI = T.quedate + 0.02, tD = T.aprende + 0.02;
    recuadroHip(ctx, BOX.xI, BOX.y, BOX.w, BOX.h, 'HIPÓTESIS', 'GENERAL', t, tI, { fondo: P.navy, tinta: '#FFFFFF', borde: P.oroL, sub: P.oroL, icono: 'uno', rot: -0.04 });
    recuadroHip(ctx, BOX.xD, BOX.y, BOX.w, BOX.h, 'HIPÓTESIS', 'ESPECÍFICAS', t, tD, { fondo: '#E5B04F', tinta: P.navy, borde: P.navy, sub: P.navyM, icono: 'tres', rot: 0.04 });
    chispas(ctx, BOX.xI, BOX.y + 90, t, tI + 0.08, { n: 6, semilla: 12, v: 380, a: 0.6 });
    chispas(ctx, BOX.xD, BOX.y + 90, t, tD + 0.08, { n: 6, semilla: 13, v: 380, a: 0.6 });
    insigniaVS(ctx, 540, BOX.y, t, T.diferenciarlas + 0.02, { r: 60 });
    // bombilla (los rayos y el halo ya se pintaron detrás de los recuadros)
    pintar('bombilla');
    brillitos(ctx, focoBombilla[0], focoBombilla[1], t, T.sencillo, { n: 5, r: 150, d: 1.1, a: 0.85 });
    onda(ctx, focoBombilla[0], focoBombilla[1], t, T.sencillo - 0.05, { r0: 60, r1: 240, d: 0.5, color: '255,226,150', a: 0.5 });
  }

  // C / F2 · pantalla de proyección con el árbol de hipótesis
  const PANT2 = { x: 40, y: 600, w: 1000, h: 760 };
  const RA = [100, 680, 880, 580];
  /** Diagrama alrededor del árbol 3D: problema general ⛓ hipótesis general; específicas ⛓ problemas específicos. */
  function diagrama(rect, { n = 3, tPG = null, tLinkPG = null, tPE = null, tLinksPE = null, tChecks = null, leyendaPE = true }) {
    const enc = ENC.arbol, esc = rect[3] / (enc.alto * enc.margen);
    const [xG, yG] = nodo(rect, enc, 0, ARBOL.yG);
    const yGtop = yG - ARBOL.medioG * esc;
    const hs = ARBOL.xs[n].map((x) => nodo(rect, enc, x, ARBOL.yH));
    const yHbot = hs[0][1] + ARBOL.medioH * esc;
    const yPG = yGtop - 92, yPE = yHbot + 84;
    return {
      hs, yPE,
      fondo() {},
      frente(ctx, t) {
        if (tPG != null) {
          pildora(ctx, xG, yPG, 'PROBLEMA GENERAL', t, tPG, { tam: 32 });
          onda(ctx, xG, yPG, t, tPG + 0.05, { r0: 40, r1: 220, d: 0.45, achata: 0.35, a: 0.5 });
        }
        if (tLinkPG != null) {
          const yE = (yPG + 27 + yGtop) / 2;
          eslabon(ctx, xG, yE + 6, eo(prog(t, tLinkPG, 0.3)), { s: 0.62 });
          brillitos(ctx, xG, yE, t, tLinkPG + 0.2, { n: 3, r: 60, d: 0.8, tam: 11, a: 0.8 });
        }
        if (tPE != null) {
          hs.forEach(([x], i) => {
            const t0 = tPE + i * 0.12;
            const w = pildora(ctx, x, yPE, `PE${i + 1}`, t, t0, { tam: 32 });
            if (tLinksPE != null) eslabon(ctx, x, (yHbot + yPE - 27) / 2 + 6, eo(prog(t, tLinksPE + i * 0.1, 0.3)), { s: 0.56 });
            if (tChecks != null) vistoPop(ctx, x + w / 2 + 4, yPE - 22, 15, salta(t, tChecks + i * 0.14, 2.8, 0.45));
          });
          if (leyendaPE) leyenda(ctx, 540, yPE + 52, ['PROBLEMAS ESPECÍFICOS'], eo(prog(t, tPE + 0.3, 0.4)));
        }
      },
    };
  }
  const diagC = diagrama(RA, { n: 3, tPG: T.problema3 - 0.05, tLinkPG: T.general3b, tPE: T.problemas3 - 0.05, tLinksPE: T.especificos3 });
  const diagF = diagrama(RA, { n: 2 });
  function salaPantalla(ctx, t, pintar, { diag, atrilVisible = false, extra = null, piezas = ['arbol'] }) {
    paredSala(ctx, { y1: 1430, letrero: null, t });
    piso(ctx, { y0: 1430 });
    const r = pantallaProy(ctx, PANT2);
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    diapoOscura(ctx, r);
    diag.fondo(ctx, t);
    ctx.restore();
    for (const id of piezas) pintar(id);
    diag.frente(ctx, t);
    if (extra) extra(ctx, t);
    focos(ctx, [[220, -100, 1900, 40, 520, 0.9]]);
    if (atrilVisible) atril(ctx, 880, 1580, { s: 0.85 });
    persona(ctx, tesista.P, tesista.pose(t), { x: 170, y: 1560, s: 1.15 });
  }

  // D2 · el tesista piensa (primer plano) y se ilumina la hipótesis general
  const RGD = [420, 610, 620, 340];
  const focoG = nodo(RGD, ENC.general, 0, 0);
  function piensa(ctx, t, pintar) {
    paredSala(ctx, { y1: 1500, letrero: null, t });
    piso(ctx, { y0: 1500 });
    focos(ctx, [[420, -100, 1500, 40, 640, 1.2]]);
    halo(ctx, 480, 1150, 520, '120,170,255', 0.12);
    const luz = clamp((t - (T.general4 - 0.05)) / 0.3);
    rayos(ctx, focoG[0], focoG[1], t, 0.45 * luz, { r: 720, n: 14, vel: 0.25 });
    persona(ctx, tesista.P, tesista.pose(t), { x: 380, y: 1430, s: 2.0 });
    // burbujas de pensamiento hacia la hipótesis
    [[525, 990, 11], [575, 935, 16], [640, 880, 22]].forEach(([x, y, r], i) => {
      const k = salta(t, tD2 + 0.15 + i * 0.12, 3, 0.5);
      if (k <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= clamp(k);
      ctx.beginPath(); ctx.arc(x, y, r * Math.min(1, k), 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill();
      ctx.restore();
    });
    pintar('general');
    brillitos(ctx, focoG[0], focoG[1], t, T.general4, { n: 6, r: 240, d: 1.3, a: 0.85 });
    onda(ctx, focoG[0], focoG[1], t, T.general4, { r0: 120, r1: 420, d: 0.6, a: 0.5 });
  }

  // E1 · el tesista responde, con su hipótesis general arriba a la derecha
  const RGE = [470, 290, 580, 310];
  const focoGE = nodo(RGE, ENC.general, 0, 0);
  function responde(ctx, t, pintar) {
    paredSala(ctx, { y1: 1080, letrero: null, t });
    piso(ctx, { y0: 1080 });
    focos(ctx, [[290, -100, 1080, 40, 460, 1.0]]);
    const luz = clamp((t - (T.hipotesis5 - 0.05)) / 0.3);
    rayos(ctx, focoGE[0], focoGE[1], t, 0.15 + 0.3 * luz, { r: 560, n: 12, vel: 0.22 });
    halo(ctx, focoGE[0], focoGE[1], 420, '242,201,106', 0.12 + 0.14 * luz);
    pintar('general');
    brillitos(ctx, focoGE[0], focoGE[1], t, T.hipotesis5, { n: 5, r: 210, d: 1.2, a: 0.85 });
    persona(ctx, tesista.P, tesista.pose(t), { x: 290, y: 880, s: 1.3 });
  }

  // E2 / G1 · las variables (y dimensiones) unidas por arcos de luz; el tesista señala y el jurado (de espaldas) mira
  const RR = [20, 190, 1040, 600];
  const rel = (x, y) => nodo(RR, ENC.relaciones, x, y);
  const cX = rel(-1.33, -0.1), cY = rel(1.33, -0.1), cimaArco = rel(0, 0.58);
  const cD1 = rel(-1.45, 0.42), cD2 = rel(-1.45, -0.62), mA1 = rel(-0.055, 0.39), mA2 = rel(-0.055, -0.61);
  function relaciones(ctx, t, pintar, { fase, yT, yJ }) {
    paredSala(ctx, { y1: 1120, letrero: null, t });
    piso(ctx, { y0: 1120 });
    focos(ctx, [[540, -120, 1120, 60, 1000, 1.0]]);
    halo(ctx, 540, 480, 640, '90,150,255', 0.16);
    const kR = fase === 1 ? clamp((t - T.cliente) / 0.3) : clamp((t - T.concretas) / 0.3);
    rayos(ctx, 540, cX[1], t, 0.32 * kR, { r: 880, n: 14, vel: 0.2 });
    persona(ctx, tesista.P, tesista.pose(t), { x: 165, y: yT, s: 1.0 });
    pintar('relaciones');
    if (fase === 1) {
      onda(ctx, cX[0], cX[1], t, T.existe, { r0: 80, r1: 280, d: 0.5, a: 0.5 });
      onda(ctx, cY[0], cY[1], t, T.existe + 0.17, { r0: 80, r1: 280, d: 0.5, a: 0.5 });
      palabraGolpe(ctx, 'RELACIÓN SIGNIFICATIVA', 540, 262, t, T.significativa - 0.02, { tam: 36, fondo: P.navy, borde: P.oroL, tinta: P.oroL, rot: -0.02, padX: 0.5, padY: 0.32, desde: 1.3 });
      rafaga(ctx, 540, 262, t, T.significativa + 0.1, { r0: 200, r1: 400, n: 10, a: 0.4, semilla: 14 });
      for (const [c, t0, s] of [[cX, T.calidad + 0.12, 41], [cY, T.satisfaccion + 0.12, 42]]) {
        chispas(ctx, c[0], c[1] - 60, t, t0, { n: 7, semilla: s, v: 400, a: 0.65 });
      }
      brillitos(ctx, cimaArco[0], cimaArco[1], t, T.cliente + 0.05, { n: 6, r: 220, d: 1.3, a: 0.85 });
      vistoPop(ctx, cimaArco[0], cimaArco[1] - 4, 28, salta(t, T.cliente + 0.12, 2.8, 0.45));
    } else {
      // la variable se divide en sus dimensiones; cada dimensión se relaciona con la otra variable
      chispas(ctx, cX[0], cX[1], t, T.especificas7 + 0.05, { n: 9, semilla: 51, v: 420, a: 0.65 });
      leyenda(ctx, 66, cD1[1] - 98, ['CALIDAD DEL SERVICIO'], eo(prog(t, T.especificas7 + 0.55, 0.4)), { tam: 22, align: 'left' });
      pildora(ctx, mA1[0], mA1[1] - 52, 'HE1', t, T.mas - 0.05, { tam: 30, fondo: '#E5B04F', borde: P.navy });
      pildora(ctx, mA2[0], mA2[1] + 56, 'HE2', t, T.concretas - 0.05, { tam: 30, fondo: '#E5B04F', borde: P.navy });
      onda(ctx, mA1[0], mA1[1] - 52, t, T.mas, { r0: 30, r1: 140, d: 0.4, a: 0.5 });
      onda(ctx, mA2[0], mA2[1] + 56, t, T.concretas, { r0: 30, r1: 140, d: 0.4, a: 0.5 });
      brillitos(ctx, cY[0], cY[1], t, T.concretas + 0.2, { n: 5, r: 190, d: 1.2, a: 0.85 });
    }
    persona(ctx, presidente.P, presidente.pose(t), { x: 690, y: yJ, s: 1.25, vista: 'espalda' });
    persona(ctx, vocal.P, vocal.pose(t), { x: 965, y: yJ + 20, s: 1.25, vista: 'espalda' });
  }

  // G2 · cada específica se encadena con su problema específico
  const PANT_G = { x: 50, y: 205, w: 980, h: 600 };
  const RAG = [110, 225, 860, 450];
  const diagG = diagrama(RAG, { n: 2, tPE: tG2 + 0.05, tLinksPE: T.vinculadas + 0.1, tChecks: T.especifico7 - 0.05 });
  function vincula(ctx, t, pintar) {
    paredSala(ctx, { y1: 1120, letrero: null, t });
    piso(ctx, { y0: 1120 });
    const r = pantallaProy(ctx, PANT_G);
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    diapoOscura(ctx, r);
    diagG.fondo(ctx, t);
    ctx.restore();
    pintar('arbol');
    diagG.frente(ctx, t);
    diagG.hs.forEach(([x], i) => brillitos(ctx, x, diagG.yPE, t, T.especifico7 + i * 0.14, { n: 3, r: 80, d: 0.9, tam: 12, a: 0.85 }));
    focos(ctx, [[180, -100, 1120, 40, 460, 1.0]]);
    persona(ctx, tesista.P, tesista.pose(t), { x: 150, y: 1010, s: 0.95 });
  }

  // ---------------------------------------------------------------- tomas
  const pant = (cam, x, y) => aPantalla(cam, [x, y, 0, 0]).slice(0, 2);
  const tomas = [
    { // A1 · los documentos se intercambian los títulos
      id: 'A1', desde: 0, entrada: 'corte',
      camara: (t) => conJugo({ x: 540, y: lerp(975, 960, eio(prog(t, 0, tA2))), z: lerp(1.02, 1.1, eio(prog(t, 0.2, tA2))) }, t,
        { golpes: [[T.no - 0.02, 0.03], [tSwapFin, 0.02], [tSello + 0.13, 0.03]], temblores: [[tSello + 0.13, 4, 0.28]] }),
      dibujar: (ctx, t, cam, pintar) => escenaDocumentos(ctx, t, pintar),
      piezas: (t) => [{ id: 'documentos', rect: RD, p: { k: vida(t, 0.02, Infinity, 2.6, 0.5), swap: eio(prog(t, T.confundas + 0.02, 0.55)),
        alarma: alarmaEn(t), sacude: sacudir(t, tSello + 0.13, 0.4, 0.035), salto: 0.6 * golpe(t, T.no, 0.35) } }],
      sobre: (ctx, t) => {
        flash(ctx, 0.06 * pico(t, tSello + 0.13, 0.03, 0.3), '255,70,60');
        const al = alarmaEn(t);
        if (al > 0) {
          // viñeta roja suave que late despacio con la alarma
          const a = al * 0.1;
          const gr = ctx.createRadialGradient(540, 960, 380, 540, 960, 1150);
          gr.addColorStop(0, 'rgba(255,40,30,0)'); gr.addColorStop(1, `rgba(255,40,30,${a})`);
          ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920);
        }
      },
    },
    { // A2 · el jurado
      id: 'A2', desde: tA2, entrada: 'barrido',
      camara: (t) => {
        const k = eio(prog(t, tA2 + 0.2, sw[1] - tA2));
        return conJugo({ x: 540, y: lerp(1000, 975, k), z: lerp(1.0, 1.12, k) }, t,
          { golpes: [[T.jurado1, 0.02], [T.preguntarte, 0.025]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, piezaFrente: 'pregunta', focoA: focosA2(t), barrido: T.sustentacion - 0.05 }),
      piezas: (t) => [t > T.esto - 0.2 ? { id: 'pregunta', rect: [645, 690, 150, 180], p: { k: vida(t, T.esto - 0.1, Infinity, 2.4, 0.5), destello: golpe(t, T.sustentacion, 0.6) } } : null],
      sobre: (ctx, t, cam) => {
        const k = Math.min(clamp((t - (T.preguntarte - 0.08)) / 0.1), 1 - clamp((t - (T.esto + 0.45)) / 0.25));
        if (k > 0) { const [cx, cy] = pant(cam, 540, 900); lineasFoco(ctx, t, 0.35 * k, { cx, cy, r0: 380, n: 48 }); }
      },
    },
    { // B · el cuarto: dos recuadros y la bombilla
      id: 'B', desde: sw[1], entrada: 'zoom', foco: [540, 760],
      camara: (t) => {
        const k = eio(prog(t, sw[1], sw[2] - sw[1]));
        return conJugo({ x: lerp(540, 556, k), y: lerp(1000, 980, k), z: lerp(1.0, 1.06, k) }, t,
          { golpes: [[T.quedate + 0.14, 0.015], [T.aprende + 0.14, 0.015], [T.diferenciarlas + 0.12, 0.02]] });
      },
      dibujar: (ctx, t, cam, pintar) => cuarto(ctx, t, pintar),
      piezas: (t) => [t > T.con2 - 0.1 ? { id: 'bombilla', rect: RB, p: { k: vida(t, T.con2, Infinity, 2.4, 0.5), on: clamp((t - (T.sencillo - 0.1)) / 0.25) } } : null],
    },
    { // C1 · expone: PROBLEMA GENERAL ⛓ HIPÓTESIS GENERAL
      id: 'C1', desde: sw[2], entrada: 'barrido', foco: [540, 960],
      camara: (t) => {
        const k = eio(prog(t, sw[2], tC2 - sw[2]));
        return conJugo({ x: 540, y: lerp(985, 965, k), z: lerp(1.0, 1.04, k) }, t, { golpes: [[T.hipotesis3 + 0.05, 0.015]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaPantalla(ctx, t, pintar, { diag: diagC, atrilVisible: true }),
      piezas: (t) => [{ id: 'arbol', rect: RA, p: { k: 1, kG: vida(t, T.hipotesis3 - 0.08, Infinity, 2.4, 0.5), n: 3, split: 0, brilloG: golpe(t, T.general3, 0.7) } }],
    },
    { // C2 · la general se divide en las específicas, y cada una se encadena con su problema específico
      id: 'C2', desde: tC2, entrada: 'zoom', velo: 0.3,   // misma pantalla: apenas se oscurece
      camara: (t) => {
        const k = eio(prog(t, tC2, sw[3] - tC2));
        return conJugo({ x: 540, y: lerp(952, 940, k), z: lerp(1.16, 1.2, k) }, t,
          { golpes: [[llegC[2], 0.02]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaPantalla(ctx, t, pintar, {
        diag: diagC,
        extra: (c, tt) => diagC.hs.forEach(([x, y], i) => {
          onda(c, x, y, tt, llegC[i], { r0: 50, r1: 190, d: 0.45, a: 0.55 });
          chispas(c, x, y - 30, tt, llegC[i], { n: 5, semilla: 60 + i, v: 360, a: 0.6 });
        }),
      }),
      piezas: (t) => [{ id: 'arbol', rect: RA, p: { k: 1, kG: 1, n: 3, split: clamp((t - SPLIT_C[0]) / SPLIT_C[1]),
        brilloE: golpe(t, T.corresponden, 0.8) + 0.7 * golpe(t, T.especificos3, 0.7), pulso: clamp((t - T.especificos3) / 0.3) } }],
    },
    { // D1 · el presidente pregunta
      id: 'D1', desde: sw[3], entrada: 'barrido',
      camara: (t) => {
        const k = eio(prog(t, sw[3], tD2 - sw[3]));
        return conJugo({ x: lerp(560, 540, k), y: 1005, z: lerp(2.2, 2.35, k) }, t, { golpes: [[T.como, 0.03]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, piezaFrente: 'pregunta', letrero: false, micP: true }),
      piezas: (t) => [{ id: 'pregunta', rect: [318, 838, 150, 180], p: { k: vida(t, T.explicarias - 0.05, Infinity, 2.3, 0.5) } }],
      sobre: (ctx, t, cam) => {
        const k = Math.min(clamp((t - (T.como - 0.1)) / 0.12), 1 - clamp((t - (tD2 - 0.25)) / 0.2));
        if (k > 0) { const [cx, cy] = pant(cam, 540, 900); lineasFoco(ctx, t, 0.35 * k, { cx, cy, r0: 480, n: 48 }); }
      },
    },
    { // D2 · se ilumina la hipótesis general; el tesista piensa
      id: 'D2', desde: tD2, entrada: 'barrido', dir: -1,
      camara: (t) => { const k = eio(prog(t, tD2, sw[4] - tD2)); return conJugo({ x: 540, y: 960, z: lerp(1.0, 1.06, k) }, t, { golpes: [[T.general4 + 0.02, 0.02]] }); },
      dibujar: (ctx, t, cam, pintar) => piensa(ctx, t, pintar),
      piezas: (t) => [{ id: 'general', rect: RGD, p: { k: vida(t, tD2 + 0.06, Infinity, 2.3, 0.5), luz: clamp((t - (T.general4 - 0.05)) / 0.3) } }],
    },
    { // E1 · responde (la hipótesis general)
      id: 'E1', desde: sw[4], entrada: 'barrido', foco: focoGE,
      camara: (t) => {
        const k = eio(prog(t, sw[4], tE2 - sw[4]));
        return conJugo({ x: 540, y: lerp(950, 935, k), z: lerp(1.0, 1.04, k) }, t, { golpes: [[T.hipotesis5, 0.015]] });
      },
      dibujar: (ctx, t, cam, pintar) => responde(ctx, t, pintar),
      piezas: (t) => [{ id: 'general', rect: RGE, p: { k: vida(t, T.mi5 - 0.12, Infinity, 2.3, 0.5), luz: 0.25 + 0.75 * clamp((t - (T.hipotesis5 - 0.05)) / 0.3) } }],
    },
    { // E2 · la relación entre las dos variables
      id: 'E2', desde: tE2, entrada: 'zoom',
      camara: (t) => {
        const k = eio(prog(t, tE2, sw[5] - tE2));
        return conJugo({ x: 540, y: lerp(960, 950, k), z: lerp(1.0, 1.05, k) }, t,
          { golpes: [[T.significativa + 0.1, 0.02], [T.calidad + 0.12, 0.015], [T.satisfaccion + 0.12, 0.015]] });
      },
      dibujar: (ctx, t, cam, pintar) => relaciones(ctx, t, pintar, { fase: 1, yT: 930, yJ: 1090 }),
      piezas: (t) => [{ id: 'relaciones', rect: RR, p: { k: 1, kX: vida(t, T.existe - 0.06, Infinity, 2.6, 0.5), kY: vida(t, T.existe + 0.11, Infinity, 2.6, 0.5),
        arco: eo(prog(t, T.relacion - 0.05, 0.6)), flipX: salta(t, T.calidad - 0.05, 2.0, 0.7), flipY: salta(t, T.satisfaccion - 0.05, 2.0, 0.7),
        pulso: clamp(golpe(t, T.cliente + 0.1, 1.0) + 0.6 * golpe(t, T.significativa, 0.6)) } }],
    },
    { // F1 · el vocal pregunta
      id: 'F1', desde: sw[5], entrada: 'barrido',
      camara: (t) => {
        const k = eio(prog(t, sw[5], tF2 - sw[5]));
        return conJugo({ x: lerp(700, 720, k), y: 1060, z: lerp(1.3, 1.38, k) }, t, { golpes: [[T.y6 + 0.05, 0.02]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false, micV: true }),
      sobre: (ctx, t, cam) => {
        const k = Math.min(clamp((t - T.y6) / 0.12), 1 - clamp((t - (tF2 - 0.25)) / 0.2));
        if (k > 0) { const [cx, cy] = pant(cam, 850, 900); lineasFoco(ctx, t, 0.35 * k, { cx, cy, r0: 440, n: 48 }); }
      },
    },
    { // F2 · la general se divide en dos ramas, con el «?»
      id: 'F2', desde: tF2, entrada: 'barrido', dir: -1,
      camara: (t) => {
        const k = eio(prog(t, tF2, sw[6] - tF2));
        return conJugo({ x: 540, y: lerp(985, 965, k), z: lerp(1.04, 1.1, k) }, t, { golpes: [[llegF[1], 0.02]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaPantalla(ctx, t, pintar, {
        diag: diagF, piezas: ['arbol', 'pregunta'],
        extra: (c, tt) => diagF.hs.forEach(([x, y], i) => {
          onda(c, x, y, tt, llegF[i], { r0: 50, r1: 190, d: 0.45, a: 0.55 });
          chispas(c, x, y - 30, tt, llegF[i], { n: 5, semilla: 70 + i, v: 360, a: 0.6 });
        }),
      }),
      piezas: (t) => [
        { id: 'arbol', rect: RA, p: { k: 1, kG: vida(t, tF2 + 0.02, Infinity, 2.4, 0.5), n: 2, split: clamp((t - SPLIT_F[0]) / SPLIT_F[1]), brilloG: golpe(t, T.hipotesis6, 0.6) } },
        { id: 'pregunta', rect: [820, 610, 150, 180], p: { k: vida(t, tF2 + 0.12, Infinity, 2.3, 0.5) } },
      ],
    },
    { // G1 · la variable se divide en dimensiones; cada una se relaciona con la otra variable
      id: 'G1', desde: sw[6], entrada: 'zoom',
      camara: (t) => {
        const k = eio(prog(t, sw[6], tG2 - sw[6]));
        return conJugo({ x: 540, y: lerp(960, 950, k), z: lerp(1.0, 1.05, k) }, t,
          { golpes: [[T.especificas7 + 0.08, 0.02], [T.concretas, 0.012]] });
      },
      dibujar: (ctx, t, cam, pintar) => relaciones(ctx, t, pintar, { fase: 2, yT: 960, yJ: 1150 }),
      piezas: (t) => [{ id: 'relaciones', rect: RR, p: { k: 1, kX: 1, kY: 1, flipX: 1, flipY: 1, arco: 1,
        split: clamp((t - (T.especificas7 - 0.05)) / 0.8), arcos: clamp((t - (T.relaciones - 0.1)) / 0.7),
        pulso2: clamp(golpe(t, T.mas, 0.7) + golpe(t, T.concretas, 0.9)), pulso: 0.4 * golpe(t, sw[6] + 0.3, 0.8) } }],
    },
    { // G2 · cada específica, vinculada con su problema específico
      id: 'G2', desde: tG2, entrada: 'barrido',
      camara: (t) => {
        const k = eio(prog(t, tG2, tG3 - tG2));
        return conJugo({ x: 540, y: lerp(950, 940, k), z: lerp(1.0, 1.04, k) }, t, { golpes: [[T.especifico7, 0.015]] });
      },
      dibujar: (ctx, t, cam, pintar) => vincula(ctx, t, pintar),
      piezas: (t) => [{ id: 'arbol', rect: RAG, p: { k: 1, kG: 1, n: 2, split: 1, brilloE: golpe(t, T.especifico7, 0.8), pulso: 1 } }],
    },
    { // G3 · el jurado aprueba
      id: 'G3', desde: tG3, entrada: 'barrido', dir: -1,
      camara: (t) => {
        const k = eio(prog(t, tG3, sw[7] - tG3));
        return conJugo({ x: lerp(705, 690, k), y: 1300, z: lerp(1.55, 1.6, k) }, t, { golpes: [[tG3 + 0.15, 0.015]] });
      },
      dibujar: (ctx, t, cam, pintar) => {
        salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false });
        // pulgar arriba del presidente con brillos
        brillitos(ctx, 640, 900, t, tG3 + 0.2, { n: 4, r: 110, d: 1.0, tam: 13, a: 0.85 });
        vistoPop(ctx, 690, 820, 26, salta(t, tG3 + 0.25, 2.8, 0.45));
      },
    },
    { // H · cierre: GENERAL y ESPECÍFICAS, aplausos y confeti
      id: 'H', desde: sw[7], entrada: 'barrido',
      camara: (t) => {
        const k = eio(prog(t, sw[7], 2.5));
        return conJugo({ x: 540, y: lerp(930, 900, k), z: lerp(1.06, 1.0, k) }, t, { golpes: [[T.guarda + 0.07, 0.02], [T.este8 + 0.07, 0.02]] });
      },
      dibujar: (ctx, t, cam, pintar) => salaJurado(ctx, t, { pintar, focoA: 1.2 }),
      sobre: (ctx, t) => {
        const tg = T.guarda - 0.05, te = T.este8 - 0.05;
        rafaga(ctx, 540, 650, t, tg + 0.12, { r0: 220, r1: 460, n: 12, a: 0.4, semilla: 81 });
        rafaga(ctx, 540, 800, t, te + 0.12, { r0: 240, r1: 480, n: 12, a: 0.4, semilla: 82 });
        palabraGolpe(ctx, 'GENERAL', 540, 650, t, tg, { tam: 84, fondo: P.navy, borde: P.oroL, tinta: '#FFFFFF', rot: -0.03, resalte: 'rgba(242,201,106,0.32)', tOut: tFin + 0.35, desde: 1.4 });
        palabraGolpe(ctx, 'ESPECÍFICAS', 540, 800, t, te, { tam: 76, fondo: '#E5B04F', borde: P.navy, tinta: P.navy, rot: 0.025, resalte: 'rgba(11,46,89,0.16)', tOut: tFin + 0.35, desde: 1.4 });
        chispas(ctx, 540, 650, t, tg + 0.12, { n: 8, semilla: 83, v: 440, a: 0.7 });
        chispas(ctx, 540, 800, t, te + 0.12, { n: 8, semilla: 84, v: 440, a: 0.7 });

      },
    },
  ];
  const rodaje = crearRodaje(tomas, { calma: true });

  // ---------------------------------------------------------------- búho
  const ruta = rutaBuho([
    [0, { esquina: 'RD' }],
    [sw[1] - 0.12, buhoPNG ? { toma: 'B', x: 898, pie: 1378, h: 300 } : { toma: 'B', x: 898, pie: 1372, h: 380 }],   // sobre la pila de libros
    [sw[2] - 0.12, buhoPNG ? { toma: 'C1', x: 880, pie: 1581, h: 290 } : { toma: 'C1', x: 880, pie: 1577, h: 390 }],  // sobre el atril
    [tC2 - 0.12, { esquina: 'RD' }],
    [sw[4] - 0.12, { esquina: 'RI' }],
    [sw[5] - 0.12, { esquina: 'RD' }],
    [sw[6] - 0.12, { esquina: 'RI' }],
    [sw[7] - 0.12, { esquina: 'RC' }],
  ], { esquinas: buhoPNG ? ESQUINA_PNG : ESQUINA });
  const rodajeBuho = { tomas, camara: (i, t) => ({ dx: 0, dy: 0, rot: 0, ...tomas[i].camara(t) }) };
  const buho = (t) => ruta.estado(t, rodajeBuho);

  function estado3d(t) {
    const b = buho(t);
    return { buho: buhoPNG ? null : { rect: b.rect, podio: b.podio }, piezas: rodaje.piezas(t) };
  }
  /** Efectos de pantalla encima de la escena y del búho (debajo de los textos). */
  function sobre(ctx, t) {
    const i = rodaje.tomaEn(t);
    const tm = tomas[i];
    if (tm.sobre) tm.sobre(ctx, t, rodaje.camara(i, t));
  }
  /** Encima de todo (también de la tarjeta de cierre): confeti y brillos del final. */
  function encima(ctx, t) {
    if (t < tFin) return;
    confeti(ctx, t, tFin + 0.4, { n: 16, d: 3.4, semilla: 21, a: 0.8 });
    brillitosFx(ctx, 540, 960, t, T.cea + 0.05, { n: 4, r: 300, d: 1.8, tam: 16, a: 0.7 });
  }

  return { rodaje, estado3d, buho, saltosBuho: ruta.saltos, tomas, sobre, encima, calma: true };
}
