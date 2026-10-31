// GROUP CEA · Portal del Cliente — opción 2: sin personaje (anuncio didáctico en motion graphics, ≈ 41 s).
// Pantallas REALES del portal (assets/portal/) en laptop y celular, tipografía cinética y etiquetas.
//  1) «Tu tesis avanza mejor cuando estás en contacto con tu asesor»: titular + burbujas de conversación.
//  2) Plano de la oficina de GROUP CEA que se acerca a la laptop → logo y «Portal del Cliente» → el portal real
//     (inicio de sesión → expediente: ruta paso a paso y «Chat con Asesor»).
//  3) Chat con el asesor en laptop y celular: respuesta, archivos, mismo hilo; celular o computadora.
//  4) Asistentes de IA: «Mejorar con IA», «Transcribir audio/video» y «Resumen con IA».
//  5) Todo en un solo lugar: avance, fecha de entrega, versiones y cursos.
//  6) Cierre: «¿Aún no tienes acceso? Contrata tu asesoría» + WhatsApp · «Tu asesor, siempre cerca».
import { clamp, E, lerp, prog, spring, rgba, TAU } from '../lib/core.mjs';
import { rr } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos, LOGO, drawLogo } from '../lib/cea/brand.mjs';
import { buildSubs, drawSubs, sceneTitle, wipe } from '../lib/cea/explica.mjs';
import { PT, oro, caja, loadPortal, bgPortal, topBarPortal, phone, laptop, laptopMapa, camara, foco, toque, etiqueta, destellos, barrido, endPortal, txt, txtW } from '../lib/cea/portal.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadPortal();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_portal'), S3 = seg('s3_chat'), S4 = seg('s4_ia'), S5 = seg('s5_todo'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: 30 });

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
  T.cursos = M5.cursos - 0.2;
  T.todo = M5.todo - 0.1;
  // 6
  T.wa = M6.contrata;
  T.escribe = M6.escribenos;
  T.lema = M6.grupo - 0.1;

  let ctx = null;

  function burbuja(x, y, texto, k, { derecha = false, w = 560 } = {}) {
    if (k <= 0.001) return;
    const lineas = texto.split('|');
    const h = 40 + lineas.length * 44;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
    ctx.globalAlpha *= clamp(k * 2.5);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    rr(ctx, -w / 2, -h / 2, w, h, 30);
    ctx.fillStyle = derecha ? PT.azul : '#FFFFFF';
    ctx.fill();
    ctx.beginPath();
    if (derecha) { ctx.moveTo(w / 2 - 50, h / 2 - 4); ctx.lineTo(w / 2 - 6, h / 2 + 26); ctx.lineTo(w / 2 - 90, h / 2 - 4); } else { ctx.moveTo(-w / 2 + 50, h / 2 - 4); ctx.lineTo(-w / 2 + 6, h / 2 + 26); ctx.lineTo(-w / 2 + 90, h / 2 - 4); }
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    txt(ctx, derecha ? 'Mg. Carlos Medina · asesor' : 'Valeria · tesista', -w / 2 + 34, -h / 2 + 40, { size: 20, font: 'M800', color: derecha ? PT.doradoSuave : PT.azul, align: 'left' });
    lineas.forEach((l, i) => txt(ctx, l, -w / 2 + 34, -h / 2 + 86 + i * 44, { size: 32, font: 'M700', color: derecha ? '#FFFFFF' : PT.tinta, align: 'left' }));
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · gancho
  function scene1(t) {
    bgPortal(ctx, t, { fx: 0.62, zoom: 1.25, oscuro: 0.82 });
    const linea = (s, y, size, color, t0) => {
      const p = E.outCubic(prog(t, t0, 0.45));
      if (p <= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y - size * 1.05, W_ * p + 40, size * 1.5);
      ctx.clip();
      txt(ctx, s, 80, y + (1 - p) * 20, { size, font: 'M900', color, align: 'left' });
      ctx.restore();
    };
    linea('Tu tesis', 520, 108, '#FFFFFF', T.l1);
    linea('avanza mejor', 640, 108, PT.doradoSuave, T.l2);
    linea('cuando estás en contacto', 740, 54, '#FFFFFF', T.l3);
    linea('con tu asesor.', 810, 54, '#FFFFFF', T.l4);
    burbuja(400, 1010, '¿Revisó mi Capítulo III?', spring(t - T.b1, 3, 0.5));
    burbuja(640, 1220, '¡Sí! Vas muy bien.|Ahora, el instrumento.', spring(t - T.b2, 3, 0.5), { derecha: true, w: 620 });
    // escribiendo…
    const tp = clamp((t - T.b1 - 0.4) / 0.2) * (1 - clamp((t - T.b2) / 0.15));
    if (tp > 0) {
      ctx.save();
      ctx.globalAlpha *= tp;
      rr(ctx, 780, 1150, 150, 70, 35);
      ctx.fillStyle = PT.azul;
      ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(815 + i * 40, 1185 + Math.sin(t * 10 - i) * 5, 9, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
      ctx.restore();
    }
  }
  const W_ = 1080;

  // ------------------------------------------------------------ 2 · el portal
  function scene2(t) {
    const cine = 1 - E.inOutCubic(prog(t, T.app, 0.6));
    const z = clamp((t - T.sw[1]) / (T.app - T.sw[1] + 0.6));
    bgPortal(ctx, t, { fx: lerp(0.5, 0.56, z), fy: lerp(0.55, 0.62, z), zoom: lerp(1.0, 1.3, z), nitida: cine, oscuro: lerp(0.8, 0.2, cine) });
    // logo y título sobre el plano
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
    if (kt > 0) {
      txt(ctx, 'Portal del Cliente', 540, 800 + (1 - kt) * 20, { size: 72, font: 'M900', color: rgba('#FFFFFF', kt) });
    }
    if (t > T.app - 0.05) sceneTitle(ctx, t, { kicker: 'GROUP CEA', title: 'Portal del Cliente', tIn: T.app, y: 232, size: 62 });
    // laptop con el portal real
    const k = spring(t - T.app, 2.4, 0.6);
    if (k > 0.001) {
      ctx.save();
      ctx.translate(0, (1 - k) * 900);
      const pe = clamp((t - T.exp) / 0.4);
      const m = laptop(ctx, 540, 900, 960, { cap: pe >= 1 ? 'expediente_pc' : 'login_pc', otra: pe >= 1 ? null : { cap: 'expediente_pc', p: pe } });
      foco(ctx, m.pant, m.map(caja('expediente_pc', 'ruta')), clamp((t - T.paso) / 0.3) * (1 - clamp((t - T.junto) / 0.2)), { pad: 6 });
      foco(ctx, m.pant, m.map(caja('expediente_pc', 'chat')), clamp((t - T.junto) / 0.3), { pad: 6 });
      ctx.restore();
      etiqueta(ctx, 540, 1290, 'Tu tesis, paso a paso', { k: spring(t - T.paso - 0.1, 3, 0.5), icono: 'flow', size: 28 });
      etiqueta(ctx, 540, 1390, 'Junto a tu asesor', { k: spring(t - T.junto - 0.1, 3, 0.5), icono: 'bubble', size: 28, fondo: (a, b) => oro(ctx, a, 0, b, 0), iconoFondo: PT.tinta });
    }
  }

  // ------------------------------------------------------------ 3 · chat
  function scene3(t) {
    bgPortal(ctx, t, { fx: 0.58, zoom: 1.2, oscuro: 0.82 });
    const pulsoCel = Math.sin(Math.PI * clamp((t - T.celular) / 0.5));
    const pulsoPc = Math.sin(Math.PI * clamp((t - T.compu) / 0.5));
    ctx.save();
    ctx.translate(500, 760);
    ctx.scale(1 + 0.04 * pulsoPc, 1 + 0.04 * pulsoPc);
    ctx.translate(-500, -760);
    const m = laptop(ctx, 500, 760, 860, { cap: 'mensajes_pc' });
    const b = (k) => caja('mensajes_pc', k);
    foco(ctx, m.pant, m.map(b('ultimo')), clamp((t - T.chatea - 0.1) / 0.3) * (1 - clamp((t - T.archivos) / 0.2)), { pad: 4 });
    foco(ctx, m.pant, m.map(b('adjunto')), clamp((t - T.archivos) / 0.3) * (1 - clamp((t - T.hilo) / 0.2)), { pad: 4 });
    foco(ctx, m.pant, m.map(b('cabecera')), clamp((t - T.hilo) / 0.3) * (1 - clamp((t - T.celular) / 0.2)), { pad: 4 });
    ctx.restore();
    const kp = spring(t - T.sw[2] - 0.35, 2.6, 0.6);
    if (kp > 0.001) {
      ctx.save();
      ctx.translate(0, (1 - kp) * 700);
      ctx.translate(850, 1190);
      ctx.scale(1 + 0.06 * pulsoCel, 1 + 0.06 * pulsoCel);
      ctx.translate(-850, -1190);
      phone(ctx, 850, 1190, 330, { cap: 'mensajes_movil' });
      ctx.restore();
    }
    const items = [['Chatea con tu asesor', 'bubble', T.chatea + 0.15], ['Comparte archivos', 'folder', T.archivos + 0.1], ['Un mismo hilo', 'flow', T.hilo + 0.1], ['Celular o computadora', 'slides', T.celular + 0.1]];
    items.forEach(([s, ic, t0], i) => etiqueta(ctx, 60, 1180 + i * 92, s, { k: spring(t - t0, 3, 0.5), icono: ic, size: 26, h: 68, align: 'left' }));
  }

  // ------------------------------------------------------------ 4 · IA
  function scene4(t) {
    bgPortal(ctx, t, { fx: 0.66, zoom: 1.2, oscuro: 0.82 });
    const pc = clamp((t - T.mejorar - 0.55) / 0.35);
    const ba = (k) => caja('borrador_antes_pc', k), bd = (k) => caja('borrador_despues_pc', k);
    // cámara: se acerca a la tarjeta del borrador para que el texto se lea
    const geo = laptopMapa(540, 700, 900);
    const ed = geo.map(ba('editor')), en = geo.map(ba('enviar'));
    const tarjeta = [ed[0] - 16, ed[1] - 70, ed[2] + 32, en[1] + en[3] + 46 - (ed[1] - 70)];
    const zMax = 900 / tarjeta[2];
    const z = lerp(1, zMax, E.inOutCubic(prog(t, T.sw[3] + 0.35, 0.8)));
    const VENT = [40, 392, 1000, 700];
    ctx.save();
    rr(ctx, VENT[0], VENT[1], VENT[2], VENT[3], 30);
    ctx.clip();
    camara(ctx, tarjeta[0] + tarjeta[2] / 2, tarjeta[1] + tarjeta[3] / 2, 540, 742, z);
    const m = laptop(ctx, 540, 700, 900, { cap: pc >= 1 ? 'borrador_despues_pc' : 'borrador_antes_pc', otra: pc >= 1 ? null : { cap: 'borrador_despues_pc', p: pc } });
    const mej = m.map(ba('mejorar'));
    if (mej) toque(ctx, mej[0] + mej[2] / 2, mej[1] + mej[3] / 2, t, T.mejorar + 0.25);
    barrido(ctx, m.map(ba('editor')), clamp((t - T.mejorar - 0.3) / 0.7));
    foco(ctx, m.pant, m.map(bd('aviso')), clamp((t - T.mejorar - 1.0) / 0.3) * (1 - clamp((t - T.transcribir) / 0.2)), { pad: 4 });
    foco(ctx, m.pant, m.map(ba('transcribir')), clamp((t - T.transcribir) / 0.3) * (1 - clamp((t - T.resumir) / 0.2)), { pad: 4 });
    ctx.restore();
    const vb = clamp((z - 1) / 0.4);
    if (vb > 0) {
      ctx.save();
      ctx.globalAlpha *= vb;
      ctx.lineWidth = 4;
      ctx.strokeStyle = oro(ctx, VENT[0], 0, VENT[0] + VENT[2], 0);
      rr(ctx, VENT[0], VENT[1], VENT[2], VENT[3], 30);
      ctx.stroke();
      ctx.restore();
    }
    const kp = spring(t - T.resumir, 2.6, 0.6);
    if (kp > 0.001) {
      ctx.save();
      ctx.translate((1 - kp) * 600, 0);
      const mp = phone(ctx, 830, 1230, 340, { cap: 'resumen_ia_movil' });
      foco(ctx, mp.pant, mp.map(caja('resumen_ia_movil', 'ejecutivo')), clamp((t - T.resumir - 0.5) / 0.3), { pad: 4 });
      ctx.restore();
    }
    destellos(ctx, 960, 380, 50, t, clamp((t - T.ia) / 0.4) * (1 - clamp((t - T.ia - 1.8) / 0.5)));
    const items = [['Mejora tu redacción', 'bulb', T.mejorar + 0.3], ['Transcribe audios', 'mic', T.transcribir + 0.1], ['Resume cada conversación', 'article', T.resumir + 0.2]];
    items.forEach(([s, ic, t0], i) => etiqueta(ctx, 60, 1130 + i * 96, s, { k: spring(t - t0, 3, 0.5), icono: ic, size: 26, h: 68, align: 'left', fondo: i === 0 ? (a, b) => oro(ctx, a, 0, b, 0) : '#FFFFFF', iconoFondo: i === 0 ? PT.tinta : PT.azul }));
  }

  // ------------------------------------------------------------ 5 · todo en un solo lugar
  function scene5(t) {
    bgPortal(ctx, t, { fx: 0.72, zoom: 1.2, oscuro: 0.82 });
    const pcur = clamp((t - T.cursos) / 0.35);
    const be = (k) => caja('expediente_pc', k);
    // cámara suave sobre la parte alta del expediente (avance, fecha y baúl de archivos)
    const z = lerp(1, 1.32, E.inOutCubic(prog(t, T.sw[4] + 0.3, 0.8))) * (1 - 0.32 / 1.32 * E.inOutCubic(prog(t, T.cursos - 0.1, 0.5)));
    ctx.save();
    camara(ctx, 540, 610, 540, 700, z);
    const m = laptop(ctx, 540, 720, 920, { cap: pcur >= 1 ? 'cursos_pc' : 'expediente_pc', otra: pcur >= 1 ? null : { cap: 'cursos_pc', p: pcur } });
    foco(ctx, m.pant, m.map(be('avance')), clamp((t - T.avance) / 0.3) * (1 - clamp((t - T.fecha) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(be('faltan')), clamp((t - T.fecha) / 0.3) * (1 - clamp((t - T.versiones) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(be('baul')), clamp((t - T.versiones) / 0.3) * (1 - clamp((t - T.cursos) / 0.2)), { pad: 6 });
    foco(ctx, m.pant, m.map(caja('cursos_pc', 'curso')), clamp((t - T.cursos - 0.4) / 0.3), { pad: 6 });
    ctx.restore();
    const items = [['Tu avance: 68 %', 'chart', T.avance + 0.1], ['Fecha de entrega', 'calendar', T.fecha + 0.1], ['Tus versiones', 'article', T.versiones + 0.1], ['Tus cursos', 'cap', T.cursos + 0.1]];
    items.forEach(([s, ic, t0], i) => etiqueta(ctx, i % 2 ? 1020 : 60, 1130 + Math.floor(i / 2) * 100, s, { k: spring(t - t0, 3, 0.5), icono: ic, size: 26, h: 68, align: i % 2 ? 'right' : 'left' }));
    etiqueta(ctx, 540, 1380, 'Todo en un solo lugar', { k: spring(t - T.todo, 3, 0.5), size: 32, h: 76, fondo: (a, b) => oro(ctx, a, 0, b, 0), icono: 'shield', iconoFondo: PT.tinta });
  }

  // ------------------------------------------------------------ 6 · cierre
  function scene6(t) {
    bgPortal(ctx, t, { fx: 0.32, zoom: 1.15, oscuro: 0.82 });
    endPortal(ctx, t, { tIn: T.end + 0.05, tWa: T.wa, pregunta: '¿Aún no tienes acceso?', llamada: 'Contrata tu asesoría', lema: 'Tu asesor, siempre cerca.', tLema: T.lema });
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
    sparkBurst(ctx, t, T.mejorar + 0.4, 540, 640, { n: 10, dist: 300, color: PT.doradoSuave, seed: 41, size: 16, dur: 0.7 });
    sparkBurst(ctx, t, T.escribe, 540, 1020, { n: 12, dist: 380, color: PT.doradoSuave, seed: 77, size: 16, dur: 0.8 });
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
  cue(T.paso, 'pop', { gain: 0.32 });
  cue(T.junto, 'pop', { pitch: 1.15, gain: 0.32 });
  [T.chatea, T.archivos, T.hilo, T.celular].forEach((x, i) => cue(x + 0.1, 'pop', { pitch: 1 + i * 0.08, gain: 0.3, pan: -0.4 }));
  cue(T.ia, 'shimmer', { gain: 0.35 });
  cue(T.mejorar + 0.25, 'tap', { gain: 0.45 });
  cue(T.mejorar + 0.35, 'shimmer', { gain: 0.3 });
  cue(T.transcribir + 0.1, 'pop', { gain: 0.3, pan: -0.4 });
  cue(T.resumir, 'swipe', { gain: 0.32, pan: 0.4 });
  [T.avance, T.fecha, T.versiones, T.cursos].forEach((x, i) => cue(x + 0.1, 'pop', { pitch: 1 + i * 0.08, gain: 0.3, pan: i % 2 ? 0.4 : -0.4 }));
  cue(T.todo, 'success_small', { gain: 0.35 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.wa, 'pop_big', { gain: 0.42 });
  cue(T.escribe, 'pop', { pitch: 1.25, gain: 0.4 });
  cue(T.lema, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_portal-cliente_motion_41s_9x16.mp4' };
}
