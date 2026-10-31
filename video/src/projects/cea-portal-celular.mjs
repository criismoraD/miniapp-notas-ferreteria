// GROUP CEA · Portal del Cliente — opción 2, versión CELULAR (≈ 40 s): misma locución y mismo ritmo que
// cea-portal-motion, pero todo el recorrido se ve en el celular, grande y al centro (pantallas REALES del portal en
// su vista móvil, con desplazamiento real de la página y la cabecera fija del portal). La laptop aparece solo como
// opción secundaria, cuando la voz dice «o tu computadora».
//  1) Gancho: titular cinético + burbujas tesista ↔ asesor (igual que la opción 2).
//  2) Oficina de GROUP CEA → logo y «Portal del Cliente» → sube el celular: inicio de sesión → Mi Expediente;
//     «paso a paso»: la página baja hasta la Ruta Académica; «junto a tu asesor»: hasta «Mi asesor asignado».
//  3) Mensajes: archivo adjunto, respuesta del asesor y el hilo de la conversación; «desde tu celular»; «o tu
//     computadora»: el celular se hace a un lado y entra la laptop con el mismo chat («También en tu computadora»).
//  4) Asistentes de IA en el celular: «Mejorar con IA» (antes → después), «Transcribir audio/video» y «Resumen con IA».
//  5) Todo en un solo lugar: avance (68 %), fecha de entrega y versiones entregadas (la página baja hasta ellas).
//  6) Cierre: «¿Aún no tienes acceso? Contrata tu asesoría» + WhatsApp · «Tu asesor, siempre cerca».
import { clamp, E, lerp, prog, spring, rgba } from '../lib/core.mjs';
import { rr } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos, LOGO, drawLogo } from '../lib/cea/brand.mjs';
import { buildSubs, drawSubs, sceneTitle, wipe } from '../lib/cea/explica.mjs';
import { PT, oro, caja, loadPortal, bgPortal, topBarPortal, phone, laptop, camara, foco, toque, etiqueta, destellos, barrido, endPortal, ganchoChat, txt } from '../lib/cea/portal.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadPortal();

// Disposición (la versión con el búho, cea-portal-celular-buho, la ajusta). chips: [lado, y] de cada etiqueta.
export const LAYOUT_CELULAR = {
  PH: { x: 540, y: 1010, w: 600 },          // celular protagonista: pantalla 558 × 1208, entre título y subtítulos
  laptop: { x: 380, y: 1040, w: 660 },      // laptop secundaria («o tu computadora»)
  celLaptop: 790,                           // x del celular cuando entra la laptop
  lemaX: null,                              // null: el lema va centrado bajo el panel de cierre
  chips: {
    paso: ['izq', 1465], junto: ['der', 1340],
    archivos: ['der', 845], recibe: ['der', 1450], hilo: ['izq', 1010], celular: ['der', 1480], compu: ['izq', 1370],
    mejorar: ['der', 1290], transcribir: ['der', 1376], resumir: ['centro', 1566],
    avance: ['izq', 1385], fecha: ['der', 790], versiones: ['der', 1100], avance2: ['izq', 820], fecha2: ['izq', 1370],
    todo: ['centro', 1578],
  },
};
const HDR = 64;                    // cabecera fija («sticky») del portal, en px CSS
const ESTADO = 50;                 // barra de estado del teléfono (hora, señal, batería), en px CSS
const VISTA = 844 - ESTADO;        // alto visible de la página en el celular (pantalla de 390 × 844)
const FIN_EXP = 2731;              // fin real de la página «Mi Expediente» en la captura de página completa
const MAXS = FIN_EXP - VISTA;
// «Versiones entregadas y validadas» (medida sobre expediente_movil.jpg; el capturador no la marca)
const VERSIONES = [16, 2114, 358, 528];
// desplazamiento que centra un elemento en la zona visible (debajo de la cabecera fija)
const centrar = (b) => clamp(b[1] + b[3] / 2 - (HDR + (VISTA - HDR) / 2), 0, MAXS);
// desplazamiento por tramos con aceleración suave: pasos = [[t0, scroll], …]
function recorrido(t, pasos, d = 0.6) {
  let v = pasos[0][1];
  for (let i = 1; i < pasos.length; i++) v = lerp(v, pasos[i][1], E.inOutCubic(prog(t, pasos[i][0], d)));
  return v;
}

/**
 * Storyboard de la versión celular. layout: disposición (LAYOUT_CELULAR por defecto); capa(ctx, t, T): capa extra
 * que se dibuja al final de cada fotograma (p. ej. el búho); output: nombre del MP4.
 */
export function storyboardCelular(tl, { layout = LAYOUT_CELULAR, capa = null, output = 'group-cea_portal-cliente_celular_40s_9x16.mp4' } = {}) {
  const { PH } = layout;
  const C = layout.chips;
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_portal'), S3 = seg('s3_chat'), S4 = seg('s4_ia'), S5 = seg('s5_todo'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: 30 });

  // mismos tiempos (y marcas de música) que la opción 2
  const T = {};
  T.sw = [0, S2.speechStart - 0.3, S3.speechStart - 0.3, S4.speechStart - 0.3, S5.speechStart - 0.3, S6.speechStart - 0.35];
  T.end = T.sw[5];
  T.morph = T.step1 = T.sw[1];
  T.h2 = T.sw[2];
  T.h3 = T.sw[3];
  T.recuerda = S5.speechStart - 0.1;
  T.brk = 1.4;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S5.speechEnd - 1.0);
  T.final = END - 1.35;
  // 1
  T.l1 = M1.tesis - 0.1;
  T.l2 = M1.avanza - 0.05;
  T.l3 = M1.cuando - 0.05;
  T.l4 = M1.con - 0.05;
  T.b1 = M1.mejor;
  T.b2 = M1.contacto + 0.1;
  // 2
  T.logo = M2.grupo - 0.1;
  T.titulo = M2.portal - 0.05;
  T.app = M2.app - 0.15;
  T.exp = M2.seguir;
  T.paso = M2.paso - 0.1;
  T.junto = M2.junto - 0.1;
  // 3
  T.chatea = M3.chatea;
  T.archivos = M3.archivos - 0.15;
  T.recibe = M3.recibe - 0.05;
  T.hilo = M3.mismo - 0.1;
  T.celular = M3.celular - 0.1;
  T.compu = M3.computadora - 0.1;
  // 4
  T.ia = M4.asistentes;
  T.mejorar = M4.mejorar - 0.25;
  T.transcribir = M4.transcribir - 0.15;
  T.resumir = M4.resumir - 0.2;
  // 5
  T.avance = M5.avance - 0.15;
  T.fecha = M5.fecha - 0.1;
  T.versiones = M5.versiones - 0.1;
  T.todo = M5.todo - 0.1;
  // 6
  T.wa = M6.contrata;
  T.escribe = M6.escribenos;
  T.lema = M6.grupo - 0.1;

  const be = (k) => caja('expediente_movil', k);
  const S_RUTA = centrar(be('ruta')), S_ASESOR = centrar(be('asesor'));
  const S_AVANCE = 150;            // se ven a la vez «Faltan 48 días…» (fecha de entrega) y el avance acumulado

  let ctx = null;

  /** Etiqueta lateral: lado 'izq' | 'der' | 'centro'. out: momento en que se retira. */
  function chip(texto, lado, y, t0, t, { icono = null, dorado = false, size = 26, h = 68, out = null } = {}) {
    let k = spring(t - t0, 3, 0.5);
    if (out != null) k *= 1 - E.inCubic(prog(t, out, 0.3));
    const x = lado === 'izq' ? 36 : lado === 'der' ? 1044 : PH.x;
    return etiqueta(ctx, x, y, texto, {
      k, icono, size, h, align: lado === 'izq' ? 'left' : lado === 'der' ? 'right' : 'center',
      fondo: dorado ? (a, b) => oro(ctx, a, 0, b, 0) : '#FFFFFF', iconoFondo: dorado ? PT.tinta : PT.azul,
    });
  }

  // ------------------------------------------------------------ 1 · gancho
  function scene1(t) {
    bgPortal(ctx, t, { fx: 0.62, zoom: 1.25, oscuro: 0.82 });
    const linea = (s, y, size, color, t0) => {
      const p = E.outCubic(prog(t, t0, 0.45));
      if (p <= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y - size * 1.05, 1080 * p + 40, size * 1.5);
      ctx.clip();
      txt(ctx, s, 80, y + (1 - p) * 20, { size, font: 'M900', color, align: 'left' });
      ctx.restore();
    };
    linea('Tu tesis', 520, 108, '#FFFFFF', T.l1);
    linea('avanza mejor', 640, 108, PT.doradoSuave, T.l2);
    linea('cuando estás en contacto', 740, 54, '#FFFFFF', T.l3);
    linea('con tu asesor.', 810, 54, '#FFFFFF', T.l4);
    ganchoChat(ctx, t, T.b1, T.b2);
  }

  // ------------------------------------------------------------ 2 · el portal, en el celular
  function scene2(t) {
    const cine = 1 - E.inOutCubic(prog(t, T.app, 0.6));
    const z = clamp((t - T.sw[1]) / (T.app - T.sw[1] + 0.6));
    bgPortal(ctx, t, { fx: lerp(0.5, 0.56, z), fy: lerp(0.55, 0.62, z), zoom: lerp(1.0, 1.3, z), nitida: cine, oscuro: lerp(0.8, 0.2, cine) });
    const kl = spring(t - T.logo, 2.6, 0.6) * (1 - E.inCubic(prog(t, T.app, 0.4)));
    if (kl > 0.001) {
      ctx.save();
      ctx.globalAlpha *= clamp(kl * 2);
      ctx.fillStyle = 'rgba(8,33,58,0.55)';
      rr(ctx, 120, 300, 840, 560, 40);
      ctx.fill();
      ctx.restore();
      drawLogo(ctx, LOGO.fullNeg, 540, 520, 420, { alpha: clamp(kl * 2), scale: lerp(0.8, 1, kl) });
    }
    const kt = E.outCubic(prog(t, T.titulo, 0.45)) * (1 - E.inCubic(prog(t, T.app, 0.4)));
    if (kt > 0) txt(ctx, 'Portal del Cliente', 540, 800 + (1 - kt) * 20, { size: 72, font: 'M900', color: rgba('#FFFFFF', kt) });
    if (t > T.app - 0.05) sceneTitle(ctx, t, { kicker: 'GROUP CEA', title: 'Portal del Cliente', tIn: T.app, y: 232, size: 56 });
    const k = spring(t - T.app, 2.4, 0.6);
    if (k <= 0.001) return;
    const pe = clamp((t - T.exp) / 0.4);
    const sc = recorrido(t, [[0, 0], [T.paso - 0.45, S_RUTA], [T.junto - 0.35, S_ASESOR]]);
    ctx.save();
    ctx.translate(0, (1 - k) * 1400);
    const m = phone(ctx, PH.x, PH.y, PH.w, {
      cap: pe >= 1 ? 'expediente_movil' : 'login_movil', scroll: pe >= 1 ? sc : 0, fijo: HDR, estado: ESTADO,
      otra: pe >= 1 ? null : { cap: 'expediente_movil', p: pe, modo: 'velo' },
    });
    foco(ctx, m.pant, m.map(be('ruta')), clamp((t - T.paso + 0.05) / 0.3) * (1 - clamp((t - T.junto + 0.4) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(be('asesor')), clamp((t - T.junto + 0.2) / 0.3), { pad: 6 });
    ctx.restore();
    chip('Tu tesis, paso a paso', ...C.paso, T.paso, t, { icono: 'flow', out: T.junto - 0.35 });
    chip('Junto a tu asesor', ...C.junto, T.junto, t, { icono: 'bubble', dorado: true });
  }

  // hilo de la conversación: línea dorada que une los mensajes (alto de cada burbuja medido en la captura)
  const MSJ = [127, 327, 506, 645, 741];
  function hilo(m, p, a) {
    if (p <= 0.001 || a <= 0.001) return;
    const [x] = m.map([17, 0, 0, 0], 0);
    const ya = m.map([0, MSJ[0] + 12, 0, 0], 0)[1], yb = m.map([0, VISTA - 6, 0, 0], 0)[1];
    const y = lerp(ya, yb, E.outCubic(p));
    ctx.save();
    ctx.globalAlpha *= a;
    rr(ctx, m.pant[0], m.pant[1], m.pant[2], m.pant[3], 0);
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = oro(ctx, 0, ya, 0, yb);
    ctx.shadowColor = PT.dorado;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x, ya);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (const v of MSJ) {
      const yy = m.map([0, v + 12, 0, 0], 0)[1];
      const kp = clamp((y - yy) / 30);
      if (kp <= 0) continue;
      ctx.beginPath();
      ctx.arc(x, yy, 11 * E.outBack(kp), 0, Math.PI * 2);
      ctx.fillStyle = PT.dorado;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · mensajes (y la laptop, como opción secundaria)
  function scene3(t) {
    bgPortal(ctx, t, { fx: 0.58, zoom: 1.2, oscuro: 0.82 });
    const kc = E.inOutCubic(prog(t, T.compu - 0.3, 0.7));          // el celular se hace a un lado; entra la laptop
    if (kc > 0.001) {
      ctx.save();
      ctx.globalAlpha *= clamp(kc * 1.6);
      laptop(ctx, lerp(-260, layout.laptop.x, kc), layout.laptop.y, layout.laptop.w, { cap: 'mensajes_pc', sombra: 0.45 });
      ctx.restore();
    }
    const ke = spring(t - T.sw[2] - 0.05, 2.6, 0.7);
    const pulso = Math.sin(Math.PI * clamp((t - T.celular) / 0.5));
    const s = lerp(0.94, 1, ke) * lerp(1, 0.8, kc) * (1 + 0.035 * pulso);
    ctx.save();
    ctx.translate(lerp(PH.x, layout.celLaptop, kc), PH.y);
    ctx.scale(s, s);
    ctx.translate(-PH.x, -PH.y);
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap: 'mensajes_movil', fijo: HDR, estado: ESTADO });
    const bm = (k) => caja('mensajes_movil', k);
    foco(ctx, m.pant, m.map(bm('adjunto')), clamp((t - T.archivos + 0.05) / 0.3) * (1 - clamp((t - T.recibe) / 0.2)), { pad: 5 });
    foco(ctx, m.pant, m.map(bm('ultimo')), clamp((t - T.recibe) / 0.3) * (1 - clamp((t - T.celular) / 0.25)), { pad: 5 });
    hilo(m, clamp((t - T.hilo) / 0.9), 1 - clamp((t - T.celular) / 0.3));
    ctx.restore();
    const fuera = T.compu - 0.35;
    chip('Comparte archivos', ...C.archivos, T.archivos + 0.1, t, { icono: 'folder', out: fuera });
    chip('Recibe sus respuestas', ...C.recibe, T.recibe + 0.1, t, { icono: 'bubble', out: T.celular - 0.1 });
    chip('Un mismo hilo', ...C.hilo, T.hilo + 0.2, t, { icono: 'flow', out: fuera });
    chip('Desde tu celular', ...C.celular, T.celular + 0.05, t, { icono: 'celular', dorado: true });
    chip('También en tu computadora', ...C.compu, T.compu + 0.15, t, { icono: 'laptop' });
  }

  // ------------------------------------------------------------ 4 · asistentes de IA
  function scene4(t) {
    bgPortal(ctx, t, { fx: 0.66, zoom: 1.2, oscuro: 0.82 });
    const pc = clamp((t - T.mejorar - 0.55) / 0.35);               // borrador: antes → después
    const pm = clamp((t - T.resumir) / 0.3);                        // → el chat
    const pr = clamp((t - T.resumir - 0.55) / 0.22);                // → «Resumen Inteligente del Chat»
    let cap, otra = null;
    if (pc < 1) { cap = 'borrador_antes_movil'; otra = { cap: 'borrador_despues_movil', p: pc }; }
    else if (pm < 1) { cap = 'borrador_despues_movil'; otra = { cap: 'mensajes_movil', p: pm, modo: 'velo', desde: HDR }; }
    else if (pr < 1) { cap = 'mensajes_movil'; otra = { cap: 'resumen_ia_movil', p: pr }; }
    else cap = 'resumen_ia_movil';
    // cámara: leve acercamiento mientras se trabaja el borrador (el celular sigue entre el título y los subtítulos)
    const zk = E.inOutCubic(prog(t, T.sw[3] + 0.2, 1.2)) * (1 - E.inOutCubic(prog(t, T.resumir - 0.1, 0.6)));
    const z = lerp(1, 1.04, zk);
    ctx.save();
    camara(ctx, PH.x, PH.y, PH.x, PH.y, z);
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap, otra, fijo: HDR, estado: ESTADO });
    const ba = (k) => caja('borrador_antes_movil', k), bd = (k) => caja('borrador_despues_movil', k);
    const mej = m.map(ba('mejorar'));
    toque(ctx, mej[0] + mej[2] / 2, mej[1] + mej[3] / 2, t, T.mejorar + 0.25);
    barrido(ctx, m.map(ba('editor')), clamp((t - T.mejorar - 0.3) / 0.7));
    foco(ctx, m.pant, m.map(bd('aviso')), clamp((t - T.mejorar - 1.0) / 0.3) * (1 - clamp((t - T.transcribir) / 0.2)), { pad: 4 });
    foco(ctx, m.pant, m.map(ba('transcribir')), clamp((t - T.transcribir) / 0.3) * (1 - clamp((t - T.resumir) / 0.2)), { pad: 4 });
    const rb = m.map(caja('mensajes_movil', 'resumen'));
    toque(ctx, rb[0] + rb[2] / 2, rb[1] + rb[3] / 2, t, T.resumir + 0.3);
    const br = (k) => caja('resumen_ia_movil', k);
    foco(ctx, m.pant, m.map(br('ejecutivo')), clamp((t - T.resumir - 0.9) / 0.3), { pad: 4 });
    ctx.restore();
    destellos(ctx, 960, 300, 46, t, clamp((t - T.ia) / 0.4) * (1 - clamp((t - T.ia - 1.8) / 0.5)));
    chip('Mejora tu redacción', ...C.mejorar, T.mejorar + 0.3, t, { icono: 'bulb', dorado: true, out: T.resumir - 0.1 });
    chip('Transcribe audios', ...C.transcribir, T.transcribir + 0.1, t, { icono: 'mic', out: T.resumir - 0.1 });
    chip('Resume cada conversación', ...C.resumir, T.resumir + 0.75, t, { icono: 'article', dorado: true });
  }

  // ------------------------------------------------------------ 5 · todo en un solo lugar
  function scene5(t) {
    bgPortal(ctx, t, { fx: 0.72, zoom: 1.2, oscuro: 0.82 });
    const sc = recorrido(t, [[0, S_AVANCE], [T.versiones - 0.45, MAXS]], 0.7);
    const kt = E.inOutCubic(prog(t, T.todo - 0.15, 0.6));          // se aleja un poco: «todo en un solo lugar»
    const s = lerp(1, 0.9, kt);
    ctx.save();
    ctx.translate(PH.x, lerp(PH.y, PH.y - 40, kt));
    ctx.scale(s, s);
    ctx.translate(-PH.x, -PH.y);
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap: 'expediente_movil', scroll: sc, fijo: HDR, estado: ESTADO });
    foco(ctx, m.pant, m.map(be('avance')), clamp((t - T.avance) / 0.3) * (1 - clamp((t - T.fecha) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(be('faltan')), clamp((t - T.fecha) / 0.3) * (1 - clamp((t - T.versiones + 0.45) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(VERSIONES), clamp((t - T.versiones + 0.05) / 0.3) * (1 - clamp((t - T.todo) / 0.3)), { pad: 2 });
    ctx.restore();
    // cada etiqueta junto a su elemento; al bajar la página se retiran y vuelven las tres como resumen
    const fuera = T.versiones - 0.5;
    chip('Tu avance: 68 %', ...C.avance, T.avance + 0.1, t, { icono: 'chart', out: fuera });
    chip('Fecha de entrega', ...C.fecha, T.fecha + 0.1, t, { icono: 'calendar', out: fuera });
    chip('Tus versiones', ...C.versiones, T.versiones + 0.1, t, { icono: 'article' });
    chip('Tu avance: 68 %', ...C.avance2, T.todo + 0.05, t, { icono: 'chart' });
    chip('Fecha de entrega', ...C.fecha2, T.todo + 0.2, t, { icono: 'calendar' });
    chip('Todo en un solo lugar', ...C.todo, T.todo, t, { icono: 'shield', dorado: true, size: 32, h: 76 });
  }

  // ------------------------------------------------------------ 6 · cierre
  function scene6(t) {
    bgPortal(ctx, t, { fx: 0.32, zoom: 1.15, oscuro: 0.82 });
    const LEMA = 'Tu asesor, siempre cerca.';
    endPortal(ctx, t, { tIn: T.end + 0.05, tWa: T.wa, pregunta: '¿Aún no tienes acceso?', llamada: 'Contrata tu asesoría', lema: layout.lemaX == null ? LEMA : null, tLema: T.lema });
    if (layout.lemaX != null) {
      // lema desplazado (mismo tamaño, altura y entrada que en endPortal) para dejar libre la esquina del búho
      const lk = E.outCubic(prog(t, T.lema, 0.5));
      if (lk > 0) txt(ctx, LEMA, layout.lemaX, 1383 + (1 - lk) * 16, { size: 46, font: 'M900', color: rgba(PT.doradoSuave, lk) });
    }
  }

  const ESCENAS = [scene1, scene2, scene3, scene4, scene5, scene6];
  const TITULOS = [null, null, ['MENSAJES', 'Chatea con tu asesor'], ['INTELIGENCIA ARTIFICIAL', 'Asistentes de IA'], ['TODO EN UN SOLO LUGAR', 'Tu tesis, siempre a la vista'], null];

  function renderFrame(c, t) {
    ctx = c;
    let i = 0;
    while (i + 1 < T.sw.length && t >= T.sw[i + 1]) i++;
    ESCENAS[i](t);
    if (TITULOS[i]) sceneTitle(ctx, t, { kicker: TITULOS[i][0], title: TITULOS[i][1], tIn: T.sw[i] + 0.05, y: 232, size: 56 });
    for (let k = 1; k < T.sw.length; k++) wipe(ctx, t, T.sw[k]);
    topBarPortal(ctx, t, { end: END, alpha: clamp((t - 0.2) / 0.4) });
    drawSubs(ctx, t, SUBS, { y: 1700, size: 40, maxW: 920 });
    sparkBurst(ctx, t, T.mejorar + 0.4, PH.x, PH.y - 10, { n: 10, dist: 320, color: PT.doradoSuave, seed: 41, size: 16, dur: 0.7 });
    sparkBurst(ctx, t, T.escribe, 540, 1020, { n: 12, dist: 380, color: PT.doradoSuave, seed: 77, size: 16, dur: 0.8 });
    if (capa) capa(ctx, t, T);
  }

  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(T.l1, 'swipe', { gain: 0.4 });
  cue(T.l2, 'swipe', { pitch: 1.1, gain: 0.35 });
  cue(T.b1, 'pop', { gain: 0.4, pan: -0.35 });
  cue(T.b2, 'pop', { pitch: 1.2, gain: 0.4, pan: 0.35 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  cue(T.logo, 'logo', { gain: 0.55 });
  cue(T.app, 'swoosh_up', { gain: 0.4 });
  cue(T.paso - 0.45, 'swipe', { gain: 0.22, pitch: 1.2 });
  cue(T.paso, 'pop', { gain: 0.32, pan: -0.4 });
  cue(T.junto - 0.35, 'swipe', { gain: 0.22, pitch: 1.3 });
  cue(T.junto, 'pop', { pitch: 1.15, gain: 0.32, pan: 0.4 });
  [[T.archivos, 0.4], [T.recibe, -0.4], [T.celular, 0.4]].forEach(([x, pan], i) => cue(x + 0.1, 'pop', { pitch: 1 + i * 0.08, gain: 0.3, pan }));
  cue(T.compu - 0.3, 'swipe', { gain: 0.3, pan: -0.4 });
  cue(T.compu + 0.15, 'pop', { pitch: 1.24, gain: 0.3, pan: -0.4 });
  cue(T.ia, 'shimmer', { gain: 0.35 });
  cue(T.mejorar + 0.25, 'tap', { gain: 0.45 });
  cue(T.mejorar + 0.35, 'shimmer', { gain: 0.3 });
  cue(T.transcribir + 0.1, 'pop', { gain: 0.3, pan: -0.4 });
  cue(T.resumir + 0.3, 'tap', { gain: 0.4 });
  cue(T.resumir + 0.55, 'swipe', { gain: 0.28, pan: 0.3 });
  cue(T.avance + 0.1, 'pop', { gain: 0.3, pan: -0.4 });
  cue(T.fecha + 0.1, 'pop', { pitch: 1.08, gain: 0.3, pan: 0.4 });
  cue(T.versiones - 0.45, 'swipe', { gain: 0.26, pitch: 1.2 });
  cue(T.versiones + 0.1, 'pop', { pitch: 1.16, gain: 0.3, pan: 0.4 });
  cue(T.todo, 'success_small', { gain: 0.35 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.wa, 'pop_big', { gain: 0.42 });
  cue(T.escribe, 'pop', { pitch: 1.25, gain: 0.4 });
  cue(T.lema, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output };
}

export function buildStoryboard(tl) {
  return storyboardCelular(tl);
}
