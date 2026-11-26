// GROUP CEA · Tutorial del Portal del Asesor (vista del ASESOR), ≈ 56 s, con las pantallas reales del portal.
// Una sola locución y un solo guion visual para los dos formatos (ver src/lib/cea/tutorial.mjs):
//   horizontal 16:9 → laptop, cursor, cámara que se acerca y pasos a la izquierda   (cea-tutorial-asesor-h)
//   vertical 9:16   → celular, toques, menú ☰ y ampliaciones flotantes               (cea-tutorial-asesor-v)
//  0) Apertura: «TUTORIAL · Portal del Asesor».
//  1) Ingreso con correo y contraseña → entra directo a Mis Proyectos.
//  2) Mis Proyectos: tesistas con avance, semáforo y mensajes sin leer; filtros y buscador.
//  3) Ficha del proyecto: ficha técnica, avances publicados y entregables.
//  4) Editor de Tesis APA 7: estilos APA, índice automático, referencias y comentarios.
//  5) Publicar: «Avance visible» (así lo ve la tesista en su portal) y el cronograma de hitos.
//  6) Mensajes: bandeja con todos los tesistas y Resumen Inteligente del Chat.
//  7) Mi Cuenta: actualizar la contraseña.
//  8) Cierre: logo, «Portal del Asesor», portal.grupoceaperu.com · «Expertos en tu crecimiento profesional.»
import { clamp, E, prog } from '../core.mjs';
import { sparkBurst } from '../fx.mjs';
import { buildSubs } from './explica.mjs';
import { PT, caja, loadPortal } from './portal.mjs';
import {
  cargarTutorial, crearMotor, fondo, barraSuperior, pasosLaterales, subtitulos, barridoEscena, apertura,
  cierreTutorial, pildoraWeb, sceneTitle,
} from './tutorial.mjs';

const PASOS = ['Ingreso', 'Mis Proyectos', 'Ficha del proyecto', 'Editor de Tesis', 'Publicar avances', 'Mensajes', 'Mi Cuenta'];
const ATRAS = [12, 10, 32, 32];         // botón «volver» de la cabecera del editor (px CSS)

export async function storyboardAsesor(tl, L, { output }) {
  await cargarTutorial('a', L);
  await loadPortal((n) => n === `tut_t_avances_${L.suf}`);   // «así lo ve tu tesista»
  const hz = L.disp === 'laptop';
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S = ['s1_intro', 's2_ingreso', 's3_proyectos', 's4_ficha', 's5_editor', 's6_publicar', 's7_mensajes', 's8_cuenta', 's9_cierre'].map(seg);
  const M = S.map((s) => s.marks);
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: hz ? 52 : 30 });
  const m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7];
  // elementos sin caja propia, medidos sobre las capturas (px CSS)
  const X = hz
    ? { avance: [193, 576, 492, 42], noLeidos: [586, 447, 42, 20], noLeidosM: [1130, 717, 42, 20], gestionar: [550, 622, 136, 24], estilo: [8, 95, 156, 52] }
    : { avance: [37, 688, 316, 42], noLeidos: [252, 557, 44, 22], noLeidosM: [236, 1345, 44, 22], gestionar: [218, 734, 136, 26] };

  // ------------------------------------------------------------ tiempos
  const T = {};
  T.dev = S[1].speechStart - 1.05;
  T.ingresar = m1.entraras - 0.1;
  T.nav = [T.dev, T.ingresar + 0.22];
  T.nav[2] = S[3].speechStart - 0.3;                  // ficha del proyecto
  T.nav[3] = S[4].speechStart - 0.3;                  // editor de tesis
  T.nav[4] = m5.publicalo - 0.02;                     // publicar (modal)
  T.atras = S[5].speechEnd + 0.05;                    // vuelve del editor a Mis Proyectos
  T.nav[5] = hz ? S[6].speechStart - 0.1 : S[6].speechStart + 0.25;   // Mensajes
  T.nav[6] = S[7].speechStart - 0.2;                  // Mi Cuenta
  T.fin = S[8].speechStart - 0.45;
  T.soft = 1;
  T.morph = T.dev;
  T.step1 = T.nav[1];
  T.fills = T.nav.slice(2);
  T.end = T.fin;
  T.build = T.end - 2.4;
  T.brk = 1.0;
  T.recuerda = T.build - 2.0;
  T.final = END - 1.35;
  T.fills = T.fills.filter((x) => x < T.recuerda - 0.3);   // los rellenos de batería, solo antes del quiebre

  const A = [];
  const add = (...xs) => A.push(...xs);

  // ------------------------------------------------------------ 1 · ingreso
  add({ t: 0, ir: 't:login' });
  if (hz) add({ t: S[1].speechStart + 0.25, zoom: 'tarjeta', z: 1.55, dur: 0.9 });
  add({ t: m1.correo - 0.3, clic: 'correo', ancla: [0.3, 0.5] });
  add({ t: m1.correo - 0.05, escribir: 'correo', cap: 'login_lleno', dur: 0.85 });
  add({ t: m1.contrasena - 0.15, clic: 'clave', ancla: [0.3, 0.5] });
  add({ t: m1.contrasena + 0.05, escribir: 'clave', cap: 'login_lleno', dur: 0.45 });
  add({ t: T.ingresar, clic: 'ingresar' });

  // ------------------------------------------------------------ 2 · Mis Proyectos
  add({ t: T.nav[1], ir: 'proyectos', modo: 'velo', dur: 0.55 });
  if (hz) {
    add({ t: T.nav[1], zoom: null, dur: 0.6 });
    add({ t: m2.ahi - 0.4, zoom: [168, 417, 1104, 400], z: 1.22, dur: 0.8 });
    add({ t: m2.tesistas - 0.15, foco: ['gestionar', 'diego', 'martin'], hasta: m2.avance - 0.2, pad: 6 }, { t: m2.tesistas, chip: 'Tus tesistas asignados', caja: ['gestionar', 'diego'], icono: 'people', lado: 'arriba', hasta: m2.avance - 0.2 });
    add({ t: m2.avance - 0.1, foco: X.avance, hasta: m2.su_2 - 0.1 }, { t: m2.avance, chip: 'Su avance', caja: X.avance, icono: 'chart', hasta: m2.su_2 - 0.1 });
    add({ t: m2.semaforo - 0.1, foco: 'semaforo', hasta: m2.sus - 0.05 }, { t: m2.semaforo, chip: 'Semáforo: atrasado', caja: 'semaforo', icono: 'warning', hasta: m2.sus - 0.05 });
    add({ t: m2.mensajes - 0.15, foco: X.noLeidosM, hasta: m2.filtralos - 0.35 }, { t: m2.mensajes - 0.05, chip: 'Mensajes sin leer', caja: X.noLeidosM, icono: 'bubble', dorado: true, hasta: m2.filtralos - 0.35 });
    add({ t: m2.filtralos - 0.45, zoom: [168, 340, 1104, 80], z: 1.45, dur: 0.6 });
    add({ t: m2.filtralos - 0.1, foco: 'filtros', hasta: m2.buscalos - 0.15 }, { t: m2.filtralos, chip: 'Filtra por estado', caja: 'filtros', icono: 'flow', hasta: m2.buscalos - 0.15 });
    add({ t: m2.filtralos + 0.1, mover: 'alerta' });
    add({ t: m2.buscalos - 0.05, foco: 'buscar', hasta: S[2].speechEnd + 0.2 }, { t: m2.buscalos + 0.05, chip: 'Búscalos al instante', caja: 'buscar', icono: 'search', dorado: true, lado: 'arriba', hasta: S[2].speechEnd + 0.2 });
    add({ t: m2.buscalos + 0.15, clic: 'buscar', ancla: [0.3, 0.5] });
    add({ t: S[2].speechEnd + 0.05, zoom: null, dur: 0.6 });
  } else {
    add({ t: m2.ahi - 0.2, scroll: { arriba: 'filtros' }, dur: 0.6 });
    add({ t: m2.tesistas - 0.1, foco: 'gestionar', hasta: m2.avance - 0.2 }, { t: m2.tesistas, chip: 'Tus tesistas', caja: 'gestionar', icono: 'people', lado: 'izq', y: 1500, hasta: m2.avance - 0.2 });
    add({ t: m2.avance - 0.1, foco: X.avance, hasta: m2.su_2 - 0.1 }, { t: m2.avance, chip: 'Su avance', caja: X.avance, icono: 'chart', lado: 'der', hasta: m2.su_2 - 0.1 });
    add({ t: m2.su_2 - 0.4, scroll: 'martin', dur: 0.5 });
    add({ t: m2.semaforo - 0.05, foco: 'semaforo', hasta: m2.sus - 0.05 }, { t: m2.semaforo + 0.05, chip: 'Semáforo', caja: 'semaforo', icono: 'warning', lado: 'der', hasta: m2.sus - 0.05 });
    add({ t: m2.mensajes - 0.15, foco: X.noLeidosM, hasta: m2.filtralos - 0.5 }, { t: m2.mensajes - 0.05, chip: 'Sin leer', caja: X.noLeidosM, icono: 'bubble', lado: 'izq', dorado: true, hasta: m2.filtralos - 0.5 });
    add({ t: m2.filtralos - 0.55, scroll: 0, dur: 0.55 });
    add({ t: m2.filtralos - 0.0, foco: 'filtros', hasta: m2.buscalos - 0.15 }, { t: m2.filtralos + 0.05, chip: 'Filtros', caja: 'filtros', icono: 'flow', lado: 'der', hasta: m2.buscalos - 0.15 });
    add({ t: m2.buscalos - 0.05, foco: 'buscar', hasta: S[2].speechEnd + 0.2 }, { t: m2.buscalos + 0.05, chip: 'Búscalos al instante', caja: 'buscar', icono: 'search', lado: 'izq', dorado: true, hasta: S[2].speechEnd + 0.2 });
    add({ t: m2.buscalos + 0.15, clic: 'buscar', ancla: [0.3, 0.5] });
  }

  // ------------------------------------------------------------ 3 · ficha del proyecto
  if (!hz) add({ t: T.nav[2] - 0.75, scroll: { arriba: 'filtros' }, dur: 0.45 });
  add({ t: T.nav[2] - 0.2, clic: X.gestionar });
  add({ t: T.nav[2], ir: 'ficha', modo: 'velo', dur: 0.5, desde: 64 });
  if (hz) {
    add({ t: m3.ficha - 0.5, zoom: 'ficha', z: 1.25, dur: 0.8 });
    add({ t: m3.ficha - 0.1, foco: 'ficha', hasta: m3.los - 0.1, pad: 4 }, { t: m3.ficha, chip: 'Ficha técnica', caja: 'ficha', icono: 'clipboard', lado: 'arriba', hasta: m3.los - 0.1 });
    add({ t: m3.los - 0.45, scroll: 'avances', dur: 0.6 }, { t: m3.los - 0.43, zoom: 'avances', z: 1.25, dur: 0.75 });
    add({ t: m3.avances - 0.05, foco: 'avances', hasta: m3.los_2 - 0.1, pad: 4 }, { t: m3.avances + 0.05, chip: 'Avances publicados', caja: 'avances', icono: 'eye', lado: 'arriba', hasta: m3.los_2 - 0.1 });
    add({ t: m3.los_2 - 0.45, scroll: 'entregables', dur: 0.6 }, { t: m3.los_2 - 0.43, zoom: 'entregables', z: 1.25, dur: 0.75 });
    add({ t: m3.entregables - 0.05, foco: 'entregables', hasta: S[3].speechEnd + 0.1, pad: 4 }, { t: m3.entregables + 0.05, chip: 'Entregables oficiales', caja: 'entregables', icono: 'article', dorado: true, lado: 'arriba', hasta: S[3].speechEnd + 0.1 });
    add({ t: S[3].speechEnd + 0.0, scroll: 0, dur: 0.55 }, { t: S[3].speechEnd + 0.0, zoom: null, dur: 0.6 });
  } else {
    add({ t: m3.ficha - 0.5, scroll: { arriba: 'ficha' }, dur: 0.6 });
    add({ t: m3.ficha - 0.05, foco: 'ficha', hasta: m3.los - 0.1 }, { t: m3.ficha + 0.05, chip: 'Ficha técnica', caja: 'ficha', icono: 'clipboard', lado: 'izq', hasta: m3.los - 0.1 });
    add({ t: m3.los - 0.45, scroll: { arriba: 'avances' }, dur: 0.6 });
    add({ t: m3.avances - 0.05, foco: 'avances', hasta: m3.los_2 - 0.1 }, { t: m3.avances + 0.05, chip: 'Avances publicados', caja: 'avances', icono: 'eye', lado: 'der', hasta: m3.los_2 - 0.1 });
    add({ t: m3.los_2 - 0.45, scroll: { arriba: 'entregables' }, dur: 0.6 });
    add({ t: m3.entregables - 0.05, foco: 'entregables', hasta: S[3].speechEnd + 0.05 }, { t: m3.entregables + 0.05, chip: 'Entregables', caja: 'entregables', icono: 'article', lado: 'izq', dorado: true, hasta: S[3].speechEnd + 0.05 });
    add({ t: S[3].speechEnd - 0.05, scroll: 0, dur: 0.55 });
  }

  // ------------------------------------------------------------ 4 · editor de tesis
  add({ t: T.nav[3] - 0.2, clic: 'editor' });
  add({ t: T.nav[3], ir: 'editor', modo: 'velo', dur: 0.55 });
  if (hz) {
    add({ t: m4.redactas - 0.45, zoom: 'hoja', z: 1.35, dur: 0.9 });
    add({ t: m4.redactas - 0.0, chip: 'Hojas A4 con formato de tesis', icono: 'article', x: 1190, y: 945, hasta: m4.normas - 0.15 });
    add({ t: m4.normas - 0.45, zoom: [0, 90, 700, 120], z: 1.75, dur: 0.7 });
    add({ t: m4.normas - 0.05, foco: X.estilo, hasta: m4.indice - 0.4 }, { t: m4.normas + 0.05, chip: 'Estilos con normas APA 7', caja: X.estilo, icono: 'book', dorado: true, hasta: m4.indice - 0.4 });
    add({ t: m4.indice - 0.5, zoom: [0, 160, 560, 520], z: 1.45, dur: 0.75 });
    add({ t: m4.indice - 0.05, foco: 'panel', hasta: m4.referencias - 0.35 }, { t: m4.indice + 0.05, chip: 'Índice automático', caja: 'panel', icono: 'flow', lado: 'arriba', hasta: m4.referencias - 0.35 });
    add({ t: m4.referencias - 0.3, clic: 'pestana', cap: 'editor_refs' });
    add({ t: m4.referencias - 0.15, ir: 'editor_refs', modo: 'fundido', dur: 0.3 });
    add({ t: m4.referencias + 0.05, foco: 'panel', hasta: m4.comentarios - 0.35 }, { t: m4.referencias + 0.1, chip: 'Referencias APA', caja: 'panel', icono: 'quote', lado: 'arriba', hasta: m4.comentarios - 0.35 });
    add({ t: m4.comentarios - 0.3, clic: 'pestana', cap: 'editor_coment' });
    add({ t: m4.comentarios - 0.15, ir: 'editor_coment', modo: 'fundido', dur: 0.3 });
    add({ t: m4.comentarios + 0.05, foco: 'panel', hasta: S[4].speechEnd + 0.4 }, { t: m4.comentarios + 0.1, chip: 'Comentarios del tesista', caja: 'panel', icono: 'bubble', dorado: true, lado: 'arriba', hasta: S[4].speechEnd + 0.4 });
    add({ t: S[4].speechEnd + 0.25, zoom: null, dur: 0.6 });
  } else {
    add({ t: m4.redactas - 0.1, chip: 'Hojas A4 con formato de tesis', icono: 'article', lado: 'centro', y: 1480, hasta: m4.indice - 0.6 });
    add({ t: m4.normas - 0.05, foco: 'barra', hasta: m4.indice - 0.6 }, { t: m4.normas + 0.05, chip: 'Normas APA 7', caja: 'barra', icono: 'book', lado: 'izq', dorado: true, hasta: m4.indice - 0.6 });
    add({ t: m4.indice - 0.45, clic: 'indiceBtn', ancla: [0.15, 0.5] });
    add({ t: m4.indice - 0.3, ir: 'editor_indice', modo: 'fundido', dur: 0.3 });
    add({ t: m4.indice + 0.05, foco: 'panel', hasta: m4.referencias - 0.35 }, { t: m4.indice + 0.1, chip: 'Índice automático', caja: 'panel', icono: 'flow', lado: 'der', y: 900, hasta: m4.referencias - 0.35 });
    add({ t: m4.referencias - 0.3, clic: 'pestana', cap: 'editor_refs' });
    add({ t: m4.referencias - 0.15, ir: 'editor_refs', modo: 'fundido', dur: 0.3 });
    add({ t: m4.referencias + 0.05, chip: 'Referencias APA', icono: 'quote', lado: 'izq', y: 900, hasta: m4.comentarios - 0.35 });
    add({ t: m4.comentarios - 0.3, clic: 'pestana', cap: 'editor_coment' });
    add({ t: m4.comentarios - 0.15, ir: 'editor_coment', modo: 'fundido', dur: 0.3 });
    add({ t: m4.comentarios + 0.05, chip: 'Comentarios', icono: 'bubble', lado: 'der', y: 900, dorado: true, hasta: S[4].speechEnd + 0.4 });
    add({ t: S[4].speechEnd + 0.3, ir: 'editor', modo: 'fundido', dur: 0.3 });      // cierra el panel
  }

  // ------------------------------------------------------------ 5 · publicar y cronograma
  add({ t: T.nav[4] - 0.2, clic: 'publicar' });
  add({ t: T.nav[4], ir: 'publicar', modo: 'fundido', dur: 0.3 });
  if (hz) add({ t: T.nav[4] + 0.2, zoom: 'modal', z: 1.4, dur: 0.75 });
  add({ t: m5.publicalo + 0.3, foco: 'visible', hasta: m5.ademas - 0.35 }, { t: m5.publicalo + 0.4, chip: 'Avance visible', caja: 'visible', icono: 'eye', dorado: true, lado: hz ? 'arriba' : 'centro', y: hz ? undefined : 1480, hasta: m5.tesista - 0.2 });
  // así lo verá la tesista en su portal (pantalla real del visor de avances)
  add({ t: m5.tesista - 0.1, ampliar: 'lectura', cap: 't:avances', ancho: hz ? 980 : 980, x: hz ? 1190 : 540, y: hz ? 560 : 1180, titulo: 'ASÍ LO VE TU TESISTA', hasta: m5.ademas - 0.25 });
  add({ t: m5.ademas - 0.5, ir: 'editor', modo: 'fundido', dur: 0.3 });           // se cierra el modal
  if (hz) {
    add({ t: m5.ademas - 0.5, zoom: [0, 160, 560, 520], z: 1.45, dur: 0.7 });
    add({ t: m5.ademas - 0.1, clic: 'pestana', cap: 'editor_versiones' });
    add({ t: m5.ademas + 0.05, ir: 'editor_versiones', modo: 'fundido', dur: 0.3 });
  } else {
    add({ t: m5.ademas - 0.15, clic: 'indiceBtn', cap: 'editor', ancla: [0.15, 0.5] });
    add({ t: m5.ademas + 0.0, ir: 'editor_coment', modo: 'fundido', dur: 0.3 });
    add({ t: m5.ademas + 0.45, clic: 'pestana', cap: 'editor_versiones' });
    add({ t: m5.ademas + 0.6, ir: 'editor_versiones', modo: 'fundido', dur: 0.3 });
  }
  add({ t: m5.organiza - 0.05, foco: 'panel', hasta: S[5].speechEnd + 0.1 }, { t: m5.organiza + 0.05, chip: 'Cronograma de hitos', caja: 'panel', icono: 'calendar', dorado: true, lado: hz ? 'arriba' : 'der', y: hz ? undefined : 1150, hasta: S[5].speechEnd + 0.1 });
  if (hz) add({ t: S[5].speechEnd, zoom: null, dur: 0.6 });

  // ------------------------------------------------------------ 6 · mensajes
  add({ t: T.atras - 0.2, clic: ATRAS, cap: hz ? 'editor_versiones' : 'editor_versiones' });
  add({ t: T.atras, ir: 'proyectos', modo: 'velo', dur: 0.4 });
  if (hz) add({ t: T.nav[5] - 0.2, clic: 'navMensajes' });
  else add({ t: T.nav[5] - 0.65, clic: 'menu' }, { t: T.nav[5] - 0.55, menu: 'menu', hasta: T.nav[5] }, { t: T.nav[5] - 0.15, clic: 'mensajes', cap: 'menu' });
  add({ t: T.nav[5], ir: 'mensajes', modo: 'velo', dur: 0.45, desde: 64 });
  if (hz) add({ t: m6.atiendes - 0.45, zoom: 'bandeja', z: 1.3, dur: 0.8 });
  add({ t: m6.atiendes - 0.05, foco: 'bandeja', hasta: m6.y - 0.3 }, { t: m6.todos - 0.05, chip: 'Todos tus tesistas', caja: 'bandeja', icono: 'people', lado: hz ? 'arriba' : 'izq', y: hz ? undefined : 600, hasta: m6.y - 0.3 });
  if (hz) add({ t: m6.y - 0.6, zoom: null, dur: 0.5 });
  add({ t: m6.resumen - 0.1, clic: 'resumen', ancla: hz ? [0.5, 0.5] : [0.3, 0.5] });
  add({ t: m6.resumen + 0.08, ir: 'resumen', modo: 'fundido', dur: 0.35 });
  if (hz) add({ t: m6.resumen + 0.4, zoom: 'modal', z: 1.45, dur: 0.8 });
  add({ t: m6.repasas - 0.25, foco: 'ejecutivo', hasta: S[6].speechEnd + 0.3 }, { t: m6.inteligente + 0.1, chip: 'Resumen Inteligente del Chat', caja: hz ? 'modal' : 'ejecutivo', icono: 'bulb', dorado: true, lado: hz ? 'abajo' : 'centro', y: hz ? undefined : 1560, hasta: S[6].speechEnd + 0.3 });
  if (hz) add({ t: S[6].speechEnd + 0.15, zoom: null, dur: 0.5 });

  // ------------------------------------------------------------ 7 · Mi Cuenta
  add({ t: T.nav[6] - 0.75, ir: 'mensajes', modo: 'fundido', dur: 0.3 });       // se cierra el resumen
  if (hz) add({ t: T.nav[6] - 0.2, clic: 'navCuenta' });
  else add({ t: T.nav[6] - 0.55, clic: 'menu' }, { t: T.nav[6] - 0.45, menu: 'menu_mensajes', hasta: T.nav[6] }, { t: T.nav[6] - 0.12, clic: 'cuenta', cap: 'menu_mensajes' });
  add({ t: T.nav[6], ir: 'cuenta', modo: 'velo', dur: 0.5, desde: 64 });
  add({ t: m7.actualizas - 0.55, scroll: 'clave', dur: 0.6 });
  if (hz) add({ t: m7.actualizas - 0.52, zoom: 'clave', z: 1.45, dur: 0.75 });
  add({ t: m7.actualizas - 0.05, foco: 'clave', hasta: T.fin + 0.2 }, { t: m7.actualizas + 0.05, chip: 'Actualiza tu contraseña', caja: 'clave', icono: 'lock', dorado: true, lado: hz ? 'arriba' : 'izq', hasta: T.fin + 0.2 });

  // nada de lo resaltado sigue en pantalla cuando se va a otra sección (en el celular, antes de abrir el menú ☰)
  const navs = [...T.nav.slice(1), T.atras];
  for (const a of A) {
    if (a.hasta == null || a.menu) continue;
    const tn = navs.filter((x) => x > a.t + 0.05).sort((p, q) => p - q)[0];
    if (tn) a.hasta = Math.min(a.hasta, tn - (hz ? 0.3 : 0.85));
  }

  const motor = crearMotor(L, 'a', A);
  const pasoEn = (t) => { let i = -1; T.nav.forEach((tn, k) => { if (t >= tn - 0.05) i = k; }); return i; };

  let ctx = null;
  function renderFrame(c, t) {
    ctx = c;
    if (t < T.fin) {
      const cine = 1 - E.inOutCubic(prog(t, T.dev - 0.5, 1.0));
      fondo(ctx, t, L, { fx: hz ? 0.42 : 0.55, fy: 0.5, zoom: 1.08 + 0.04 * prog(t, 0, T.fin), nitida: cine, oscuro: 0.82 - 0.3 * cine });
      apertura(ctx, t, L, { portal: 'Portal del Asesor', kOut: prog(t, T.dev - 0.35, 0.5) });
      const ent = E.outCubic(prog(t, T.dev, 0.9));
      if (ent > 0) motor.dibujar(ctx, t, { entrada: ent });
      const kw = E.outCubic(prog(t, S[1].speechStart - 0.15, 0.4)) * (1 - E.inCubic(prog(t, T.ingresar - 0.2, 0.3)));
      if (kw > 0) pildoraWeb(ctx, hz ? L.escena.x : 540, hz ? 112 : 344, kw, { size: hz ? 28 : 30 });
      const paso = pasoEn(t);
      if (hz) pasosLaterales(ctx, t, L, PASOS, paso, T.nav[Math.max(0, paso)], { kIn: prog(t, T.dev + 0.1, 0.6), titulo: 'PORTAL DEL ASESOR', subtitulo: 'Paso a paso' });
      else if (paso >= 0) {
        const tIn = T.nav[paso] + (paso === 0 ? 0.25 : 0.05);
        const tOut = paso + 1 < T.nav.length ? T.nav[paso + 1] - 0.3 : T.fin - 0.3;
        sceneTitle(ctx, t, { kicker: `PASO ${paso + 1} DE ${PASOS.length}`, title: PASOS[paso], tIn, tOut, y: 214, size: 56 });
      }
    } else {
      fondo(ctx, t, L, { fx: 0.32, zoom: 1.12, oscuro: 0.84 });
      cierreTutorial(ctx, t, L, {
        tIn: T.fin + 0.05, portal: 'PORTAL DEL ASESOR', tWeb: T.fin + 0.75,
        lema: 'Expertos en tu crecimiento profesional.', tLema: M[8].expertos - 0.1,
      });
    }
    barridoEscena(ctx, t, T.fin, L);
    barraSuperior(ctx, t, L, { end: END, sello: hz ? 'TUTORIAL · PORTAL DEL ASESOR' : 'TUTORIAL', alpha: clamp((t - 0.2) / 0.4) });
    subtitulos(ctx, t, SUBS, L);
    sparkBurst(ctx, t, T.fin + 0.75, L.W / 2, hz ? 640 : 1030, { n: 12, dist: 380, color: PT.doradoSuave, seed: 77, size: 16, dur: 0.8 });
  }

  // ------------------------------------------------------------ sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.15, 'logo', { gain: 0.45 });
  cue(T.dev, 'swoosh_up', { gain: 0.4 });
  for (const a of motor.A) {
    if (a.clic != null) cue(a.t, 'tap', { gain: 0.32, pitch: hz ? 1.15 : 1 });
    if (a.escribir) cue(a.t, 'typing', { gain: 0.32, dur: (a.dur ?? 0.7) - 0.05 });
    if (a.chip) cue(a.t + 0.02, 'pop', { gain: 0.22, pitch: 1.05, pan: a.lado === 'izq' ? -0.35 : a.lado === 'der' ? 0.35 : 0 });
    if (a.ampliar) cue(a.t, 'swipe', { gain: 0.25 });
    if (a.menu) cue(a.t, 'swipe', { gain: 0.18, pitch: 1.3 });
  }
  [...T.nav.slice(1), T.atras].forEach((tn) => cue(tn - 0.05, 'whoosh', { dur: 0.4, gain: 0.2 }));
  cue(m6.resumen + 0.1, 'shimmer', { gain: 0.32 });
  cue(m5.publicalo + 0.3, 'success_small', { gain: 0.3 });
  cue(T.fin - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 });
  cue(T.fin + 0.05, 'logo', { gain: 0.6 });
  cue(T.fin + 0.75, 'pop', { pitch: 1.2, gain: 0.38 });
  cue(M[8].expertos - 0.1, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output, width: L.W, height: L.H, crf: 21 };
}
