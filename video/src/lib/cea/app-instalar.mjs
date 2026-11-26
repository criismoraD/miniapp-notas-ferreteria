// GROUP CEA · «Instala la app del Portal» (APK) — vertical 9:16, ≈ 45 s, solo voz. Pantallas REALES del portal V0.28
// (assets/portal/tut_n_*) y las de Android dibujadas por código (android.mjs):
//  0) Apertura «TUTORIAL · App del Portal»; sube el celular con su pantalla de inicio (todavía sin la app).
//  1) Descarga: el QR grande aterriza en la cámara del celular, o el enlace que GROUP CEA le envía al cliente;
//     «Descargar» → «Descarga completa».
//  2) Instalación: «Permitir de esta fuente» y «Instalar» → «App instalada».
//  3) Ingreso: la app arranca, correo y contraseña (pantalla real) e «Ingresar» → Mi Expediente con el menú inferior.
//  4) Notificaciones: permiso de Android → «Este dispositivo está vinculado» (real) → aviso con la app cerrada.
//  5) Actualizaciones: «Hay una versión nueva disponible» (real) → «Actualizar».
//  Cierre: logo, QR de descarga, «o abre el enlace que te enviamos», WhatsApp · «Tu asesor, siempre cerca.»
import { clamp, E, prog, spring } from '../core.mjs';
import { sparkBurst } from '../fx.mjs';
import { buildSubs } from './explica.mjs';
import { PT } from './portal.mjs';
import { cargarTutorial, crearMotor, fondo, barraSuperior, subtitulos, barridoEscena, apertura, sceneTitle, geom } from './tutorial.mjs';
import * as AN from './android.mjs';
import { capasAndroid, tarjetaQR, cierreApp } from './app-portal.mjs';

const PASOS = ['Descarga', 'Instalación', 'Ingreso', 'Notificaciones', 'Actualizaciones'];
const MSG = { titulo: 'Nuevo mensaje de tu asesor', cuerpo: 'Mg. Carlos Medina: Claro: el jueves a las 7:00 p. m. por videollamada. Te envío el enlace por aquí.' };

export async function storyboardInstalar(tl, L, { output }) {
  await cargarTutorial('n', L);
  await AN.cargarAndroid();
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S = ['s1_intro', 's2_qr', 's3_instalar', 's4_ingresar', 's5_avisos', 's6_actualizar', 's7_cierre'].map(seg);
  const M = S.map((s) => s.marks);
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: 30 });
  const G = geom(L);
  const Z = AN.zona(G);

  // ------------------------------------------------------------ tiempos (marcas de cada palabra)
  const T = {};
  T.dev = M[0].asi - 0.35;                                     // sube el celular («así instalas la app…»)
  T.nav = [S[1].speechStart - 0.35, S[2].speechStart - 0.3, S[3].speechStart - 0.25, S[4].speechStart - 0.3, S[5].speechStart - 0.35];
  T.fin = S[6].speechStart - 0.45;
  // 1 · descarga
  T.camara = S[1].speechStart - 0.3;
  T.qr = M[1].escanea - 0.15;
  T.vuelo = M[1].celular - 0.05;                               // el QR viaja al visor de la cámara
  T.detecta = T.vuelo + 0.6;
  T.mensaje = Math.max(M[1].o - 0.15, T.detecta + 0.45);       // «o abre el enlace que te enviaremos»
  T.enlace = M[1].enviaremos + 0.2;
  T.descarga = T.enlace + 0.35;
  T.descargar = Math.max(T.descarga + 0.45, M[1].descarga);
  T.progreso = T.descargar + 0.2;
  T.lista = Math.max(T.progreso + 0.9, M[1].aplicacion + 0.3);
  // 2 · instalación
  T.abrir1 = M[2].abrelo - 0.05;
  T.fuente = M[2].abrelo + 0.4;
  T.toggle = M[2].permite + 0.1;
  T.instalar = M[2].fuente + 0.35;
  T.instalarToque = M[2].instalar_2 - 0.05;
  T.instalando = T.instalarToque + 0.2;
  T.instalada = Math.min(T.instalando + 0.9, S[3].speechStart - 0.45);
  // 3 · ingreso
  T.abrir2 = M[3].abre - 0.05;
  T.arranque = T.abrir2 + 0.25;
  T.login = Math.min(T.arranque + 0.9, M[3].correo - 0.45);
  T.ingresar = S[3].speechEnd + 0.15;
  T.expediente = T.ingresar + 0.25;
  // 4 · notificaciones
  T.permiso = M[4].permite - 0.15;
  T.permitir = M[4].notificaciones + 0.3;
  T.cuenta = T.permitir + 0.45;
  T.bloqueo = M[4].avisaremos - 0.1;
  T.aviso = M[4].avisaremos + 0.25;
  // 5 · actualizaciones
  T.actualizar = S[5].speechStart - 0.4;
  T.actualizarToque = M[5].actualizar + 0.05;
  // música (build_music_cea, versión suave)
  T.soft = 1;
  T.morph = T.dev;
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
  add({ t: 0, ir: 'login' });                                  // (tapada por las pantallas de Android hasta el arranque)
  add({ t: M[3].correo - 0.12, escribir: 'correo', cap: 'login_lleno', dur: 0.7 });
  add({ t: M[3].contrasena - 0.05, escribir: 'clave', cap: 'login_lleno', dur: 0.5 });
  add({ t: T.ingresar - 0.05, clic: 'ingresar' });
  add({ t: T.expediente, ir: 'apk_inicio', modo: 'velo' });
  add({ t: T.cuenta, ir: 'apk_cuenta', modo: 'velo' });
  add({ t: M[4].vinculado - 0.15, foco: 'estado', hasta: T.bloqueo - 0.1, pad: 8 });
  add({ t: T.actualizar, ir: 'apk_actualizar', modo: 'corte' });
  add({ t: M[5].version - 0.15, foco: 'aviso', hasta: T.fin - 0.2 });
  add({ t: T.actualizarToque, clic: 'actualizar' });
  // etiquetas
  add({ t: M[0].app - 0.1, chip: 'Solo celulares Android', icono: 'celular', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.camara - 0.15 });
  add({ t: T.mensaje + 0.15, chip: 'O el enlace que te enviamos', icono: 'bubble', dorado: true, lado: 'izq', y: CHIP_Y, hasta: T.descargar - 0.1 });
  add({ t: T.descargar + 0.05, chip: 'Descarga la app', icono: 'folder', lado: 'izq', y: CHIP_Y, hasta: T.nav[1] - 0.2 });
  add({ t: T.toggle - 0.05, chip: 'Permite esta fuente', icono: 'shield', dorado: true, lado: 'der', y: CHIP_Y, hasta: T.instalar - 0.05 });
  add({ t: T.instalarToque - 0.1, chip: 'Toca Instalar', icono: 'play', lado: 'izq', y: CHIP_Y, hasta: T.nav[2] - 0.15 });
  add({ t: M[3].correo - 0.1, chip: 'Tu correo y tu contraseña', icono: 'lock', lado: 'der', y: CHIP_Y, hasta: T.ingresar + 0.2 });
  add({ t: T.permiso + 0.05, chip: 'Permite las notificaciones', icono: 'bell', dorado: true, lado: 'izq', y: CHIP_Y, hasta: T.cuenta - 0.05 });
  add({ t: M[4].vinculado - 0.1, chip: 'Dispositivo vinculado', icono: 'celular', lado: 'der', y: CHIP_Y, hasta: T.bloqueo - 0.1 });
  add({ t: M[4].aunque - 0.05, chip: 'Aunque la app esté cerrada', icono: 'bell', dorado: true, lado: 'izq', y: CHIP_Y, hasta: T.actualizar - 0.2 });
  add({ t: M[5].version - 0.1, chip: 'Hay una versión nueva', icono: 'trend', dorado: true, lado: 'der', y: CHIP_Y, hasta: M[5].toca - 0.15 });
  add({ t: M[5].toca - 0.05, chip: 'Toca Actualizar', icono: 'play', lado: 'izq', y: CHIP_Y, hasta: T.fin - 0.25 });
  const motor = crearMotor(L, 'n', A);

  // ------------------------------------------------------------ pantallas de Android (encima o en lugar de las reales)
  const destino = { x: Z.X(195), y: Z.Y(400), lado: 236 * G.k };   // el QR dentro del visor de la cámara
  const capas = capasAndroid([
    { t0: 0, t1: T.camara + 0.25, sale: 0, estado: 'transparente', dibujo: (c, g, t) => AN.inicio(c, g, { t, app: 0 }) },
    { t0: T.camara, t1: T.mensaje + 0.25, sale: 0, estado: 'negro', dibujo: (c, g, t) => AN.camara(c, g, { t, qr: clamp((t - T.vuelo - 0.32) / 0.18), detectado: clamp((t - T.detecta) / 0.3) }) },
    { t0: T.mensaje, t1: T.descarga + 0.2, sale: 0, estado: 'claro', dibujo: (c, g, t) => AN.mensajeEnlace(c, g, { t, k: clamp((t - T.mensaje - 0.1) / 0.3), toqueEnlace: T.enlace }) },
    { t0: T.descarga, t1: T.lista + 0.05, sale: 0, entra: 0.12, estado: 'claro', dibujo: (c, g, t) => AN.descarga(c, g, { t, k: clamp((t - T.descarga) / 0.35), fase: t < T.progreso ? 'pregunta' : 'progreso', p: prog(t, T.progreso, T.lista - T.progreso - 0.1), toque: T.descargar }) },
    { t0: T.lista, t1: T.fuente + 0.2, sale: 0, entra: 0, estado: 'claro', dibujo: (c, g, t) => AN.descarga(c, g, { t, k: clamp((t - T.lista) / 0.3), fase: 'lista', toque: T.abrir1 }) },
    { t0: T.fuente, t1: T.instalar + 0.2, sale: 0, estado: 'claro', dibujo: (c, g, t) => AN.fuente(c, g, { t, on: clamp((t - T.toggle - 0.1) / 0.25), toque: T.toggle }) },
    { t0: T.instalar, t1: T.arranque + 0.2, sale: 0, entra: 0.12, estado: 'claro', dibujo: (c, g, t) => AN.instalar(c, g, { t, k: clamp((t - T.instalar) / 0.3), fase: t < T.instalando ? 'pregunta' : t < T.instalada ? 'progreso' : 'lista', p: prog(t, T.instalando, T.instalada - T.instalando), toque: t < T.instalando + 0.1 ? T.instalarToque : T.abrir2 }) },
    { t0: T.arranque, t1: T.login + 0.3, entra: 0.2, sale: 0.3, dibujo: (c, g, t) => AN.arranque(c, g, { t, p: clamp((t - T.arranque) / 0.4) }) },
    { t0: T.permiso, t1: T.cuenta + 0.05, opaco: false, entra: 0, sale: 0.15, dibujo: (c, g, t) => AN.permisoApp(c, g, { t, k: clamp((t - T.permiso) / 0.3) * (1 - clamp((t - T.permitir - 0.15) / 0.25)), toque: T.permitir }) },
    { t0: T.bloqueo, t1: T.actualizar + 0.3, entra: 0.25, sale: 0.3, estado: 'transparente', dibujo: (c, g, t) => AN.bloqueo(c, g, { t, notifs: [{ ...MSG, k: clamp((t - T.aviso) / 0.35) }] }) },
  ]);

  const pasoEn = (t) => { let i = -1; T.nav.forEach((tn, k) => { if (t >= tn - 0.05) i = k; }); return i; };

  let ctx = null;
  function renderFrame(c, t) {
    ctx = c;
    if (t < T.fin) {
      const cine = 1 - E.inOutCubic(prog(t, T.dev - 0.5, 1.0));
      fondo(ctx, t, L, { fx: 0.55, fy: 0.5, zoom: 1.08 + 0.04 * prog(t, 0, T.fin), nitida: cine, oscuro: 0.82 - 0.3 * cine });
      apertura(ctx, t, L, { portal: 'App del Portal', kOut: prog(t, T.dev - 0.35, 0.5) });
      const ent = E.outCubic(prog(t, T.dev, 0.9));
      if (ent > 0) motor.dibujar(ctx, t, { entrada: ent, pantalla: capas });
      // QR grande que aterriza en la cámara del celular
      if (t < T.vuelo + 0.6) tarjetaQR(ctx, t, { k: spring(t - T.qr, 2.6, 0.62), vuelo: prog(t, T.vuelo, 0.5), destino });
      const paso = pasoEn(t);
      if (paso >= 0) {
        const tIn = T.nav[paso] + 0.05;
        const tOut = paso + 1 < T.nav.length ? T.nav[paso + 1] - 0.3 : T.fin - 0.3;
        sceneTitle(ctx, t, { kicker: `PASO ${paso + 1} DE ${PASOS.length}`, title: PASOS[paso], tIn, tOut, y: 214, size: 56 });
      }
      sparkBurst(ctx, t, T.instalada + 0.05, L.W / 2, 860, { n: 12, dist: 320, color: PT.doradoSuave, seed: 41, size: 15, dur: 0.75 });
    } else {
      fondo(ctx, t, L, { fx: 0.32, zoom: 1.12, oscuro: 0.84 });
      cierreApp(ctx, t, L, { tIn: T.fin + 0.05, lema: 'Tu asesor, siempre cerca.', tLema: M[6].tu - 0.1 });
    }
    barridoEscena(ctx, t, T.fin, L);
    barraSuperior(ctx, t, L, { end: END, sello: 'TUTORIAL', alpha: clamp((t - 0.2) / 0.4) });
    subtitulos(ctx, t, SUBS, L);
  }

  // ------------------------------------------------------------ sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.15, 'logo', { gain: 0.45 });
  cue(T.dev, 'swoosh_up', { gain: 0.4 });
  for (const a of motor.A) {
    if (a.clic != null) cue(a.t, 'tap', { gain: 0.32 });
    if (a.escribir) cue(a.t, 'typing', { gain: 0.32, dur: (a.dur ?? 0.7) - 0.05 });
    if (a.chip) cue(a.t + 0.02, 'pop', { gain: 0.22, pitch: 1.05, pan: a.lado === 'izq' ? -0.35 : a.lado === 'der' ? 0.35 : 0 });
  }
  for (const tt of [T.enlace, T.descargar, T.abrir1, T.toggle, T.instalarToque, T.abrir2, T.permitir]) cue(tt, 'tap', { gain: 0.32 });
  T.nav.forEach((tn) => cue(tn - 0.05, 'whoosh', { dur: 0.4, gain: 0.2 }));
  cue(T.qr, 'pop_big', { gain: 0.34 });
  cue(T.vuelo, 'swipe', { gain: 0.3 });
  cue(T.vuelo + 0.45, 'scan', { gain: 0.24 });
  cue(T.detecta, 'blip', { gain: 0.3 });
  cue(T.lista, 'success_small', { gain: 0.3 });
  cue(T.instalada, 'success', { gain: 0.3 });
  cue(T.aviso, 'blip', { gain: 0.32, pitch: 1.2 });
  cue(T.fin - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 });
  cue(T.fin + 0.05, 'logo', { gain: 0.6 });
  cue(T.fin + 0.55, 'pop_big', { gain: 0.34 });
  cue(M[6].tu - 0.1, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output, width: L.W, height: L.H, crf: 21 };
}
