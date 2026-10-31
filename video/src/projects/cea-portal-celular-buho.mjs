// GROUP CEA · Portal del Cliente — opción 3: vista en el CELULAR con el búho (≈ 40 s).
// Mismo recorrido, locución y ritmo que la versión celular (cea-portal-celular): el portal real a pantalla completa
// en un celular grande y la laptop solo como opción secundaria. El búho de GROUP CEA presenta desde la esquina
// inferior izquierda: habla con la locución (pico sincronizado), se balancea muy suave y cambia de expresión de vez en
// cuando (cambio seco, sin fundido); en el cierre se pone el birrete y dice «¡Escríbenos!».
// Para dejarle sitio, el celular se corre un poco a la derecha y las etiquetas de la izquierda suben.
import { spring } from '../lib/core.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { PT } from '../lib/cea/portal.mjs';
import { storyboardCelular, LAYOUT_CELULAR } from './cea-portal-celular.mjs';

await loadBuho();

// búho: base en (x, y), ancho w — abajo a la izquierda, por encima de los subtítulos y delante del borde del celular
const OWL = { x: 165, y: 1615, w: 290 };

const LAYOUT = {
  ...LAYOUT_CELULAR,
  PH: { x: 595, y: 1005, w: 590 },
  lemaX: 680,
  chips: {
    ...LAYOUT_CELULAR.chips,
    // las etiquetas que caían en la esquina del búho
    paso: ['der', 1460],
    compu: ['izq', 750],
    avance: ['der', 1365],
    fecha2: ['izq', 1060],
  },
};

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S3 = seg('s3_chat'), S4 = seg('s4_ia'), S5 = seg('s5_todo'), S6 = seg('s6_cta');
  const M1 = seg('s1_gancho').marks, M2 = seg('s2_portal').marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);

  // expresiones: cambian de vez en cuando, en momentos clave de la locución
  const KEYS = [
    [-1, 'curioso'],                          // «Tu tesis avanza mejor…»
    [M1.contacto - 0.05, 'feliz'],            // «…en contacto con tu asesor»
    [M2.grupo - 0.05, 'confiado'],            // «Por eso, GROUP CEA creó el Portal del Cliente…»
    [M3.archivos - 0.05, 'guino'],            // «comparte tus archivos» (guiño breve)
    [M3.recibe - 0.05, 'feliz'],
    [S4.speechStart - 0.05, 'sorprendido'],   // «Sus asistentes de inteligencia artificial…»
    [M4.mejorar - 0.05, 'idea'],              // «…mejorar tu redacción…»
    [S5.speechStart - 0.05, 'confiado'],      // «Además, revisa tu avance…»
    [M5.todo - 0.05, 'emocionado'],           // «todo en un solo lugar»
    [S6.speechStart - 0.05, 'curioso'],       // «¿Aún no tienes acceso?»
    [M6.contrata - 0.05, 'feliz'],            // «Contrata tu asesoría…»
    [M6.grupo - 0.05, 'birrete'],             // «GROUP CEA: tu asesor, siempre cerca»
  ];
  const DESTELLOS = [M2.grupo, M4.mejorar + 0.3, M6.grupo];

  function capa(ctx, t, T) {
    drawBuho(ctx, { ...OWL, t, keys: KEYS, voice: VOICE, enter: spring(t - 0.15, 2.4, 0.6), glow: 0.7 });
    for (const tk of DESTELLOS) sparkBurst(ctx, t, tk, OWL.x, OWL.y - 170, { n: 9, dist: 210, color: PT.doradoSuave, seed: Math.round(tk * 10), size: 15, dur: 0.6 });
    owlBubble(ctx, t, T.escribe - 0.05, '¡Escríbenos!', { x: 470, y: 1470, w: 300, h: 96 });
  }

  const sb = storyboardCelular(tl, { layout: LAYOUT, capa, output: 'group-cea_portal-cliente_celular-buho_40s_9x16.mp4' });
  sb.cues.push({ t: 0.15, type: 'pop', gain: 0.28, pan: -0.5 });          // entra el búho
  sb.cues.push({ t: +(M6.grupo - 0.05).toFixed(3), type: 'pop', pitch: 1.2, gain: 0.26, pan: -0.5 });   // birrete
  sb.cues.sort((a, b) => a.t - b.t);
  return sb;
}
