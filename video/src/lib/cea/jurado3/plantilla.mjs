// «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda: guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf) · plantilla.
// Diálogos con varias voces (un miembro del jurado, el tesista y el búho) y los mismos personajes del video viral (el
// tesista del video 1 y el jurado secretaria · presidente · vocal), con un gancho exagerado «tipo meme» y más drama:
//
//  0   alerta (0 s, si el guion trae s0_alerta): «¡ATENCIÓN!» / «¡CUIDADO!» con la voz del búho fuera de cuadro, velo
//      rojo, sirena y cinta de precaución sobre el primer plano de quien va a preguntar (pedido del cliente).
//  A   gancho: primer plano de quien pregunta; revisa la tesis, levanta la mirada y pregunta; zoom dramático en
//      escalones con las últimas palabras («dun… dun…»).
//  B   «¡DUUUN!»: corte al tesista en pánico (manos a la cara, mira a los lados, sudor, «!?», líneas de foco, viñeta
//      roja, el «?» 3D) y su respuesta floja; chicharra.
//  D   el jurado reacciona (ceja, lentes, brazos cruzados…) con el sello «ASÍ NO» y, p. ej., «cri… cri…».
//  E   el búho congela el tiempo: la escena queda en gris azulado («PAUSA»), cartel «¡ALTO!» y el búho entra volando
//      y explica con tarjetas (visual de la ficha).
//  F   rebobinado VHS: la escena corre hacia atrás hasta antes de la respuesta floja.
//  G   «ASÍ SÍ SE RESPONDE»: el tesista responde seguro, con luz cálida y tarjetas con las claves de la respuesta.
//  H   el jurado aprueba (pulgar arriba): sello «ASÍ SÍ».
//  I   la lección del búho en formato meme de dos filas («esto no / esto sí»), con el búho reaccionando en cada fila.
//  J   llamado a la acción (el jurado mira a cámara) y la tarjeta de marca.
//
// Los golpes (zoom, temblor, sellos) se concentran en esos momentos; entre ellos la imagen queda quieta y legible.
import { clamp, lerp, TAU } from '../../core.mjs';
import { persona, actor, FICHAS, BRAZOS } from '../personas.mjs';
import { P, rr, halo, paredSala, piso, focos, mesaJurado, placaNombre, microfono, vaso, papeles, atril } from '../jurado2/escenas.mjs';
import { crearRodaje, rutaBuho, ESQUINA_PNG } from '../jurado2/rodaje.mjs';
import { confeti, brillitos } from '../jurado2/efectos.mjs';
import { drawBuho } from '../buho.mjs';
import * as D from './drama.mjs';
import { apertura, finApertura, sfxApertura } from './aperturas.mjs';
import { ILUSTRACIONES } from './graficos.mjs';

export const SEG3 = ['s0_alerta', 's1_pregunta', 's2_reaccion', 's3_alto', 's4_respuesta', 's5_leccion', 's6_cta'];
const JURADO = [FICHAS.secretaria, FICHAS.presidente, FICHAS.vocal];
const PLACAS = ['SECRETARIA', 'PRESIDENTE', 'VOCAL'];
const XJ = [230, 540, 850];
const MESA_Y = 1270, CUELLO_J = 1010, SJ = 0.92;
const MANOS_CARA = () => ({ c: [150, 128], m: [66, -66], mano: 'abierta', capa: 'delante', rm: -0.5 });
const sstep = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };

/** Intervalos en que una persona mueve la boca: sus palabras (se cierra en las pausas largas). */
function hablaDe(seg) {
  if (!seg) return [];
  const ws = (seg.words || []).map((w) => w[1]);
  const out = [];
  ws.forEach((a, i) => {
    const b = i + 1 < ws.length ? Math.min(ws[i + 1], a + 0.6) : Math.max(a + 0.25, seg.speechEnd);
    if (out.length && a - out[out.length - 1][1] < 0.1) out[out.length - 1][1] = b;
    else out.push([a, b]);
  });
  return out;
}

/** Momentos del video a partir de la línea de tiempo. R(seg)(v): número (s desde que empieza a hablar), «palabra»,
 *  «palabra+0.2», «s3:palabra», «ini» o «fin» (inicio / fin de la voz del bloque). */
export function tiempos3(V, tl) {
  const S = Object.fromEntries(tl.segments.map((s) => [s.id, s]));
  const m = (id, k) => {
    const v = S[id]?.marks?.[k];
    if (v == null) throw new Error(`Falta la marca ${id}.${k}`);
    return v;
  };
  const R = (sid) => (v) => {
    if (typeof v === 'number') return S[sid].speechStart + v;
    let [w, off] = String(v).split(/(?=[+-]\d)/);
    let id = sid;
    const mm = w.match(/^(s\d):(.*)$/);
    if (mm) { id = SEG3.find((x) => x.startsWith(`${mm[1]}_`)); w = mm[2]; }
    const base = w === 'ini' ? S[id].speechStart : w === 'fin' ? S[id].speechEnd : m(id, w);
    return base + (off ? parseFloat(off) : 0);
  };
  const p1 = S.s1_pregunta, r2 = S.s2_reaccion, a3 = S.s3_alto, c4 = S.s4_respuesta, l5 = S.s5_leccion, k6 = S.s6_cta;
  const a0 = S.s0_alerta || null;                   // palabra de alerta del inicio (opcional)
  const tA = p1.speechStart - 0.5;                  // empieza la toma de la pregunta (0 si no hay alerta)
  const tAl1 = a0 ? a0.speechEnd + 0.02 : -1;       // sale la alerta
  const tZ = V.zooms.map((w) => R('s1_pregunta')(w) - 0.03);
  const tPanic = p1.speechEnd + 0.12;              // ¡DUUUN!: corte al tesista
  const tBuzz = r2.speechEnd + 0.1;                // sello «ASÍ NO» + chicharra
  const tFreeze = a3.speechStart - 0.25;           // el búho congela el tiempo
  const tReac = tBuzz, tReac2 = tBuzz;              // (el jurado reacciona en la misma toma del sello)
  const tRew0 = a3.speechEnd + 0.12, tRew1 = c4.speechStart - 0.1;
  const tAprueba = c4.speechEnd + 0.1;
  const tLec = l5.speechStart - 0.18;
  const tCta = k6.speechStart - 0.15;
  const tFin = R('s6_cta')(V.tFin);
  return { S, m, R, a0, tA, tAl1, p1, r2, a3, c4, l5, k6, tZ, tPanic, tBuzz, tReac, tReac2, tFreeze, tRew0, tRew1, tAprueba, tLec, tCta, tFin,
    END: tl.duration };
}

/** Apertura de la ficha: V.intro = { estilo, lineas, … } (videos 3 a 10) o la cinta con la palabra de alerta (1 y 2). */
export function introDe(V, a0, tAl1) {
  const base = V.intro ?? { estilo: 'cinta', lineas: [(V.alerta ?? a0.text).toUpperCase()] };
  return { ...base, t1: tAl1, tGolpe: a0.speechStart, tVoz1: a0.speechEnd };
}

// ==================================================================== escenas
export function crearEscenas3(V, T) {
  return function crearEscenas({ buhoPNG = true }) {
    const { R, a0, tA, tAl1, p1, r2, a3, c4, l5, k6, tZ, tPanic, tBuzz, tReac, tReac2, tFreeze, tRew0, tRew1, tAprueba, tLec, tCta, tFin } = T;
    const a = ['secretaria', 'presidente', 'vocal'].indexOf(V.quien);

    // ---------------------------------------------------------------- personas
    const GESTO = {
      ceja: { cejas: { y: -8, ang: 0.32 }, cabeza: { inc: 0.07, giro: 0.14 }, boca: 'neutra', ojos: { mira: [0, 0] } },
      niega: { cejas: { y: 3, ang: -0.22 }, boca: 'preocupada', ojos: { mira: [0, 0] } },
      cruza: { brazoI: BRAZOS.cruzado(), brazoD: BRAZOS.cruzado(), cejas: { y: 4, ang: -0.28 }, torso: { dy: -6 }, boca: 'neutra', ojos: { mira: [0, 0] } },
      lentes: { brazoD: BRAZOS.lentes(), cejas: { y: 2, ang: -0.18 }, cabeza: { inc: 0.1 }, ojos: { mira: [0, -0.35] } },
      mira: { ojos: { cierre: 0.5, mira: [0, 0] }, cejas: { y: 5, ang: -0.12 }, boca: 'neutra' },
    };
    const habla1 = hablaDe(p1);
    const jurado = JURADO.map((F, j) => {
      const claves = [];
      const asiente = [], niega = [];
      if (j === a) {
        claves.push(
          // A · revisa la tesis (mirada abajo) y levanta la mirada
          [0, { cabeza: { inc: 0.13 }, ojos: { mira: [0.05, 0.9] }, brazoI: BRAZOS.papel(), brazoD: BRAZOS.papel(), cejas: { y: 0, ang: 0 } }, 0.01],
          [tA + 0.34, { cabeza: { inc: -0.02 }, ojos: { mira: [0, 0] }, cejas: { y: 3, ang: -0.24 }, brazoI: BRAZOS.mesa(), brazoD: BRAZOS.mesa() }, 0.3],
          [tZ[1], { cejas: { y: 6, ang: -0.36 }, ojos: { cierre: 0.22 } }, 0.08],
          [tPanic, { cejas: { y: 3, ang: -0.2 }, ojos: { cierre: 0 } }, 0.2],
        );
      } else {
        claves.push([0, { ojos: { mira: [(XJ[a] - XJ[j]) / 700, 0.05] }, cabeza: { giro: (XJ[a] - XJ[j]) / 1600 } }, 0.01]);
      }
      // D · reacciones (las tres a la vez, con el sello)
      V.reacciones.forEach(([jr, g], i) => {
        if (jr !== j) return;
        const ta = tBuzz + 0.06 + i * 0.12;
        claves.push([ta, { ...GESTO[g], cabeza: { giro: 0, ...(GESTO[g].cabeza || {}) } }, 0.14]);
        if (g === 'niega') niega.push([ta, ta + 0.9]);
      });
      // G · escuchan la respuesta correcta y H · aprueban
      claves.push([tRew1, { brazoI: BRAZOS.mesa(), brazoD: j === 0 ? BRAZOS.mesaPluma(0) : BRAZOS.mesa(), cejas: { y: 0, ang: 0 }, ojos: { mira: [0, 0], cierre: 0 }, cabeza: { giro: 0, inc: 0 }, boca: 'neutra', torso: { dy: 0 } }, 0.01]);
      claves.push([tAprueba - 0.05, j === a ? { brazoD: BRAZOS.pulgar(), boca: 'amplia', ojos: { feliz: 1 } } : { boca: 'sonrisa', ojos: { feliz: 0.6 } }, 0.12]);
      asiente.push([tAprueba + 0.05, tLec + 0.4]);
      // J · miran a cámara
      claves.push([tCta, { brazoD: j === a ? BRAZOS.indiceArriba() : BRAZOS.mesa(), boca: 'sonrisa', ojos: { mira: [0, 0], feliz: 0.3 }, cejas: { y: -3, ang: 0.1 } }, 0.25]);
      return actor(F, {
        semilla: 2 + j * 3,
        base: { brazoI: BRAZOS.mesa(), brazoD: j === 0 ? BRAZOS.mesaPluma(0) : BRAZOS.mesa(), boca: 'neutra', cejas: { y: 0, ang: 0 }, ojos: { mira: [0.1, 0] } },
        claves, asiente, niega,
        habla: j === a ? habla1 : [],
      });
    });
    const t2 = r2.speechStart;
    const tesista = actor(FICHAS.tesista, {
      semilla: 11,
      base: { brazoI: BRAZOS.baja(), brazoD: BRAZOS.baja(), boca: 'neutra', ojos: { mira: [0, -0.05] }, cejas: { y: -2, ang: 0 } },
      claves: [
        // B · pánico: manos a la cara, mira a un lado y al otro, suda
        [tPanic - 0.02, { brazoI: MANOS_CARA(), brazoD: MANOS_CARA(), boca: 'o', cejas: { y: -10, ang: 0.34 }, sudor: 1, cabeza: { dy: -8 }, ojos: { mira: [0, 0] } }, 0.08],
        [tPanic + 0.16, { ojos: { mira: [-0.85, 0.05] }, cabeza: { giro: -0.12 } }, 0.06],
        [tPanic + 0.42, { ojos: { mira: [0.85, 0.05] }, cabeza: { giro: 0.12 } }, 0.06],
        [tPanic + 0.68, { ojos: { mira: [-0.7, 0.05] }, cabeza: { giro: -0.08 } }, 0.06],
        // su respuesta floja (sonrisa nerviosa, evita la mirada)
        [t2 - 0.22, { brazoI: BRAZOS.baja(), brazoD: BRAZOS.palma(), boca: 'preocupada', cejas: { y: -4, ang: 0.3 }, ojos: { mira: [0.45, 0.12] }, cabeza: { giro: 0.12, dy: 0 } }, 0.25],
        [tBuzz, { boca: 'o', cabeza: { dy: 10, giro: 0 }, cejas: { y: -9, ang: 0.32 }, brazoD: BRAZOS.baja(), ojos: { mira: [0, 0] } }, 0.08],
        // G · responde con seguridad
        [tRew1, { sudor: 0, brazoI: BRAZOS.atril(), brazoD: BRAZOS.palma(), boca: 'sonrisa', cejas: { y: 0, ang: 0 }, ojos: { mira: [0, -0.05] }, cabeza: { giro: 0, dy: 0, inc: 0 } }, 0.01],
        [R('s4_respuesta')(V.senala), { brazoD: BRAZOS.senalaArriba(), cabeza: { giro: 0.2, inc: -0.05 }, ojos: { mira: [0.45, -0.7] } }, 0.35],
        [R('s4_respuesta')(V.vuelve), { brazoD: BRAZOS.palma(), cabeza: { giro: 0, inc: 0 }, ojos: { mira: [0, -0.05] } }, 0.35],
        [tAprueba, { brazoD: BRAZOS.celebra(), boca: 'amplia', ojos: { feliz: 1 } }, 0.25],
        [tLec, { brazoD: BRAZOS.baja(), brazoI: BRAZOS.baja(), boca: 'sonrisa', ojos: { feliz: 0 } }, 0.3],
      ],
      habla: [...hablaDe(r2), ...hablaDe(c4)],
      asiente: [[R('s4_respuesta')(V.vuelve), R('s4_respuesta')(V.vuelve) + 0.7]],
    });

    // ---------------------------------------------------------------- escenas
    function documento(ctx, x, yBase, alto, k) {
      // la tesis / el capítulo frente a quien pregunta: parado mientras lo revisa, luego cae sobre la mesa
      const h = lerp(alto, 34, k), w = 190;
      ctx.save();
      ctx.translate(x, yBase);
      ctx.shadowColor = 'rgba(0,6,20,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      rr(ctx, -w / 2, -h, w, h, 8);
      ctx.fillStyle = '#0E3A73'; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 5; ctx.strokeStyle = P.oroL; ctx.stroke();
      if (h > 90) {
        ctx.save();
        ctx.beginPath(); rr(ctx, -w / 2, -h, w, h, 8); ctx.clip();
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.letterSpacing = '2px';
        const pal = V.documento.split(' ');
        let yl = -h + 104;
        if (pal.length > 1) {          // portada de libro: «CAPÍTULO» chico y el número grande (lejos de los brazos)
          ctx.font = '40px M900';
          const tam = Math.min(30, Math.floor(40 * (w - 76) / ctx.measureText(pal.slice(0, -1).join(' ')).width));
          ctx.font = `${tam}px M900`;
          ctx.fillText(pal.slice(0, -1).join(' '), 0, -h + 50);
          ctx.font = '64px M900';
          ctx.fillText(pal[pal.length - 1], 0, -h + 108);
          yl = -h + 152;
        } else {
          ctx.font = '40px M900';
          const tam = Math.min(40, Math.floor(40 * (w - 60) / ctx.measureText(V.documento).width));
          ctx.font = `${tam}px M900`;
          ctx.fillText(V.documento, 0, -h + 62);
        }
        ctx.fillStyle = 'rgba(242,201,106,0.85)';
        for (let i = 0; i < 4; i++) ctx.fillRect(-60, yl + i * 22, i === 3 ? 70 : 120, 7);
        ctx.restore();
      }
      ctx.restore();
    }
    function salaJurado(ctx, t, { pintar, tesistaEspalda = true, focoA = 1, letrero = true, mic = -1, tp = t } = {}) {
      paredSala(ctx, { y1: 1250, yLetrero: 640, t: tp, letrero: letrero ? 'SUSTENTACIÓN DE TESIS' : null });
      piso(ctx, { y0: 1250 });
      focos(ctx, XJ.map((x, j) => [x, -120, 1250, 40, j === a ? 420 : 360, j === a ? 1.15 : 0.8]), focoA);
      jurado.forEach((A, j) => persona(ctx, A.P, A.pose(tp), { x: XJ[j], y: CUELLO_J, s: SJ, partes: 'cuerpo' }));
      mesaJurado(ctx, { x0: 30, x1: 1050, y: MESA_Y, alto: 300 });
      papeles(ctx, XJ[0] + 10, MESA_Y - 22, { w: 120 });
      if (a !== 1) papeles(ctx, XJ[1], MESA_Y - 22, { w: 120, tapa: true, rot: 0.04 });
      papeles(ctx, XJ[2] - 10, MESA_Y - 22, { w: 120, rot: 0.08 });
      vaso(ctx, 360, MESA_Y - 14);
      vaso(ctx, 712, MESA_Y - 14);
      microfono(ctx, 430, MESA_Y - 20, { lado: 1, encendido: mic === 1 || mic === 0 });
      microfono(ctx, 960, MESA_Y - 20, { lado: -1, encendido: mic === 2 });
      documento(ctx, XJ[a] + (a === 1 ? 0 : 20), MESA_Y - 6, 250, sstep((tp - tA - 0.3) / 0.35));
      jurado.forEach((A, j) => persona(ctx, A.P, A.pose(tp), { x: XJ[j], y: CUELLO_J, s: SJ, partes: 'brazos' }));
      PLACAS.forEach((pl, j) => placaNombre(ctx, XJ[j], MESA_Y + 54, pl));
      if (pintar) pintar('pregunta');
      if (tesistaEspalda) persona(ctx, tesista.P, tesista.pose(tp), { x: 290, y: 1730, s: 1.75, vista: 'espalda' });
    }
    function frenteTesista(ctx, t, { pintar, tp = t, calido = 0, xT = 540, yT = 1330, sT = 1.5, sA = 1.05, rojo = 0 } = {}) {
      paredSala(ctx, { y1: 1560, letrero: null, t: tp });
      piso(ctx, { y0: 1560 });
      focos(ctx, [[xT, -120, 1560, 60, 760, 1.2]]);
      if (calido > 0) halo(ctx, xT, yT - 120 * sT, 700, '242,201,106', 0.26 * calido);
      if (rojo > 0) halo(ctx, xT, yT - 120 * sT, 760, '255,60,50', 0.2 * rojo);
      if (pintar) pintar('pregunta');
      persona(ctx, tesista.P, tesista.pose(tp), { x: xT, y: yT, s: sT });
      atril(ctx, xT, yT + 205 * sT, { s: sA });
    }

    // ---------------------------------------------------------------- listas de la ficha
    function dibujarLista3(ctx, t, lista, Rb) {
      for (const e of lista || []) {
        const t0 = Rb(e.en);
        const k = t < t0 ? 0 : D.golpeEntrada(t, t0, e.dur ?? 0.22) * (e.sale != null ? 1 - sstep((t - Rb(e.sale)) / 0.25) : 1);
        if (k <= 0.01) continue;
        if (e.tipo === 'tarjeta') {
          const tach = e.tachar != null ? clamp((t - Rb(e.tachar)) / 0.3) : 0;
          const br = e.brillo != null ? Math.max(0, 1 - Math.abs(t - Rb(e.brillo) - 0.4) / 0.6) : 0;
          D.tarjeta(ctx, e.x, e.y, e.w, e.h, e.texto, k, { estilo: e.estilo, icono: e.icono, tam: e.tam, tachada: tach, brillo: br });
          if (e.visto != null) D.iconoVisto(ctx, e.x + e.w / 2 - 6, e.y - e.h / 2 + 6, 30, D.golpeEntrada(t, Rb(e.visto), 0.16));
          if (e.cruz != null) D.iconoCruz(ctx, e.x + e.w / 2 - 6, e.y - e.h / 2 + 6, 30, D.golpeEntrada(t, Rb(e.cruz), 0.16));
        } else if (e.tipo === 'flecha') {
          D.flechaGruesa(ctx, e.de[0], e.de[1], e.a[0], e.a[1], clamp((t - t0) / 0.35), { color: e.color, ancho: e.ancho ?? 12 });
        } else if (e.tipo === 'distinto') {
          D.distinto(ctx, e.x, e.y, k, { tam: e.tam ?? 90 });
        } else if (e.tipo === 'visto') {
          D.iconoVisto(ctx, e.x, e.y, e.r ?? 34, k);
        } else if (e.tipo === 'cruz') {
          D.iconoCruz(ctx, e.x, e.y, e.r ?? 34, k);
        } else if (e.tipo === 'texto') {
          D.textoMeme(ctx, e.texto, e.x, e.y, { tam: e.tam ?? 50, color: e.color ?? '#FFFFFF', k, grosor: e.grosor ?? 12, fondo: e.fondo ?? null, fuente: e.fuente ?? 'M900' });
        } else if (e.tipo === 'ilustracion') {
          ILUSTRACIONES[e.dibujo](ctx, t, k, e, Rb);
        } else if (e.tipo === 'documentos') {
          // varias hojas que caen en abanico (evidencias)
          (e.titulos || []).forEach((tt, i) => {
            const ki = D.golpeEntrada(t, t0 + i * 0.18, 0.2);
            if (ki <= 0.01) return;
            ctx.save();
            ctx.translate(e.x + (i - (e.titulos.length - 1) / 2) * (e.dx ?? 150), e.y + (1 - ki) * -60);
            ctx.rotate((i - (e.titulos.length - 1) / 2) * 0.12);
            ctx.globalAlpha *= clamp(ki * 1.3);
            ctx.shadowColor = 'rgba(0,6,20,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
            rr(ctx, -80, -100, 160, 200, 10);
            ctx.fillStyle = '#FBF7EE'; ctx.fill();
            ctx.shadowColor = 'transparent';
            ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,46,89,0.35)'; ctx.stroke();
            ctx.fillStyle = P.navy; ctx.font = '22px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(tt, 0, -66);
            ctx.fillStyle = 'rgba(11,46,89,0.25)';
            for (let l = 0; l < 6; l++) ctx.fillRect(-56, -36 + l * 22, l === 5 ? 60 : 112, 7);
            ctx.restore();
          });
        }
      }
    }

    // ---------------------------------------------------------------- tomas
    const cam = (x, y, z, extra = {}) => ({ x, y, z, ...extra });
    const k01 = (t, t0, t1) => D.eio((t - t0) / Math.max(0.3, t1 - t0));
    const B1 = R('s3_alto'), B4 = R('s4_respuesta'), B5 = R('s5_leccion');
    const tFz = tFreeze;     // instante congelado
    const rev = (t) => lerp(tFreeze - 0.04, tPanic + 0.25, D.eio(clamp((t - tRew0) / (tRew1 - tRew0))));
    const yCaraT = 1330 - 177 * 1.5;   // centro de la cara del tesista (de frente, cuello en 1330, escala 1,5)
    /** Piezas 3D de una escena (objeto o lista): { id, rect, en, sale?, cierra? (candado), enciende? (bombilla), crece? }. */
    function piezasDe(lista, t, Rb, tSale, base = {}) {
      return [].concat(lista || []).map((pz) => {
        const p = { ...base, k: D.ventana(t, Rb(pz.en ?? 'ini'), pz.sale != null ? Rb(pz.sale) : tSale, 0.25, 0.2) };
        if (pz.cierra != null) p.cierra = clamp((t - Rb(pz.cierra)) / 0.35);
        if (pz.enciende != null) p.on = clamp((t - Rb(pz.enciende)) / 0.3);
        if (pz.crece != null) p.crece = sstep((t - Rb(pz.crece)) / 0.6);
        if (pz.roja === false) p.roja = 0;
        return p.k > 0.003 ? { id: pz.id, rect: pz.rect, p } : null;
      }).filter(Boolean);
    }
    const tomas = [
      { id: 'A', desde: 0, entrada: 'corte',
        camara: (t) => {
          const z = lerp(2.1, 2.32, k01(t, tA, tZ[0])) * D.zoomGolpes(t, [[tZ[0], 0.16], [tZ[1], 0.22]]);
          const y = lerp(985, 935, clamp((z - 2.1) / 1.2));
          const sh = D.sumarTemblores(D.temblor(t, tZ[0], 0.22, 7, 1), D.temblor(t, tZ[1], 0.28, 10, 2));
          return cam(XJ[a] + (a === 1 ? 0 : a === 0 ? 30 : -30), y, z, sh);
        },
        dibujar: (ctx, t) => salaJurado(ctx, t, { tesistaEspalda: false, letrero: false, mic: a }),
        sobre: (ctx, t, c) => {
          if (V.destello) {      // brillo en los lentes al levantar la mirada
            const [x, y] = [540 + (V.destello[0] - c.x) * c.z + (c.sx || 0), 960 + (V.destello[1] - c.y) * c.z + (c.sy || 0)];
            D.destelloLentes(ctx, x, y, t, tA + V.destello[2], { tam: 30 * c.z });
          }
          D.vinetaColor(ctx, 0.5 * sstep((t - tZ[0]) / 0.3), '160,16,16');
          D.lineasVelocidad(ctx, { cx: 540, cy: 760, k: D.ventana(t, tZ[1], tPanic - 0.05, 0.05, 0.08), a: 0.4, semilla: 5 });
          // 0 · apertura (gancho de los primeros segundos): la cinta «¡ATENCIÓN!» / «¡CUIDADO!» de los videos 1 y 2 o el
          //     estilo de la ficha (V.intro: letrero, ventanas de error, noticiero, sello, bomba, ratonera, concurso…)
          if (a0 && t < finApertura({ t1: tAl1 })) apertura(ctx, t, introDe(V, a0, tAl1));
        } },
      { id: 'B', desde: tPanic, entrada: 'corte',
        camara: (t) => {
          const kr = k01(t, t2 - 0.25, t2 + 0.45);
          const z = lerp(1.8, 1.36, kr) * D.zoomPunch(t, tPanic, 0.16, 0.6) * D.zoomPunch(t, tBuzz, 0.08, 0.45);
          const y = lerp(yCaraT - 20, yCaraT + 150, kr);
          const sh = D.sumarTemblores(D.temblor(t, tPanic, 0.42, 18, 3), D.temblor(t, tBuzz, 0.32, 13, 4));
          return cam(540, y, z, sh);
        },
        dibujar: (ctx, t, c, pintar) => frenteTesista(ctx, t, { pintar, rojo: 0.6 * D.ventana(t, tPanic, t2 + 0.3, 0.1, 0.4) }),
        piezas: (t) => [t > tPanic + 0.05 && t < t2 + 0.2 ? { id: 'pregunta', rect: [668, 838, 128, 154], p: { k: D.ventana(t, tPanic + 0.08, t2 - 0.05, 0.16, 0.2), giro: 0.2 * Math.sin((t - tPanic) * 2.2) } } : null].filter(Boolean),
        sobre: (ctx, t) => {
          D.flash(ctx, 0.4 * D.pulso(t, tPanic, 0.1));
          D.lineasVelocidad(ctx, { cx: 540, cy: 860, k: D.ventana(t, tPanic, tPanic + 0.7, 0.04, 0.25), a: 0.5, semilla: 9, r0: 470 });
          D.vinetaColor(ctx, 0.6 * D.ventana(t, tPanic, t2 + 0.35, 0.06, 0.5));
          D.signos(ctx, 250, 760, t, tPanic + 0.08, { tOut: t2 - 0.08 });
          (Array.isArray(V.panico) ? V.panico : V.panico ? [V.panico] : []).forEach((l, i, arr) => {
            // maxW 860: queda dentro de la franja segura (no lo tapan los botones laterales de TikTok / Reels)
            D.textoMeme(ctx, l, 540, 1500 + (i - (arr.length - 1) / 2) * 96, { tam: i === 0 ? 76 : 62, maxW: 860, k: D.golpeEntrada(t, tPanic + 0.2 + i * 0.12, 0.14),
              alpha: 1 - sstep((t - (t2 + 0.25)) / 0.25), color: '#FFE45C', rot: -0.03 });
          });
        } },
      { id: 'D', desde: tBuzz, entrada: 'corte',
        camara: (t) => cam(540, 1080, 1.4 * D.zoomPunch(t, tBuzz, 0.07, 0.4), D.temblor(t, tBuzz, 0.3, 12, 5)),
        dibujar: (ctx, t) => salaJurado(ctx, t, { tesistaEspalda: false, letrero: false }),
        sobre: (ctx, t) => {
          D.flash(ctx, 0.32 * D.pulso(t, tBuzz, 0.16), '255,40,30');
          D.vinetaColor(ctx, 0.5 * D.pulso(t, tBuzz, 0.7));
          D.sello(ctx, 'ASÍ NO', 540, 1330, t, tBuzz + 0.02, { tipo: 'no', sub: V.sub, tOut: tFreeze + 0.02, tam: 112 });
          if (V.grillos) D.grillos(ctx, t, tBuzz + 0.42, tFreeze + 0.05, { y: 440 });
        } },
      { id: 'E', desde: tFreeze, entrada: 'corte',
        camara: (t) => cam(540, 1000, lerp(1.0, 1.06, k01(t, tFreeze, tRew0))),
        dibujar: (ctx, t) => {
          salaJurado(ctx, t, { tp: tFz, letrero: false });
          D.congelar(ctx, sstep((t - tFreeze) / 0.22));
        },
        piezas: (t) => piezasDe(V.piezaAlto, t, B1, tRew0, { luz: 0.6, roja: 1 }),
        sobre: (ctx, t) => {
          // onda de «tiempo detenido»
          const u = (t - tFreeze) / 0.42;
          if (u > 0 && u < 1) {
            ctx.save();
            ctx.globalAlpha = 0.9 * (1 - u);
            ctx.lineWidth = 26 * (1 - u) + 4; ctx.strokeStyle = '#CFE3FF';
            ctx.beginPath(); ctx.arc(540, 960, 80 + 1300 * D.eo(u), 0, TAU); ctx.stroke();
            ctx.restore();
          }
          D.flash(ctx, 0.35 * D.pulso(t, tFreeze, 0.12), '210,230,255');
          D.chipEstado(ctx, 'PAUSA', D.ventana(t, tFreeze + 0.05, tRew0, 0.15, 0.15));
          const tAlto1 = B1(V.alto[0].en) - 0.12;
          D.cartelAlto(ctx, 540, 860, D.golpeEntrada(t, tFreeze + 0.08, 0.16) * (1 - sstep((t - tAlto1) / 0.2)), { r: 118 });
          dibujarLista3(ctx, t, V.alto, B1);
        } },
      { id: 'F', desde: tRew0, entrada: 'corte',
        camara: (t) => { const tp = rev(t); const j = rodaje.tomaEn(tp); return tomas[j].camara(tp); },
        dibujar: (ctx, t, c, pintar) => { const tp = rev(t); const j = rodaje.tomaEn(tp); tomas[j].dibujar(ctx, tp, c, pintar); },
        piezas: (t) => { const tp = rev(t); const j = rodaje.tomaEn(tp); return tomas[j].piezas ? tomas[j].piezas(tp) : []; },
        sobre: (ctx, t) => {
          const tp = rev(t); const j = rodaje.tomaEn(tp);
          if (tomas[j].sobre) tomas[j].sobre(ctx, tp);
          const k = D.ventana(t, tRew0, tRew1, 0.06, 0.08);
          D.vhs(ctx, t, k);
          D.chipEstado(ctx, 'REBOBINANDO', k, { icono: 'rebobinar' });
        } },
      { id: 'G', desde: tRew1, entrada: 'corte',
        camara: (t) => cam(540, 960, lerp(1.0, 1.04, k01(t, tRew1, tAprueba))),
        piezas: (t) => piezasDe(V.piezaG, t, B4, tAprueba, { luz: 0.5 }),
        dibujar: (ctx, t, c, pintar) => frenteTesista(ctx, t, { pintar, calido: sstep((t - tRew1) / 0.6), xT: 430, yT: V.yTesistaG ?? 1440, sT: 1.3, sA: 0.92 }),
        sobre: (ctx, t) => {
          D.flash(ctx, 0.3 * D.pulso(t, tRew1, 0.16), '255,240,200');
          D.chipEstado(ctx, 'ASÍ SÍ SE RESPONDE', D.ventana(t, tRew1 + 0.05, B4(V.respuesta[0].en) + 1.2, 0.15, 0.25), { icono: 'pausa', fondo: 'rgba(14,92,58,0.92)' });
          dibujarLista3(ctx, t, V.respuesta, B4);
          const kd = D.ventana(t, B4(V.respuesta[0].en) + 0.3, tAprueba + 0.2, 0.3, 0.2);
          if (kd > 0.01) D.textoMeme(ctx, 'Respuesta orientativa: adáptala a tu investigación real.', 540, V.yAviso ?? 1150, { tam: 28, alpha: kd, grosor: 0, color: 'rgba(225,236,255,0.92)', fuente: 'M600', fondo: 'rgba(3,14,34,0.62)', padX: 22, padY: 10, radio: 22, ls: 0 });
        } },
      { id: 'H', desde: tAprueba, entrada: 'corte',
        camara: (t) => cam(XJ[a] + (a === 1 ? 0 : a === 0 ? 150 : -150), 1290, lerp(1.55, 1.62, k01(t, tAprueba, tLec)) * D.zoomPunch(t, tAprueba + 0.05, 0.05, 0.4)),
        dibujar: (ctx, t) => salaJurado(ctx, t, { tesistaEspalda: false, letrero: false }),
        sobre: (ctx, t) => {
          D.sello(ctx, 'ASÍ SÍ', 540, 700, t, tAprueba + 0.06, { tipo: 'si', rot: 0.06, tam: 104, tOut: tLec + 0.25 });
          brillitos(ctx, 540, 700, t, tAprueba + 0.12, { n: 6, r: 260, d: 1.0, tam: 15, a: 0.9 });
        } },
      { id: 'I', desde: tLec, entrada: 'barrido',
        camara: () => cam(540, 960, 1.0),
        dibujar: (ctx, t) => {
          salaJurado(ctx, t, { letrero: false });
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(3,14,34,0.62)'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
        },
        sobre: (ctx, t) => {
          D.panelDosFilas(ctx, t, {
            filas: V.leccion.map((f) => ({ ...f, t0: B5(f.en) })),
            y: 640, hFila: 286, buhoFn: buhoPanel, kPanel: sstep((t - tLec - 0.1) / 0.3), tOut: tCta - 0.1,
          });
        } },
      { id: 'J', desde: tCta, entrada: 'barrido',
        camara: (t) => cam(540, 1060, lerp(1.12, 1.2, k01(t, tCta, tFin + 1))),
        dibujar: (ctx, t) => salaJurado(ctx, t, { tesistaEspalda: false, letrero: true }),
        sobre: (ctx, t) => {
          if (V.ctaIcono === 'comentario') D.burbujaComentario(ctx, 900, 700, D.golpeEntrada(t, tCta + 0.35, 0.18) * (1 - sstep((t - tFin) / 0.2)), { r: 76 });
          if (V.ctaIcono === 'guardar') D.marcador(ctx, 905, 700, D.golpeEntrada(t, tCta + 0.2, 0.18) * (1 - sstep((t - tFin) / 0.2)));
        } },
    ];
    const rodaje = crearRodaje(tomas, { calma: true });

    // ---------------------------------------------------------------- búho
    function buhoPanel(ctx, cx, pie, w, expr, t, lado, k) {
      // el búho del panel de dos filas: cara fija, se inclina hacia afuera en la fila del «no»
      if (k <= 0.01) return;
      ctx.save();
      ctx.translate(cx, pie);
      ctx.rotate(lado < 0 ? -0.1 : 0.05);
      drawBuho(ctx, { x: 0, y: 0, w: w * 0.92, t, keys: [[-1, expr]], voice: null, enter: clamp(k), glow: 0, shadow: 0 });
      ctx.restore();
    }
    const fuera = { toma: 'E', x: 1500, pie: 1700, h: 400 };
    const ruta = rutaBuho([
      [0, fuera],
      [tFreeze - 0.1, { toma: 'E', x: 790, pie: 1700, h: 400 }],
      [tRew0, { esquina: 'RD' }],
      [tFin + 0.15, { esquina: 'RC' }],
    ], { esquinas: ESQUINA_PNG });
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
      confeti(ctx, t, tFin + 0.4, { n: 22, d: 3.2, semilla: 31 + V.num, a: 0.85 });
    }
    return { rodaje, estado3d, buho, saltosBuho: ruta.saltos, tomas, sobre, encima, calma: true };
  };
}

// ==================================================================== proyecto
/** Objeto G de jurado2Storyboard (capa de textos, búho, música y efectos) para un video del Nivel 3. */
export function crearProyecto3(V, tl) {
  const T = tiempos3(V, tl);
  const n2 = String(V.num).padStart(2, '0');
  const { R, a0, tA, tAl1, p1, r2, a3, c4, l5, k6, tZ, tPanic, tBuzz, tReac, tReac2, tFreeze, tRew0, tRew1, tAprueba, tLec, tCta, tFin } = T;
  const quien = { secretaria: 'SECRETARIA DEL JURADO', presidente: 'PRESIDENTE DEL JURADO', vocal: 'VOCAL DEL JURADO' }[V.quien];
  return {
    salida: `group-cea_jurado3-${n2}_${V.slug}`,
    modulo: `/src/tres/jurado3/v${n2}.js`,
    nivel: 'NIVEL 3',
    vozBuho: 'buho',
    escenas: crearEscenas3(V, T),
    preguntas: [],
    sinSubtitulo: ['s0_alerta'],          // la alerta va en grande, en la cinta
    etiquetas: () => [
      { texto: quien, tIn: tA + 0.15, tOut: p1.speechEnd + 0.3, icono: 'mic', borde: '#FF6A5A' },
      { texto: 'TESISTA', tIn: r2.speechStart - 0.2, tOut: r2.speechEnd + 0.25, icono: 'birrete' },
      { texto: 'BÚHO CEA', tIn: a3.speechStart - 0.1, tOut: a3.speechEnd + 0.15, icono: 'buho' },
      { texto: 'TESISTA', tIn: c4.speechStart - 0.1, tOut: c4.speechEnd + 0.2, icono: 'birrete' },
      { texto: 'BÚHO CEA', tIn: l5.speechStart - 0.1, tOut: tFin, icono: 'buho' },
    ],
    claves: V.claves,
    tFin: () => tFin,
    tCea: () => tFin + (V.tSello ?? 1.25),
    lemaMaxW: 840,                        // el lema pasa a dos líneas antes de tocar los bordes de la tarjeta
    lema: (m) => V.lema.map(([w, txt, oro]) => ({ t: m('s6_cta', w), txt, oro: !!oro })),
    marcasMusica: () => ({
      inicio: tA,                          // el suspenso empieza con la pregunta (en la alerta: sirena y voz)
      dun: [tZ[0], tZ[1], tPanic], panico: tPanic, habla2: r2.speechStart, buzz: tBuzz, reac: tReac,
      freeze: tFreeze, rew: [tRew0, tRew1], resp: tRew1, aprueba: tAprueba, lec: tLec, cta: tCta,
    }),
    buho: () => ({
      claves: [
        [0, 'sorprendido'], [tFreeze - 0.1, 'serio'], [R('s3_alto')(V.caraAlto?.[0] ?? 'ini+1.2'), V.caraAlto?.[1] ?? 'preocupado'],
        [R('s3_alto')(V.caraIdea ?? 'fin-1.5'), 'idea'],
        [tRew0, 'guino'], [c4.speechStart + 0.2, 'confiado'], [tAprueba, 'emocionado'],
        [tLec + 0.05, 'serio'], [R('s5_leccion')(V.leccion[1].en) - 0.05, 'confiado'],
        [tCta + 0.05, 'curioso'], [tFin + 0.3, 'feliz'], [tFin + 0.55, 'birrete'],
      ].sort((x, y) => x[0] - y[0]),
      gestos: [
        [tFreeze + 0.5, tFreeze + 1.3, 'alas'],
        [c4.speechStart + 0.6, c4.speechStart + 1.6, 'senalaI'],
        [tAprueba, tAprueba + 0.7, 'alas'],
        [tLec + 0.3, tLec + 1.3, 'senalaI'],
        [tFin + 0.55, 999, 'birrete'],
      ],
    }),
    sfx: () => {
      const B4 = R('s4_respuesta');
      const base = [
        ...(a0 ? sfxApertura(introDe(V, a0, tAl1).estilo, { t1: tAl1, tGolpe: a0.speechStart, tVoz1: a0.speechEnd }) : []),
        ...(V.destello ? [{ type: 'shimmer', t: tA + V.destello[2] - 0.04, gain: 0.3, pan: 0.15 }] : []),
        { type: 'swipe', t: tZ[0] - 0.06, gain: 0.3 },
        { type: 'swipe', t: tZ[1] - 0.06, gain: 0.34 },
        { type: 'boom', t: tPanic - 0.02, gain: 0.62 },
        { type: 'heartbeat', t: tPanic + 0.32, gain: 0.5, n: 2 },
        { type: 'buzzer', t: tBuzz, gain: 0.52 },
        { type: 'impact', t: tBuzz + 0.02, gain: 0.32 },
        { type: 'freeze', t: tFreeze - 0.3, gain: 0.5 },
        { type: 'whistle', t: tFreeze + 0.06, gain: 0.36 },
        { type: 'rewind', t: tRew0, gain: 0.5, dur: tRew1 - tRew0 },
        { type: 'shimmer', t: tRew1 + 0.02, gain: 0.3 },
        { type: 'ding', t: tAprueba + 0.06, gain: 0.5 },
        { type: 'success_small', t: tAprueba + 0.12, gain: 0.22 },
        { type: 'whoosh', t: tLec - 0.4, dur: 0.75, gain: 0.18 },
        { type: 'error', t: R('s5_leccion')(V.leccion[0].en), gain: 0.36 },
        { type: 'success_small', t: R('s5_leccion')(V.leccion[1].en), gain: 0.26 },
        { type: 'whoosh', t: tCta - 0.4, dur: 0.75, gain: 0.16 },
        { type: 'pop', t: tCta + 0.35, gain: 0.22 },
        { type: 'swoosh_up', t: tFin - 0.05, gain: 0.3 },
        { type: 'logo', t: tFin + 0.25, gain: 0.5 },
      ];
      if (V.grillos) base.push({ type: 'crickets', t: tBuzz + 0.4, gain: 0.5, dur: Math.max(0.9, tFreeze - tBuzz - 0.1) });
      if (V.rayon) base.push({ type: 'scratch', t: tBuzz - 0.06, gain: 0.4 });
      // un «pop» suave por tarjeta (pocas)
      for (const e of V.alto) if (e.tipo === 'tarjeta') base.push({ type: 'pop', t: R('s3_alto')(e.en), gain: 0.16 });
      for (const e of V.respuesta) if (e.tipo === 'tarjeta') base.push({ type: 'pop', t: B4(e.en), gain: 0.16 });
      return base.sort((x, y) => x.t - y.t);
    },
  };
}
