// GROUP CEA · «Notificaciones del Portal» para clientes y asesores — vertical 9:16, ≈ 45 s, solo voz. Pantallas REALES
// del portal V0.28 (assets/portal/tut_n_*) y las de Android dibujadas por código (android.mjs):
//  0) Gancho: pantalla de bloqueo con avisos de mensaje, avance y pago.
//  1) Actívalas: en la app se vinculan solas («Este dispositivo está vinculado»); en el navegador, «Activar» en el
//     aviso «Entérate al instante» (permiso de Chrome) o en Mi Cuenta → «Activadas en este dispositivo».
//  2) Cliente: mensaje del asesor, avance publicado y pago registrado.
//  3) Asesor: mensaje o comentario de su tesista (al asesor no le llega nada de pagos: indicación del cliente).
//  4) Ábrelas: tocar la notificación abre el chat justo en ese mensaje.
//  5) Pruébalas: «Enviar prueba» → aviso de prueba; si están bloqueadas, cómo volver a permitirlas (texto real).
//  Cierre: «¿Tienes dudas?» + WhatsApp + portal.grupoceaperu.com · «Expertos en tu crecimiento profesional.»
import { clamp, E, prog } from '../core.mjs';
import { buildSubs } from './explica.mjs';
import { cargarTutorial, crearMotor, fondo, barraSuperior, subtitulos, barridoEscena, cierreTutorial, sceneTitle } from './tutorial.mjs';
import * as AN from './android.mjs';
import { capasAndroid } from './app-portal.mjs';

const PASOS = ['Actívalas', 'Si eres cliente', 'Si eres asesor', 'Ábrelas', 'Pruébalas'];
const N = {
  mensaje: { titulo: 'Nuevo mensaje de tu asesor', cuerpo: 'Mg. Carlos Medina: Claro: el jueves a las 7:00 p. m. por videollamada. Te envío el enlace por aquí.' },
  avance: { titulo: 'Nuevo avance publicado', cuerpo: 'Tu asesor publicó «Capítulo III · Metodología» en tu portal.' },
  pago: { titulo: 'Pago registrado', cuerpo: 'Registramos el pago de tu cuota 3 de 5. ¡Gracias!' },
  tesista: { titulo: 'Nuevo mensaje de Valeria Rojas', cuerpo: 'Entendido. ¿Podemos revisarlo juntos el jueves?' },
  comentario: { titulo: 'Nuevo comentario de Valeria Rojas', cuerpo: '¿Incluyo el cálculo del tamaño de la muestra en los anexos?' },
  prueba: { titulo: 'Portal CEA', cuerpo: 'Tienes una novedad en tu portal.' },     // textos por defecto del service worker
};

export async function storyboardNotificaciones(tl, L, { output }) {
  await cargarTutorial('n', L);
  await AN.cargarAndroid();
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S = ['s1_gancho', 's2_activar', 's3_cliente', 's4_asesor', 's5_abrir', 's6_prueba', 's7_cierre'].map(seg);
  const M = S.map((s) => s.marks);
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: 30 });

  // ------------------------------------------------------------ tiempos (marcas de cada palabra)
  const T = {};
  T.dev = 0.15;                                               // el celular entra de inmediato, bloqueado
  T.nav = [S[1].speechStart - 0.35, S[2].speechStart - 0.3, S[3].speechStart - 0.3, S[4].speechStart - 0.3, S[5].speechStart - 0.3];
  T.fin = S[6].speechStart - 0.45;
  T.n1 = M[0].mensajes; T.n2 = M[0].avances; T.n3 = M[0].pagos;
  // 1 · actívalas
  T.web = M[1].en_2 - 0.2;
  T.activar = M[1].activar - 0.02;
  T.permisoWeb = T.activar + 0.2;
  T.cuenta = M[1].mi - 0.2;
  T.permitir = Math.min(T.permisoWeb + 0.7, T.cuenta - 0.3);
  // 2 · cliente · 3 · asesor
  T.cliente = T.nav[1];
  T.asesor = T.nav[2];
  T.cortinaC = Math.max(T.cliente + 0.25, M[2].avisamos - 0.25);   // la cortina baja con «te avisamos…»
  T.cortinaA = Math.max(T.asesor + 0.25, M[3].avisamos - 0.25);
  // 4 · ábrelas
  T.bloqueo = T.nav[3];
  T.tocarNotif = M[4].toca + 0.05;
  T.chat = T.tocarNotif + 0.4;                               // el chat se abre apenas se toca el aviso
  // 5 · pruébalas
  T.prueba = T.nav[4];
  T.pruebaToque = Math.max(M[5].enviar - 0.05, T.prueba + 0.35);
  T.pruebaOk = T.pruebaToque + 0.25;
  T.notifPrueba = T.pruebaOk + 0.3;
  T.bloqueado = M[5].bloqueaste - 0.2;
  // música (build_music_cea, versión suave): la pregunta en menor, «Entérate al instante» ilumina
  T.soft = 1;
  T.morph = M[0].enterate - 0.1;
  T.step1 = T.nav[0];
  T.end = T.fin;
  T.build = T.end - 2.6;
  T.brk = 1.2;
  T.recuerda = T.build - 2.4;
  T.final = END - 1.35;
  T.fills = T.nav.slice(1).filter((x) => x < T.recuerda - 0.3);

  // ------------------------------------------------------------ acciones sobre las pantallas reales
  const A = [];
  const add = (...xs) => A.push(...xs);
  const CHIP_Y = 1486;
  add({ t: 0, ir: 'apk_cuenta' });                            // (tapada por la pantalla de bloqueo hasta el paso 1)
  add({ t: M[1].activan - 0.1, foco: 'estado', hasta: T.web - 0.1, pad: 8 });
  add({ t: T.web, ir: 'aviso', modo: 'velo' });
  add({ t: M[1].navegador - 0.05, foco: 'aviso', hasta: T.activar - 0.05 });
  add({ t: T.activar, clic: 'activar' });
  add({ t: T.cuenta, ir: 'cuenta_on', modo: 'velo' });
  add({ t: T.cuenta + 0.3, foco: 'tarjeta', hasta: T.nav[1] - 0.2 });
  add({ t: T.cliente, ir: 'apk_inicio', modo: 'velo' });
  add({ t: T.asesor, ir: 'asesor_proyectos', modo: 'velo' });
  add({ t: T.chat, ir: 'mensajes', modo: 'velo' });
  add({ t: M[4].justo - 0.1, foco: 'ultimo', hasta: T.nav[4] - 0.2 });
  add({ t: T.prueba, ir: 'cuenta_on', modo: 'velo' });
  add({ t: T.pruebaToque, clic: 'prueba' });
  add({ t: T.pruebaOk, ir: 'cuenta_prueba', modo: 'fundido' });
  add({ t: T.pruebaOk + 0.2, foco: 'mensaje', hasta: T.bloqueado - 0.1 });
  add({ t: T.bloqueado, ir: 'cuenta_bloqueado', modo: 'velo' });
  add({ t: M[5].bloqueaste + 0.1, foco: 'ayuda', hasta: T.fin - 0.2 });
  // etiquetas
  add({ t: M[0].notificaciones - 0.1, chip: 'Para clientes y asesores', icono: 'people', dorado: true, lado: 'centro', y: CHIP_Y, hasta: T.nav[0] - 0.2 });
  add({ t: M[1].app - 0.05, chip: 'En la app: se activan solas', icono: 'celular', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.web - 0.1 });
  add({ t: M[1].navegador - 0.05, chip: 'En el navegador: Activar', icono: 'bell', lado: 'izq', y: CHIP_Y, hasta: T.cuenta - 0.1 });
  add({ t: M[1].mi - 0.05, chip: 'Mi Cuenta › Notificaciones', icono: 'bell', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.nav[1] - 0.2 });
  add({ t: M[2].cliente - 0.1, chip: 'Si eres cliente', icono: 'cap', dorado: true, lado: 'izq', y: CHIP_Y, hasta: T.nav[2] - 0.2 });
  add({ t: M[3].asesor - 0.1, chip: 'Si eres asesor', icono: 'briefcase', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.nav[3] - 0.2 });
  add({ t: M[4].abre - 0.1, chip: 'Se abre en esa novedad', icono: 'bubble', lado: 'izq', y: CHIP_Y, hasta: T.nav[4] - 0.2 });
  add({ t: T.pruebaToque + 0.1, chip: 'Enviar prueba', icono: 'bell', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.bloqueado - 0.1 });
  add({ t: M[5].permitirlas - 0.1, chip: 'Ajustes › Aplicaciones › GROUP CEA', icono: 'shield', lado: 'centro', y: CHIP_Y, hasta: T.fin - 0.2 });
  const motor = crearMotor(L, 'n', A);

  // ------------------------------------------------------------ pantallas de Android (encima o en lugar de las reales)
  const k = (t, t0, d = 0.35) => clamp((t - t0 + 0.05) / d);
  const capas = capasAndroid([
    { t0: 0, t1: T.nav[0] + 0.3, sale: 0.3, estado: 'transparente', dibujo: (c, g, t) => AN.bloqueo(c, g, { t, notifs: [{ ...N.mensaje, k: k(t, T.n1) }, { ...N.avance, k: k(t, T.n2) }, { ...N.pago, k: k(t, T.n3) }] }) },
    { t0: T.permisoWeb, t1: T.permitir + 0.45, opaco: false, entra: 0, sale: 0.2, dibujo: (c, g, t) => AN.permisoWeb(c, g, { t, k: clamp((t - T.permisoWeb) / 0.3) * (1 - clamp((t - T.permitir - 0.15) / 0.25)), toque: T.permitir }) },
    { t0: T.cortinaC, t1: T.asesor + 0.05, opaco: false, entra: 0, sale: 0.2, dibujo: (c, g, t) => AN.cortina(c, g, { t, p: clamp((t - T.cortinaC) / 0.45), alto: 590, notifs: [{ ...N.mensaje, k: k(t, M[2].escribe) }, { ...N.avance, k: k(t, M[2].avance) }, { ...N.pago, k: k(t, M[2].pago) }] }) },
    { t0: T.cortinaA, t1: T.bloqueo + 0.05, opaco: false, entra: 0, sale: 0.2, dibujo: (c, g, t) => AN.cortina(c, g, { t, p: clamp((t - T.cortinaA) / 0.45), alto: 470, notifs: [{ ...N.tesista, k: k(t, M[3].escribe) }, { ...N.comentario, k: k(t, M[3].comentario) }] }) },
    { t0: T.bloqueo, t1: T.chat + 0.35, entra: 0.25, sale: 0.35, estado: 'transparente', dibujo: (c, g, t) => { AN.bloqueo(c, g, { t, notifs: [{ ...N.mensaje, k: clamp((t - T.bloqueo - 0.1) / 0.35) }] }); AN.tocar(c, AN.zona(g), 195, 312, t, T.tocarNotif); } },
    { t0: T.notifPrueba, t1: T.bloqueado + 0.1, opaco: false, entra: 0, sale: 0, dibujo: (c, g, t) => AN.emergente(c, g, N.prueba, { k: clamp((t - T.notifPrueba) / 0.35), salir: clamp((t - T.bloqueado + 0.45) / 0.35) }) },
  ]);

  const pasoEn = (t) => { let i = -1; T.nav.forEach((tn, j) => { if (t >= tn - 0.05) i = j; }); return i; };

  let ctx = null;
  function renderFrame(c, t) {
    ctx = c;
    if (t < T.fin) {
      fondo(ctx, t, L, { fx: 0.55, fy: 0.5, zoom: 1.08 + 0.04 * prog(t, 0, T.fin), oscuro: 0.82 });
      const ent = E.outCubic(prog(t, T.dev, 0.8));
      if (ent > 0) motor.dibujar(ctx, t, { entrada: ent, pantalla: capas });
      const paso = pasoEn(t);
      if (paso < 0) sceneTitle(ctx, t, { kicker: 'TUTORIAL · PORTAL DEL CLIENTE', title: 'Notificaciones', tIn: 0.3, tOut: T.nav[0] - 0.3, y: 214, size: 60 });
      else {
        const tIn = T.nav[paso] + 0.05;
        const tOut = paso + 1 < T.nav.length ? T.nav[paso + 1] - 0.3 : T.fin - 0.3;
        sceneTitle(ctx, t, { kicker: `PASO ${paso + 1} DE ${PASOS.length}`, title: PASOS[paso], tIn, tOut, y: 214, size: 56 });
      }
    } else {
      fondo(ctx, t, L, { fx: 0.32, zoom: 1.12, oscuro: 0.84 });
      cierreTutorial(ctx, t, L, {
        tIn: T.fin + 0.05, portal: 'PORTAL DEL CLIENTE', pregunta: '¿Tienes dudas?', tWa: T.fin + 0.6, tWeb: T.fin + 0.95,
        lema: 'Expertos en tu crecimiento profesional.', tLema: M[6].expertos - 0.1,
      });
    }
    barridoEscena(ctx, t, T.fin, L);
    barraSuperior(ctx, t, L, { end: END, sello: 'TUTORIAL', alpha: clamp((t - 0.2) / 0.4) });
    subtitulos(ctx, t, SUBS, L);
  }

  // ------------------------------------------------------------ sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.12, 'swoosh_up', { gain: 0.36 });
  for (const tt of [T.n1, T.n2, T.n3]) cue(tt - 0.05, 'blip', { gain: 0.3, pitch: 1.15 });
  for (const a of motor.A) {
    if (a.clic != null) cue(a.t, 'tap', { gain: 0.32 });
    if (a.chip) cue(a.t + 0.02, 'pop', { gain: 0.22, pitch: 1.05, pan: a.lado === 'izq' ? -0.35 : a.lado === 'der' ? 0.35 : 0 });
  }
  cue(T.permitir, 'tap', { gain: 0.32 });
  cue(T.tocarNotif, 'tap', { gain: 0.32 });
  T.nav.forEach((tn) => cue(tn - 0.05, 'whoosh', { dur: 0.4, gain: 0.2 }));
  for (const tt of [M[2].escribe, M[2].avance, M[2].pago, M[3].escribe, M[3].comentario, T.notifPrueba]) cue(tt - 0.03, 'blip', { gain: 0.28, pitch: 1.2 });
  cue(T.cortinaC, 'swipe', { gain: 0.24 });
  cue(T.cortinaA, 'swipe', { gain: 0.24 });
  cue(T.fin - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 });
  cue(T.fin + 0.05, 'logo', { gain: 0.6 });
  cue(T.fin + 0.6, 'pop_big', { gain: 0.36 });
  cue(T.fin + 0.95, 'pop', { pitch: 1.25, gain: 0.32 });
  cue(M[6].expertos - 0.1, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output, width: L.W, height: L.H, crf: 21 };
}
