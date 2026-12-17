// «EL JURADO PREGUNTA – NIVEL 2» · plantilla de los videos 3 a 10.
// Los 8 tiempos del PDF en 12 tomas con la estética del video 2 (personas 2D que interactúan, algunas piezas 3D y el
// búho de imágenes), con ritmo tranquilo: cámara que se acerca despacio, sin golpes de zoom, rebotes ni pulsos.
// Cada video es una ficha (src/lib/cea/jurado2/vNN.mjs) con su reparto (personas distintas en cada video), sus visuales
// por tiempo (listas de elementos, ver elementos.mjs), sus piezas 3D (src/tres/jurado2/vNN.js) y sus claves.
//
//  A1  gancho: escenario con foco; el visual del gancho (ficha.gancho) y la tesista/el tesista de frente que reacciona.
//  A2  el jurado en la sala (se encienden los focos, aparece el «?» 3D); el tesista de espaldas.
//  B   introducción: de noche en su escritorio; el visual de la intro (ficha.intro) y la bombilla 3D que se enciende.
//  C   información útil: la pantalla de la sala con el diagrama (ficha.info); el búho en el atril.
//  D1  pregunta 1: primer plano del jurado que pregunta (micrófono encendido, «?» 3D).
//  D2  el tesista piensa (primer plano) y se ilumina lo preguntado (ficha.p1).
//  E   respuesta 1: pantalla alta con el visual que se arma con la respuesta (ficha.r1); tarjeta RESPUESTA MODELO abajo.
//  F1  pregunta 2: otro miembro del jurado levanta la mano y pregunta.
//  F2  la pantalla con el visual de la pregunta 2 (ficha.p2) y el «?» 3D.
//  G1  respuesta 2: pantalla alta con su visual (ficha.r2).
//  G2  el jurado aprueba (pulgar arriba, visto).
//  H   cierre: las palabras clave (ficha.cierre), el jurado aplaude y la tarjeta de marca.
import { clamp, lerp, prog, TAU } from '../../core.mjs';
import { persona, actor, FICHAS, BRAZOS } from '../personas.mjs';
import {
  P, rr, lin, halo, paredSala, piso, focos, mesaJurado, placaNombre, microfono, vaso, papeles, pantallaProy, atril,
  paredCuarto, escritorio, laptop, lampara, pilaLibros, taza,
} from './escenas.mjs';
import { crearRodaje, rutaBuho, ESQUINA, ESQUINA_PNG } from './rodaje.mjs';
import { brillitos, confeti, rayos, palabraGolpe, vistoPop } from './efectos.mjs';
import { aparece, entra, enciende } from './calma.mjs';
import { dibujarLista } from './elementos.mjs';

export const SEG = ['s1_gancho', 's2_intro', 's3_info', 's4_pregunta', 's5_respuesta', 's6_pregunta2', 's7_respuesta2', 's8_cta'];
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const mitad = (a, b) => (a + b) / 2;

/**
 * Momentos de la ficha. R(i)(v): v número = segundos desde el inicio del bloque i; texto = «palabra», «palabra+0.3»,
 * «s3:palabra-0.1» (otro bloque), «ini+0.5» (inicio del bloque) o «fin» (entrada de la tarjeta de cierre).
 */
export function tiempos(V, m, sw, tFin) {
  const R = (i) => (v) => {
    if (typeof v === 'number') return sw[i] + v;
    let s = String(v), si = i;
    const mm = s.match(/^s(\d+):(.*)$/);
    if (mm) { si = +mm[1] - 1; s = mm[2]; }
    const mo = s.match(/^(.+?)([+-]\d+(?:\.\d+)?)?$/);
    const w = mo[1], off = mo[2] ? parseFloat(mo[2]) : 0;
    if (w === 'fin') return tFin + off;
    if (w === 'ini') return sw[si] + off;
    const tt = m(SEG[si], w);
    if (!Number.isFinite(tt)) throw new Error(`video ${V.num}: la palabra «${w}» no está en ${SEG[si]}`);
    return tt + off;
  };
  const c = V.cortes || {};
  const T = {
    R,
    tA2: c.a2 != null ? R(0)(c.a2) : mitad(sw[0], sw[1]),
    tD2: c.d2 != null ? R(3)(c.d2) : mitad(sw[3], sw[4]),
    tF2: c.f2 != null ? R(5)(c.f2) : mitad(sw[5], sw[6]),
    tG2: c.g2 != null ? R(6)(c.g2) : sw[6] + (sw[7] - sw[6]) * 0.72,
  };
  const ti = V.tiempos || {};
  T.alarma = ti.alarma != null ? R(0)(ti.alarma) : T.tA2 - 0.9;
  T.bombilla = ti.bombilla != null ? R(1)(ti.bombilla) : R(1)('aprende');
  T.preguntaA2 = ti.pregunta != null ? R(0)(ti.pregunta) : T.tA2 + 0.7;
  return T;
}

// manos en la cara (nervios)
const MANOS_CARA = () => ({ c: [150, 128], m: [66, -66], mano: 'abierta', capa: 'delante', rm: -0.5 });

/** Diapositiva oscura con retícula (pantallas). */
function diapoOscura(ctx, r) {
  ctx.fillStyle = lin(ctx, 0, r.y, 0, r.y + r.h, [[0, '#123A72'], [1, '#071C40']]);
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(141,194,255,0.07)'; ctx.lineWidth = 2;
  for (let x = r.x + 30; x < r.x + r.w; x += 56) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); }
  for (let y = r.y + 30; y < r.y + r.h; y += 56) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); }
  halo(ctx, r.x + r.w / 2, r.y + r.h * 0.42, r.w * 0.62, '90,150,255', 0.2);
}

export function crearPlantilla(V) {
  return function crearEscenas({ m, sw, tFin, END, buhoPNG = true }) {
    const T = tiempos(V, m, sw, tFin);
    const { R, tA2, tD2, tF2, tG2 } = T;
    const RE = V.reparto;
    const XJ = [230, 540, 850];
    const a1 = RE.p1 ?? 1, a2 = RE.p2 ?? 2, apr = RE.aprueba ?? 1;
    const CASA = RE.casa || { ...RE.tesista, sueter: true, saco: '#4E6E9E', sacoS: '#3A5682', camisa: '#F4F6FA' };
    const MESA_Y = 1270, CUELLO_J = 1010, SJ = 0.92;
    const PANT2 = { x: 40, y: 600, w: 1000, h: 760 };   // pantalla de la sala (C, F2)
    const PT = { x: 40, y: 175, w: 1000, h: 650 };      // pantalla alta (E, G1)

    // ---------------------------------------------------------------- personas
    const mira = (j, hacia) => (hacia === j ? 0 : hacia > j ? 0.4 : -0.4);
    const jurado = RE.jurado.map((F, j) => actor(F, {
      semilla: 2 + j * 3,
      base: { brazoI: BRAZOS.mesa(), brazoD: j === 0 ? BRAZOS.mesaPluma(0) : BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 }, ojos: { mira: [0.1, 0] } },
      claves: [
        // A2 · el jurado se pone atento
        [tA2 + 0.15, { cejas: { y: -4 }, cabeza: { dy: -3 } }, 0.2],
        ...(j === 1 ? [[tA2 + 0.35, { brazoD: F.lentes ? BRAZOS.lentes() : BRAZOS.indiceArriba(), cejas: { y: 2, ang: -0.15 } }], [tA2 + 1.3, { brazoD: BRAZOS.mesa() }]] : []),
        ...(j === 2 ? [[tA2 + 0.6, { brazoI: BRAZOS.cruzado(), brazoD: BRAZOS.cruzado(), cejas: { y: 3, ang: -0.2 }, torso: { dy: -6 } }]] : []),
        [sw[3] - 0.05, { brazoI: BRAZOS.mesa(), brazoD: j === 0 ? BRAZOS.mesaPluma(0) : BRAZOS.mesa(), torso: { dy: 0 }, cejas: { y: 0, ang: 0 }, cabeza: { giro: mira(j, a1) }, ojos: { mira: [mira(j, a1) * 2, 0] } }, 0.01],
        // D1 · pregunta 1
        ...(j === a1 ? [[sw[3] + 0.2, { brazoD: BRAZOS.indiceArriba(), cejas: { y: -5, ang: 0.1 }, cabeza: { giro: 0 }, ojos: { mira: [0, 0] } }], [tD2, { brazoD: BRAZOS.frente() }]] : []),
        // E · escuchan la respuesta
        [sw[4], { brazoD: j === 0 ? BRAZOS.mesaPluma(0) : BRAZOS.mesa(), cabeza: { giro: -0.1 }, ojos: { mira: [-0.2, 0] }, cejas: { y: 0, ang: 0 } }],
        // F1 · pregunta 2
        [sw[5] - 0.05, { cabeza: { giro: mira(j, a2) }, ojos: { mira: [mira(j, a2) * 2, 0] } }, 0.01],
        ...(j === a2 ? [[sw[5] + 0.02, { brazoD: BRAZOS.levanta(), cejas: { y: -4, ang: 0.1 }, cabeza: { giro: 0 }, ojos: { mira: [0, 0] } }], [sw[5] + 0.7, { brazoD: BRAZOS.indiceArriba() }], [sw[6], { brazoD: BRAZOS.mesa() }]] : []),
        // G · aprueban
        [sw[6], { cabeza: { giro: 0 }, ojos: { mira: [0, 0] }, boca: 'neutra' }],
        [tG2 + 0.05, j === apr ? { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { feliz: 1 } } : { boca: 'sonrisa' }],
        [sw[7], { brazoD: BRAZOS.mesa(), boca: 'amplia', ojos: { feliz: 1 } }],
      ],
      habla: [...(j === a1 ? [[sw[3] + 0.1, sw[4] - 0.3]] : []), ...(j === a2 ? [[sw[5] + 0.1, sw[6] - 0.3]] : [])],
      escribe: j === 0 ? [[tA2 + 0.3, sw[1]], [sw[4] + 0.5, sw[5] - 0.2]] : [],
      asiente: [[sw[4] + 1.2, sw[5] - 0.3], [tG2 + 0.25, sw[7] - 0.1]],
      aplaude: [[sw[7] + 0.1 + j * 0.05, END]],
    }));
    const r4 = sw[4] + (sw[5] - sw[4]) * 0.5, r6 = sw[6] + (tG2 - sw[6]) * 0.5, c2 = mitad(sw[2], sw[3]);
    const tesista = actor(RE.tesista, {
      semilla: 11,
      base: { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), boca: 'neutra', ojos: { mira: [0.15, -0.85] }, cejas: { y: -2, ang: 0 } },
      claves: [
        [0.05, { cejas: { y: -7, ang: 0.1 }, boca: 'o', cabeza: { dy: -8 }, ojos: { mira: [0, -0.9] } }, 0.12],
        [T.alarma, { brazoI: MANOS_CARA(), brazoD: MANOS_CARA(), cejas: { y: -4, ang: 0.32 }, boca: 'preocupada', sudor: 1, cabeza: { dy: 0 } }, 0.3],
        [tA2, { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), sudor: 1 }, 0.01],
        // B · de noche, en su escritorio
        [sw[1], { sudor: 0, brazoI: BRAZOS.mesa(), brazoD: BRAZOS.teclea(0), cabeza: { giro: 0.35, inc: 0.05 }, ojos: { mira: [0.9, 0.55] }, cejas: { y: 3, ang: 0.05 }, boca: 'neutra' }, 0.01],
        [T.bombilla - 0.7, { cabeza: { giro: -0.1, inc: -0.06 }, ojos: { mira: [-0.3, -0.9] }, cejas: { y: -6, ang: 0.15 }, boca: 'o', brazoD: BRAZOS.mesa() }, 0.3],
        [T.bombilla + 0.1, { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { mira: [0.2, -0.4], feliz: 1 }, cabeza: { inc: -0.04 } }, 0.35],
        // C · expone frente a la pantalla
        [sw[2], { brazoD: BRAZOS.senalaArriba(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.3, inc: -0.04 }, ojos: { mira: [0.6, -0.7], feliz: 0 }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
        [c2, { brazoD: BRAZOS.palma(), cabeza: { giro: 0.2 } }, 0.45],
        // D2 · piensa
        [tD2, { brazoD: BRAZOS.barbilla(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.15, inc: -0.05 }, ojos: { mira: [0.7, -0.8] }, cejas: { y: -2, ang: 0.25 }, boca: 'preocupada' }, 0.01],
        [sw[4] - 0.7, { sudor: 0.7 }, 0.4],
        // E · responde con seguridad
        [sw[4], { brazoD: BRAZOS.senalaArriba(), brazoI: BRAZOS.baja(), cabeza: { giro: 0.3, inc: -0.06 }, ojos: { mira: [0.6, -0.8] }, cejas: { y: 0, ang: 0 }, boca: 'sonrisa', sudor: 0 }, 0.01],
        [r4, { brazoD: BRAZOS.palma(), cabeza: { giro: 0.35 } }, 0.45],
        // F2 · piensa frente a la pantalla
        [tF2, { brazoD: BRAZOS.barbilla(), cabeza: { giro: 0.25, inc: -0.06 }, ojos: { mira: [0.6, -0.8] }, cejas: { y: -2, ang: 0.25 }, boca: 'neutra' }, 0.01],
        // G1 · responde
        [sw[6], { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.3, inc: -0.06 }, ojos: { mira: [0.6, -0.8] }, boca: 'sonrisa', cejas: { y: 0, ang: 0 } }, 0.01],
        [r6, { brazoD: BRAZOS.palma() }, 0.45],
        // H · celebra (de espaldas)
        [sw[7], { brazoD: BRAZOS.celebra(), brazoI: BRAZOS.baja(), boca: 'amplia' }],
      ],
      asiente: [[r4, r4 + 0.6], [r6, r6 + 0.6]],
    });

    // ---------------------------------------------------------------- piezas 3D
    const RB = [270, 830, 180, 210];
    const focoBombilla = [RB[0] + RB[2] / 2, RB[1] + RB[3] * 0.38];
    const rectPregD1 = a1 === 0 ? [360, 830, 140, 170] : a1 === 1 ? [318, 838, 150, 180] : [585, 830, 140, 170];
    const estadoPieza = (d, t) => ({
      k: aparece(t, R(d.bloque ?? 0)(d.en ?? 0), d.sale != null ? R(d.bloque ?? 0)(d.sale) : Infinity),
      luz: d.luz != null ? enciende(t, R(d.bloque ?? 0)(d.luz), 0.6) : 0,
      cierra: d.cierra != null ? enciende(t, R(d.bloque ?? 0)(d.cierra), 0.7) : 0,
      crece: d.crece != null ? entra(t, R(d.bloque ?? 0)(d.crece), 1.0) : 1,
      roja: d.roja != null ? enciende(t, R(d.bloque ?? 0)(d.roja), 0.5) : 0,
      giro: d.giro ?? 0,
    });
    const BLOQUE = { A1: 0, A2: 0, B: 1, C: 2, D1: 3, D2: 3, E: 4, F1: 5, F2: 5, G1: 6, G2: 6, H: 7 };
    const piezasDe = (id, t, extra = []) => [
      ...extra,
      ...(V.piezas || []).filter((d) => d.toma === id).map((d) => ({ id: d.id, rect: d.rect, p: estadoPieza({ bloque: BLOQUE[id], ...d }, t) })),
    ].filter(Boolean);
    const pintarDe = (id, pintar) => { for (const d of V.piezas || []) if (d.toma === id) pintar(d.id); };

    // ---------------------------------------------------------------- escenas
    function salaJurado(ctx, t, { pintar, tesistaEspalda = true, focoA = 1, letrero = true, mic = -1, toma }) {
      paredSala(ctx, { y1: 1250, yLetrero: 640, t, letrero: letrero ? 'SUSTENTACIÓN DE TESIS' : null });
      piso(ctx, { y0: 1250 });
      focos(ctx, XJ.map((x, j) => [x, -120, 1250, 40, j === 1 ? 400 : 360, j === 1 ? 1.1 : 0.8]), focoA);
      jurado.forEach((A, j) => persona(ctx, A.P, A.pose(t), { x: XJ[j], y: CUELLO_J, s: SJ, partes: 'cuerpo' }));
      mesaJurado(ctx, { x0: 30, x1: 1050, y: MESA_Y, alto: 300 });
      papeles(ctx, XJ[0] + 10, MESA_Y - 22, { w: 120 });
      papeles(ctx, XJ[1], MESA_Y - 22, { w: 120, tapa: true, rot: 0.04 });
      papeles(ctx, XJ[2] - 10, MESA_Y - 22, { w: 120, rot: 0.08 });
      vaso(ctx, 360, MESA_Y - 14);
      vaso(ctx, 712, MESA_Y - 14);
      microfono(ctx, 430, MESA_Y - 20, { lado: 1, encendido: mic === 1 || mic === 0 });
      microfono(ctx, 960, MESA_Y - 20, { lado: -1, encendido: mic === 2 });
      jurado.forEach((A, j) => persona(ctx, A.P, A.pose(t), { x: XJ[j], y: CUELLO_J, s: SJ, partes: 'brazos' }));
      RE.placas.forEach((pl, j) => placaNombre(ctx, XJ[j], MESA_Y + 54, pl));
      pintar('pregunta');
      pintarDe(toma, pintar);
      if (tesistaEspalda) persona(ctx, tesista.P, tesista.pose(t), { x: 290, y: 1730, s: 1.75, vista: 'espalda' });
    }
    function escenario(ctx, t, pintar) {
      paredSala(ctx, { y1: 1380, letrero: null, t });
      piso(ctx, { y0: 1380 });
      focos(ctx, [[540, -120, 1380, 50, 820, 1.1]]);
      halo(ctx, 540, 840, 640, '242,201,106', 0.12);
      pintarDe('A1', pintar);
      dibujarLista(ctx, t, V.gancho, R(0));
      persona(ctx, tesista.P, tesista.pose(t), { x: 400, y: 1520, s: 1.45 });
    }
    function cuarto(ctx, t, pintar) {
      paredCuarto(ctx, { y1: 1480, t });
      lampara(ctx, 120, 1488, { s: 1 });
      persona(ctx, CASA, tesista.pose(t), { x: 360, y: 1235, s: 1.05, partes: 'cuerpo' });
      escritorio(ctx, { y: 1530 });
      persona(ctx, CASA, tesista.pose(t), { x: 360, y: 1235, s: 1.05, partes: 'brazos' });
      laptop(ctx, 650, 1510, { s: 1 });
      taza(ctx, 772, 1522, t);
      pilaLibros(ctx, 898, 1512, { s: 1 });
      const on = enciende(t, T.bombilla - 0.05, 0.5);
      rayos(ctx, focoBombilla[0], focoBombilla[1], t, on * 0.35, { r: 460, n: 12, vel: 0.15 });
      halo(ctx, focoBombilla[0], focoBombilla[1], 300, '255,214,140', 0.24 * on);
      pintarDe('B', pintar);
      dibujarLista(ctx, t, V.intro, R(1));
    }
    function salaPantalla(ctx, t, pintar, lista, Ri, toma, { atrilVisible = false } = {}) {
      paredSala(ctx, { y1: 1430, letrero: null, t });
      piso(ctx, { y0: 1430 });
      const r = pantallaProy(ctx, PANT2);
      ctx.save();
      ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
      diapoOscura(ctx, r);
      ctx.restore();
      pintarDe(toma, pintar);
      if (toma === 'F2') pintar('pregunta');
      dibujarLista(ctx, t, lista, Ri);
      focos(ctx, [[220, -100, 1900, 40, 520, 0.9]]);
      if (atrilVisible) atril(ctx, 880, 1580, { s: 0.85 });
      persona(ctx, tesista.P, tesista.pose(t), { x: 170, y: 1560, s: 1.15 });
    }
    function piensa(ctx, t, pintar) {
      paredSala(ctx, { y1: 1500, letrero: null, t });
      piso(ctx, { y0: 1500 });
      focos(ctx, [[420, -100, 1500, 40, 640, 1.2]]);
      halo(ctx, 480, 1150, 520, '120,170,255', 0.12);
      pintarDe('D2', pintar);
      dibujarLista(ctx, t, V.p1, R(3));
      persona(ctx, tesista.P, tesista.pose(t), { x: 380, y: 1430, s: 2.0 });
      // burbujas de pensamiento
      [[525, 990, 11], [575, 935, 16], [640, 880, 22]].forEach(([x, y, r], i) => {
        const k = entra(t, tD2 + 0.15 + i * 0.15, 0.4);
        if (k <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= k;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill();
        ctx.restore();
      });
    }
    function respuesta(ctx, t, pintar, lista, Ri, toma) {
      paredSala(ctx, { y1: 1010, letrero: null, t });
      piso(ctx, { y0: 1010 });
      const r = pantallaProy(ctx, PT);
      ctx.save();
      ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
      diapoOscura(ctx, r);
      ctx.restore();
      pintarDe(toma, pintar);
      dibujarLista(ctx, t, lista, Ri);
      focos(ctx, [[180, -100, 1120, 40, 460, 1.0]]);
      persona(ctx, tesista.P, tesista.pose(t), { x: 150, y: 905, s: 0.92 });
    }

    // ---------------------------------------------------------------- tomas
    const cam = (x, y, z) => ({ x, y, z });
    const k01 = (t, a, b) => eio(prog(t, a, Math.max(0.3, b - a)));
    const cxF1 = 540 + (XJ[a2] - 540) * 0.55;
    const vecino = apr === 1 ? (a2 === 1 ? 2 : a2) : 1;
    const cxG2 = (XJ[apr] + XJ[vecino]) / 2;
    const tomas = [
      { id: 'A1', desde: 0, entrada: 'corte',
        camara: (t) => { const k = k01(t, 0, tA2); return cam(540, lerp(975, 960, k), lerp(1.02, 1.08, k)); },
        dibujar: (ctx, t, c, pintar) => escenario(ctx, t, pintar),
        piezas: (t) => piezasDe('A1', t),
        sobre: (ctx, t) => {
          if (V.alarmaRoja == null) return;
          const al = enciende(t, R(0)(V.alarmaRoja), 0.4);
          if (al <= 0) return;
          const gr = ctx.createRadialGradient(540, 960, 380, 540, 960, 1150);
          gr.addColorStop(0, 'rgba(255,40,30,0)'); gr.addColorStop(1, `rgba(255,40,30,${0.1 * al})`);
          ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920);
        } },
      { id: 'A2', desde: tA2, entrada: 'barrido',
        camara: (t) => { const k = k01(t, tA2 + 0.2, sw[1]); return cam(540, lerp(1000, 978, k), lerp(1.0, 1.1, k)); },
        dibujar: (ctx, t, c, pintar) => salaJurado(ctx, t, { pintar, focoA: 0.35 + 0.65 * enciende(t, tA2 + 0.05, 0.5), toma: 'A2' }),
        piezas: (t) => piezasDe('A2', t, [{ id: 'pregunta', rect: [645, 690, 150, 180], p: { k: aparece(t, T.preguntaA2) } }]) },
      { id: 'B', desde: sw[1], entrada: 'zoom', foco: [540, 760],
        camara: (t) => { const k = k01(t, sw[1], sw[2]); return cam(lerp(540, 552, k), lerp(1000, 986, k), lerp(1.0, 1.05, k)); },
        dibujar: (ctx, t, c, pintar) => cuarto(ctx, t, pintar),
        piezas: (t) => piezasDe('B', t, [{ id: 'bombilla', rect: RB, p: { k: aparece(t, T.bombilla - 0.9), on: enciende(t, T.bombilla - 0.05, 0.5) } }]) },
      { id: 'C', desde: sw[2], entrada: 'barrido', foco: [540, 960],
        camara: (t) => { const k = k01(t, sw[2], sw[3]); return cam(540, lerp(985, 972, k), lerp(1.0, 1.04, k)); },
        dibujar: (ctx, t, c, pintar) => salaPantalla(ctx, t, pintar, V.info, R(2), 'C', { atrilVisible: true }),
        piezas: (t) => piezasDe('C', t) },
      { id: 'D1', desde: sw[3], entrada: 'barrido',
        camara: (t) => { const k = k01(t, sw[3], tD2); return cam(lerp(XJ[a1] + 20, XJ[a1], k), 1005, lerp(2.2, 2.3, k)); },
        dibujar: (ctx, t, c, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false, mic: a1, toma: 'D1' }),
        piezas: (t) => piezasDe('D1', t, [{ id: 'pregunta', rect: rectPregD1, p: { k: aparece(t, sw[3] + 0.35) } }]) },
      { id: 'D2', desde: tD2, entrada: 'corte',
        camara: (t) => { const k = k01(t, tD2, sw[4]); return cam(540, 960, lerp(1.0, 1.05, k)); },
        dibujar: (ctx, t, c, pintar) => piensa(ctx, t, pintar),
        piezas: (t) => piezasDe('D2', t) },
      { id: 'E', desde: sw[4], entrada: 'barrido',
        camara: (t) => { const k = k01(t, sw[4], sw[5]); return cam(540, lerp(962, 950, k), lerp(1.0, 1.04, k)); },
        dibujar: (ctx, t, c, pintar) => respuesta(ctx, t, pintar, V.r1, R(4), 'E'),
        piezas: (t) => piezasDe('E', t) },
      { id: 'F1', desde: sw[5], entrada: 'barrido',
        camara: (t) => { const k = k01(t, sw[5], tF2); return cam(lerp(cxF1 - 10, cxF1 + 10, k), 1060, lerp(1.3, 1.38, k)); },
        dibujar: (ctx, t, c, pintar) => salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false, mic: a2, toma: 'F1' }),
        piezas: (t) => piezasDe('F1', t) },
      { id: 'F2', desde: tF2, entrada: 'corte',
        camara: (t) => { const k = k01(t, tF2, sw[6]); return cam(540, lerp(985, 972, k), lerp(1.02, 1.06, k)); },
        dibujar: (ctx, t, c, pintar) => salaPantalla(ctx, t, pintar, V.p2, R(5), 'F2'),
        piezas: (t) => piezasDe('F2', t, V.preguntaF2 === false ? [] : [{ id: 'pregunta', rect: V.preguntaF2 || [860, 640, 140, 170], p: { k: aparece(t, tF2 + 0.25) } }]) },
      { id: 'G1', desde: sw[6], entrada: 'barrido',
        camara: (t) => { const k = k01(t, sw[6], tG2); return cam(540, lerp(962, 952, k), lerp(1.0, 1.04, k)); },
        dibujar: (ctx, t, c, pintar) => respuesta(ctx, t, pintar, V.r2, R(6), 'G1'),
        piezas: (t) => piezasDe('G1', t) },
      { id: 'G2', desde: tG2, entrada: 'corte',
        camara: (t) => { const k = k01(t, tG2, sw[7]); return cam(lerp(cxG2 + 12, cxG2, k), 1300, lerp(1.55, 1.6, k)); },
        dibujar: (ctx, t, c, pintar) => {
          salaJurado(ctx, t, { pintar, tesistaEspalda: false, letrero: false, toma: 'G2' });
          vistoPop(ctx, XJ[apr] + (XJ[vecino] > XJ[apr] ? 120 : -120), 810, 26, entra(t, tG2 + 0.3, 0.45));
        },
        piezas: (t) => piezasDe('G2', t) },
      { id: 'H', desde: sw[7], entrada: 'barrido',
        camara: (t) => { const k = k01(t, sw[7], sw[7] + 2.5); return cam(540, lerp(930, 900, k), lerp(1.06, 1.0, k)); },
        dibujar: (ctx, t, c, pintar) => salaJurado(ctx, t, { pintar, focoA: 1.2, toma: 'H' }),
        piezas: (t) => piezasDe('H', t),
        sobre: (ctx, t) => {
          const Ri = R(7);
          (V.cierre.palabras || []).forEach(([txt, est, cuando], i) => {
            const t0 = Ri(cuando ?? i * 0.45 + 0.1), y = 650 + i * 150;
            palabraGolpe(ctx, txt, 540, y, t, t0, est === 'oro'
              ? { tam: 76, fondo: '#E5B04F', borde: P.navy, tinta: P.navy, rot: 0.02, resalte: 'rgba(11,46,89,0.16)', tOut: tFin + 0.35, desde: 1.3 }
              : { tam: 80, fondo: P.navy, borde: P.oroL, tinta: '#FFFFFF', rot: -0.02, resalte: 'rgba(242,201,106,0.3)', tOut: tFin + 0.35, desde: 1.3 });
          });
          dibujarLista(ctx, t, V.cierre.extra, Ri);
        } },
    ];
    const rodaje = crearRodaje(tomas, { calma: true });

    // ---------------------------------------------------------------- búho
    const ruta = rutaBuho([
      [0, { esquina: 'RD' }],
      [sw[1] - 0.12, buhoPNG ? { toma: 'B', x: 898, pie: 1378, h: 300 } : { toma: 'B', x: 898, pie: 1372, h: 380 }],
      [sw[2] - 0.12, buhoPNG ? { toma: 'C', x: 880, pie: 1581, h: 290 } : { toma: 'C', x: 880, pie: 1577, h: 390 }],
      [sw[3] - 0.12, { esquina: 'RD' }],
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
    function sobre(ctx, t) {
      const i = rodaje.tomaEn(t);
      if (tomas[i].sobre) tomas[i].sobre(ctx, t, rodaje.camara(i, t));
    }
    function encima(ctx, t) {
      if (t < tFin) return;
      confeti(ctx, t, tFin + 0.4, { n: 16, d: 3.4, semilla: 21 + V.num, a: 0.8 });
      brillitos(ctx, 540, 960, t, tFin + 1.0, { n: 4, r: 300, d: 1.8, tam: 16, a: 0.7 });
    }
    return { rodaje, estado3d, buho, saltosBuho: ruta.saltos, tomas, sobre, encima, calma: true };
  };
}

// ==================================================================== proyecto
/** Arma el objeto G de jurado2Storyboard a partir de la ficha del video. */
export function crearProyecto(V) {
  const n2 = String(V.num).padStart(2, '0');
  const tFinDe = (m) => { const [w, off] = String(V.tFin).split(/(?=[+-]\d)/); return m('s8_cta', w) + (off ? parseFloat(off) : -0.05); };
  return {
    salida: `group-cea_jurado2-${n2}_${V.slug}`,
    modulo: `/src/tres/jurado2/v${n2}.js`,
    escenas: crearPlantilla(V),
    preguntas: ['s4_pregunta', 's6_pregunta2'],
    respuestas: V.entrada,
    claves: V.claves,
    tFin: tFinDe,
    lema: (m) => V.lema.map(([w, txt, oro]) => ({ t: m('s8_cta', w), txt, oro: !!oro })),
    marcasMusica: (m) => ({ cuidado: m('s1_gancho', V.musica.cuidado), ...(V.musica.brillo ? { brillo: m('s1_gancho', V.musica.brillo) } : {}) }),
    buho: (m, sw, fin) => {
      const T = tiempos(V, m, sw, fin);
      const R = T.R;
      const extra = (V.buho && V.buho.claves) || [];
      return {
        // tranquilo: una o dos caras por bloque, casi sin saltos
        claves: [
          [0, 'sorprendido'], [T.alarma, 'preocupado'], [T.tA2 + 0.1, 'serio'],
          [sw[1] + 0.1, 'feliz'], [T.bombilla - 0.05, 'idea'],
          [sw[2] + 0.08, 'confiado'], [mitad(sw[2], sw[3]), 'feliz'],
          [sw[3] + 0.08, 'curioso'], [T.tD2, 'pensativo'],
          [sw[4] + 0.1, 'confiado'], [mitad(sw[4], sw[5]) + 0.6, 'feliz'],
          [sw[5] + 0.08, 'curioso'],
          [sw[6] + 0.1, 'confiado'], [T.tG2, 'feliz'],
          [sw[7] + 0.08, 'guino'], [fin + 0.3, 'feliz'], [fin + 0.55, 'birrete'],
          ...extra.map(([v, e]) => [R(0)(v), e]),
        ].sort((a, b) => a[0] - b[0]),
        gestos: [
          [0.22, 1.0, 'alas'],
          [T.tA2 + 0.1, T.tA2 + 1.1, 'senalaI'],
          [sw[2] + 0.4, sw[2] + 1.4, 'senalaI'],
          [sw[3] + 0.1, sw[4] - 0.18, 'piensa'],
          [sw[4] + 0.6, sw[4] + 1.6, 'senala'],
          [sw[5] + 0.1, sw[6] - 0.18, 'piensa'],
          [sw[6] + 0.6, sw[6] + 1.6, 'senala'],
          [fin + 0.55, 999, 'birrete'],
        ],
      };
    },
    sfx: (m, sw, fin) => {
      const T = tiempos(V, m, sw, fin);
      const R = T.R;
      const base = [
        { type: 'impact', t: sw[0] + 0.05, gain: 0.4 },
        // deslizamientos (0,4 s + 0,48 s): whoosh largo y bajo, con el pico en el corte; el fundido «suave» casi no suena
        { type: 'whoosh', t: T.tA2 - 0.42, dur: 0.75, gain: 0.2, pan: 0.4 },
        { type: 'shimmer', t: T.preguntaA2, gain: 0.22 },
        { type: 'whoosh', t: sw[1] - 0.5, dur: 0.9, gain: 0.12 },
        { type: 'shimmer', t: T.bombilla - 0.06, gain: 0.3, pan: -0.3 },
        { type: 'whoosh', t: sw[2] - 0.42, dur: 0.75, gain: 0.2, pan: -0.3 },
        { type: 'mic_on', t: sw[3] + 0.06, gain: 0.26 },
        { type: 'whoosh', t: sw[4] - 0.42, dur: 0.75, gain: 0.2 },
        { type: 'success_small', t: sw[5] - 0.45, gain: 0.22 },
        { type: 'whoosh', t: sw[5] - 0.42, dur: 0.75, gain: 0.2, pan: 0.3 },
        { type: 'mic_on', t: sw[5] + 0.06, gain: 0.22, pan: 0.3 },
        { type: 'whoosh', t: sw[6] - 0.42, dur: 0.75, gain: 0.2 },
        { type: 'success', t: T.tG2 + 0.3, gain: 0.28 },
        { type: 'whoosh', t: sw[7] - 0.42, dur: 0.75, gain: 0.2 },
        { type: 'swoosh_up', t: fin - 0.05, gain: 0.32 },
        { type: 'logo', t: fin + 0.25, gain: 0.5 },
      ];
      const SEGI = { s1: 0, s2: 1, s3: 2, s4: 3, s5: 4, s6: 5, s7: 6, s8: 7 };
      const extra = (V.sonidos || []).map(([cuando, type, gain = 0.22, pan = 0]) => {
        const mm = String(cuando).match(/^(s\d):(.*)$/);
        return { type, t: R(SEGI[mm[1]])(mm[2]), gain, pan };
      });
      return [...base, ...extra].sort((a, b) => a.t - b.t);
    },
  };
}

export { FICHAS };
