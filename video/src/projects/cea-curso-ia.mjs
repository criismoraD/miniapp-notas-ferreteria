// GROUP CEA · curso «Aumenta tus ventas con inteligencia artificial» — promo dinámica en motion graphics (≈ 44 s).
// Estilo del flyer del curso (src/lib/cea/curso.mjs). Una sola toma TTS dividida en 10 escenas:
//  1) Gancho: «¿Quieres crear publicidad atractiva, atraer más clientes, organizar tus ventas y ahorrar tiempo?»
//     → los cuatro íconos del flyer (megáfono, WhatsApp, caja, calendario) en mosaicos de vidrio.
//  2) El curso: chip de IA → insignia «CURSO» y el título por líneas (INTELIGENCIA ARTIFICIAL en amarillo).
//  3–7) Temario relámpago: «10 SESIONES» se convierte en una tira de 10 casillas que se marcan según el tema:
//     anuncios y promociones (1, 2, 9) · WhatsApp (5) · inventario y más vendidos (6, 7) · asistentes, ética y
//     datos (3, 8, 4) · plan de 7 días (10). Barrido horizontal entre temas.
//  8) Público: emprendedores, comerciantes, microempresarios → «¡Este curso es para ti!».
//  9) Datos del flyer: 15 de noviembre · modalidad virtual · certificado de participación.
// 10) Llamada: «¡No te quedes atrás!» + botón «¡INSCRÍBETE AHORA!» + WhatsApp → cierre con el logo oficial.
import { clamp, E, lerp, prog, spring, rgba, TAU, noise } from '../lib/core.mjs';
import { rr, sparkle, hand, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, burstRings, shake } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos, LOGO } from '../lib/cea/brand.mjs';
import { buildSubs, drawSubs, wipe } from '../lib/cea/explica.mjs';
import { WHATSAPP } from '../lib/cea/cierre.mjs';
import {
  CU, W, H, registerCursoFonts, bgCurso, topBarCurso, vidrio, titular, titularEntra, botonAmarillo, pildora, etiqueta,
  tiraSesiones, finalCurso, txt, txtW, fitSize, pop, rayo, amarilloGrad, oroGrad, checkVerde, icoMegafono, icoWhatsApp,
  icoCaja, icoCalendario, icoChipIA, icoBirrete, icoBarras, icoLaptop, icoCertificado, icoCohete, icoTienda, icoMaletin,
  icoEscudo, icoReloj, icoCorona, icoPersona, icoVarita,
} from '../lib/cea/curso.mjs';

registerCeaFonts();
registerCursoFonts();
await loadCeaLogos();

const IDS = ['s1_gancho', 's2_curso', 's3_anuncios', 's4_whatsapp', 's5_inventario', 's6_asistentes', 's7_plan', 's8_publico', 's9_fecha', 's10_cta'];

// productos de ejemplo (datos de relleno) para el inventario y el ranking
const PRODUCTOS = [
  { n: 'Gaseosa 1 L', sucio: 'GASEOSA 1L', cat: 'Bebidas', c: '#1D5FD6', stock: 48, v: 96 },
  { n: 'Arroz 5 kg', sucio: 'arroz 5kg', cat: 'Abarrotes', c: '#1FAE5B', stock: 25, v: 74 },
  { n: 'Aceite 1 L', sucio: 'aceite ???', cat: 'Abarrotes', c: '#1FAE5B', stock: 18, v: 58 },
  { n: 'Galletas x6', sucio: 'galletas x6', cat: 'Snacks', c: '#E39A00', stock: 60, v: 41 },
  { n: 'Detergente', sucio: 'Detergente!!', cat: 'Limpieza', c: '#8B5CF6', stock: 12, v: 27 },
];
const ORDEN_SUCIO = [3, 0, 4, 1, 2];          // como llegan los registros
const ORDEN_TABLA = [2, 1, 0, 4, 3];          // ordenados por categoría
const ORDEN_RANK = [0, 1, 2, 3, 4];           // por ventas
const TAREAS = ['Responder mensajes', 'Agendar entregas', 'Recordar pagos', 'Escribir el copy de la promo'];
const PUBLICO = [
  { t: 'EMPRENDEDORES', s: 'Haz despegar tu idea', ico: (c, s, t) => icoCohete(c, s, { t }) },
  { t: 'COMERCIANTES', s: 'Vende más en tu tienda', ico: (c, s) => icoTienda(c, s) },
  { t: 'MICROEMPRESARIOS', s: 'Haz crecer tu empresa', ico: (c, s) => icoMaletin(c, s) },
];
const TEMAS = [
  null, null, 'Publicidad y promociones con IA', 'WhatsApp e IA para atender y vender',
  'Inventario ordenado y decisiones con números', 'Asistentes de IA con ética y supervisión', 'Tu plan de 7 días',
];

export function buildStoryboard(tl) {
  const S = IDS.map((id) => tl.segments.find((s) => s.id === id));
  const M = S.map((s) => s.marks);
  const [M1, M2, M3, M4, M5, M6, M7, M8, M9, M10] = M;
  const END = tl.duration;
  const SUBS = buildSubs(tl, { maxChars: 30 });
  const mid = (a, b) => (S[a].speechEnd + S[b].speechStart) / 2;

  const T = {};
  T.sw = [0, S[1].speechStart - 0.3, S[2].speechStart - 0.3, mid(2, 3), mid(3, 4), mid(4, 5), mid(5, 6),
    S[7].speechStart - 0.25, S[8].speechStart - 0.25, S[9].speechStart - 0.3];
  const SW = T.sw;
  const TRANS = [null, 'wipe', 'wipe', 'whip', 'whip', 'whip', 'whip', 'wipe', 'zoom', 'wipe'];
  const DUR = { whip: 0.42, zoom: 0.5 };
  // música (build_music_cea): intro tensa → respuesta con «Lógralo» → groove con el temario → quiebre en el
  // público → subida con la fecha → final con la llamada
  T.warn = 0.6;
  T.morph = SW[1];
  T.step1 = SW[2];
  T.h2 = SW[3];
  T.h3 = SW[5];
  T.fills = [SW[3], SW[4], SW[5], SW[6]];
  T.full = 1;
  T.recuerda = SW[7];
  T.brk = 2.0;
  T.build = SW[8];
  T.end = SW[9];
  T.final = END - 1.35;
  T.musicGain = 1.1;
  // 1 · gancho
  T.q = 0.22;
  T.tiles = [M1.crear - 0.05, M1.atraer - 0.05, M1.organizar - 0.05, M1.ahorrar - 0.05];
  T.tiempo = M1.tiempo;
  // 2 · curso
  T.logralo = M2.logralo - 0.05;
  T.curso = M2.curso - 0.08;
  T.lineas = [M2.aumenta - 0.06, M2.ventas - 0.06, M2.inteligencia - 0.06, M2.artificial - 0.06];
  T.chipPulso = M2.artificial + 0.2;
  T.de = M2.grupo - 0.1;
  // 3 · anuncios
  T.diez = M3.diez - 0.08;
  T.sesiones = M3.sesiones - 0.05;
  T.tira = M3.aprenderas - 0.1;
  T.post = M3.a - 0.25;
  T.img = M3.anuncios;
  T.promo = M3.promociones;
  T.venden = M3.venden - 0.05;
  T.aunque = M3.aunque;
  T.disenador = M3.disenador;
  // 4 · WhatsApp
  T.msg1 = M4.atender - 0.05;
  T.msg2 = M4.y + 0.1;
  T.cat = M4.vender + 0.15;
  T.ok = M4.whatsapp - 0.05;
  // 5 · inventario
  T.scan = M5.inventario - 0.05;
  T.orden = T.scan + 0.35;
  T.descubrir = M5.descubrir - 0.05;
  T.barras = M5.productos - 0.1;
  T.top = M5.mas - 0.05;
  // 6 · asistentes y ética
  T.checks = [M6.horas - 0.05, M6.asistentes, M6.inteligentes - 0.1, M6.inteligentes + 0.32];
  T.siempre = M6.siempre - 0.1;
  T.etica = M6.etica - 0.1;
  T.chipsEtica = [M6.etica + 0.12, M6.supervision - 0.05, M6.humana - 0.05];
  // 7 · plan
  T.plan = M7.plan - 0.12;
  T.siete = M7.siete - 0.05;
  T.dias = Array.from({ length: 7 }, (_, i) => M7.dias - 0.12 + i * 0.1);
  T.transforma = M7.transformar - 0.05;
  T.negocio = M7.negocio - 0.05;
  // 8 · público
  T.publico = [M8.emprendedor - 0.12, M8.comerciante - 0.12, M8.microempresario - 0.12];
  T.paraTi = M8.este - 0.05;
  T.ti = M8.para;
  // 9 · fecha
  T.espera = M9.te - 0.05;
  T.fecha = M9.quince - 0.14;
  T.quince = M9.quince;
  T.noviembre = M9.noviembre - 0.05;
  T.modalidad = M9.modalidad - 0.14;
  T.virtual = M9.virtual - 0.05;
  T.certificado = M9.certificado - 0.14;
  // 10 · llamada y cierre
  T.no = M10.no - 0.08;
  T.atras = M10.atras - 0.05;
  T.boton = M10.inscribete - 0.1;
  T.tap = M10.ahora + 0.12;
  T.wa = M10.whatsapp - 0.1;
  T.fin = M10.grupo - 0.12;
  T.lema = M10.impulsamos - 0.05;
  T.waBtn = M10.crecimiento;
  T.web = M10.empresarial + 0.1;
  // sesiones marcadas en la tira
  const ENC = Array(10).fill(null);
  [[1, T.tira + 0.55], [2, T.img], [9, T.aunque], [5, T.msg1], [6, M5.ordenar], [7, T.descubrir],
    [3, M6.ahorrar], [8, T.checks[1]], [4, T.etica], [10, T.plan]].forEach(([n, tt]) => { ENC[n - 1] = tt; });
  const ACT = [null, null, [1, 2, 9], [5], [6, 7], [3, 8, 4], [10]];

  let ctx = null;
  const K = (t, t0, f = 3, z = 0.5) => spring(t - t0, f, z);

  // ------------------------------------------------------------------ utilidades de escena
  function tarjeta(x, y, w, h, { r = 30, fill = '#FFFFFF', sombra = 0.42 } = {}) {
    ctx.save();
    ctx.shadowColor = `rgba(0,4,20,${sombra})`;
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function sticker(x, y, r, k, rot, texto) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(k, k);
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU, q = i % 2 ? r * 0.8 : r;
      ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    ctx.closePath();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#E5484D';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    txt(ctx, texto, 0, r * 0.2, { size: r * 0.56, font: 'M900i', color: '#FFFFFF' });
    ctx.restore();
  }

  function bolsa(x, y, s, t) {
    const u = s / 100;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.2) * 6);
    ctx.rotate(Math.sin(t * 1.6) * 0.04);
    ctx.beginPath();
    ctx.arc(0, -30 * u, 20 * u, Math.PI, 0);
    ctx.lineWidth = 8 * u;
    ctx.strokeStyle = '#8A5200';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-42 * u, -30 * u);
    ctx.lineTo(42 * u, -30 * u);
    ctx.lineTo(48 * u, 46 * u);
    ctx.lineTo(-48 * u, 46 * u);
    ctx.closePath();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 20 * u;
    ctx.shadowOffsetY = 8 * u;
    ctx.fillStyle = amarilloGrad(ctx, -30 * u, 46 * u);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.moveTo(-42 * u, -30 * u);
    ctx.lineTo(42 * u, -30 * u);
    ctx.lineTo(43 * u, -18 * u);
    ctx.lineTo(-43 * u, -18 * u);
    ctx.closePath();
    ctx.fillStyle = 'rgba(176,108,0,0.45)';
    ctx.fill();
    sparkle(ctx, 0, 12 * u, 20 * u, '#FFFFFF', 0);
    ctx.restore();
  }

  function tipeando(x, y, t) {
    for (let i = 0; i < 3; i++) {
      const s = Math.max(0, Math.sin(t * 11 - i * 0.9));
      ctx.beginPath();
      ctx.arc(x + i * 24, y - 6 * s, 7.5, 0, TAU);
      ctx.fillStyle = `rgba(90,104,128,${0.35 + 0.65 * s})`;
      ctx.fill();
    }
  }

  /** Burbuja de chat (x, y: esquina superior izquierda). */
  function burbuja(x, y, w, h, { der = false, fill = '#FFFFFF', k = 1 } = {}) {
    if (k <= 0.001) return false;
    const ax = der ? x + w : x;
    ctx.save();
    ctx.translate(ax, y);
    ctx.scale(lerp(0.4, 1, k), lerp(0.4, 1, k));
    ctx.translate(-ax, -y);
    ctx.globalAlpha *= clamp(k * 2.5);
    ctx.shadowColor = 'rgba(0,0,0,0.14)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 20);
    if (der) { ctx.moveTo(x + w - 20, y); ctx.lineTo(x + w + 16, y); ctx.lineTo(x + w, y + 22); }
    else { ctx.moveTo(x + 20, y); ctx.lineTo(x - 16, y); ctx.lineTo(x, y + 22); }
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    return true;
  }

  function horaChat(x, y, s, checks = 0) {
    txt(ctx, s, x, y, { size: 19, font: 'M600', color: '#7A8699', align: 'right' });
    if (checks) {
      for (let i = 0; i < 2; i++) {
        checkStroke(ctx, x + 22 + i * 9, y - 6, 16, 1, '#34B7F1', 3);
      }
    }
  }

  // ------------------------------------------------------------------ 1 · gancho
  const TILE = { w: 420, h: 420, xs: [312, 768], ys: [830, 1286] };
  const LBL1 = [['PUBLICIDAD', 'ATRACTIVA'], ['ATRAER MÁS', 'CLIENTES'], ['ORGANIZAR', 'TUS VENTAS'], ['AHORRAR', 'TIEMPO']];
  function scene1(t) {
    const kq = K(t, T.q, 2.6, 0.55);
    if (kq > 0.001) {
      ctx.save();
      pop(ctx, 540, 470, kq, 0.6);
      titular(ctx, '¿QUIERES…', 540, 510, { size: 124, align: 'center' });
      ctx.restore();
      rayo(ctx, 540, 556, 900, prog(t, T.q + 0.1, 0.7));
    }
    T.tiles.forEach((t0, i) => {
      const k = K(t, t0, 2.8, 0.48);
      if (k <= 0.001) return;
      const cx = TILE.xs[i % 2], cy = TILE.ys[Math.floor(i / 2)];
      const next = i < 3 ? T.tiles[i + 1] : T.tiempo + 0.5;
      const act = clamp((t - t0) / 0.15) * (1 - clamp((t - next) / 0.25));
      const pulse = t > T.tiempo ? Math.sin(Math.PI * clamp((t - T.tiempo - i * 0.06) / 0.3)) * 0.05 : 0;
      ctx.save();
      ctx.translate(cx, cy);
      const s = lerp(0.35, 1, k) * (1 + 0.045 * act + pulse);
      ctx.scale(s, s);
      ctx.rotate((1 - k) * (i % 2 ? 0.25 : -0.25));
      ctx.globalAlpha *= clamp(k * 2.2) * (0.86 + 0.14 * Math.max(act, t > T.tiempo ? 1 : 0, i === 3 ? 1 : 0));
      vidrio(ctx, -TILE.w / 2, -TILE.h / 2, TILE.w, TILE.h, { r: 44, activo: act });
      ctx.save();
      ctx.translate(0, -62 + Math.sin((t - t0) * 3) * 4 * act);
      const io = 196;
      if (i === 0) icoMegafono(ctx, io, { onda: Math.max(0, t - t0) });
      else if (i === 1) {
        const b = Math.sin(Math.PI * clamp((t - t0 - 0.25) / 0.3)) * 0.08;
        ctx.scale(1 + b, 1 - b);
        icoWhatsApp(ctx, io);
        const kb = K(t, t0 + 0.35, 3.2, 0.45);
        if (kb > 0.001) {
          ctx.save();
          ctx.translate(62, -58);
          ctx.scale(kb, kb);
          ctx.beginPath();
          ctx.arc(0, 0, 30, 0, TAU);
          ctx.fillStyle = CU.rojo;
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();
          txt(ctx, '+3', 0, 10, { size: 28, font: 'M900', color: '#FFFFFF' });
          ctx.restore();
        }
      } else if (i === 2) {
        const ab = Math.sin(Math.PI * clamp((t - t0 - 0.3) / 0.7));
        ctx.translate(0, -Math.abs(Math.sin((t - t0) * 6)) * 10 * (1 - clamp((t - t0) / 0.8)));
        icoCaja(ctx, io, { abre: ab });
      } else icoCalendario(ctx, io, { check: clamp((t - t0 - 0.25) / 0.5) });
      ctx.restore();
      const [a, b] = LBL1[i];
      txt(ctx, a, 0, 102, { size: 38, font: 'M800i', color: '#FFFFFF' });
      const sz = fitSize(ctx, b, 56, 'M900i', TILE.w - 60);
      titular(ctx, b, 0, 166, { size: sz, color: 'amarillo', align: 'center' });
      ctx.restore();
      burstRings(ctx, t, t0 + 0.05, cx, cy, { color: CU.neonSuave, n: 2, maxR: 300, dur: 0.6, lw: 6 });
      sparkBurst(ctx, t, t0 + 0.08, cx, cy - 60, { n: 9, dist: 230, color: CU.amarilloClaro, seed: 11 + i, size: 18, dur: 0.7 });
    });
  }

  // ------------------------------------------------------------------ 2 · el curso
  const TIT = { x: 92, ys: [640, 765, 890, 1015], size: 114 };
  const LINEAS = [['AUMENTA TUS', 'blanco'], ['VENTAS CON', 'blanco'], ['INTELIGENCIA', 'amarillo'], ['ARTIFICIAL', 'amarillo']];
  function scene2(t) {
    // chip de IA: grande al centro con «Lógralo», luego baja a su lugar
    const kc = K(t, T.logralo - 0.15, 2.4, 0.55);
    const mv = E.inOutCubic(prog(t, T.curso - 0.05, 0.5));
    const cx = 540, cy = lerp(880, 1268, mv), cs = lerp(430, 270, mv);
    if (kc > 0.001) {
      const pul = Math.sin(Math.PI * clamp((t - T.chipPulso) / 0.45));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(kc * (1 + 0.1 * pul), kc * (1 + 0.1 * pul));
      ctx.globalAlpha *= clamp(kc * 2);
      icoChipIA(ctx, cs, { t, glow: 1 + pul, trazas: clamp((t - T.logralo) / 0.6) });
      ctx.restore();
      burstRings(ctx, t, T.chipPulso, cx, cy, { color: CU.neonSuave, n: 3, maxR: 360, dur: 0.8, lw: 7 });
    }
    // insignia CURSO
    const kp = K(t, T.curso, 3, 0.42);
    if (kp > 0.001) {
      const s = lerp(2.2, 1, E.outCubic(clamp((t - T.curso) / 0.22)));
      ctx.save();
      const pw = pildora(ctx, 0, 0, 'Curso', { k: 0, size: 62, icono: (c, z) => icoBirrete(c, z * 1.05) });
      ctx.translate(TIT.x + pw / 2, 480);
      ctx.scale(s * Math.min(1, kp * 1.6), s * Math.min(1, kp * 1.6));
      ctx.globalAlpha *= clamp((t - T.curso) / 0.08);
      pildora(ctx, 0, 0, 'Curso', { size: 62, icono: (c, z) => icoBirrete(c, z * 1.05) });
      ctx.restore();
    }
    // título por líneas
    LINEAS.forEach(([s, color], i) => {
      const p = prog(t, T.lineas[i], 0.32);
      if (p <= 0) return;
      titularEntra(ctx, s, TIT.x, TIT.ys[i], p, { size: TIT.size, color });
    });
    // barras con flecha junto a la insignia (como en el flyer), suben con «ventas»
    const pb = prog(t, T.lineas[1] + 0.1, 0.8);
    if (pb > 0) {
      ctx.save();
      ctx.translate(880, 452);
      icoBarras(ctx, 190, { p: pb });
      ctx.restore();
    }
    rayo(ctx, 540, 1062, 1000, prog(t, T.lineas[3] + 0.2, 0.8), { grosor: 5 });
    // «de GROUP CEA»
    const kd = E.outCubic(prog(t, T.de, 0.45));
    if (kd > 0) {
      ctx.save();
      ctx.globalAlpha *= kd;
      ctx.translate(0, (1 - kd) * 24);
      const img = LOGO.isoNeg, h = 64, w = (h * img.width) / img.height;
      const t1 = 'de', t2 = 'GROUP', t3 = 'CEA';
      const w1 = txtW(ctx, t1, 46, 'M700i'), w2 = txtW(ctx, t2 + ' ', 46, 'M900', 4), w3 = txtW(ctx, t3, 46, 'M900', 4);
      const tot = w1 + 20 + w + 16 + w2 + w3;
      let x = 540 - tot / 2;
      const y = 1545;
      txt(ctx, t1, x, y + 16, { size: 46, font: 'M700i', color: '#FFFFFF', align: 'left' });
      x += w1 + 20;
      ctx.drawImage(img, x, y - h / 2, w, h);
      x += w + 16;
      txt(ctx, t2, x, y + 16, { size: 46, font: 'M900', color: '#FFFFFF', align: 'left', ls: 4 });
      x += w2;
      ctx.save();
      ctx.font = '46px M900';
      ctx.letterSpacing = '4px';
      ctx.fillStyle = oroGrad(ctx, x, x + w3);
      ctx.fillText(t3, x, y + 16);
      ctx.restore();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------ temario: cabecera común (3–7)
  function cabeceraTemario(t, i) {
    const kt = clamp((t - T.tira) / 0.5);
    if (kt <= 0) return;
    const out = t > SW[7] - 0.4 ? clamp((t - (SW[7] - 0.4)) / 0.3) : 0;
    ctx.save();
    ctx.globalAlpha *= 1 - out;
    txt(ctx, 'TEMARIO · 10 SESIONES', 540, 232, { size: 25, font: 'M800', color: rgba(CU.doradoClaro, clamp(kt * 2)), ls: 6 });
    tiraSesiones(ctx, t, { y: 318, k: kt, enc: ENC, act: ACT[i] || [], ola: T.negocio });
    // tema de la escena (con fundido al cambiar)
    for (let j = 2; j <= 6; j++) {
      const tIn = j === 2 ? T.tira + 0.45 : SW[j];
      const tOut = j < 6 ? SW[j + 1] : 1e9;
      const a = clamp((t - tIn - 0.02) / 0.22) * (1 - clamp((t - tOut + 0.2) / 0.18));   // sin solaparse
      if (a <= 0.001) continue;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(0, (1 - a) * 14);
      txt(ctx, TEMAS[j], 540, 432, { size: 34, font: 'M800i', color: '#FFFFFF' });
      ctx.restore();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ 3 · anuncios y promociones
  const POST = { x: 240, y: 520, w: 600, h: 900 };
  function scene3(t) {
    // «10 SESIONES» al centro → se encoge hacia la tira
    const kd = K(t, T.diez, 3, 0.42);
    const fly = E.inOutCubic(prog(t, T.tira, 0.45));
    if (kd > 0.001 && fly < 1) {
      const sh = shake(t, T.diez, 16, 0.4);
      ctx.save();
      ctx.translate(sh[0], sh[1]);
      const x = 540, y = lerp(900, 318, fly), s = lerp(1, 0.22, fly);
      ctx.translate(x, y);
      ctx.scale(s * lerp(2.4, 1, E.outCubic(clamp((t - T.diez) / 0.2))), s * lerp(2.4, 1, E.outCubic(clamp((t - T.diez) / 0.2))));
      ctx.globalAlpha *= clamp((t - T.diez) / 0.08) * (1 - fly) * (1 - fly);
      titular(ctx, '10', 0, 120, { size: 400, color: 'amarillo', align: 'center' });
      const ks = E.outCubic(prog(t, T.sesiones, 0.3));
      if (ks > 0) titular(ctx, 'SESIONES', 0, 250, { size: 112, align: 'center', alpha: ks });
      ctx.restore();
      if (fly <= 0) burstRings(ctx, t, T.diez + 0.05, 540, 860, { color: CU.amarilloClaro, n: 3, maxR: 520, dur: 0.8, lw: 9 });
    }
    if (fly >= 1) sparkBurst(ctx, t, T.tira + 0.4, 540, 318, { n: 12, dist: 420, color: CU.amarilloClaro, seed: 17, size: 16, dur: 0.6 });
    // mosaicos flotantes a los lados (megáfono e IA)
    [[128, 830, T.img - 0.15, (c) => icoMegafono(c, 120, { onda: Math.max(0, t - T.img) }), -1],
      [952, 1190, T.promo - 0.1, (c) => icoChipIA(c, 104, { t, glow: 0.6 }), 1]].forEach(([fx, fy, t0, ic, dir]) => {
      const kf = K(t, t0, 2.6, 0.5);
      if (kf <= 0.001) return;
      ctx.save();
      ctx.translate(fx + dir * (1 - kf) * 260, fy + Math.sin(t * 1.8 + fx) * 10);
      ctx.rotate(dir * (0.12 + Math.sin(t * 1.3 + fy) * 0.04));
      ctx.globalAlpha *= clamp(kf * 2);
      vidrio(ctx, -85, -85, 170, 170, { r: 32, glow: 0.8 });
      ic(ctx);
      ctx.restore();
    });
    // publicación que se arma sola
    const kp = K(t, T.post, 2.6, 0.74);
    if (kp <= 0.001) return;
    const P = POST;
    ctx.save();
    ctx.translate(0, (1 - kp) * 700);
    ctx.globalAlpha *= clamp(kp * 2);
    tarjeta(P.x, P.y, P.w, P.h, { r: 34 });
    // cabecera
    ctx.beginPath();
    ctx.arc(P.x + 56, P.y + 54, 30, 0, TAU);
    ctx.fillStyle = CU.navy;
    ctx.fill();
    ctx.save();
    ctx.translate(P.x + 56, P.y + 56);
    icoTienda(ctx, 46);
    ctx.restore();
    txt(ctx, 'Tu Negocio', P.x + 100, P.y + 50, { size: 28, font: 'M800', color: CU.tinta, align: 'left' });
    txt(ctx, 'Publicidad · Patrocinado', P.x + 100, P.y + 80, { size: 20, font: 'M600', color: CU.gris, align: 'left' });
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(P.x + P.w - 70 + i * 16, P.y + 56, 4.5, 0, TAU);
      ctx.fillStyle = '#9AA6B8';
      ctx.fill();
    }
    // imagen generada por la IA
    const IM = { x: P.x, y: P.y + 104, w: P.w, h: 440 };
    ctx.save();
    ctx.beginPath();
    ctx.rect(IM.x, IM.y, IM.w, IM.h);
    ctx.clip();
    ctx.fillStyle = '#E9EEF6';
    ctx.fillRect(IM.x, IM.y, IM.w, IM.h);
    // esqueleto mientras «se genera»
    const gen = clamp((t - T.img + 0.15) / 0.55);
    if (gen < 1) {
      const sh = (t * 1.2) % 1;
      const g = ctx.createLinearGradient(IM.x + IM.w * (sh * 2 - 1), 0, IM.x + IM.w * (sh * 2), 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.7)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(IM.x, IM.y, IM.w, IM.h);
    }
    if (gen > 0) {
      ctx.save();
      ctx.beginPath();
      const rad = Math.hypot(IM.w, IM.h) * E.inOutCubic(gen);
      ctx.arc(IM.x + IM.w * 0.5, IM.y + IM.h * 0.5, rad, 0, TAU);
      ctx.clip();
      const bg = ctx.createLinearGradient(IM.x, IM.y, IM.x + IM.w, IM.y + IM.h);
      bg.addColorStop(0, '#1D5FD6');
      bg.addColorStop(1, '#0A2A5E');
      ctx.fillStyle = bg;
      ctx.fillRect(IM.x, IM.y, IM.w, IM.h);
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(IM.x + 60 + i * 90, IM.y + 60 + ((i * 37) % 300), 26 + (i % 3) * 14, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(IM.x + IM.w / 2, IM.y + 352, 170, 26, 0, 0, TAU);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fill();
      bolsa(IM.x + IM.w / 2, IM.y + 230, 250, t);
      const kh = E.outCubic(prog(t, T.img + 0.3, 0.4));
      if (kh > 0) {
        ctx.save();
        ctx.globalAlpha *= kh;
        titular(ctx, '¡OFERTA', IM.x + 34, IM.y + 78, { size: 54 });
        titular(ctx, 'ESPECIAL!', IM.x + 34, IM.y + 134, { size: 54, color: 'amarillo' });
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
    // borde del brillo de la generación
    if (gen > 0 && gen < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(IM.x, IM.y, IM.w, IM.h);
      ctx.clip();
      const rad = Math.hypot(IM.w, IM.h) * E.inOutCubic(gen);
      ctx.beginPath();
      ctx.arc(IM.x + IM.w * 0.5, IM.y + IM.h * 0.5, rad, 0, TAU);
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(255,230,128,0.85)';
      ctx.stroke();
      ctx.restore();
    }
    sticker(IM.x + IM.w - 92, IM.y + 96, 78, E.outBack(clamp((t - T.promo) / 0.35)), -0.25 + (1 - clamp((t - T.promo) / 0.35)) * 2.2, '-30%');
    // copy que se escribe
    const cy0 = IM.y + IM.h + 40;
    const copy = 'Copy creado con IA, listo para publicar.';
    const n = Math.round(copy.length * clamp((t - T.post - 0.35) / 1.0));
    txt(ctx, copy.slice(0, n), P.x + 34, cy0 + 8, { size: 25, font: 'M700', color: CU.tinta, align: 'left' });
    if (n > 0 && n < copy.length) {
      const cw = txtW(ctx, copy.slice(0, n), 25, 'M700');
      ctx.fillStyle = CU.azulVivo;
      ctx.fillRect(P.x + 36 + cw, cy0 - 14, 3, 28);
    }
    for (const [dy, w] of [[42, 470], [76, 360]]) {
      rr(ctx, P.x + 34, cy0 + dy, w * clamp((t - T.post - 0.6) / 0.6), 14, 7);
      ctx.fillStyle = '#E3E9F2';
      ctx.fill();
    }
    // pie: me gusta + botón
    const kv = K(t, T.venden, 3, 0.5);
    const fy = P.y + P.h - 70;
    if (kv > 0.001) {
      ctx.save();
      pop(ctx, P.x + P.w - 150, fy, kv, 0.5);
      rr(ctx, P.x + P.w - 260, fy - 32, 226, 64, 32);
      ctx.fillStyle = amarilloGrad(ctx, fy - 32, fy + 32);
      ctx.fill();
      txt(ctx, 'Comprar ahora', P.x + P.w - 147, fy + 9, { size: 25, font: 'M800', color: CU.tinta });
      ctx.restore();
    }
    corazon(P.x + 50, fy, 22, kv > 0.01 ? 1 : 0.3);
    const likes = Math.round(lerp(18, 1240, E.outCubic(clamp((t - T.venden) / 0.9))));
    txt(ctx, kv > 0.01 ? likes.toLocaleString('es-PE') : '18', P.x + 84, fy + 9, { size: 26, font: 'M800', color: CU.tinta, align: 'left' });
    ctx.restore();
    // corazones que suben
    if (t > T.venden) {
      for (let i = 0; i < 7; i++) {
        const p = prog(t, T.venden + i * 0.09, 1.0);
        if (p <= 0 || p >= 1) continue;
        const x = P.x + 60 + Math.sin(i * 2.1 + p * 4) * 30 + i * 8;
        const y = fy - 30 - p * 340;
        ctx.save();
        ctx.globalAlpha *= Math.sin(Math.PI * p);
        corazon(x, y, 16 + (i % 3) * 5, 1);
        ctx.restore();
      }
    }
    // varita de la IA que recorre la tarjeta
    const pv = clamp((t - T.post - 0.2) / (T.venden - T.post));
    if (pv > 0 && pv < 1) {
      const vx = lerp(P.x + 120, P.x + P.w - 80, 0.5 + 0.5 * Math.sin(pv * Math.PI * 2.2 - 1.2));
      const vy = lerp(IM.y + 60, IM.y + IM.h + 80, pv);
      ctx.save();
      ctx.translate(vx, vy);
      ctx.globalAlpha *= Math.sin(Math.PI * clamp(pv * 1.1));
      icoVarita(ctx, 110, { t });
      ctx.restore();
      sparkle(ctx, vx + 26, vy - 30, 12 * Math.abs(Math.sin(t * 12)), '#FFFFFF', t);
    }
    // sello «HECHO CON IA» + etiqueta
    const ks = E.outBack(clamp((t - T.disenador) / 0.3));
    if (ks > 0) {
      ctx.save();
      ctx.translate(P.x + 128, IM.y + IM.h - 64);
      ctx.rotate(-0.18);
      ctx.scale(lerp(2, 1, ks), lerp(2, 1, ks));
      ctx.globalAlpha *= clamp(ks * 2);
      rr(ctx, -112, -34, 224, 68, 14);
      ctx.fillStyle = 'rgba(6,26,61,0.85)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = CU.amarillo;
      ctx.stroke();
      txt(ctx, 'HECHO CON IA', 0, 10, { size: 28, font: 'M900i', color: CU.amarillo });
      ctx.restore();
    }
    etiqueta(ctx, 540, 1505, '¡Aunque no seas diseñador!', { k: K(t, T.aunque), size: 32, h: 76, icono: (c, s) => checkStroke(c, 0, 0, s * 0.9, 1, '#FFFFFF', s * 0.2), iconoFondo: CU.verde, fondo: (a, b) => amarilloGrad(ctx, -38, 38) });
  }

  function corazon(x, y, s, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 20, s / 20);
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-30, -6, -14, -26, 0, -10);
    ctx.bezierCurveTo(14, -26, 30, -6, 0, 16);
    ctx.fillStyle = rgba('#E5484D', a);
    ctx.fill();
    ctx.restore();
  }

  // ------------------------------------------------------------------ 4 · WhatsApp
  const CHAT = { x: 210, y: 520, w: 660, h: 930 };
  function scene4(t) {
    const k = K(t, SW[3] - 0.3, 2.6, 0.6);
    if (k <= 0.001) return;
    const C = CHAT;
    ctx.save();
    pop(ctx, 540, 985, k, 0.85);
    tarjeta(C.x, C.y, C.w, C.h, { r: 34, fill: '#EFE7DE' });
    ctx.save();
    rr(ctx, C.x, C.y, C.w, C.h, 34);
    ctx.clip();
    // fondo con patrón suave
    ctx.fillStyle = 'rgba(160,140,110,0.08)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc(C.x + ((i * 97) % C.w), C.y + 120 + ((i * 151) % (C.h - 120)), 6 + (i % 4) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#0E7C66';
    ctx.fillRect(C.x, C.y, C.w, 118);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(C.x + 74, C.y + 60, 34, 0, TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.save();
    ctx.translate(C.x + 74, C.y + 62);
    icoTienda(ctx, 52);
    ctx.restore();
    txt(ctx, 'Tu Negocio', C.x + 126, C.y + 56, { size: 30, font: 'M800', color: '#FFFFFF', align: 'left' });
    txt(ctx, t > T.msg1 + 0.2 && t < T.msg2 ? 'escribiendo…' : 'en línea', C.x + 126, C.y + 88, { size: 21, font: 'M600', color: 'rgba(255,255,255,0.85)', align: 'left' });
    rr(ctx, C.x + C.w - 196, C.y + 38, 160, 44, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fill();
    txt(ctx, 'Business', C.x + C.w - 116, C.y + 68, { size: 21, font: 'M800', color: '#FFFFFF' });
    // mensajes
    let y = C.y + 160;
    if (burbuja(C.x + 34, y, 430, 92, { k: K(t, T.msg1, 3.2, 0.55) })) {
      ctx.save();
      ctx.globalAlpha *= clamp((t - T.msg1) / 0.12);
      txt(ctx, 'Hola, ¿tienen delivery?', C.x + 58, y + 50, { size: 27, font: 'M600', color: CU.tinta, align: 'left' });
      horaChat(C.x + 448, y + 80, '10:24');
      ctx.restore();
    }
    y += 124;
    if (t > T.msg1 + 0.2 && t < T.msg2) {
      burbuja(C.x + C.w - 34 - 130, y, 130, 62, { der: true, fill: '#D9FDD3', k: 1 });
      tipeando(C.x + C.w - 124, y + 33, t);
    }
    if (burbuja(C.x + C.w - 34 - 470, y, 470, 92, { der: true, fill: '#D9FDD3', k: K(t, T.msg2, 3.2, 0.55) })) {
      ctx.save();
      ctx.globalAlpha *= clamp((t - T.msg2) / 0.12);
      txt(ctx, '¡Sí! Te envío el catálogo', C.x + C.w - 480, y + 50, { size: 27, font: 'M600', color: CU.tinta, align: 'left' });
      horaChat(C.x + C.w - 90, y + 80, '10:24', 1);
      ctx.restore();
    }
    y += 124;
    if (burbuja(C.x + C.w - 34 - 470, y, 470, 250, { der: true, fill: '#D9FDD3', k: K(t, T.cat, 3, 0.55) })) {
      ctx.save();
      ctx.globalAlpha *= clamp((t - T.cat) / 0.12);
      const x0 = C.x + C.w - 34 - 470 + 18;
      rr(ctx, x0, y + 16, 434, 160, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      [['#1D5FD6', 0], ['#1FAE5B', 1], ['#E39A00', 2]].forEach(([c, i]) => {
        const kx = K(t, T.cat + 0.08 + i * 0.07, 3.2, 0.5);
        if (kx <= 0.001) return;
        ctx.save();
        const bx = x0 + 16 + i * 140, by = y + 30;
        pop(ctx, bx + 62, by + 66, kx, 0.4);
        rr(ctx, bx, by, 124, 132, 12);
        ctx.fillStyle = rgba(c, 0.16);
        ctx.fill();
        ctx.save();
        ctx.translate(bx + 62, by + 62);
        if (i === 0) bolsaMini(c);
        else if (i === 1) icoCaja(ctx, 74);
        else { ctx.scale(0.8, 0.8); icoCorona(ctx, 90); }
        ctx.restore();
        ctx.restore();
      });
      txt(ctx, 'Catálogo · 24 productos', x0 + 6, y + 214, { size: 24, font: 'M800', color: '#0E7C66', align: 'left' });
      ctx.restore();
    }
    y += 282;
    if (burbuja(C.x + 34, y, 470, 96, { k: K(t, T.ok, 3.2, 0.5) })) {
      ctx.save();
      ctx.globalAlpha *= clamp((t - T.ok) / 0.12);
      checkVerde(ctx, C.x + 82, y + 48, 26, clamp((t - T.ok - 0.05) / 0.4));
      txt(ctx, '¡Pedido confirmado!', C.x + 124, y + 58, { size: 29, font: 'M800', color: CU.tinta, align: 'left' });
      ctx.restore();
    }
    ctx.restore();
    // logo de WhatsApp como insignia
    const kw = K(t, SW[3] - 0.15, 2.8, 0.5);
    if (kw > 0.001) {
      ctx.save();
      ctx.translate(C.x + 12, C.y + 6);
      ctx.scale(kw, kw);
      ctx.rotate((1 - kw) * -0.6 + Math.sin(t * 2.4) * 0.04);
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.97)';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      icoWhatsApp(ctx, 128);
      ctx.restore();
    }
    // +1 VENTA
    const kv = K(t, T.ok + 0.18, 3, 0.45);
    if (kv > 0.001) {
      ctx.save();
      ctx.translate(C.x + C.w - 40, C.y + C.h - 30 - Math.sin(Math.PI * clamp((t - T.ok - 0.18) / 0.5)) * 30);
      ctx.rotate(-0.08);
      pildora(ctx, 0, 0, '+1 VENTA', { k: kv, size: 40 });
      ctx.restore();
      sparkBurst(ctx, t, T.ok + 0.2, C.x + C.w - 40, C.y + C.h - 40, { n: 10, dist: 200, color: CU.amarilloClaro, seed: 23, size: 18, dur: 0.7 });
    }
  }

  function bolsaMini(c) {
    ctx.beginPath();
    ctx.arc(0, -16, 12, Math.PI, 0);
    ctx.lineWidth = 5;
    ctx.strokeStyle = c;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, -16);
    ctx.lineTo(26, -16);
    ctx.lineTo(30, 30);
    ctx.lineTo(-30, 30);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  }

  // ------------------------------------------------------------------ 5 · inventario → más vendidos
  const INV = { x: 110, y: 540, w: 860, h: 880 };
  function scene5(t) {
    const k = K(t, SW[4] - 0.3, 2.6, 0.6);
    if (k <= 0.001) return;
    const I = INV;
    ctx.save();
    pop(ctx, 540, 980, k, 0.85);
    tarjeta(I.x, I.y, I.w, I.h, { r: 34 });
    const morph = E.inOutCubic(prog(t, T.descubrir, 0.5));
    const ord = E.inOutCubic(prog(t, T.orden, 0.42));
    // título de la tarjeta
    ctx.save();
    ctx.translate(I.x + 60, I.y + 66);
    icoCaja(ctx, 64);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= 1 - morph;
    txt(ctx, 'Inventario', I.x + 108, I.y + 78, { size: 38, font: 'M900', color: CU.tinta, align: 'left' });
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= morph;
    txt(ctx, 'Más vendidos del mes', I.x + 108, I.y + 78, { size: 38, font: 'M900', color: CU.tinta, align: 'left' });
    ctx.restore();
    // pestaña de IA
    const ia = t > T.scan - 0.2 ? 1 : 0;
    if (ia) {
      const ki = K(t, T.scan - 0.2, 3, 0.5);
      ctx.save();
      pop(ctx, I.x + I.w - 110, I.y + 66, ki, 0.5);
      rr(ctx, I.x + I.w - 190, I.y + 40, 160, 52, 26);
      ctx.fillStyle = CU.navy;
      ctx.fill();
      sparkle(ctx, I.x + I.w - 160, I.y + 66, 13, CU.amarillo, t * 2);
      txt(ctx, 'IA', I.x + I.w - 104, I.y + 77, { size: 28, font: 'M900', color: '#FFFFFF' });
      ctx.restore();
    }
    // cabecera de columnas
    const hy = I.y + 150;
    ctx.save();
    ctx.globalAlpha *= ord * (1 - morph);
    txt(ctx, 'PRODUCTO', I.x + 50, hy, { size: 21, font: 'M800', color: CU.gris, align: 'left', ls: 2 });
    txt(ctx, 'CATEGORÍA', I.x + 430, hy, { size: 21, font: 'M800', color: CU.gris, align: 'left', ls: 2 });
    txt(ctx, 'STOCK', I.x + I.w - 50, hy, { size: 21, font: 'M800', color: CU.gris, align: 'right', ls: 2 });
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= morph;
    txt(ctx, 'UNIDADES VENDIDAS', I.x + 50, hy, { size: 21, font: 'M800', color: CU.gris, align: 'left', ls: 2 });
    ctx.restore();
    // filas
    const rowH = 118, y0 = I.y + 190;
    const maxV = 96, bx0 = I.x + 310, bxW = I.w - 310 - 130;
    PRODUCTOS.forEach((pr, idx) => {
      const iS = ORDEN_SUCIO.indexOf(idx), iT = ORDEN_TABLA.indexOf(idx), iR = ORDEN_RANK.indexOf(idx);
      const ySucio = y0 + iS * rowH + Math.sin(idx * 3.1) * 16;
      const yTab = y0 + iT * rowH, yRank = y0 + iR * rowH;
      const y = lerp(lerp(ySucio, yTab, ord), yRank, morph);
      const rot = (1 - ord) * Math.sin(idx * 2.3 + 0.7) * 0.07;
      const dx = (1 - ord) * Math.sin(idx * 1.7) * 34;
      ctx.save();
      ctx.translate(I.x + I.w / 2 + dx, y + rowH / 2 - 8);
      ctx.rotate(rot);
      ctx.translate(-(I.x + I.w / 2), -(y + rowH / 2 - 8));
      // fondo de fila
      rr(ctx, I.x + 30, y, I.w - 60, rowH - 18, 18);
      ctx.fillStyle = morph > 0 ? (idx === 0 ? rgba('#FFF4D1', morph) : rgba('#F2F5FA', 0.9)) : (ord < 1 ? '#FFF6F2' : '#F2F5FA');
      if (ord < 1 && morph === 0) ctx.fillStyle = `rgba(${lerp(255, 242, ord)},${lerp(240, 245, ord)},${lerp(236, 250, ord)},1)`;
      ctx.fill();
      // texto sucio → limpio
      if (ord < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - ord;
        txt(ctx, pr.sucio, I.x + 56, y + 62, { size: 30, font: 'M600', color: idx === 2 || idx === 4 ? CU.rojo : '#4A5568', align: 'left' });
        if (idx === 2 || idx === 4) txt(ctx, '?', I.x + I.w - 70, y + 64, { size: 36, font: 'M900', color: CU.rojo });
        ctx.restore();
      }
      if (ord > 0) {
        ctx.save();
        ctx.globalAlpha *= ord;
        txt(ctx, pr.n, I.x + 56, y + 62, { size: 31, font: 'M800', color: CU.tinta, align: 'left' });
        ctx.restore();
      }
      // columnas de la tabla
      const tabA = ord * (1 - morph);
      if (tabA > 0.01) {
        ctx.save();
        ctx.globalAlpha *= tabA;
        const tw = txtW(ctx, pr.cat, 23, 'M800') + 34;
        rr(ctx, I.x + 426, y + 30, tw, 42, 21);
        ctx.fillStyle = rgba(pr.c, 0.15);
        ctx.fill();
        txt(ctx, pr.cat, I.x + 443, y + 59, { size: 23, font: 'M800', color: pr.c, align: 'left' });
        txt(ctx, String(pr.stock), I.x + I.w - 56, y + 63, { size: 32, font: 'M900', color: CU.tinta, align: 'right' });
        ctx.restore();
      }
      // barras del ranking
      if (morph > 0.01) {
        const gb = E.outCubic(clamp((t - T.barras - iR * 0.07) / 0.6));
        const bw = bxW * (pr.v / maxV) * gb;
        if (bw > 1) {
          rr(ctx, bx0, y + 26, bw, 50, 14);
          ctx.fillStyle = idx === 0 ? amarilloGrad(ctx, y + 26, y + 76) : rgba('#2C64B0', 0.85);
          ctx.fill();
          txt(ctx, `${Math.round(pr.v * gb)}`, bx0 + bw + 16, y + 63, { size: 30, font: 'M900', color: CU.tinta, align: 'left' });
        }
      }
      ctx.restore();
    });
    // rayo de escaneo
    const ps = prog(t, T.scan, 0.55);
    if (ps > 0 && ps < 1) {
      const sy = lerp(y0 - 30, y0 + 5 * rowH, E.inOutCubic(ps));
      const g = ctx.createLinearGradient(0, sy - 60, 0, sy + 6);
      g.addColorStop(0, 'rgba(69,180,255,0)');
      g.addColorStop(1, 'rgba(69,180,255,0.35)');
      ctx.fillStyle = g;
      ctx.fillRect(I.x + 20, sy - 60, I.w - 40, 66);
      ctx.fillStyle = 'rgba(69,180,255,0.95)';
      ctx.fillRect(I.x + 20, sy, I.w - 40, 5);
    }
    // corona en el más vendido
    const kc = E.outBack(clamp((t - T.top) / 0.35));
    if (kc > 0) {
      const yTop = y0 + 0 * rowH;
      ctx.save();
      ctx.translate(I.x + 64, yTop - 4);
      ctx.rotate(-0.3);
      ctx.scale(kc, kc);
      icoCorona(ctx, 70);
      ctx.restore();
    }
    ctx.restore();
    if (kc > 0) sparkBurst(ctx, t, T.top + 0.05, I.x + 120, y0 + 50, { n: 10, dist: 200, color: CU.amarilloClaro, seed: 31, size: 18, dur: 0.7 });
    etiqueta(ctx, 540, 1505, '¡Decide con números!', { k: K(t, T.top), size: 32, h: 76, icono: (c, s) => icoBarras(c, s * 0.95), iconoFondo: CU.navy, fondo: (a, b) => amarilloGrad(ctx, -38, 38) });
  }

  // ------------------------------------------------------------------ 6 · asistentes de IA, ética y datos
  const AS = { x: 130, y: 520, w: 820, h: 700 };
  function scene6(t) {
    const k = K(t, SW[5] - 0.3, 2.6, 0.6);
    if (k <= 0.001) return;
    const A = AS;
    const enc = E.inOutCubic(prog(t, T.siempre, 0.5));          // la tarjeta se achica y sube
    ctx.save();
    pop(ctx, 540, 870, k, 0.85);
    ctx.translate(540, A.y);
    ctx.scale(lerp(1, 0.66, enc), lerp(1, 0.66, enc));
    ctx.translate(-540, -A.y + lerp(0, -20, enc));
    vidrio(ctx, A.x, A.y, A.w, A.h, { r: 40 });
    ctx.save();
    ctx.translate(A.x + 84, A.y + 84);
    icoChipIA(ctx, 92, { t, glow: 0.7 });
    ctx.restore();
    txt(ctx, 'Asistente IA', A.x + 160, A.y + 80, { size: 40, font: 'M900', color: '#FFFFFF', align: 'left' });
    const hechos = T.checks.filter((c) => t > c + 0.2).length;
    txt(ctx, hechos >= 4 ? 'Tareas listas' : `Trabajando${'.'.repeat(1 + (Math.floor(t * 4) % 3))}`, A.x + 160, A.y + 118, { size: 25, font: 'M600', color: CU.neonSuave, align: 'left' });
    ctx.save();
    ctx.translate(A.x + A.w - 84, A.y + 84);
    icoReloj(ctx, 104, { t: t - SW[5], vel: t < T.checks[3] + 0.3 ? 2.2 : 0.2 });
    ctx.restore();
    TAREAS.forEach((s, i) => {
      const y = A.y + 186 + i * 120;
      const kr = K(t, SW[5] - 0.15 + i * 0.06, 3, 0.6);
      if (kr <= 0.001) return;
      const done = clamp((t - T.checks[i]) / 0.35);
      ctx.save();
      ctx.globalAlpha *= clamp(kr * 2);
      ctx.translate((1 - kr) * 80, 0);
      rr(ctx, A.x + 40, y, A.w - 80, 96, 22);
      ctx.fillStyle = done > 0 ? `rgba(255,255,255,${0.92 + 0.08 * done})` : 'rgba(255,255,255,0.92)';
      ctx.fill();
      rr(ctx, A.x + 70, y + 26, 44, 44, 12);
      ctx.lineWidth = 3;
      ctx.strokeStyle = done > 0 ? CU.verde : '#AAB6C8';
      ctx.stroke();
      if (done > 0) {
        rr(ctx, A.x + 70, y + 26, 44, 44, 12);
        ctx.fillStyle = rgba(CU.verde, done);
        ctx.fill();
        checkStroke(ctx, A.x + 92, y + 49, 30, done, '#FFFFFF', 6);
      }
      txt(ctx, s, A.x + 140, y + 59, { size: 32, font: 'M800', color: done > 0.5 ? '#6B7A90' : CU.tinta, align: 'left' });
      if (done > 0) {
        const w = txtW(ctx, s, 32, 'M800');
        ctx.fillStyle = rgba('#6B7A90', 0.8);
        ctx.fillRect(A.x + 140, y + 48, w * E.outCubic(done), 3);
      }
      ctx.restore();
      if (t > T.checks[i]) sparkBurst(ctx, t, T.checks[i], A.x + 92, y + 49, { n: 7, dist: 90, color: CU.amarilloClaro, seed: 50 + i, size: 12, dur: 0.5 });
    });
    ctx.restore();
    // «ahorra horas»
    const kh = K(t, M6.horas + 0.1, 3, 0.5) * (1 - clamp((t - T.siempre) / 0.25));
    etiqueta(ctx, 540, 1330, '¡Ahorra horas de trabajo!', { k: kh, size: 32, h: 76, icono: (c, s) => icoReloj(c, s * 1.1, { t: 0 }), iconoFondo: '#FFFFFF', fondo: (a, b) => amarilloGrad(ctx, -38, 38) });
    // ética y protección de datos: escudo + etiquetas
    const ke = K(t, T.etica, 2.8, 0.45);
    if (ke > 0.001) {
      ctx.save();
      ctx.translate(290, 1180);
      ctx.scale(ke, ke);
      ctx.rotate((1 - ke) * -0.4);
      icoEscudo(ctx, 320);
      ctx.restore();
      burstRings(ctx, t, T.etica + 0.05, 290, 1180, { color: CU.neonSuave, n: 2, maxR: 300, dur: 0.7, lw: 7 });
    }
    const EC = [['Uso responsable', (c, s) => checkStroke(c, 0, 0, s * 0.9, 1, '#FFFFFF', s * 0.2), CU.verde],
      ['Protección de datos', (c, s) => { c.save(); c.scale(0.9, 0.9); icoEscudo(c, s); c.restore(); }, CU.navy],
      ['Supervisión humana', (c, s) => icoPersona(c, s * 0.9), CU.azulVivo]];
    EC.forEach(([s, ic, bg], i) => etiqueta(ctx, 490, 1040 + i * 110, s, { k: K(t, T.chipsEtica[i]), size: 30, h: 76, align: 'left', icono: ic, iconoFondo: bg }));
  }

  // ------------------------------------------------------------------ 7 · plan de 7 días
  function scene7(t) {
    const kt = K(t, SW[6] - 0.12, 2.6, 0.55);
    if (kt > 0.001) {
      ctx.save();
      pop(ctx, 540, 640, kt, 0.6);
      titular(ctx, 'TU PLAN DE', 540, 640, { size: 84, align: 'center' });
      ctx.restore();
    }
    const k7 = K(t, T.siete, 3, 0.4);
    if (k7 > 0.001) {
      const sh = shake(t, T.siete, 14, 0.35);
      ctx.save();
      ctx.translate(sh[0], sh[1]);
      ctx.save();
      ctx.translate(400, 800);
      ctx.scale(lerp(2.2, 1, E.outCubic(clamp((t - T.siete) / 0.2))) * Math.min(1, k7 * 1.5), lerp(2.2, 1, E.outCubic(clamp((t - T.siete) / 0.2))) * Math.min(1, k7 * 1.5));
      ctx.globalAlpha *= clamp((t - T.siete) / 0.08);
      titular(ctx, '7', 0, 150, { size: 340, color: 'amarillo', align: 'center' });
      ctx.restore();
      titularEntra(ctx, 'DÍAS', 540, 930, prog(t, T.siete + 0.12, 0.3), { size: 150 });
      ctx.restore();
      burstRings(ctx, t, T.siete + 0.05, 400, 840, { color: CU.amarilloClaro, n: 2, maxR: 360, dur: 0.7, lw: 8 });
    }
    // casillas de los 7 días
    const n = 7, cw = 112, gap = 12, w0 = n * cw + (n - 1) * gap, x0 = (W - w0) / 2, y = 1130;
    for (let i = 0; i < n; i++) {
      const ki = K(t, T.plan - 0.1 + i * 0.05, 3, 0.55);
      if (ki <= 0.001) continue;
      const done = clamp((t - T.dias[i]) / 0.3);
      const cx = x0 + i * (cw + gap) + cw / 2;
      ctx.save();
      ctx.translate(cx, y - Math.sin(Math.PI * done) * 18);
      ctx.scale(ki, ki);
      ctx.globalAlpha *= clamp(ki * 2);
      vidrio(ctx, -cw / 2, -74, cw, 148, { r: 22, activo: done * (1 - clamp((t - T.dias[i] - 0.4) / 0.3)), glow: 0.6 });
      txt(ctx, 'DÍA', 0, -30, { size: 22, font: 'M800', color: CU.neonSuave, ls: 2 });
      txt(ctx, String(i + 1), 0, 22, { size: 54, font: 'M900', color: '#FFFFFF' });
      ctx.restore();
      if (done > 0) checkVerde(ctx, cx, y + 58, 24, done, i === 6 ? '#E39A00' : CU.verde);
    }
    // transforma tu negocio: flecha que sube + texto
    const pf = prog(t, T.transforma, 0.7);
    if (pf > 0) {
      ctx.save();
      ctx.translate(820, 1420);
      icoCohete(ctx, 150 * Math.min(1, pf * 2), { t });
      ctx.restore();
    }
    const kn = E.outCubic(prog(t, T.transforma + 0.1, 0.4));
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= kn;
      ctx.translate(0, (1 - kn) * 30);
      titular(ctx, '¡TRANSFORMA', 96, 1388, { size: 76 });
      titular(ctx, 'TU NEGOCIO!', 96, 1478, { size: 82, color: 'amarillo' });
      ctx.restore();
    }
    sparkBurst(ctx, t, T.negocio, 820, 1400, { n: 12, dist: 260, color: CU.amarilloClaro, seed: 61, size: 20, dur: 0.8 });
  }

  // ------------------------------------------------------------------ 8 · público
  function scene8(t) {
    const kq = E.outCubic(prog(t, SW[7] + 0.2, 0.45));
    if (kq > 0) {
      ctx.save();
      ctx.globalAlpha *= kq;
      ctx.translate(0, (1 - kq) * -20);
      txt(ctx, 'ESTE CURSO ES PARA', 540, 400, { size: 64, font: 'M900i', color: '#FFFFFF' });
      ctx.fillStyle = oroGrad(ctx, 480, 600);
      rr(ctx, 480, 432, 120 * kq, 7, 3.5);
      ctx.fill();
      ctx.restore();
    }
    PUBLICO.forEach((pu, i) => {
      const k = K(t, T.publico[i], 2.8, 0.55);
      if (k <= 0.001) return;
      const y = 510 + i * 250, x = 110, w = 860, h = 210;
      const dir = i % 2 ? 1 : -1;
      const pulse = t > T.ti ? Math.sin(Math.PI * clamp((t - T.ti - i * 0.08) / 0.35)) * 0.04 : 0;
      ctx.save();
      ctx.translate(dir * (1 - k) * 900, 0);
      ctx.translate(540, y + h / 2);
      ctx.scale(1 + pulse, 1 + pulse);
      ctx.translate(-540, -(y + h / 2));
      vidrio(ctx, x, y, w, h, { r: 40, activo: clamp((t - T.publico[i]) / 0.2) * (1 - clamp((t - T.publico[i] - 0.6) / 0.4)) });
      ctx.beginPath();
      ctx.arc(x + 118, y + h / 2, 78, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(190,230,255,0.6)';
      ctx.stroke();
      ctx.save();
      ctx.translate(x + 118, y + h / 2);
      pu.ico(ctx, 128, t);
      ctx.restore();
      const sz = fitSize(ctx, pu.t, 60, 'M900i', w - 260);
      titular(ctx, pu.t, x + 230, y + 104, { size: sz, color: i === 0 ? 'blanco' : 'blanco' });
      txt(ctx, pu.s, x + 232, y + 154, { size: 31, font: 'M600', color: CU.neonSuave, align: 'left' });
      ctx.restore();
    });
    const kp = K(t, T.paraTi, 3, 0.45);
    if (kp > 0.001) {
      ctx.save();
      pop(ctx, 540, 1400, kp, 0.4);
      titular(ctx, '¡ES PARA TI!', 540, 1450, { size: 132, color: 'amarillo', align: 'center' });
      ctx.restore();
      rayo(ctx, 540, 1490, 980, prog(t, T.paraTi + 0.1, 0.7));
    }
    sparkBurst(ctx, t, T.ti, 540, 1400, { n: 14, dist: 420, color: CU.amarilloClaro, seed: 71, size: 22, dur: 0.9 });
  }

  // ------------------------------------------------------------------ 9 · fecha, modalidad y certificado
  function scene9(t) {
    const kq = E.outCubic(prog(t, SW[8] - 0.12, 0.45));
    if (kq > 0) {
      ctx.save();
      ctx.globalAlpha *= kq;
      ctx.translate(0, (1 - kq) * 24);
      titular(ctx, 'TE ESPERAMOS', 540, 430, { size: 96, align: 'center' });
      ctx.restore();
    }
    const cards = [T.fecha, T.modalidad, T.certificado];
    const x = 90, w = 900, h = 240;
    cards.forEach((t0, i) => {
      const k = K(t, t0, 2.8, 0.55);
      if (k <= 0.001) return;
      const y = 560 + i * 300;
      ctx.save();
      ctx.translate((1 - k) * (i % 2 ? 1 : -1) * 900, 0);
      vidrio(ctx, x, y, w, h, { r: 40, activo: clamp((t - t0) / 0.2) * (1 - clamp((t - t0 - 0.7) / 0.4)) });
      ctx.save();
      ctx.translate(x + 140, y + h / 2);
      if (i === 0) icoCalendario(ctx, 150, { check: clamp((t - T.noviembre) / 0.5) });
      else if (i === 1) icoLaptop(ctx, 160);
      else icoCertificado(ctx, 170);
      ctx.restore();
      ctx.fillStyle = 'rgba(190,230,255,0.35)';
      ctx.fillRect(x + 262, y + 40, 3, h - 80);
      if (i === 0) {
        const kn = K(t, T.quince, 3.2, 0.45);
        if (kn > 0.001) {
          ctx.save();
          pop(ctx, x + 380, y + 120, kn, 0.3);
          titular(ctx, '15', x + 300, y + 172, { size: 170, font: 'M900' });
          ctx.restore();
        }
        const km = E.outCubic(prog(t, T.noviembre, 0.35));
        if (km > 0) {
          ctx.save();
          ctx.globalAlpha *= km;
          ctx.translate((1 - km) * 30, 0);
          txt(ctx, 'DE', x + 520, y + 104, { size: 40, font: 'M800', color: CU.neonSuave, align: 'left' });
          titular(ctx, 'NOVIEMBRE', x + 520, y + 168, { size: fitSize(ctx, 'NOVIEMBRE', 66, 'M900i', w - 560), color: 'amarillo' });
          ctx.restore();
        }
      } else if (i === 1) {
        txt(ctx, 'Modalidad:', x + 310, y + 100, { size: 42, font: 'M800', color: '#FFFFFF', align: 'left' });
        pildora(ctx, x + 310, y + 166, 'VIRTUAL', { k: K(t, T.virtual, 3.2, 0.45), size: 50, align: 'left' });
      } else {
        titular(ctx, 'Certificado', x + 310, y + 116, { size: 70 });
        txt(ctx, 'de participación', x + 312, y + 172, { size: 38, font: 'M600', color: CU.neonSuave, align: 'left' });
      }
      ctx.restore();
    });
  }

  // ------------------------------------------------------------------ 10 · llamada + cierre
  function scene10(t) {
    const out = clamp((t - T.fin) / 0.35);
    if (out < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - out;
      const sh = shake(t, T.no, 12, 0.3), sh2 = shake(t, T.atras, 16, 0.35);
      ctx.translate(sh[0] + sh2[0], sh[1] + sh2[1]);
      const k1 = K(t, T.no, 3, 0.45);
      if (k1 > 0.001) {
        ctx.save();
        pop(ctx, 540, 500, k1, 0.3);
        titular(ctx, '¡NO TE QUEDES', 540, 520, { size: fitSize(ctx, '¡NO TE QUEDES', 112, 'M900i', 930), align: 'center' });
        ctx.restore();
      }
      const k2 = K(t, T.atras, 3, 0.4);
      if (k2 > 0.001) {
        ctx.save();
        ctx.translate(540, 650);
        ctx.scale(lerp(2.4, 1, E.outCubic(clamp((t - T.atras) / 0.2))) * Math.min(1, k2 * 1.5), lerp(2.4, 1, E.outCubic(clamp((t - T.atras) / 0.2))) * Math.min(1, k2 * 1.5));
        ctx.globalAlpha *= clamp((t - T.atras) / 0.08);
        titular(ctx, 'ATRÁS!', 0, 50, { size: 168, color: 'amarillo', align: 'center' });
        ctx.restore();
      }
      const press = Math.sin(Math.PI * clamp((t - T.tap) / 0.25));
      const brillo = ((t - T.boton - 0.4) % 1.6) / 0.8;
      botonAmarillo(ctx, 540, 920, 880, 156, { k: K(t, T.boton, 3, 0.45), texto: '¡INSCRÍBETE AHORA!', size: 66, press, brillo });
      // mano que toca el botón
      const ph = clamp((t - T.tap + 0.45) / 0.45);
      if (ph > 0) {
        const hx = lerp(980, 700, E.outCubic(ph)), hy = lerp(1300, 950, E.outCubic(ph));
        hand(ctx, hx, hy + 10 * press, { press, scale: 1.25, rot: -0.35 });
        if (t > T.tap) {
          const pr = prog(t, T.tap, 0.6);
          if (pr < 1) {
            ctx.beginPath();
            ctx.arc(700, 950, 30 + 120 * E.outCubic(pr), 0, TAU);
            ctx.lineWidth = 8 * (1 - pr) + 1;
            ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - pr)})`;
            ctx.stroke();
          }
        }
      }
      // WhatsApp + número
      const kw = K(t, T.wa, 3, 0.5);
      if (kw > 0.001) {
        ctx.save();
        pop(ctx, 540, 1170, kw, 0.5);
        const tw = txtW(ctx, WHATSAPP, 92, 'M900', 2), iw = 130, gap = 26, tot = iw + gap + tw;
        const x0 = 540 - tot / 2;
        ctx.save();
        ctx.translate(x0 + iw / 2, 1166);
        icoWhatsApp(ctx, iw);
        ctx.restore();
        titular(ctx, WHATSAPP, x0 + iw + gap, 1200, { size: 92, font: 'M900', ls: 2 });
        ctx.restore();
      }
      ctx.restore();
    }
    finalCurso(ctx, t, { tIn: T.fin, tLema: T.lema, tWa: T.waBtn, tWeb: T.web, nota: 'Curso virtual · 15 de noviembre' });
  }

  const ESCENAS = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10];
  const GLOW = [[0.5, 0.42], [0.5, 0.45], [0.5, 0.5], [0.42, 0.5], [0.58, 0.5], [0.45, 0.48], [0.5, 0.45], [0.5, 0.4], [0.5, 0.45], [0.5, 0.42]];

  // ------------------------------------------------------------------ transiciones
  function estelas(p) {
    const a = Math.sin(Math.PI * p);
    if (a <= 0.01) return;
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const y = 380 + ((i * 197) % 1250);
      const len = 300 + ((i * 131) % 500);
      const x = lerp(W + 200, -len - 200, (p * 1.4 + (i % 5) * 0.08) % 1.2);
      const g = ctx.createLinearGradient(x, 0, x + len, 0);
      g.addColorStop(0, 'rgba(160,215,255,0)');
      g.addColorStop(0.5, `rgba(200,235,255,${0.55 * a})`);
      g.addColorStop(1, 'rgba(160,215,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, len, 3 + (i % 3) * 2);
    }
    ctx.restore();
  }

  function sceneIndex(t) {
    let i = 0;
    while (i + 1 < SW.length && t >= SW[i + 1]) i++;
    return i;
  }

  function renderFrame(c, t) {
    ctx = c;
    const i = sceneIndex(t);
    const gl = GLOW[i];
    bgCurso(ctx, t, { gx: gl[0], gy: gl[1] });
    // ¿transición con dos escenas a la vez?
    let kT = -1;
    for (let k = 1; k < SW.length; k++) {
      const d = DUR[TRANS[k]];
      if (d && Math.abs(t - SW[k]) < d / 2) kT = k;
    }
    const sc = shake(t, T.curso, 14, 0.35);
    ctx.save();
    ctx.translate(sc[0], sc[1]);
    if (kT > 0) {
      const d = DUR[TRANS[kT]], p = (t - (SW[kT] - d / 2)) / d;
      if (TRANS[kT] === 'whip') {
        const e = E.inOutCubic(p);
        ctx.save();
        ctx.translate(-W * 1.05 * e, 0);
        ESCENAS[kT - 1](t);
        ctx.restore();
        ctx.save();
        ctx.translate(W * 1.05 * (1 - e), 0);
        ESCENAS[kT](t);
        ctx.restore();
      } else {
        const a = clamp(p / 0.6), b = clamp((p - 0.4) / 0.6);
        const zoom = (s) => { ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900); };
        if (a < 1) {
          ctx.save();
          ctx.globalAlpha *= 1 - E.inQuad(a);
          zoom(1 + 0.45 * E.inQuad(a));
          ESCENAS[kT - 1](t);
          ctx.restore();
        }
        if (b > 0) {
          ctx.save();
          ctx.globalAlpha *= E.outQuad(b);
          zoom(0.78 + 0.22 * E.outCubic(b));
          ESCENAS[kT](t);
          ctx.restore();
        }
      }
    } else {
      ESCENAS[i](t);
    }
    ctx.restore();
    if (i >= 2 && i <= 6) cabeceraTemario(t, i);
    if (kT > 0 && TRANS[kT] === 'whip') estelas((t - (SW[kT] - DUR.whip / 2)) / DUR.whip);
    if (kT > 0 && TRANS[kT] === 'zoom') {
      const p = (t - (SW[kT] - DUR.zoom / 2)) / DUR.zoom;
      ctx.save();
      const g = ctx.createRadialGradient(540, 900, 0, 540, 900, 900);
      g.addColorStop(0, `rgba(200,235,255,${0.5 * Math.sin(Math.PI * p)})`);
      g.addColorStop(1, 'rgba(200,235,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    for (let k = 1; k < SW.length; k++) if (TRANS[k] === 'wipe') wipe(ctx, t, SW[k]);
    topBarCurso(ctx, t, { end: END, alpha: clamp((t - 0.1) / 0.4) });
    drawSubs(ctx, t, SUBS, { y: 1700, size: 40, maxW: 920 });
  }

  // ------------------------------------------------------------------ efectos de sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(T.q, 'swipe', { gain: 0.4 });
  T.tiles.forEach((x, i) => cue(x + 0.02, 'pop', { pitch: 1 + i * 0.1, gain: 0.42, pan: i % 2 ? 0.35 : -0.35 }));
  cue(T.tiles[1] + 0.35, 'blip', { gain: 0.3, pan: 0.35 });
  cue(T.tiles[3] + 0.3, 'success_small', { gain: 0.28 });
  [1, 2, 7, 9].forEach((k) => cue(SW[k] - 0.3, 'whoosh', { dur: 0.5, gain: 0.45 }));
  [3, 4, 5, 6].forEach((k) => cue(SW[k] - 0.2, 'swipe', { gain: 0.42 }));
  cue(SW[8] - 0.25, 'swoosh_up', { gain: 0.42 });
  cue(T.logralo - 0.1, 'shimmer', { gain: 0.32 });
  cue(T.curso, 'impact', { gain: 0.55 });
  T.lineas.forEach((x, i) => cue(x, 'swipe', { pitch: 1 + i * 0.06, gain: 0.3 }));
  cue(T.lineas[1] + 0.12, 'blip', { gain: 0.22, pitch: 1.2 });
  cue(T.chipPulso, 'shimmer', { gain: 0.36 });
  cue(T.de, 'logo', { gain: 0.45 });
  cue(SW[2] - 1.0, 'riser', { dur: 0.95, gain: 0.32 });
  cue(T.diez, 'impact', { gain: 0.6 });
  cue(T.tira, 'ticks', { gain: 0.25 });
  cue(T.post, 'swoosh_up', { gain: 0.35 });
  cue(T.img - 0.1, 'shimmer', { gain: 0.32 });
  cue(T.promo, 'pop_big', { gain: 0.38 });
  cue(T.post + 0.35, 'typing', { gain: 0.16 });
  cue(T.venden, 'pop', { pitch: 1.25, gain: 0.32 });
  cue(T.disenador, 'shutter', { gain: 0.3 });
  cue(T.aunque, 'pop', { pitch: 1.1, gain: 0.32 });
  cue(T.msg1, 'blip', { gain: 0.36, pan: -0.3 });
  cue(T.msg2, 'blip', { gain: 0.36, pitch: 1.2, pan: 0.3 });
  cue(T.cat, 'pop', { gain: 0.3, pan: 0.3 });
  cue(T.ok, 'coins', { gain: 0.38 });
  cue(T.scan, 'scan', { gain: 0.32 });
  cue(T.orden, 'ticks', { gain: 0.3 });
  cue(T.barras, 'swoosh_up', { gain: 0.3 });
  cue(T.top, 'success_small', { gain: 0.36 });
  T.checks.forEach((x, i) => cue(x, 'pop', { pitch: 1 + i * 0.08, gain: 0.3, pan: -0.2 }));
  cue(T.etica, 'focus', { gain: 0.36 });
  T.chipsEtica.forEach((x, i) => cue(x, 'pop', { pitch: 1.05 + i * 0.08, gain: 0.28, pan: 0.3 }));
  cue(T.siete, 'impact', { gain: 0.5 });
  T.dias.forEach((x, i) => cue(x + 0.02, 'blip', { pitch: 1 + i * 0.07, gain: 0.24 }));
  cue(T.transforma, 'success', { gain: 0.34 });
  T.publico.forEach((x, i) => cue(x, 'swipe', { gain: 0.34, pan: i % 2 ? 0.4 : -0.4 }));
  cue(T.paraTi, 'pop_big', { gain: 0.42 });
  cue(T.ti, 'shimmer', { gain: 0.3 });
  [T.fecha, T.modalidad, T.certificado].forEach((x, i) => cue(x, 'swipe', { gain: 0.34, pan: i % 2 ? 0.4 : -0.4 }));
  cue(T.quince, 'pop', { gain: 0.36 });
  cue(T.virtual, 'pop', { pitch: 1.15, gain: 0.34 });
  cue(T.certificado + 0.15, 'paper', { gain: 0.3 });
  cue(T.no, 'impact', { gain: 0.5 });
  cue(T.atras, 'pop_big', { gain: 0.42 });
  cue(T.boton, 'swoosh_up', { gain: 0.36 });
  cue(T.tap, 'tap', { gain: 0.5 });
  cue(T.wa, 'pop', { pitch: 1.2, gain: 0.38 });
  cue(T.fin, 'logo', { gain: 0.6 });
  cue(T.lema, 'shimmer', { gain: 0.3 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_curso-ia-ventas_44s_9x16.mp4' };
}
