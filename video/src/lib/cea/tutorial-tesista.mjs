// GROUP CEA · Tutorial del Portal del Cliente (vista de la TESISTA), ≈ 56 s, con las pantallas reales del portal.
// Una sola locución y un solo guion visual para los dos formatos (ver src/lib/cea/tutorial.mjs):
//   horizontal 16:9 → laptop, cursor, cámara que se acerca y pasos a la izquierda   (cea-tutorial-tesista-h)
//   vertical 9:16   → celular, toques, menú ☰ y ampliaciones flotantes               (cea-tutorial-tesista-v)
//  0) Apertura: «TUTORIAL · Portal del Cliente».
//  1) Ingreso: portal.grupoceaperu.com, correo y contraseña que se escriben, «Ingresar».
//  2) Mi Expediente: avance (68 %), días que faltan para la entrega, ruta académica y asesor.
//  3) Avances de mi Tesis: versión publicada (modo sepia en la laptop), descarga en Word o PDF y observaciones.
//  4) Baúl de Archivos: todos los documentos, por tipo.
//  5) Mis Pagos: cuotas, vencimientos y «Adjuntar voucher».
//  6) Mensajes: chat, archivos, notas de voz y Resumen Inteligente del Chat.
//  7) Mi Cuenta: contraseña, cuenta de Google y el buscador rápido.
//  8) Cierre: «¿Tienes dudas?» + WhatsApp + portal.grupoceaperu.com · «Tu asesor, siempre cerca.»
import { clamp, E, prog, rgba } from '../core.mjs';
import { sparkBurst } from '../fx.mjs';
import { buildSubs } from './explica.mjs';
import { PT, caja, destellos } from './portal.mjs';
import {
  cargarTutorial, crearMotor, fondo, barraSuperior, pasosLaterales, subtitulos, barridoEscena, apertura,
  cierreTutorial, pildoraWeb, sceneTitle,
} from './tutorial.mjs';

const PASOS = ['Ingreso', 'Mi Expediente', 'Avances de mi Tesis', 'Baúl de Archivos', 'Mis Pagos', 'Mensajes', 'Mi Cuenta'];

export async function storyboardTesista(tl, L, { output }) {
  await cargarTutorial('t', L);
  const hz = L.disp === 'laptop';
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S = ['s1_intro', 's2_ingreso', 's3_expediente', 's4_avances', 's5_baul', 's6_pagos', 's7_mensajes', 's8_cuenta', 's9_cierre'].map(seg);
  const M = S.map((s) => s.marks);
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: hz ? 52 : 30 });
  const cap = (clave) => `tut_t_${clave}_${L.suf}`;
  const bajoHero = (clave) => { const b = caja(cap(clave), 'tabAvances'); return b ? b[1] + b[3] + 18 : 0; };

  // ------------------------------------------------------------ tiempos
  const T = {};
  T.dev = S[1].speechStart - 1.05;                     // sube el dispositivo con el ingreso
  T.ingresar = S[1].speechEnd + 0.1;                   // clic en «Ingresar»
  T.nav = [T.dev, T.ingresar + 0.22];                  // cambio de pantalla de cada paso
  T.nav[2] = S[3].speechStart - 0.18;                  // pestaña «Avances de mi Tesis»
  T.nav[3] = S[4].speechStart - 0.12;                  // pestaña «Baúl de Archivos»
  T.nav[4] = S[5].speechStart - 0.32;                  // Mis Pagos
  T.nav[5] = S[6].speechStart - 0.3;                   // Mensajes
  T.nav[6] = S[7].speechStart - 0.2;                   // Mi Cuenta
  T.fin = S[8].speechStart - 0.45;                     // barrido al cierre
  // música (build_music_cea, versión suave)
  T.soft = 1;
  T.morph = T.dev;
  T.step1 = T.nav[1];
  T.fills = T.nav.slice(2);
  T.end = T.fin;
  T.build = T.end - 2.6;
  T.brk = 1.2;
  T.recuerda = T.build - 2.4;
  T.final = END - 1.35;
  T.fills = T.fills.filter((x) => x < T.recuerda - 0.3);   // los rellenos de batería, solo antes del quiebre

  const A = [];
  const add = (...xs) => A.push(...xs);
  const m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7];

  // ------------------------------------------------------------ 1 · ingreso
  add({ t: 0, ir: 'login' });
  if (hz) add({ t: S[1].speechStart + 0.35, zoom: 'tarjeta', z: 1.55, dur: 0.9 });
  add({ t: m1.correo - 0.3, clic: 'correo', ancla: [0.3, 0.5] });
  add({ t: m1.correo - 0.05, escribir: 'correo', cap: 'login_lleno', dur: 0.75 });
  add({ t: m1.contrasena - 0.12, clic: 'clave', ancla: [0.3, 0.5] });
  add({ t: m1.contrasena + 0.08, escribir: 'clave', cap: 'login_lleno', dur: 0.5 });
  add({ t: T.ingresar, clic: 'ingresar' });

  // ------------------------------------------------------------ 2 · Mi Expediente
  add({ t: T.nav[1], ir: 'expediente', modo: 'velo', dur: 0.55 });
  if (hz) {
    add({ t: T.nav[1], zoom: null, dur: 0.6 });
    add({ t: m2.avance - 0.45, zoom: 'avance', z: 1.55, dur: 0.8 });
    add({ t: m2.avance - 0.1, foco: 'avance', hasta: m2.faltan - 0.3 }, { t: m2.avance + 0.05, chip: 'Avance de tu tesis: 68 %', caja: 'avance', icono: 'chart', hasta: m2.faltan - 0.3 });
    add({ t: m2.faltan - 0.45, zoom: 'faltan', z: 1.75, dur: 0.75 });
    add({ t: m2.faltan - 0.1, foco: 'faltan', hasta: m2.ruta - 0.3 }, { t: m2.faltan + 0.05, chip: 'Días que faltan para tu entrega', caja: 'faltan', icono: 'calendar', lado: 'arriba', hasta: m2.ruta - 0.3 });
    add({ t: m2.ruta - 0.45, zoom: 'ruta', z: 1.45, dur: 0.75 });
    add({ t: m2.ruta - 0.1, foco: 'ruta', hasta: m2.asesor - 0.3 }, { t: m2.ruta + 0.05, chip: 'Tu ruta académica', caja: 'ruta', icono: 'flow', hasta: m2.asesor - 0.3 });
    add({ t: m2.asesor - 0.5, scroll: 'asesor', dur: 0.6 }, { t: m2.asesor - 0.48, zoom: 'asesor', z: 1.6, dur: 0.75 });
    add({ t: m2.asesor - 0.05, foco: 'asesor', hasta: S[2].speechEnd + 0.1 }, { t: m2.asesor + 0.05, chip: 'Tu asesor asignado', caja: 'asesor', icono: 'people', dorado: true, lado: 'arriba', hasta: S[2].speechEnd + 0.1 });
    add({ t: S[2].speechEnd + 0.0, zoom: null, dur: 0.6 }, { t: S[2].speechEnd + 0.0, scroll: 0, dur: 0.55 });
  } else {
    // primero se ven a la vez el aviso «Faltan … días» y el avance; luego la ruta y el asesor
    add({ t: T.nav[1] + 0.5, scroll: ['faltan', 'avance'], dur: 0.8 });
    add({ t: m2.avance - 0.1, foco: 'avance', hasta: m2.faltan - 0.3 }, { t: m2.avance + 0.05, chip: 'Avance: 68 %', caja: 'avance', icono: 'chart', lado: 'izq', hasta: m2.faltan - 0.3 });
    add({ t: m2.faltan - 0.1, foco: 'faltan', hasta: m2.ruta - 0.4 }, { t: m2.faltan + 0.05, chip: 'Días para tu entrega', caja: 'faltan', icono: 'calendar', lado: 'der', hasta: m2.ruta - 0.4 });
    add({ t: m2.ruta - 0.5, scroll: 'ruta', dur: 0.55 });
    add({ t: m2.ruta - 0.0, foco: 'ruta', hasta: m2.asesor - 0.4 }, { t: m2.ruta + 0.1, chip: 'Tu ruta académica', caja: 'ruta', icono: 'flow', lado: 'izq', hasta: m2.asesor - 0.4 });
    add({ t: m2.asesor - 0.5, scroll: 'asesor', dur: 0.55 });
    add({ t: m2.asesor + 0.0, foco: 'asesor', hasta: S[2].speechEnd + 0.05 }, { t: m2.asesor + 0.1, chip: 'Tu asesor', caja: 'asesor', icono: 'people', lado: 'der', dorado: true, hasta: S[2].speechEnd + 0.05 });
    add({ t: S[2].speechEnd - 0.02, scroll: 0, dur: 0.5 });
  }

  // ------------------------------------------------------------ 3 · Avances de mi Tesis
  add({ t: T.nav[2] - 0.2, clic: 'tabAvances' });
  add({ t: T.nav[2], ir: 'avances', modo: 'velo', dur: 0.5, desde: bajoHero('expediente') });
  const hoja = caja(cap('avances'), 'hoja');
  if (hz) {
    const obs = [972, 652, 300, 250];                // cabecera, cuadro y botón del panel «Observaciones»
    add({ t: T.nav[2] + 0.15, foco: 'lectura', hasta: m3.lees - 0.25 }, { t: T.nav[2] + 0.3, chip: 'Lo que publica tu asesor', caja: 'lectura', icono: 'article', hasta: m3.lees - 0.25 });
    add({ t: m3.lees - 0.15, clic: 'sepia' });
    add({ t: m3.lees, ir: 'avances_sepia', modo: 'fundido', dur: 0.35 });
    add({ t: m3.lees + 0.3, scroll: { arriba: 'hoja' }, dur: 0.8 }, { t: m3.lees + 0.32, zoom: [hoja[0], hoja[1], hoja[2], 430], z: 1.42, dur: 0.9 });
    add({ t: m3.lees + 0.7, chip: 'Lectura en modo sepia', icono: 'eye', x: 1190, y: 945, hasta: m3.descargas - 0.35 });
    add({ t: m3.descargas - 0.6, scroll: 0, dur: 0.6 }, { t: m3.descargas - 0.6, zoom: 'lectura', z: 1.45, dur: 0.7 });
    add({ t: m3.descargas - 0.0, foco: ['word', 'pdf'], hasta: m3.le - 0.25 }, { t: m3.descargas + 0.1, chip: 'Descárgala en Word o PDF', caja: ['word', 'pdf'], icono: 'copy', dorado: true, hasta: m3.le - 0.25 });
    add({ t: m3.word - 0.1, mover: 'word' });
    add({ t: m3.le - 0.45, zoom: obs, z: 1.7, dur: 0.7 });
    add({ t: m3.dejas - 0.1, foco: obs, hasta: S[3].speechEnd + 0.2 }, { t: m3.dejas, chip: 'Observaciones a tu asesor', caja: obs, icono: 'bubble', lado: 'arriba', hasta: S[3].speechEnd + 0.2 });
    add({ t: m3.observaciones + 0.1, clic: 'observacion', ancla: [0.4, 0.5] });
    add({ t: S[3].speechEnd + 0.05, zoom: null, dur: 0.6 });
  } else {
    add({ t: T.nav[2] + 0.4, scroll: 'lectura', dur: 0.6 });
    add({ t: T.nav[2] + 0.6, foco: 'lectura', hasta: m3.lees - 0.15 }, { t: T.nav[2] + 0.7, chip: 'Lo que publica tu asesor', caja: 'lectura', icono: 'article', lado: 'izq', hasta: m3.lees - 0.15 });
    // la hoja A4 es más ancha que la pantalla del celular: se amplía flotando sobre el teléfono
    add({ t: m3.lees - 0.25, scroll: { arriba: 'hoja' }, dur: 0.6 });
    add({ t: m3.lees, ampliar: [hoja[0], hoja[1], hoja[2], 600], ancho: 1000, y: 1000, titulo: 'VERSIÓN 3 · CAPÍTULO III', hasta: m3.descargas - 0.3 });
    add({ t: m3.descargas - 0.45, scroll: 'lectura', dur: 0.55 });
    add({ t: m3.descargas, foco: ['word', 'pdf'], hasta: m3.le - 0.2 }, { t: m3.descargas + 0.1, chip: 'Word o PDF', caja: ['word', 'pdf'], icono: 'copy', lado: 'der', dorado: true, hasta: m3.le - 0.2 });
    add({ t: m3.word - 0.05, clic: 'word' });
    add({ t: m3.le - 0.45, scroll: { arriba: 'observaciones' }, dur: 0.6 });
    add({ t: m3.dejas - 0.05, foco: 'observaciones', hasta: S[3].speechEnd + 0.1 }, { t: m3.dejas, chip: 'Observaciones', caja: 'observaciones', icono: 'bubble', lado: 'izq', y: 1150, hasta: S[3].speechEnd + 0.1 });
    add({ t: m3.observaciones + 0.1, clic: 'observacion', ancla: [0.2, 0.5] });
    add({ t: S[3].speechEnd + 0.0, scroll: 0, dur: 0.45 });
  }

  // ------------------------------------------------------------ 4 · Baúl de Archivos
  add({ t: T.nav[3] - 0.2, clic: 'tabBaul' });
  add({ t: T.nav[3], ir: 'baul', modo: 'velo', dur: 0.5, desde: bajoHero('avances') });
  if (hz) {
    add({ t: m4.guarda - 0.6, zoom: [168, 396, 1104, 470], z: 1.18, dur: 0.8 });
    add({ t: m4.guarda - 0.2, foco: 'baul', hasta: m4.documentos - 0.15, pad: 4 }, { t: m4.guarda, chip: 'Todos tus documentos', caja: 'baul', icono: 'folder', lado: 'arriba', hasta: m4.documentos - 0.15 });
    add({ t: m4.documentos - 0.05, foco: 'filtros', hasta: m4.lugar - 0.1 }, { t: m4.documentos + 0.05, chip: 'Word, PDF, imágenes y audios', caja: 'filtros', icono: 'copy', dorado: true, hasta: S[4].speechEnd + 0.25 });
    add({ t: m4.lugar - 0.05, foco: ['audio', 'excel'], hasta: S[4].speechEnd + 0.25 });
    add({ t: S[4].speechEnd + 0.1, zoom: null, dur: 0.5 });
  } else {
    add({ t: T.nav[3] + 0.45, scroll: { arriba: 'baul' }, dur: 0.6 });
    add({ t: m4.guarda - 0.1, foco: 'filtros', hasta: m4.documentos + 0.2 }, { t: m4.guarda, chip: 'Word, PDF, imágenes y audios', caja: 'filtros', icono: 'copy', lado: 'centro', y: 1590, dorado: true, hasta: m4.documentos + 0.2 });
    add({ t: m4.documentos + 0.0, scroll: ['audio', 'excel'], dur: 0.7 });
    add({ t: m4.documentos + 0.5, foco: ['audio', 'excel'], hasta: S[4].speechEnd + 0.2 }, { t: m4.documentos + 0.6, chip: 'Todo en un solo lugar', caja: 'excel', icono: 'folder', lado: 'izq', hasta: S[4].speechEnd + 0.2 });
  }

  // ------------------------------------------------------------ 5 · Mis Pagos
  if (hz) add({ t: T.nav[4] - 0.2, clic: 'navPagos' });
  else add({ t: T.nav[4] - 0.75, clic: 'menu' }, { t: T.nav[4] - 0.62, menu: 'menu', hasta: T.nav[4] }, { t: T.nav[4] - 0.15, clic: 'pagos', cap: 'menu' });
  add({ t: T.nav[4], ir: 'pagos', modo: 'velo', dur: 0.5, desde: 64 });
  if (hz) {
    add({ t: m5.revisas - 0.5, zoom: 'tabla', z: 1.3, dur: 0.8 });
    add({ t: m5.revisas - 0.05, foco: 'tabla', hasta: m5.adjuntas - 0.25, pad: 3 }, { t: m5.cuotas - 0.1, chip: 'Tus cuotas y vencimientos', caja: 'tabla', icono: 'calendar', lado: 'arriba', hasta: m5.adjuntas - 0.25 });
    add({ t: m5.adjuntas - 0.35, zoom: 'cuota3', z: 1.7, dur: 0.6 });
    add({ t: m5.adjuntas, foco: 'voucher', hasta: S[5].speechEnd + 0.35 }, { t: m5.voucher - 0.05, chip: 'Adjunta tu voucher', caja: 'voucher', icono: 'clipboard', dorado: true, hasta: S[5].speechEnd + 0.35 });
    add({ t: m5.voucher + 0.1, clic: 'voucher' });
    add({ t: S[5].speechEnd + 0.15, zoom: null, dur: 0.5 });
  } else {
    add({ t: m5.revisas - 0.3, foco: 'contadores', hasta: m5.cuotas - 0.2 }, { t: m5.revisas - 0.2, chip: '2 pagadas · 3 pendientes', caja: 'contadores', icono: 'chart', lado: 'izq', hasta: m5.cuotas - 0.2 });
    // la columna «Voucher» queda a la derecha de la tabla (fuera de la pantalla del celular): tabla ampliada
    add({ t: m5.cuotas - 0.2, ampliar: 'tabla', ancho: 1010, y: 1080, titulo: 'TUS CUOTAS', marca: 'voucher', tMarca: m5.adjuntas, hasta: S[5].speechEnd + 0.35 });
    add({ t: m5.voucher - 0.05, chip: 'Adjunta tu voucher', icono: 'clipboard', lado: 'centro', y: 1468, dorado: true, hasta: S[5].speechEnd + 0.35 });
  }

  // ------------------------------------------------------------ 6 · Mensajes
  if (hz) add({ t: T.nav[5] - 0.2, clic: 'navMensajes' });
  else add({ t: T.nav[5] - 0.75, clic: 'menu' }, { t: T.nav[5] - 0.62, menu: 'menu_pagos', hasta: T.nav[5] }, { t: T.nav[5] - 0.15, clic: 'mensajes', cap: 'menu_pagos' });
  add({ t: T.nav[5], ir: 'mensajes', modo: 'velo', dur: 0.5, desde: 64 });
  const finChat = m6.y_2 - 0.55;                    // antes de «y con el Resumen Inteligente»
  if (hz) {
    add({ t: T.nav[5] + 0.45, scroll: 99999, dur: 1.1 }, { t: m6.chateas - 0.45, zoom: ['excel', 'ultimo'], z: 1.3, dur: 0.8 });
    add({ t: m6.chateas - 0.05, foco: 'ultimo', hasta: m6.envias - 0.15 }, { t: m6.chateas + 0.05, chip: 'Chatea con tu asesor', caja: 'ultimo', icono: 'bubble', lado: 'arriba', hasta: m6.envias - 0.15 });
    add({ t: m6.envias, foco: 'excel', hasta: m6.notas - 0.15 }, { t: m6.archivos - 0.05, chip: 'Envía archivos', caja: 'excel', icono: 'folder', lado: 'arriba', hasta: m6.notas - 0.15 });
    add({ t: m6.archivos + 0.15, clic: 'adjuntar' });
    add({ t: m6.notas - 0.05, foco: 'voz', hasta: finChat + 0.1 }, { t: m6.notas + 0.05, chip: 'Y notas de voz', caja: 'voz', icono: 'mic', lado: 'arriba', dorado: true, hasta: finChat + 0.1 });
    add({ t: m6.voz + 0.05, clic: 'microfono' });
    add({ t: finChat, scroll: 0, dur: 0.55 }, { t: finChat, zoom: null, dur: 0.6 });
  } else {
    add({ t: T.nav[5] + 0.45, scroll: ['excel', 'voz'], dur: 1.0 });
    add({ t: m6.chateas - 0.05, foco: 'ultimo', hasta: m6.envias - 0.15 }, { t: m6.chateas + 0.05, chip: 'Chatea con tu asesor', caja: 'ultimo', icono: 'bubble', lado: 'der', hasta: m6.envias - 0.15 });
    add({ t: m6.envias, foco: 'excel', hasta: m6.notas - 0.15 }, { t: m6.archivos - 0.05, chip: 'Envía archivos', caja: 'excel', icono: 'folder', lado: 'izq', hasta: m6.notas - 0.15 });
    add({ t: m6.notas - 0.05, foco: 'voz', hasta: finChat + 0.1 }, { t: m6.notas + 0.05, chip: 'Y notas de voz', caja: 'voz', icono: 'mic', lado: 'izq', dorado: true, hasta: finChat + 0.1 });
    add({ t: finChat, scroll: 0, dur: 0.55 });
  }
  add({ t: m6.resumen - 0.05, clic: 'resumen' });
  add({ t: m6.resumen + 0.12, ir: 'resumen', modo: 'fundido', dur: 0.35 });
  if (hz) add({ t: m6.resumen + 0.45, zoom: 'modal', z: 1.45, dur: 0.8 });
  add({ t: m6.repasas - 0.25, foco: 'ejecutivo', hasta: m6.acordado - 0.05 }, { t: m6.inteligente + 0.1, chip: 'Resumen Inteligente del Chat', caja: hz ? 'modal' : 'ejecutivo', icono: 'bulb', dorado: true, lado: hz ? 'abajo' : 'centro', y: hz ? undefined : 1560, hasta: S[6].speechEnd + 0.3 });
  add({ t: m6.acordado - 0.05, foco: 'pasos', hasta: S[6].speechEnd + 0.3 });
  if (hz) add({ t: S[6].speechEnd + 0.15, zoom: null, dur: 0.5 });

  // ------------------------------------------------------------ 7 · Mi Cuenta y buscador
  add({ t: T.nav[6] - 0.75, ir: 'mensajes', modo: 'fundido', dur: 0.3 });     // se cierra el resumen
  if (hz) add({ t: T.nav[6] - 0.2, clic: 'navCuenta' });
  else add({ t: T.nav[6] - 0.55, clic: 'menu' }, { t: T.nav[6] - 0.45, menu: 'menu_mensajes', hasta: T.nav[6] }, { t: T.nav[6] - 0.12, clic: 'cuenta', cap: 'menu_mensajes' });
  add({ t: T.nav[6], ir: 'cuenta', modo: 'velo', dur: 0.5, desde: 64 });
  add({ t: m7.cambias - 0.55, scroll: 'clave', dur: 0.6 });
  if (hz) {
    add({ t: m7.cambias - 0.52, zoom: 'clave', z: 1.45, dur: 0.75 });
    add({ t: m7.cambias - 0.1, foco: 'clave', hasta: m7.vinculas - 0.25 }, { t: m7.cambias, chip: 'Cambia tu contraseña', caja: 'clave', icono: 'lock', lado: 'arriba', hasta: m7.vinculas - 0.25 });
    add({ t: m7.vinculas - 0.5, scroll: 'google', dur: 0.6 }, { t: m7.vinculas - 0.48, zoom: 'google', z: 1.55, dur: 0.7 });
    add({ t: m7.vinculas - 0.05, foco: 'google', hasta: m7.y - 0.1 }, { t: m7.vinculas + 0.05, chip: 'Vincula tu cuenta de Google', caja: 'google', icono: 'shield', dorado: true, hasta: m7.y - 0.1 });
    add({ t: m7.y - 0.35, zoom: null, dur: 0.6 }, { t: m7.y - 0.35, scroll: 0, dur: 0.5 });
  } else {
    add({ t: m7.cambias - 0.0, foco: 'clave', hasta: m7.vinculas - 0.35 }, { t: m7.cambias + 0.05, chip: 'Cambia tu contraseña', caja: 'clave', icono: 'lock', lado: 'izq', hasta: m7.vinculas - 0.35 });
    add({ t: m7.vinculas - 0.45, scroll: 'google', dur: 0.55 });
    add({ t: m7.vinculas + 0.05, foco: 'google', hasta: m7.y - 0.2 }, { t: m7.vinculas + 0.1, chip: 'Tu cuenta de Google', caja: 'google', icono: 'shield', lado: 'der', dorado: true, hasta: m7.y - 0.2 });
    add({ t: m7.y - 0.3, scroll: 0, dur: 0.5 });
  }
  add({ t: m7.buscador - 0.05, clic: 'buscar' });
  add({ t: m7.buscador + 0.15, ir: 'buscador', modo: 'fundido', dur: 0.3 });
  if (hz) add({ t: m7.buscador + 0.45, zoom: 'paleta', z: 1.25, dur: 0.8 });
  add({ t: m7.llegas - 0.15, foco: 'opciones', hasta: T.fin + 0.2, pad: 4 }, { t: m7.llegas - 0.05, chip: 'Ve a cualquier sección', caja: hz ? 'paleta' : 'opciones', icono: 'search', dorado: true, lado: hz ? 'abajo' : 'centro', y: hz ? undefined : 1500, hasta: T.fin + 0.2 });

  // nada de lo resaltado sigue en pantalla cuando se va a otra sección (en el celular, antes de abrir el menú ☰)
  const navs = T.nav.slice(1);
  for (const a of A) {
    if (a.hasta == null || a.menu) continue;
    const tn = navs.find((x) => x > a.t + 0.05);
    if (tn) a.hasta = Math.min(a.hasta, tn - (hz ? 0.3 : 0.85));
  }

  const motor = crearMotor(L, 't', A);

  // pasos: índice activo en cada momento (cambia con la pantalla)
  const pasoEn = (t) => { let i = -1; T.nav.forEach((tn, k) => { if (t >= tn - 0.05) i = k; }); return i; };

  let ctx = null;
  function renderFrame(c, t) {
    ctx = c;
    if (t < T.fin) {
      const cine = 1 - E.inOutCubic(prog(t, T.dev - 0.5, 1.0));
      fondo(ctx, t, L, { fx: hz ? 0.42 : 0.55, fy: 0.5, zoom: 1.08 + 0.04 * prog(t, 0, T.fin), nitida: cine, oscuro: 0.82 - 0.3 * cine });
      apertura(ctx, t, L, { portal: 'Portal del Cliente', kOut: prog(t, T.dev - 0.35, 0.5) });
      const ent = E.outCubic(prog(t, T.dev, 0.9));
      if (ent > 0) motor.dibujar(ctx, t, { entrada: ent });
      // dirección del portal sobre el dispositivo, mientras se ingresa
      const kw = E.outCubic(prog(t, S[1].speechStart - 0.15, 0.4)) * (1 - E.inCubic(prog(t, T.ingresar - 0.2, 0.3)));
      if (kw > 0) pildoraWeb(ctx, hz ? L.escena.x : 540, hz ? 112 : 372, kw, { size: hz ? 28 : 30 });
      const paso = pasoEn(t);
      if (hz) pasosLaterales(ctx, t, L, PASOS, paso, T.nav[Math.max(0, paso)], { kIn: prog(t, T.dev + 0.1, 0.6), titulo: 'PORTAL DEL CLIENTE', subtitulo: 'Paso a paso' });
      else if (paso >= 0) {
        const tIn = T.nav[paso] + (paso === 0 ? 0.25 : 0.05);
        const tOut = paso + 1 < T.nav.length ? T.nav[paso + 1] - 0.3 : T.fin - 0.3;
        sceneTitle(ctx, t, { kicker: `PASO ${paso + 1} DE ${PASOS.length}`, title: PASOS[paso], tIn, tOut, y: 214, size: 56 });
      }
      destellos(ctx, hz ? 1500 : 930, hz ? 230 : 560, 46, t, clamp((t - M[6].resumen - 0.3) / 0.4) * (1 - clamp((t - M[6].resumen - 2.0) / 0.5)));
    } else {
      fondo(ctx, t, L, { fx: 0.32, zoom: 1.12, oscuro: 0.84 });
      cierreTutorial(ctx, t, L, {
        tIn: T.fin + 0.05, portal: 'PORTAL DEL CLIENTE', pregunta: '¿Tienes dudas?', tWa: M[8].escribenos - 0.15,
        tWeb: M[8].whatsapp + 0.35, lema: 'Tu asesor, siempre cerca.', tLema: M[8].tu - 0.1,
      });
    }
    barridoEscena(ctx, t, T.fin, L);
    barraSuperior(ctx, t, L, { end: END, sello: hz ? 'TUTORIAL · PORTAL DEL CLIENTE' : 'TUTORIAL', alpha: clamp((t - 0.2) / 0.4) });
    subtitulos(ctx, t, SUBS, L);
    sparkBurst(ctx, t, M[8].escribenos - 0.15, L.W / 2, hz ? 700 : 1120, { n: 12, dist: 380, color: PT.doradoSuave, seed: 77, size: 16, dur: 0.8 });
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
  T.nav.slice(1).forEach((tn) => cue(tn - 0.05, 'whoosh', { dur: 0.4, gain: 0.2 }));
  cue(M[6].resumen + 0.15, 'shimmer', { gain: 0.32 });
  cue(T.fin - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 });
  cue(T.fin + 0.05, 'logo', { gain: 0.6 });
  cue(M[8].escribenos - 0.15, 'pop_big', { gain: 0.4 });
  cue(M[8].whatsapp + 0.35, 'pop', { pitch: 1.25, gain: 0.35 });
  cue(M[8].tu - 0.1, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output, width: L.W, height: L.H, crf: 21 };
}
