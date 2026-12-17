// AviMax · video promocional + demo (horizontal 16:9, ~64 s) con historia.
// Julio (avicultor, personaje ficticio) descubre las bajas cuando el ciclo ya cerró; con AviMax crea el lote, registra
// el día desde el celular, ve los indicadores contra su meta y la alerta en rojo el mismo día; engorde y ponedoras en
// un solo sistema, almacén y exportación; beneficios (cifras ilustrativas de la web) y cierre con la demo y WhatsApp.
// Voces: narradora (voice-07) y Julio (voice-08) · tools/explica_seg.py (AVIMAX) → audio_prep → audio_mix (KIND avimax).
// Identidad, pantallas y fotos: src/lib/avimax/ (tema oscuro de la web, Inter, logo «AM», captura real del panel).
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, TAU } from '../lib/core.mjs';
import { persona, FICHAS, BRAZOS, parpadeo } from '../lib/cea/personas.mjs';
import {
  TK, txt, medir, rr, sombra, sinSombra, eo, eio, eback, logoAM, marcaAviMax, pastilla, boton, etiqueta, fondoHero,
  vineta, planoEnPerspectiva, homografia, dibujarEnPerspectiva, texto3D, checkIcono, calendarioIcono, descargaIcono,
} from '../lib/avimax/marca.mjs';
import { galpon, granjaExterior, cuaderno, laptopPlanilla, calendario, relojPared, graficoBajas, sello } from '../lib/avimax/granja.mjs';
import {
  cargarImagenes, IMG, ZONA, telefono, pantallaRegistro, pantallaMetasMovil, miniPantallaAlerta, tarjetaNuevoLote,
  filaMeta, anilloMetas, tarjetaLinea, tarjetaAlmacen, archivoCSV, hojaExcel, insigniaMinutos, tarjetaCierre,
} from '../lib/avimax/pantallas.mjs';

const W = 1920, H = 1080;

// ------------------------------------------------------------------ piezas sueltas
function cursor(ctx, x, y, { press = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  const s = 1.25 * (1 - 0.12 * clamp(press));
  ctx.scale(s, s);
  sombra(ctx, 'rgba(0,0,0,0.5)', 10, 4);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 44); ctx.lineTo(11, 33); ctx.lineTo(19, 52); ctx.lineTo(27, 48); ctx.lineTo(19, 30); ctx.lineTo(34, 30);
  ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141414'; ctx.stroke();
  ctx.restore();
}

function onda(ctx, x, y, k, color = 'rgba(255,210,63,') {
  if (k <= 0 || k >= 1) return;
  ctx.save();
  ctx.strokeStyle = `${color}${0.8 * (1 - k)})`;
  ctx.lineWidth = 6 * (1 - k) + 1;
  ctx.beginPath(); ctx.arc(x, y, 14 + 70 * eo(k), 0, TAU); ctx.stroke();
  ctx.restore();
}

/** Paso de la web (círculo amarillo con el número + título). */
function paso(ctx, x, y, n, titulo, k) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  ctx.translate((1 - eo(k)) * -50, 0);
  sombra(ctx, 'rgba(224,168,0,0.35)', 20, 6);
  const g = ctx.createLinearGradient(x, y - 30, x + 60, y + 30);
  g.addColorStop(0, TK.marca); g.addColorStop(1, TK.marca2);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 30, y, 30, 0, TAU); ctx.fill();
  sinSombra(ctx);
  txt(ctx, n, x + 30, y + 8, { f: 'I800', size: 22, color: TK.marcaTexto, align: 'center' });
  txt(ctx, titulo, x + 78, y + 13, { f: 'I800', size: 38, color: TK.texto, ls: -0.8 });
  ctx.restore();
}

/** Barrido amarillo de la marca: cubre la pantalla en tc (dur s de ida y vuelta). */
function barrido(ctx, t, tc, dur = 0.34) {
  const k = (t - (tc - dur)) / (dur * 2);
  if (k <= 0 || k >= 1) return;
  const x = lerp(-W * 0.35, W * 1.35, eio(k));
  ctx.save();
  ctx.translate(x, 0);
  ctx.transform(1, 0, -0.35, 1, 0, 0);
  const g = ctx.createLinearGradient(-W * 0.75, 0, W * 0.75, 0);
  g.addColorStop(0, 'rgba(245,193,24,0)'); g.addColorStop(0.12, TK.marca2); g.addColorStop(0.5, TK.marca); g.addColorStop(0.88, TK.marca2); g.addColorStop(1, 'rgba(245,193,24,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-W * 0.75, -60, W * 1.5, H + 120);
  ctx.restore();
}

/** Recuadro proyectado de una zona [x, y, w, h] de un lienzo (Wv × Hv) deformado al cuadrilátero q. */
function quadZona(q, Wv, Hv, [x, y, w, h], pad = 0) {
  const P = homografia(q);
  return [P((x - pad) / Wv, (y - pad) / Hv), P((x + w + pad) / Wv, (y - pad) / Hv), P((x + w + pad) / Wv, (y + h + pad) / Hv), P((x - pad) / Wv, (y + h + pad) / Hv)];
}
function trazarQuad(ctx, pts) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
}

// ------------------------------------------------------------------ storyboard
export async function buildStoryboard(tl) {
  await cargarImagenes();
  const S = {};
  for (const s of tl.segments) S[s.id] = s;
  const m = (id, w, d = 0) => {
    const v = S[id].marks[w];
    if (v == null) throw new Error(`marca ${id}.${w}`);
    return v + d;
  };
  const env = (name, t) => {
    const arr = tl.env[name];
    if (!arr) return 0;
    const i = t * tl.envRate, i0 = Math.floor(i);
    if (i0 < 0 || i0 >= arr.length - 1) return 0;
    return lerp(arr[i0], arr[i0 + 1], i - i0);
  };
  const habla = (t) => clamp((Math.max(env('julio', t), env('julio', t - 0.025) * 0.85) - 0.36) / 0.48);
  const k = (t, a, d = 0.4) => clamp((t - a) / d);

  // tiempos de las escenas
  const T = {
    prob: S.s2_problema.speechStart - 0.28,
    pb: m('s2_problema', 'anotaba', -0.12),
    pc: m('s2_problema', 'pasaba_2', -0.12),
    pd: m('s2_problema', 'cuando', -0.1),
    negro: m('s2_problema', 'cerrado', 0.75),
    marca: S.s3_marca.speechStart,
    demo: S.s4_registro.speechStart - 0.32,
    ind: S.s5_indicadores.speechStart - 0.24,
    alerta: S.s6_alerta.speechStart - 0.16,
    julio: S.s7_atiempo.speechStart - 0.14,
    panel: S.s8_panel.speechStart - 0.38,
    almacen: m('s8_panel', 'alimento', -0.34),
    benef: S.s9_beneficios.speechStart - 0.3,
    familia: S.s10_familia.speechStart - 0.12,
    cta: S.s11_cta.speechStart - 0.32,
    fin: tl.duration,
  };

  const J = FICHAS.julio;
  const julioPose = (t, pose, semilla = 3) => {
    const hb = habla(t);
    return { ...pose, habla: hb, ojos: { ...(pose.ojos || {}), cierre: Math.max(pose.ojos?.cierre || 0, parpadeo(t, semilla)) } };
  };

  // ================================================================ 1 · gancho (cierre del ciclo, de noche)
  function escenaGancho(ctx, t) {
    galpon(ctx, t, { luz: 'noche', zoom: lerp(1.06, 1.12, t / 5), fx: 0.62, fy: 0.5 });
    ctx.fillStyle = 'rgba(8,8,12,0.25)'; ctx.fillRect(0, 0, W, H);
    // Julio con el cuaderno
    const tB = m('s1_gancho', 'bajas'), tR = m('s1_gancho', 'recien');
    const mira = t < tR - 0.1 ? [-0.45, 0.55] : [0, 0.05];
    const sacude = t > tB && t < tB + 0.35 ? Math.sin((t - tB) * 60) * 5 * (1 - (t - tB) / 0.35) : 0;
    const pose = julioPose(t, {
      cabeza: { inc: t < tR - 0.1 ? 0.1 : -0.02, giro: t < tR - 0.1 ? -0.25 : 0 },
      torso: { dy: sacude, inc: -0.02 },
      ojos: { mira }, cejas: { y: t > tB ? -9 : -4, ang: t > tB ? 0.22 : 0.08 },
      boca: t > tB ? 'o' : 'preocupada', sudor: k(t, tB, 0.5) * 0.9,
      brazoD: { c: [176, 214], m: [84, 128], mano: 'papel', capa: 'delante' },
      brazoI: t > tR - 0.15 ? BRAZOS.palma() : BRAZOS.baja(),
    });
    persona(ctx, J, pose, { x: 1430, y: 650, s: 2.05 });
    // cuaderno de cerca (lo que Julio ve)
    cuaderno(ctx, 600, 548 + Math.sin(t * 1.4) * 4, 660, {
      rot: -0.05 + Math.sin(t * 0.9) * 0.006, h: 600,
      lineas: [
        { s: 'Lote 4 · Galpón 1', size: 0.088 },
        { s: 'Día 40 — bajas: 3', size: 0.085 }, { s: 'Día 41 — bajas: 2', size: 0.085 }, { s: 'Día 42 — bajas: 4', size: 0.085 },
        { s: 'TOTAL BAJAS: 154', size: 0.112, color: '#1e2a48', fila: 5 },
      ],
      circulo: { linea: 4, k: k(t, m('s1_gancho', 'ciento', 0.1), 1.3) },
    });
    // golpe en «bajas»
    if (t > tB - 0.05) {
      const kk = k(t, tB - 0.05, 0.3);
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      const s = eback(kk, 2);
      ctx.translate(900, 372); ctx.rotate(0.06); ctx.scale(s, s);
      sombra(ctx, 'rgba(0,0,0,0.5)', 30, 12);
      rr(ctx, -150, -54, 300, 108, 26); ctx.fillStyle = TK.rojo; ctx.fill();
      sinSombra(ctx);
      txt(ctx, '154 bajas', 0, 18, { f: 'I900', size: 52, color: '#fff', align: 'center', ls: -1 });
      ctx.restore();
    }
    // «Día 42 · cierre del ciclo»
    if (t > tR - 0.15) {
      const kk = k(t, tR - 0.15, 0.4);
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      ctx.translate((1 - eo(kk)) * -60, 0);
      rr(ctx, 90, 86, 470, 72, 36); ctx.fillStyle = 'rgba(23,20,12,0.92)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = TK.bordeFuerte; ctx.stroke();
      calendarioIcono(ctx, 134, 122, 34, TK.acento);
      txt(ctx, 'Día 42 · cierre del ciclo', 166, 133, { f: 'I700', size: 30, color: TK.texto });
      ctx.restore();
    }
    vineta(ctx, W, H, 0.6);
  }

  // ================================================================ 2 · el problema
  function escenaProblemaA(ctx, t) {
    galpon(ctx, t, { luz: 'tarde', zoom: lerp(1.0, 1.06, (t - T.prob) / 3), fx: 0.6, fy: 0.55 });
    const pose = julioPose(t, {
      cabeza: { inc: 0.03, giro: -0.15 }, ojos: { mira: [-0.3, 0.1] }, boca: 'neutra',
      brazoD: { c: [176, 214], m: [84, 128], mano: 'papel', capa: 'delante' }, brazoI: BRAZOS.baja(),
    });
    persona(ctx, J, pose, { x: 1360, y: 720, s: 1.45 });
    const kk = k(t, m('s2_problema', 'julio', -0.1), 0.45);
    if (kk > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      ctx.translate((1 - eo(kk)) * -60, 0);
      rr(ctx, 96, 96, 560, 120, 30); ctx.fillStyle = 'rgba(23,20,12,0.9)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = TK.bordeFuerte; ctx.stroke();
      txt(ctx, 'Julio', 132, 150, { f: 'I800', size: 40, color: TK.texto });
      txt(ctx, 'Avicultor · 5 000 pollos de engorde', 132, 190, { f: 'I500', size: 25, color: TK.textoSuave });
      ctx.restore();
    }
    const k2 = k(t, m('s2_problema', 'avicultores', -0.1), 0.4);
    if (k2 > 0) pastilla(ctx, 112, 268, 'Como muchos avicultores', { estilo: 'acento', size: 24, alpha: clamp(k2 * 2), punto: true });
    vineta(ctx, W, H, 0.45);
  }

  function escenaProblemaB(ctx, t) {
    galpon(ctx, t, { luz: 'tarde', zoom: 1.12, fx: 0.4, fy: 0.6, oscuro: 0.55 });
    const t0 = m('s2_problema', 'anotaba');
    const L = [
      ['Día 12 — bajas 3 · 9 sacos'], ['Día 13 — bajas 2 · 9 sacos'], ['Día 14 — bajas 4 · 10 sacos'],
      ['Día 15 — bajas 3 · 10 sacos'], ['Día 16 — bajas 5 · ¿?'], ['Día 17 — bajas 6 · …'],
    ];
    const lineas = [{ s: 'Lote 4 · Galpón 1', size: 0.078, k: 1 }, ...L.map(([s], i) => ({ s, size: 0.074, k: k(t, t0 + 0.05 + i * 0.3, 0.32) }))];
    cuaderno(ctx, 960, 548, 800, { rot: -0.03, lineas, h: 720 });
    // lápiz que escribe
    const i = clamp(Math.floor((t - t0 - 0.05) / 0.3), 0, L.length - 1);
    const kk = k(t, t0 + 0.05 + i * 0.3, 0.32);
    const px = 740 + 500 * kk, py = 196 + (i + 1) * 68;
    ctx.save();
    ctx.translate(px, py - 30); ctx.rotate(0.6);
    sombra(ctx, 'rgba(0,0,0,0.4)', 14, 8);
    ctx.fillStyle = '#f2c230'; rr(ctx, -9, -150, 18, 140, 4); ctx.fill();
    sinSombra(ctx);
    ctx.fillStyle = '#e8b7a0'; ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(9, -10); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(3, 6); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e88a8a'; rr(ctx, -9, -164, 18, 16, 4); ctx.fill();
    ctx.restore();
    pastilla(ctx, 112, 120, 'Todo en el cuaderno', { estilo: 'neutro', size: 26, alpha: clamp(k(t, T.pb, 0.3) * 2) });
    vineta(ctx, W, H, 0.5);
  }

  function escenaProblemaC(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 0.5, grid: 0.4 });
    const g = ctx.createRadialGradient(960, 480, 0, 960, 480, 900);
    g.addColorStop(0, 'rgba(255,200,120,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const t0 = T.pc;
    laptopPlanilla(ctx, 960, 820, 1000, clamp((t - t0) / 2.4) * 0.85, { t });
    // reloj que corre (las horas del domingo)
    relojPared(ctx, 330, 330, 120, (t - t0) * 9, { alpha: clamp(k(t, t0, 0.3) * 2) });
    txt(ctx, 'horas pasando datos', 330, 500, { f: 'I600', size: 26, color: TK.textoSuave, align: 'center', alpha: clamp(k(t, t0 + 0.3, 0.3) * 2) });
    calendario(ctx, 1600, 360, 230, { k: k(t, m('s2_problema', 'domingos', -0.15), 0.45) });
    pastilla(ctx, 960, 110, 'Dos planillas y el pase a Excel', { estilo: 'neutro', size: 28, align: 'center', alpha: clamp(k(t, m('s2_problema', 'planillas', -0.1), 0.3) * 2) });
  }

  function escenaProblemaD(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 0.35, grid: 0.5 });
    const t0 = T.pd, tCi = m('s2_problema', 'ciclo'), tCe = m('s2_problema', 'cerrado');
    const prog = clamp((t - t0 - 0.1) / (tCi - t0 - 0.1));
    graficoBajas(ctx, 250, 170, 1420, 700, prog, { pico: k(t, tCi + 0.05, 0.5) });
    sello(ctx, 1260, 650, 66, k(t, tCe - 0.04, 0.22));
    // a negro antes de la marca
    const kn = clamp((t - (T.negro - 0.45)) / 0.45);
    if (kn > 0) { ctx.fillStyle = `rgba(0,0,0,${eio(kn)})`; ctx.fillRect(0, 0, W, H); }
  }

  // ================================================================ 3 · la marca
  function escenaMarca(ctx, t) {
    const t0 = T.marca;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const kf = k(t, t0 - 0.05, 0.6);
    ctx.save(); ctx.globalAlpha = kf;
    fondoHero(ctx, W, H, { t, glow: 1.1, grid: 1, cy: 0.35 });
    ctx.restore();
    // línea de luz antes del logo
    if (t < t0 + 0.2) {
      const kl = clamp((t - (T.negro - 0.1)) / (t0 - T.negro + 0.1));
      const x = lerp(-200, W + 200, eio(kl));
      const g = ctx.createLinearGradient(x - 300, 0, x + 300, 0);
      g.addColorStop(0, 'rgba(255,210,63,0)'); g.addColorStop(0.5, 'rgba(255,210,63,0.9)'); g.addColorStop(1, 'rgba(255,210,63,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 300, 536, 600, 8);
    }
    // logo que cae
    const kd = k(t, t0, 0.55);
    if (kd > 0) {
      const y = lerp(-160, 300, eback(kd, 1.9));
      const brillo = clamp((t - (t0 + 0.7)) / 0.8);
      logoAM(ctx, 960, y, 190, { brillo: brillo > 0 && brillo < 1 ? brillo : -1, glow: kd });
      if (kd < 1) {
        ctx.save();
        ctx.strokeStyle = `rgba(255,210,63,${0.6 * (1 - kd)})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(960, 300, 120 + 260 * eo(kd), 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    // «AviMax» + «CONTROL DE LOTES»
    const kw = k(t, m('s3_marca', 'avimax', -0.05), 0.45);
    txt(ctx, 'AviMax', 960, 520 + (1 - eo(kw)) * 40, { f: 'I800', size: 120, color: TK.texto, align: 'center', ls: -3, alpha: kw });
    txt(ctx, 'CONTROL DE LOTES', 960, 576, { f: 'I600', size: 26, color: TK.textoTenue, align: 'center', ls: 5, alpha: k(t, m('s3_marca', 'avimax', 0.2), 0.4) });
    // lema por palabras
    const l1 = [['El', 'el'], ['lote', 'lote'], ['te', 'te'], ['dice', 'dice'], ['cómo', 'como'], ['va', 'va']];
    const l2 = [['antes', 'antes'], ['de', 'de'], ['que', 'que'], ['sea', 'sea'], ['tarde', 'tarde']];
    const linea = (pals, y, oro) => {
      const size = 78;
      const anchos = pals.map(([p]) => medir(ctx, p, 'I800', size, -1.5));
      const esp = size * 0.26;
      const tot = anchos.reduce((a, b) => a + b, 0) + esp * (pals.length - 1);
      let x = 960 - tot / 2;
      pals.forEach(([p, mk], i) => {
        const kp = k(t, m('s3_marca', mk, -0.06), 0.28);
        if (kp > 0) {
          ctx.save();
          if (oro) {
            const g = ctx.createLinearGradient(x, y - size, x + anchos[i], y);
            g.addColorStop(0, '#ffe9a3'); g.addColorStop(0.7, TK.marca); g.addColorStop(1, TK.marca2);
            txt(ctx, p, x, y + (1 - eo(kp)) * 30, { f: 'I800', size, color: g, ls: -1.5, alpha: kp });
          } else txt(ctx, p, x, y + (1 - eo(kp)) * 30, { f: 'I800', size, color: TK.texto, ls: -1.5, alpha: kp });
          ctx.restore();
        }
        x += anchos[i] + esp;
      });
    };
    linea(l1, 740, false);
    linea(l2, 840, true);
  }

  // ================================================================ 4 · demo: crea el lote y registra el día
  const tCrea = m('s4_registro', 'crea', -0.12), tEng = m('s4_registro', 'engorde'), tCel = m('s4_registro', 'cada', -0.1);
  const tBaj = m('s4_registro', 'bajas'), tAli = m('s4_registro', 'alimento'), tPes = m('s4_registro', 'peso');
  const tUni = tPes + 0.5, tGuarda = m('s4_registro', 'en', -0.25), tMin = m('s4_registro', 'menos', -0.1);
  function escenaRegistro(ctx, t) {
    galpon(ctx, t, { luz: 'tarde', zoom: lerp(1.16, 1.2, (t - T.demo) / 8), fx: 0.3, fy: 0.62, oscuro: 0.42 });
    // Julio con el celular
    const toca = t > m('s4_registro', 'registra') && t < tGuarda + 0.3;
    const kt = toca ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
    const pose = julioPose(t, {
      cabeza: { inc: 0.13, giro: 0.2 }, ojos: { mira: [0.35, 0.75] }, boca: t > tGuarda + 0.2 ? 'sonrisa' : 'neutra',
      brazoD: { c: [150, 236], m: [62, 116], mano: 'celular', capa: 'delante' },
      brazoI: { c: [150, 230], m: [lerp(-6, 6, kt), lerp(130, 116, kt)], mano: 'indice', capa: 'delante' },
    });
    persona(ctx, J, pose, { x: 470, y: 700, s: 1.85 });
    // pasos 01 / 02
    const p2 = t > tCel - 0.1;
    paso(ctx, 90, 110, p2 ? '02' : '01', p2 ? 'Registra el día' : 'Crea el lote', p2 ? k(t, tCel - 0.1, 0.35) : k(t, T.demo + 0.15, 0.4));
    // «Nuevo lote»
    const kIn = k(t, tCrea, 0.45), kOut = k(t, tCel - 0.35, 0.35);
    if (kIn > 0 && kOut < 1) {
      const s = lerp(0.9, 1.0, eback(kIn)) * lerp(1, 0.5, eio(kOut));
      ctx.save();
      ctx.globalAlpha *= clamp(kIn * 2) * (1 - kOut);
      tarjetaNuevoLote(ctx, lerp(1330, 1640, eio(kOut)), lerp(560, 180, eio(kOut)), s, {
        sel: k(t, tEng - 0.1, 0.25), press: t > tEng + 0.45 && t < tEng + 0.62 ? 1 : 0, hecho: t > tEng + 0.6,
      });
      ctx.restore();
    }
    // chip del lote creado
    const kc = k(t, tCel - 0.1, 0.35);
    if (kc > 0) pastilla(ctx, W - 90, 110, 'ENG-2026-04 · lote activo', { estilo: 'ok', size: 24, align: 'right', alpha: clamp(kc * 2), punto: true });
    // celular con el registro del día
    const kp = k(t, tCel, 0.55);
    if (kp > 0) {
      const sal = k(t, T.ind - 0.25, 0.4);
      const e = {
        foco: t < tAli - 0.05 ? 0 : t < tPes - 0.05 ? 1 : t < tUni - 0.05 ? 2 : t < tGuarda ? 3 : -1,
        k: [k(t, tBaj, 0.25), k(t, tAli, 0.42), k(t, tPes, 0.36), k(t, tUni, 0.3)],
        press: t > tGuarda && t < tGuarda + 0.16 ? 1 : 0, ok: k(t, tGuarda + 0.12, 0.45), t,
      };
      if (t < tBaj - 0.05) e.foco = t > tCel + 0.9 ? 0 : -1;
      telefono(ctx, lerp(1330, 520, eio(sal)), lerp(1260, 560, eo(kp)) + 0 * sal, 900 * lerp(1, 0.7, eio(sal)), (c, w, h) => pantallaRegistro(c, w, h, e), { rot: lerp(0.08, 0.02, eo(kp)), alpha: 1 - sal });
      // contador de días (cada día)
      const kd = k(t, tCel + 0.05, 0.3) * (1 - k(t, tBaj - 0.4, 0.3));
      if (kd > 0) {
        const dia = Math.round(lerp(1, 28, eio(clamp((t - tCel - 0.1) / 1.1))));
        pastilla(ctx, 880, 300, `Día ${dia}`, { estilo: 'acento', size: 34, align: 'center', alpha: clamp(kd * 2), punto: true });
      }
      // toque en Guardar
      { const hT = 900, wT = hT * 0.49, mT = wT * 0.04; onda(ctx, 1330, 560 - hT / 2 + mT + (693 / 844) * (hT - 2 * mT), k(t, tGuarda, 0.45)); }
      insigniaMinutos(ctx, 960, 905, 120, k(t, tMin, 0.45) * (1 - sal));
    }
  }

  // ================================================================ 5 · demo: indicadores (captura real del panel)
  const Wv = IMG.ventana.width, Hv = IMG.ventana.height;
  const tMort = m('s5_indicadores', 'mortalidad', -0.1), tConv = m('s5_indicadores', 'conversion', -0.1);
  const tIEP = m('s5_indicadores', 'indice', -0.1), tComp = m('s5_indicadores', 'compara', -0.1), tCalc = m('s5_indicadores', 'calcula', -0.15);
  const FILAS = [
    { n: 'Mortalidad', lote: 'ENG-2026-04', v: '3.08%', meta: 'meta 5%', ok: true, t: tMort, zona: ZONA.filaMort },
    { n: 'Conversión', lote: 'ENG-2026-04', v: '1.394 kg/kg', meta: 'meta 2 kg/kg', ok: true, t: tConv, zona: ZONA.filaConv },
    { n: 'IEP', lote: 'ENG-2026-04', v: '180.8', meta: 'meta 380', ok: false, t: tIEP, zona: ZONA.filaIEP },
  ];
  function ventanaQuad(t) {
    // entra desde la derecha con giro; luego (alerta) se acerca a la fila del IEP
    const ke = k(t, T.ind, 0.75), kz = eio(k(t, T.alerta, 0.9));
    const cx = lerp(lerp(1500, 650, eo(ke)), 1040, kz), cy = lerp(lerp(620, 580, eo(ke)), 330, kz);
    const w = lerp(1120, 2150, kz);
    const ry = lerp(lerp(0.5, 0.2, eo(ke)), 0.08, kz), rx = lerp(0.06, 0.02, kz);
    return planoEnPerspectiva(cx, cy, w, (w * Hv) / Wv, { ry, rx, foco: 2400 });
  }
  function escenaIndicadores(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 0.9, grid: 0.8, cy: 0.1 });
    const q = ventanaQuad(t);
    ctx.save();
    sombra(ctx, 'rgba(0,0,0,0.55)', 80, 40);
    trazarQuad(ctx, q); ctx.fillStyle = TK.superficie; ctx.fill();
    sinSombra(ctx);
    ctx.restore();
    dibujarEnPerspectiva(ctx, IMG.ventana, q, { n: 12 });
    // destello sobre los KPI cuando «calcula»
    const kb = clamp((t - tCalc) / 0.8);
    if (kb > 0 && kb < 1) {
      const qk = quadZona(q, Wv, Hv, ZONA.kpis, 6);
      ctx.save();
      trazarQuad(ctx, qk); ctx.clip();
      const x = lerp(qk[0][0] - 300, qk[1][0] + 300, kb);
      const g = ctx.createLinearGradient(x - 160, 0, x + 160, 0);
      g.addColorStop(0, 'rgba(255,233,163,0)'); g.addColorStop(0.5, 'rgba(255,233,163,0.35)'); g.addColorStop(1, 'rgba(255,233,163,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    paso(ctx, 90, 110, '03', 'Decide con indicadores', k(t, T.ind + 0.1, 0.4));
    // filas que saltan de la captura a la columna derecha
    const xC = 1250, wC = 620;
    FILAS.forEach((f, i) => {
      const kk = k(t, f.t, 0.42);
      if (kk <= 0) return;
      const y = 250 + i * 128;
      const qz = quadZona(q, Wv, Hv, f.zona, 3);
      // resalta la fila en la captura y la une con su tarjeta
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      trazarQuad(ctx, qz); ctx.lineWidth = 3; ctx.strokeStyle = f.ok ? TK.acento : TK.rojo; ctx.stroke();
      const a = [(qz[1][0] + qz[2][0]) / 2, (qz[1][1] + qz[2][1]) / 2];
      const b = [xC - 6, y + 52];
      ctx.strokeStyle = f.ok ? 'rgba(255,216,115,0.55)' : 'rgba(255,90,78,0.7)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.bezierCurveTo(a[0] + 120, a[1], b[0] - 120, b[1], lerp(a[0], b[0], eo(kk)), lerp(a[1], b[1], eo(kk))); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const pul = f.ok ? 0 : 0.5 + 0.5 * Math.sin(t * 7);
      const foco = t > tComp ? 0.5 + 0.5 * Math.sin((t - tComp) * 6) : 0;
      filaMeta(ctx, xC, y, wC, f, { k: kk, pulso: pul, foco: f.ok ? foco * 0.6 : 0 });
    });
    // anillo 7/10
    const ka = k(t, tComp, 0.6);
    if (ka > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2);
      rr(ctx, xC, 650, wC, 150, 24); ctx.fillStyle = 'rgba(23,20,12,0.95)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = TK.bordeFuerte; ctx.stroke();
      anilloMetas(ctx, xC + 80, 725, 44, ka);
      txt(ctx, '3 indicadores fuera de meta', xC + 152, 716, { f: 'I800', size: 28, color: TK.texto });
      txt(ctx, 'cada uno comparado con su meta', xC + 152, 752, { f: 'I500', size: 21, color: TK.textoSuave });
      ctx.restore();
    }
  }

  // ================================================================ 6 · demo: alerta el mismo día
  const tRojo = m('s6_alerta', 'rojo', -0.12), tMismo = m('s6_alerta', 'mismo', -0.12), tSale = m('s6_alerta', 'sale', -0.1);
  function escenaAlerta(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 0.6, grid: 0.5 });
    const q = ventanaQuad(t);
    dibujarEnPerspectiva(ctx, IMG.ventana, q, { n: 14 });
    // foco: oscurece todo menos la fila del IEP
    const kf = k(t, tSale, 0.5);
    const qz = quadZona(q, Wv, Hv, ZONA.filaIEP, 6);
    if (kf > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, H);
      ctx.moveTo(qz[0][0], qz[0][1]); ctx.lineTo(qz[3][0], qz[3][1]); ctx.lineTo(qz[2][0], qz[2][1]); ctx.lineTo(qz[1][0], qz[1][1]); ctx.closePath();
      ctx.fillStyle = `rgba(8,7,4,${0.62 * kf})`; ctx.fill('evenodd');
      ctx.restore();
    }
    const pul = 0.5 + 0.5 * Math.sin(t * 8);
    const kr = k(t, tRojo, 0.3);
    ctx.save();
    trazarQuad(ctx, qz);
    ctx.lineWidth = 4 + 5 * kr * pul; ctx.strokeStyle = `rgba(255,90,78,${0.5 + 0.5 * kr})`;
    sombra(ctx, `rgba(255,70,60,${0.8 * kr})`, 40 * kr, 0);
    ctx.stroke();
    ctx.restore();
    // aviso de la web, en grande
    const ka = k(t, tRojo, 0.4);
    if (ka > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2);
      const s = eback(ka, 1.4);
      ctx.translate(1280, 820); ctx.scale(s, s);
      sombra(ctx, 'rgba(0,0,0,0.55)', 50, 20);
      rr(ctx, -560, -70, 1120, 140, 28); ctx.fillStyle = '#2f1a12'; ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,90,78,${0.6 + 0.4 * pul})`; ctx.stroke();
      ctx.fillStyle = TK.rojo; ctx.beginPath(); ctx.arc(-484, 0, 34, 0, TAU); ctx.fill();
      txt(ctx, '!', -484, 15, { f: 'I900', size: 44, color: '#fff', align: 'center' });
      txt(ctx, 'IEP de 180.8', -428, -6, { f: 'I800', size: 40, color: '#ffb4ab' });
      txt(ctx, 'está por debajo de la meta de 380', -428, 40, { f: 'I600', size: 30, color: TK.texto });
      ctx.restore();
    }
    const km = k(t, tMismo, 0.4);
    if (km > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(km * 2);
      ctx.translate(0, (1 - eo(km)) * 30);
      rr(ctx, 1150, 600, 560, 76, 38); ctx.fillStyle = TK.marca; ctx.fill();
      calendarioIcono(ctx, 1196, 638, 34, TK.marcaTexto);
      txt(ctx, 'El mismo día del registro', 1232, 650, { f: 'I800', size: 30, color: TK.marcaTexto });
      ctx.restore();
    }
  }

  // ================================================================ 7 · Julio lo ve a tiempo
  const tTiempo = m('s7_atiempo', 'tiempo', -0.08);
  function escenaJulio(ctx, t) {
    galpon(ctx, t, { luz: 'tarde', zoom: lerp(1.14, 1.2, (t - T.julio) / 2.2), fx: 0.42, fy: 0.6, oscuro: 0.2 });
    const pul = 0.5 + 0.5 * Math.sin(t * 8);
    const Jp = { ...J, pantalla: miniPantallaAlerta(pul) };
    const feliz = k(t, tTiempo - 0.2, 0.3);
    const pose = julioPose(t, {
      cabeza: { inc: lerp(0.06, -0.03, feliz), giro: lerp(0.15, 0, feliz) }, ojos: { mira: feliz > 0.5 ? [0, 0] : [0.3, 0.5], feliz: feliz * 0.7 },
      cejas: { y: -5, ang: 0.05 }, boca: feliz > 0.5 ? 'amplia' : 'sonrisa',
      brazoD: { c: [160, 236], m: [86, 120], mano: 'celularPantalla', capa: 'delante' },
      brazoI: feliz > 0.2 ? BRAZOS.pulgar() : BRAZOS.baja(),
    });
    persona(ctx, Jp, pose, { x: 700, y: 690, s: 2.0 });
    // lo que ve en el celular
    const kp = k(t, T.julio + 0.05, 0.45);
    telefono(ctx, 1420, lerp(1300, 560, eo(kp)), 860, (c, w, h) => pantallaMetasMovil(c, w, h, { pulso: pul }), { rot: 0.05 });
    // «¡A tiempo!»
    const ka = k(t, tTiempo, 0.35);
    if (ka > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2);
      const s = eback(ka, 2);
      ctx.translate(380, 270); ctx.rotate(-0.06); ctx.scale(s, s);
      sombra(ctx, 'rgba(0,0,0,0.5)', 30, 12);
      rr(ctx, -190, -56, 380, 112, 56); ctx.fillStyle = TK.ok; ctx.fill();
      sinSombra(ctx);
      ctx.fillStyle = '#0f3a16'; ctx.beginPath(); ctx.arc(-130, 0, 34, 0, TAU); ctx.fill();
      checkIcono(ctx, -130, 0, 42, TK.ok, clamp(ka * 1.5));
      txt(ctx, '¡A tiempo!', 30, 18, { f: 'I900', size: 50, color: '#0f2a12', align: 'center', ls: -1 });
      ctx.restore();
    }
    vineta(ctx, W, H, 0.4);
  }

  // ================================================================ 8 · engorde y ponedoras, almacén y exportar
  const tPon = m('s8_panel', 'ponedoras', -0.1), tSis = m('s8_panel', 'solo', -0.1), tPost = m('s8_panel', 'postura', -0.1);
  const tApto = m('s8_panel', 'huevo', -0.1), tTodo = m('s8_panel', 'todo', -0.12), tExc = m('s8_panel', 'excel', -0.1);
  function escenaPanel(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 1, grid: 0.8, cy: 0.05 });
    const kOut = k(t, T.almacen - 0.1, 0.45);
    // título
    const kt = k(t, T.panel + 0.3, 0.4);
    if (kOut < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - kOut;
      txt(ctx, 'Engorde y ponedoras', 960, 140, { f: 'I800', size: 64, color: TK.texto, align: 'center', ls: -1.5, alpha: kt });
      const ks = k(t, tSis, 0.35);
      const g = ctx.createLinearGradient(700, 0, 1220, 0);
      g.addColorStop(0, '#ffe9a3'); g.addColorStop(0.7, TK.marca); g.addColorStop(1, TK.marca2);
      txt(ctx, 'en un solo sistema', 960, 214 + (1 - eo(ks)) * 20, { f: 'I800', size: 52, color: g, align: 'center', ls: -1, alpha: ks });
      // tarjetas con las fotos de la web
      const kl = k(t, T.panel + 0.38, 0.55), kr = k(t, tPon, 0.55);
      const wC = 560;
      const yC = 290 - kOut * 80;
      if (kl > 0) tarjetaLinea(ctx, lerp(-600, 170, eo(kl)), yC, wC, IMG.pollos, {
        titulo: 'Pollos de engorde', ciclo: 'Ciclo de 42 a 49 días', tag: 'ENGORDE', alpha: clamp(kl * 2),
        items: ['Conversión (FCR), meta 1.7', 'IEP: viabilidad, peso y días'],
        chips: [['1.394', 'FCR actual', 1], ['84.4 %', 'uniformidad', 1]],
      });
      if (kr > 0) tarjetaLinea(ctx, lerp(W + 40, 1190, eo(kr)), yC, wC, IMG.gallinas, {
        titulo: 'Aves ponedoras', ciclo: 'Ciclo de 80 a 100 semanas', tag: 'PONEDORA', azul: true, alpha: clamp(kr * 2),
        items: ['Porcentaje de postura, meta 85 %', 'Huevo apto: sin rotos ni sucios'],
        chips: [['84.95 %', 'postura hoy', k(t, tPost, 0.35)], ['99.8 %', 'huevo apto', k(t, tApto, 0.35)]],
      });
      // al centro: un solo sistema
      const kc = k(t, tSis, 0.45);
      if (kc > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kc * 2);
        ctx.strokeStyle = 'rgba(255,210,63,0.7)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 40;
        ctx.beginPath(); ctx.moveTo(170 + wC + 10, yC + 330); ctx.lineTo(960 - 80, yC + 330); ctx.moveTo(960 + 80, yC + 330); ctx.lineTo(1190 - 10, yC + 330); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        logoAM(ctx, 960, yC + 330, 120 * eback(kc), { glow: kc });
      }
      ctx.restore();
    }
    // almacén de alimento
    const ka = k(t, T.almacen, 0.5);
    if (ka > 0) {
      const mueve = eio(k(t, tTodo - 0.3, 0.45));
      const x = lerp(580, 200, mueve), y = lerp(260 + (1 - eo(ka)) * 80, 230, mueve);
      tarjetaAlmacen(ctx, x, y, 1.0, { k: k(t, T.almacen + 0.1, 1.0), alpha: clamp(ka * 2) });
      txt(ctx, 'Alimento en bodega, al día', 960 + (x - 580), 170, { f: 'I800', size: 52, color: TK.texto, align: 'center', ls: -1, alpha: clamp(ka * 2) * (1 - mueve) });
      // exportar
      const ke = k(t, tTodo - 0.15, 0.35);
      if (ke > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(ke * 2);
        const press = t > tTodo + 0.35 && t < tTodo + 0.5 ? 1 : 0;
        boton(ctx, 1180, 300, 280, 84, 'Exportar', { tipo: 'fantasma', size: 30, press, icono: (c, xx, yy, s, col) => descargaIcono(c, xx, yy, s, col) });
        ctx.restore();
        cursor(ctx, lerp(1600, 1330, eo(k(t, tTodo, 0.35))), lerp(560, 352, eo(k(t, tTodo, 0.35))), { press, alpha: clamp(ke * 2) * (1 - k(t, tExc + 0.3, 0.3)) });
        onda(ctx, 1320, 342, k(t, tTodo + 0.38, 0.5));
        // el CSV vuela a la hoja de cálculo
        const kf = k(t, tTodo + 0.45, 0.6);
        if (kf > 0 && kf < 1) {
          const u = eio(kf);
          const fx = lerp(1320, 1600, u), fy = lerp(400, 690, u) - Math.sin(u * Math.PI) * 160;
          archivoCSV(ctx, fx, fy, 130, { rot: lerp(-0.2, 0.15, u) });
        }
        hojaExcel(ctx, 1600, 700, 190, { k: k(t, tExc - 0.2, 0.4), alpha: clamp(k(t, tExc - 0.2, 0.4) * 2) });
        const ko = k(t, tExc + 0.05, 0.35);
        if (ko > 0) {
          ctx.save(); ctx.globalAlpha *= clamp(ko * 2);
          ctx.fillStyle = TK.ok; ctx.beginPath(); ctx.arc(1690, 610, 30 * eback(ko), 0, TAU); ctx.fill();
          checkIcono(ctx, 1690, 610, 36, '#0f2a12', ko);
          ctx.restore();
          txt(ctx, 'CSV que abre directo en Excel', 1600, 870, { f: 'I700', size: 30, color: TK.textoSuave, align: 'center', alpha: clamp(ko * 2) });
        }
      }
    }
  }

  // ================================================================ 9 · beneficios (cifras ilustrativas de la web)
  const tB1 = m('s9_beneficios', 'menos', -0.1), tB2 = m('s9_beneficios', 'menos_2', -0.1), tB3 = T.familia - 0.35;
  function escenaBeneficios(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1f1809'); g.addColorStop(0.55, '#17120a'); g.addColorStop(1, '#120e07');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gl = ctx.createRadialGradient(W * 0.12, 0, 0, W * 0.12, 0, 900);
    gl.addColorStop(0, 'rgba(255,210,63,0.16)'); gl.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    const k0 = k(t, T.benef, 0.45);
    etiqueta(ctx, 'Lo que cambia en el galpón', 140, 170, { size: 24, color: '#ffd873', alpha: k0 });
    txt(ctx, 'Menos pérdidas, menos horas,', 140, 250, { f: 'I800', size: 60, color: '#fffaf0', ls: -1.5, alpha: k0 });
    txt(ctx, 'menos alimento tirado', 140, 322, { f: 'I800', size: 60, color: '#fffaf0', ls: -1.5, alpha: k0 });
    ctx.fillStyle = `rgba(255,255,255,${0.1 * k0})`; ctx.fillRect(140, 400, W - 280, 2);
    const cols = [
      { t: tB1, n: 12, pre: '−', suf: '%', h3: 'de mortalidad evitable', p: ['El pico de bajas se ve el mismo', 'día que ocurre.'] },
      { t: tB2, n: 8, pre: '−', suf: '%', h3: 'de alimento desperdiciado', p: ['La ración se ajusta con la', 'conversión real del lote.'] },
      { t: tB3, n: 6, pre: '', suf: 'h', h3: 'menos de trabajo por semana', p: ['Sin las dos planillas ni el', 'pase a Excel.'] },
    ];
    const cw = (W - 280) / 3;
    cols.forEach((c, i) => {
      const kc = k(t, c.t, 0.5);
      if (kc <= 0) return;
      const x = 140 + i * cw + (i ? 50 : 0);
      if (i) { ctx.fillStyle = `rgba(255,255,255,${0.1 * clamp(kc * 2)})`; ctx.fillRect(140 + i * cw, 440, 2, 440); }
      const n = Math.round(c.n * eo(clamp(kc * 1.3)));
      const y = 640 + (1 - eo(kc)) * 40;
      texto3D(ctx, `${c.pre}${n}`, x, y, { size: 170, alpha: clamp(kc * 2), prof: 12 });
      const nw = medir(ctx, `${c.pre}${n}`, 'I900', 170, -6.8);
      txt(ctx, c.suf, x + nw + 14, y - 8, { f: 'I700', size: 70, color: '#ffd873', alpha: clamp(kc * 2) });
      txt(ctx, c.h3, x, 720, { f: 'I800', size: 34, color: '#fffaf0', alpha: clamp(kc * 2) });
      c.p.forEach((l, j) => txt(ctx, l, x, 770 + j * 36, { f: 'I500', size: 26, color: 'rgba(246,239,221,0.68)', alpha: clamp(kc * 2) }));
    });
    txt(ctx, 'Cifras ilustrativas de la web para granjas de 4 000 a 8 000 aves; no son mediciones de la demo. El ahorro depende del manejo.',
      140, 980, { f: 'I500', size: 22, color: 'rgba(246,239,221,0.55)', alpha: k0 });
  }

  // ================================================================ 10 · los domingos, para la familia
  const tDom = m('s10_familia', 'domingos', -0.15), tFam = m('s10_familia', 'familia', -0.1);
  function escenaFamilia(ctx, t) {
    granjaExterior(ctx, t, { zoom: lerp(1.0, 1.05, (t - T.familia) / 3) });
    const feliz = k(t, tFam - 0.3, 0.3);
    const pose = julioPose(t, {
      cabeza: { inc: -0.03 + 0.04 * Math.sin(t * 6) * feliz, giro: lerp(0.2, 0, feliz) }, ojos: { feliz: 0.4 + 0.6 * feliz, mira: [0.2, 0] },
      boca: feliz > 0.5 ? 'amplia' : 'sonrisa', brazoD: BRAZOS.mesa(), brazoI: t > tDom ? BRAZOS.palma() : BRAZOS.mesa(),
    });
    persona(ctx, J, pose, { x: 820, y: 640, s: 1.6 });
    persona(ctx, FICHAS.esposa, {
      cabeza: { inc: 0.03, giro: -0.3 }, ojos: { feliz: 0.5 + 0.5 * feliz, mira: [-0.5, 0], cierre: parpadeo(t, 7) }, boca: feliz > 0.5 ? 'amplia' : 'sonrisa',
      brazoD: BRAZOS.mesa(), brazoI: BRAZOS.mesa(),
    }, { x: 1230, y: 660, s: 1.5 });
    // mesa
    const gm = ctx.createLinearGradient(0, 960, 0, H);
    gm.addColorStop(0, '#8a5a36'); gm.addColorStop(1, '#5e3a22');
    ctx.fillStyle = gm; ctx.fillRect(0, 960, W, H - 960);
    ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fillRect(0, 960, W, 8);
    for (const [x, y] of [[620, 1030], [1030, 1045], [1420, 1030]]) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(x, y + 10, 130, 30, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f7f1e6'; ctx.beginPath(); ctx.ellipse(x, y, 125, 30, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e9c27a'; ctx.beginPath(); ctx.ellipse(x - 20, y - 6, 52, 14, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a9a46'; ctx.beginPath(); ctx.ellipse(x + 40, y - 4, 34, 10, 0, 0, TAU); ctx.fill();
    }
    calendario(ctx, 300, 330, 230, { k: k(t, tDom, 0.45), dia: 'DOMINGO', num: '7', rot: -0.06 });
    const kh = k(t, T.familia + 0.1, 0.4);
    if (kh > 0) pastilla(ctx, W - 100, 110, '6 h menos de trabajo por semana', { estilo: 'marca', size: 28, align: 'right', alpha: clamp(kh * 2) });
    vineta(ctx, W, H, 0.35);
  }

  // ================================================================ 11 · cierre
  const tDemo = m('s11_cta', 'demo', -0.05), tWa = m('s11_cta', 'escribenos', -0.1), tWa2 = m('s11_cta', 'whatsapp', -0.1);
  const tNum = m('s11_cta', 'numeros', -0.15);
  function escenaCierre(ctx, t) {
    fondoHero(ctx, W, H, { t, glow: 1.15, grid: 0.9, cy: 0.0 });
    const k0 = k(t, T.cta + 0.15, 0.5);
    const brillo = clamp((t - (S.s11_cta.speechEnd + 0.2)) / 0.9);
    // logo + lema
    ctx.save();
    ctx.globalAlpha *= clamp(k0 * 2);
    const anchoLogo = 92 * 0.77 + medir(ctx, 'AviMax', 'I800', 92 * 0.42);
    marcaAviMax(ctx, 960 - anchoLogo / 2 + 46, 128, 92, { brillo: brillo > 0 && brillo < 1 ? brillo : -1 });
    const l1 = 'El lote te dice cómo va ', l2 = 'antes de que sea tarde';
    const w1 = medir(ctx, l1, 'I700', 38), w2 = medir(ctx, l2, 'I700', 38);
    txt(ctx, l1, 960 - (w1 + w2) / 2, 242, { f: 'I700', size: 38, color: TK.texto });
    txt(ctx, l2, 960 - (w1 + w2) / 2 + w1, 242, { f: 'I700', size: 38, color: TK.marca });
    ctx.restore();
    tarjetaCierre(ctx, 150, 300, 1620, 640, {
      k: k(t, T.cta + 0.25, 0.55), pressDemo: t > tDemo + 0.3 && t < tDemo + 0.46 ? 1 : 0,
      kWa: [k(t, tWa, 0.4), k(t, tWa2, 0.4)], kNota: k(t, tWa2 + 0.4, 0.4), kChip: k(t, tNum, 0.4),
    });
    // cursor que entra a la demo
    const kc = k(t, tDemo - 0.4, 0.55);
    cursor(ctx, lerp(820, 480, eo(kc)), lerp(1010, 760, eo(kc)), { press: t > tDemo + 0.3 && t < tDemo + 0.46 ? 1 : 0, alpha: clamp(kc * 2) * (1 - k(t, tWa - 0.3, 0.3)) });
    onda(ctx, 470, 724, k(t, tDemo + 0.32, 0.5));
    txt(ctx, '© 2026 AviMax · Desarrollado por DC Projects', 960, 1028, { f: 'I500', size: 20, color: TK.textoTenue, align: 'center', alpha: k0 });
  }

  // ================================================================ montaje
  const off = createCanvas(W, H);
  const octx = off.getContext('2d');
  function fundido(ctx, t, a, b, tc, dur, fa, fb) {
    // dibuja fa y, encima, fb con alfa creciente en [tc − dur/2, tc + dur/2]
    const kk = clamp((t - (tc - dur / 2)) / dur);
    if (kk <= 0) return fa(ctx, t);
    if (kk >= 1) return fb(ctx, t);
    fa(ctx, t);
    octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
    fb(octx, t);
    octx.restore();
    ctx.save(); ctx.globalAlpha = eio(kk); ctx.drawImage(off, 0, 0); ctx.restore();
  }
  function empuje(ctx, t, tc, dur, fa, fb) {
    // fb entra desde la derecha empujando a fa
    const kk = clamp((t - tc) / dur);
    if (kk <= 0) return fa(ctx, t);
    if (kk >= 1) return fb(ctx, t);
    const e = eio(kk);
    ctx.save(); ctx.translate(-W * e, 0); fa(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - e), 0); fb(ctx, t); ctx.restore();
  }

  function renderFrame(ctx, t) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (t < T.prob + 0.2) fundido(ctx, t, 0, 0, T.prob, 0.4, escenaGancho, escenaProblemaA);
    else if (t < T.pb + 0.4) empuje(ctx, t, T.pb - 0.05, 0.4, escenaProblemaA, escenaProblemaB);
    else if (t < T.pc + 0.4) empuje(ctx, t, T.pc - 0.05, 0.4, escenaProblemaB, escenaProblemaC);
    else if (t < T.pd + 0.4) empuje(ctx, t, T.pd - 0.05, 0.4, escenaProblemaC, escenaProblemaD);
    else if (t < T.negro) escenaProblemaD(ctx, t);
    else if (t < T.demo) escenaMarca(ctx, t);
    else if (t < T.ind) escenaRegistro(ctx, t);
    else if (t < T.ind + 0.5) fundido(ctx, t, 0, 0, T.ind + 0.15, 0.4, escenaRegistro, escenaIndicadores);
    else if (t < T.alerta) escenaIndicadores(ctx, t);
    else if (t < T.alerta + 0.5) fundido(ctx, t, 0, 0, T.alerta + 0.2, 0.4, escenaIndicadores, escenaAlerta);
    else if (t < T.julio) escenaAlerta(ctx, t);
    else if (t < T.panel) escenaJulio(ctx, t);
    else if (t < T.benef) escenaPanel(ctx, t);
    else if (t < T.familia) escenaBeneficios(ctx, t);
    else if (t < T.familia + 0.45) fundido(ctx, t, 0, 0, T.familia + 0.2, 0.4, escenaBeneficios, escenaFamilia);
    else if (t < T.cta) escenaFamilia(ctx, t);
    else escenaCierre(ctx, t);
    // barridos amarillos en los cambios grandes
    barrido(ctx, t, T.demo);
    barrido(ctx, t, T.julio);
    barrido(ctx, t, T.panel);
    barrido(ctx, t, T.benef);
    barrido(ctx, t, T.cta);
    ctx.restore();
  }

  // ================================================================ efectos de sonido
  const cues = [
    { type: 'paper', t: 0.06, gain: 0.5 },
    { type: 'scribble', t: m('s1_gancho', 'ciento', 0.1), gain: 0.4 },
    { type: 'impact', t: m('s1_gancho', 'bajas', -0.05), gain: 0.62 },
    { type: 'boom', t: m('s1_gancho', 'bajas', -0.04), gain: 0.32 },
    { type: 'swipe', t: m('s1_gancho', 'recien', -0.15), gain: 0.25 },
    { type: 'whoosh', t: T.prob - 0.1, gain: 0.3 },
    { type: 'pop', t: m('s2_problema', 'julio', -0.05), gain: 0.35 },
    { type: 'swipe', t: T.pb - 0.05, gain: 0.32 },
    { type: 'scribble', t: m('s2_problema', 'anotaba', 0.05), gain: 0.42 },
    { type: 'swipe', t: T.pc - 0.05, gain: 0.32 },
    { type: 'typing', t: T.pc + 0.2, gain: 0.32 },
    { type: 'ticks', t: T.pc + 0.4, gain: 0.3 },
    { type: 'pop', t: m('s2_problema', 'domingos', -0.1), gain: 0.4 },
    { type: 'swipe', t: T.pd - 0.05, gain: 0.32 },
    { type: 'error', t: m('s2_problema', 'ciclo', 0.05), gain: 0.32 },
    { type: 'impact', t: m('s2_problema', 'cerrado', -0.04), gain: 0.7 },
    { type: 'riser', t: T.negro - 0.5, gain: 0.45 },
    { type: 'logo', t: T.marca + 0.02, gain: 0.7 },
    { type: 'impact', t: T.marca + 0.28, gain: 0.35 },
    { type: 'shimmer', t: m('s3_marca', 'antes', -0.05), gain: 0.4 },
    { type: 'swoosh_up', t: T.demo - 0.25, gain: 0.45 },
    { type: 'pop_big', t: tCrea + 0.05, gain: 0.45 },
    { type: 'tap', t: tEng - 0.08, gain: 0.55 },
    { type: 'tap', t: tEng + 0.45, gain: 0.55 },
    { type: 'success_small', t: tEng + 0.62, gain: 0.4 },
    { type: 'whoosh', t: tCel - 0.05, gain: 0.4 },
    { type: 'ticks', t: tCel + 0.1, gain: 0.25 },
    { type: 'typing', t: tBaj, gain: 0.35 },
    { type: 'typing', t: tAli, gain: 0.35 },
    { type: 'typing', t: tPes, gain: 0.35 },
    { type: 'typing', t: tUni, gain: 0.3 },
    { type: 'tap', t: tGuarda, gain: 0.6 },
    { type: 'success', t: tGuarda + 0.14, gain: 0.5 },
    { type: 'pop', t: tMin + 0.02, gain: 0.45 },
    { type: 'whoosh', t: T.ind - 0.05, gain: 0.45 },
    { type: 'shimmer', t: tCalc + 0.05, gain: 0.3 },
    { type: 'pop', t: tMort + 0.02, gain: 0.45 },
    { type: 'pop', t: tConv + 0.02, gain: 0.45 },
    { type: 'error', t: tIEP + 0.04, gain: 0.4 },
    { type: 'success_small', t: tComp + 0.1, gain: 0.35 },
    { type: 'swipe', t: T.alerta + 0.05, gain: 0.4 },
    { type: 'error', t: tRojo + 0.02, gain: 0.5 },
    { type: 'blip', t: tMismo + 0.02, gain: 0.45 },
    { type: 'swoosh_up', t: T.julio - 0.25, gain: 0.4 },
    { type: 'pop_big', t: tTiempo, gain: 0.45 },
    { type: 'success', t: tTiempo + 0.04, gain: 0.55 },
    { type: 'swoosh_up', t: T.panel - 0.25, gain: 0.4 },
    { type: 'whoosh', t: T.panel + 0.38, gain: 0.4 },
    { type: 'whoosh', t: tPon, gain: 0.4, pan: 0.4 },
    { type: 'pop_big', t: tSis + 0.05, gain: 0.45 },
    { type: 'pop', t: tPost + 0.02, gain: 0.4 },
    { type: 'pop', t: tApto + 0.02, gain: 0.4 },
    { type: 'swipe', t: T.almacen - 0.05, gain: 0.4 },
    { type: 'coins', t: T.almacen + 0.35, gain: 0.25 },
    { type: 'tap', t: tTodo + 0.36, gain: 0.55 },
    { type: 'swoosh_up', t: tTodo + 0.46, gain: 0.4 },
    { type: 'success_small', t: tExc + 0.06, gain: 0.45 },
    { type: 'swoosh_up', t: T.benef - 0.25, gain: 0.4 },
    { type: 'impact', t: tB1 + 0.02, gain: 0.4 },
    { type: 'ticks', t: tB1 + 0.05, gain: 0.25 },
    { type: 'impact', t: tB2 + 0.02, gain: 0.4 },
    { type: 'impact', t: tB3 + 0.02, gain: 0.36 },
    { type: 'whoosh', t: T.familia, gain: 0.3 },
    { type: 'pop', t: tDom + 0.05, gain: 0.4 },
    { type: 'shimmer', t: tFam + 0.05, gain: 0.35 },
    { type: 'swoosh_up', t: T.cta - 0.25, gain: 0.45 },
    { type: 'tap', t: tDemo + 0.3, gain: 0.55 },
    { type: 'pop', t: tWa + 0.02, gain: 0.45 },
    { type: 'pop', t: tWa2 + 0.02, gain: 0.45 },
    { type: 'pop', t: tNum + 0.02, gain: 0.4 },
    { type: 'logo', t: S.s11_cta.speechEnd + 0.25, gain: 0.55 },
  ].map((c) => ({ ...c, t: Math.max(0, c.t) })).sort((a, b) => a.t - b.t);

  // marcas para la música (tools/audio_mix.py · build_music_avimax)
  const marcas = {
    golpe: m('s1_gancho', 'bajas'), cerrado: m('s2_problema', 'cerrado'), negro: T.negro, drop: T.marca,
    demo: T.demo, alerta: T.alerta, rojo: tRojo, atiempo: tTiempo, panel: T.panel, benef: T.benef, familia: T.familia,
    cta: T.cta, fin: S.s11_cta.speechEnd, dur: tl.duration,
  };

  return {
    width: W, height: H, duration: tl.duration,
    output: `avimax_promocion-demo_${Math.round(tl.duration)}s_16x9.mp4`,
    T: marcas, cues, renderFrame,
  };
}
