// Storyboard del anuncio vertical (1080 × 1920, ~35 s).
// Todas las animaciones se sincronizan con las marcas de la locución
// (build/<proyecto>/timeline.json) y emiten las señales de efectos de sonido (cues).
// makeAnuncio(tl, TH) arma el anuncio con un "tema" (TH): este archivo trae la
// versión de ferretería; anuncio-negocios.mjs la versión para cualquier negocio.
import { C, IMG, usePattern } from '../lib/assets.mjs';
import { clamp, E, lerp, prog, spring, popInOut, rgba, mix, soles, noise, TAU } from '../lib/core.mjs';
import { rr, fillRR, text, icon, circle, ring, sparkle, appIcon, speechBubble, tapRipple, glint, checkStroke, applyShadow, measure } from '../lib/draw.mjs';
import { drawPhone, appToCanvas } from '../lib/phone.mjs';
import * as UI from '../lib/ui.mjs';
import { drawDonJose, blinkAt } from '../lib/donjose.mjs';
import { W, H, bgCream, bgTerra, bgCocoa, particles, confetti, burstRings, sparkBurst, twinkles, circleReveal, stripeWipe, shake, vignette, pillTag } from '../lib/fx.mjs';
import { headline, typed, counter } from '../lib/kinetic.mjs';
import { notebook, noteList, pencil, listItemY } from '../lib/paper.mjs';
import { waButton } from '../lib/cta.mjs';
import { glyph } from '../lib/glyphs.mjs';
import { RUBROS } from '../lib/rubros.mjs';

export function makeAnuncio(tl, TH) {
  usePattern(TH.pattern || 'herramientas');
  UI.setBiz(TH.biz || 'ferreteria');
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const A = seg('dj_cuentas');
  const B = seg('n_marca');
  const HB = seg('n_hablando');
  const D = seg('dj_pedido');
  const L = seg('n_listo');
  const F = seg('n_foto');
  const K = seg('n_cobra');
  const Z = seg('n_cierre');
  const WA = seg('n_whatsapp');
  const END = tl.duration;

  // ------------------------------------------------ envolventes de voz
  const env = (name, t) => {
    const arr = tl.env[name];
    const i = t * tl.envRate;
    const i0 = Math.floor(i);
    if (i0 < 0 || i0 >= arr.length - 1) return 0;
    return lerp(arr[i0], arr[i0 + 1], i - i0);
  };
  const mouthAt = (t) => {
    const v = Math.max(env('donjose', t), env('donjose', t - 0.025) * 0.85);
    return clamp((v - 0.36) / 0.48);
  };

  // ------------------------------------------------ tiempos clave
  const T = {};
  // Escena 1: el cuaderno que no cuadra
  T.nbIn = 0.0;
  T.lines = [0.34, 0.74, 1.1, 1.42].map((t0) => ({ t0, dur: 0.38 }));
  T.total = 1.86;
  T.strike = A.marks.cuadran + 0.1;
  T.circleTot = A.marks.cuentas - 0.12;
  T.q = [A.marks.cuadran + 0.02, A.marks.cuadran + 0.3, A.marks.cuentas + 0.06];
  T.wipe1 = B.speechStart - 0.5;
  // Escena 2: marca + teléfono
  T.drop = B.speechStart;
  T.logo = T.drop + 0.02;
  T.word = B.marks.marca - 0.06;
  T.lock = B.marks.rubro - 0.18;
  T.phoneUp = B.marks.rubro - 0.02;
  T.homeIn = T.phoneUp + 0.22;
  T.pills = [0, 1, 2, 3].map((i) => B.marks.celular - 0.62 + i * 0.2);
  T.pillsOut = HB.speechStart - 0.38;
  T.tr23 = HB.speechStart - 0.2;
  // Escena 3: venta por voz
  T.h3In = HB.speechStart + 0.04;
  T.tap = HB.marks.solo - 0.12;
  T.voiceIn = T.tap + 0.3;
  T.listen = T.voiceIn + 0.32;
  T.h3Out = D.speechStart - 0.42;
  T.phoneShift = D.speechStart - 0.5;
  T.djIn = D.speechStart - 0.38;
  T.item1 = TH.item1(D.marks);
  T.item2 = D.speechEnd - 0.22;
  T.djOut = L.speechStart - 0.12;
  T.done = L.speechStart;
  T.confetti = L.marks.listo;
  T.h3bIn = L.speechStart + 0.02;
  T.totalIn = L.marks.total - 0.25;
  T.count = L.marks.total - 0.05;
  T.badge3 = L.marks.instante - 0.05;
  T.tr34 = F.speechStart - 0.22;
  // Escena 4: foto de la lista + IA
  T.h4In = F.speechStart + 0.06;
  T.paperIn = F.speechStart + 0.02;
  T.camUp = F.marks.lista - 0.25;
  T.brackets = T.camUp + 0.42;
  T.shutter = F.marks.mano + 0.1;
  T.paperOut = T.shutter + 0.28;
  T.h4bIn = F.marks.ia - 0.08;
  T.chip = F.marks.ia;
  T.scan0 = F.marks.ia + 0.08;
  T.scan1 = F.marks.lee - 0.12;
  T.sheet = F.marks.lee - 0.06;
  T.rows = [0, 1, 2, 3].map((i) => T.sheet + 0.24 + i * 0.13);
  T.tag4 = T.sheet + 0.42;
  T.tr45 = K.speechStart - 0.22;
  // Escena 5: cobro + ventas del día
  T.h5In = K.speechStart + 0.02;
  T.sheet5 = K.speechStart + 0.06;
  T.yape = K.marks.yape - 0.05;
  T.plin = K.marks.plin - 0.05;
  T.efec = K.marks.efectivo - 0.05;
  T.cash = T.efec + 0.08;
  T.typing = T.cash + 0.06;
  T.change = T.typing + 0.26;
  T.confirm = T.change + 0.12;
  T.paid = T.confirm + 0.1;
  T.h5Out = K.marks.revisa - 0.24;
  T.h5bIn = K.marks.revisa - 0.02;
  T.sales = K.marks.revisa - 0.06;
  T.chart = K.marks.cuanto - 0.3;
  T.today = K.marks.cuanto - 0.05;
  T.tr56 = Z.speechStart - 0.32;
  // Escena 6: cierre + llamada a la acción
  T.logo6 = Z.speechStart + 0.02;
  T.word6 = Z.marks.marca;
  T.phones6 = Z.speechStart + 0.3;
  T.vende = Z.marks.vende - 0.07;
  T.anota = Z.marks.anota - 0.07;
  T.cta = WA.speechStart - 0.12;
  T.digits = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'].map((k) => WA.marks[k]);
  T.ctaTap = WA.speechEnd + 0.22;
  T.end = END;

  // ------------------------------------------------ texto por palabra sincronizado
  function wordTimes(words, anchors, s) {
    const out = new Array(words.length).fill(null);
    for (const [i, v] of Object.entries(anchors)) out[+i] = v;
    if (out[0] == null) out[0] = s.speechStart;
    const lastIdx = words.length - 1;
    const ends = { idx: words.length, t: s.speechEnd };
    const cum = [0];
    for (const w of words) cum.push(cum[cum.length - 1] + w.length + 1);
    let prev = 0;
    for (let i = 1; i <= lastIdx + 1; i++) {
      const known = i === lastIdx + 1 ? ends.t : out[i];
      if (known != null) {
        for (let j = prev + 1; j < i; j++) {
          out[j] = lerp(out[prev], known, (cum[j] - cum[prev]) / (cum[i] - cum[prev]));
        }
        prev = i;
      }
    }
    return out;
  }
  const djWords1 = ['¡Uy,', 'otra', 'vez', 'no', 'me', 'cuadran', 'las', 'cuentas!'];
  const djTimes1 = wordTimes(djWords1, { 0: A.marks.uy, 1: A.marks.otra, 5: A.marks.cuadran, 7: A.marks.cuentas }, A);
  const djWords2 = TH.djWords2;
  const djTimes2 = wordTimes(djWords2, TH.djAnchors2(D.marks), D);

  /** Dibuja palabras en líneas (ya ajustadas) con aparición al ser dichas. */
  function syncWords(ctx, words, times, t, { x, y, maxW, font = 'P700', size = 46, lh = 1.25, color = C.ink, align = 'left' }) {
    ctx.save();
    ctx.font = `${size}px ${font}`;
    const space = ctx.measureText(' ').width;
    const lines = [[]];
    let lw = 0;
    words.forEach((w, i) => {
      const ww = ctx.measureText(w).width;
      if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push({ w, ww, i });
      lw += ww + space;
    });
    lines.forEach((ln, li) => {
      const total = ln.reduce((a, b) => a + b.ww, 0) + space * (ln.length - 1);
      let cx = align === 'center' ? x - total / 2 : x;
      for (const it of ln) {
        const p = clamp((t - times[it.i] + 0.05) / 0.16);
        if (p > 0) {
          ctx.save();
          const k = E.outBack(p, 2.2);
          ctx.globalAlpha *= clamp(p * 1.5);
          ctx.translate(cx + it.ww / 2, y + li * size * lh - size * 0.35);
          ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
          ctx.fillStyle = color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(it.w, 0, size * 0.35);
          ctx.restore();
        }
        cx += it.ww + space;
      }
    });
    ctx.restore();
    return lines.length;
  }

  // ======================================================== ESCENA 1
  const nbLines = TH.nbLines;
  function pencilPos(ctx, t) {
    // posiciones de inicio/fin de cada renglón en coords locales del cuaderno
    ctx.save();
    ctx.font = '50px CV500';
    const segs = nbLines.map((s, i) => ({ t0: T.lines[i].t0, t1: T.lines[i].t0 + T.lines[i].dur, x0: -210, x1: -210 + ctx.measureText(s).width, y: -168 + i * 70 - 12 }));
    ctx.font = '58px CV700';
    const ty = -390 + 222 + 4 * 70 + 12;
    segs.push({ t0: T.total, t1: T.total + 0.42, x0: -210, x1: -210 + ctx.measureText(TH.nbTotal).width, y: ty + 6 });
    ctx.restore();
    const rest = { x: 360, y: -300 };
    if (t < segs[0].t0) {
      const p = E.outCubic(prog(t, 0.05, segs[0].t0 - 0.05));
      return { x: lerp(560, segs[0].x0, p), y: lerp(-520, segs[0].y, p), a: p };
    }
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (t <= s.t1 && t >= s.t0) {
        const p = (t - s.t0) / (s.t1 - s.t0);
        return { x: lerp(s.x0, s.x1, p), y: s.y + Math.sin(t * 46) * 4, a: 1 };
      }
      const n = segs[i + 1];
      if (n && t > s.t1 && t < n.t0) {
        const p = E.inOutQuad((t - s.t1) / (n.t0 - s.t1));
        return { x: lerp(s.x1, n.x0, p), y: lerp(s.y, n.y, p) - Math.sin(p * Math.PI) * 30, a: 1 };
      }
    }
    const last = segs[segs.length - 1];
    const p = E.inOutCubic(prog(t, last.t1, 0.5));
    return { x: lerp(last.x1, rest.x, p), y: lerp(last.y, rest.y, p), a: 1 - p * 0.0 };
  }

  function receipt(ctx, x, y, rot, s, alpha) {
    if (s <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.save();
    applyShadow(ctx, { color: 'rgba(60,35,20,0.22)', blur: 20, y: 10 });
    ctx.beginPath();
    ctx.moveTo(-70, -95);
    ctx.lineTo(70, -95);
    ctx.lineTo(70, 95);
    for (let i = 0; i <= 10; i++) ctx.lineTo(70 - i * 14, 95 + (i % 2 ? -10 : 0));
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#D9D2CA';
    for (let i = 0; i < 6; i++) ctx.fillRect(-50, -70 + i * 24, i % 3 === 2 ? 60 : 100, 8);
    ctx.fillStyle = C.terra;
    ctx.fillRect(-50, 74, 50, 10);
    ctx.restore();
  }

  function coin(ctx, x, y, r, t, alpha = 1) {
    if (r <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    const k = Math.cos(t * 4);
    ctx.scale(Math.abs(k) * 0.85 + 0.15, 1);
    applyShadow(ctx, { color: 'rgba(60,35,20,0.25)', blur: 14, y: 8 });
    circle(ctx, 0, 0, r, '#E2A93B');
    ctx.shadowColor = 'transparent';
    circle(ctx, 0, 0, r * 0.82, '#F2C35B');
    if (k > 0) text(ctx, 'S/', 0, r * 0.32, { font: 'P800', size: r * 0.9, color: '#B9801F', align: 'center' });
    ctx.restore();
  }

  function sc1(ctx, t) {
    bgCream(ctx, t);
    headline(ctx, { text: '¿Todavía anotas|en *cuaderno?*', x: 540, y: 262, size: 94, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: 0.1, stagger: 0.07, tOut: T.wipe1 - 0.1 }, t);

    // recibos y monedas que vuelan alrededor
    const fl = [
      [120, 640, -0.4, 0.5, 0], [960, 560, 0.35, 0.8, 1], [930, 1210, -0.25, 1.15, 2], [150, 1160, 0.3, 1.5, 3],
    ];
    fl.forEach(([x, y, r, t0, i]) => {
      const s = spring(t - t0, 2.4, 0.5) * 0.9;
      receipt(ctx, x + Math.sin(t * 1.4 + i) * 16, y + Math.cos(t * 1.1 + i) * 14, r + Math.sin(t * 1.7 + i) * 0.08, s, 1);
    });
    coin(ctx, 935 + Math.sin(t * 1.2) * 10, 860, 46 * spring(t - 0.95, 2.6, 0.5), t);
    coin(ctx, 120 + Math.sin(t * 1.5) * 10, 920, 38 * spring(t - 1.3, 2.6, 0.5), t + 1);

    // cuaderno
    const nbP = spring(t - T.nbIn, 2.1, 0.58);
    const [sx, sy] = shake(t, A.marks.uy + 0.05, 12, 0.45);
    const [sx2, sy2] = shake(t, T.circleTot + 0.1, 9, 0.45);
    const wp = prog(t, T.wipe1, 0.5);
    ctx.save();
    ctx.translate(560 + sx + sx2, 868 + lerp(1300, 0, nbP) + sy + sy2);
    ctx.rotate(lerp(0.4, -0.045, nbP) + Math.sin(t * 1.3) * 0.006);
    const k = 1 - 0.06 * E.inCubic(wp);
    ctx.scale(k, k);
    notebook(ctx, {
      t,
      title: TH.nbTitle,
      lines: nbLines.map((s, i) => ({ text: s, ...T.lines[i] })),
      total: { t0: T.total, dur: 0.42, text: TH.nbTotal },
      strike: { t0: T.strike, dur: 0.28 },
      circle: { t0: T.circleTot, dur: 0.45 },
    });
    const pp = pencilPos(ctx, t);
    pencil(ctx, pp.x, pp.y, -0.62, 0.9, pp.a);
    ctx.restore();

    // signos de interrogación
    const qs = [[880, 1090, 0.22, 120], [990, 940, -0.18, 84], [190, 1080, -0.25, 100]];
    qs.forEach(([x, y, r, s], i) => {
      const p = popInOut(t, T.q[i], null, 3.4, 0.38);
      if (p <= 0) return;
      ctx.save();
      ctx.translate(x, y - (t - T.q[i]) * 30 + Math.sin(t * 6 + i) * 6);
      ctx.rotate(r + Math.sin(t * 5 + i) * 0.08);
      ctx.scale(p, p);
      text(ctx, '?', 0, s * 0.35, { font: 'P800', size: s, color: C.terra, align: 'center' });
      ctx.restore();
    });

    // Don José frustrado
    const dj = spring(t - 0.05, 1.9, 0.6);
    const uy = prog(t, A.marks.uy - 0.05, 0.6);
    const tiltShake = Math.sin(uy * Math.PI * 5) * 0.09 * (1 - uy) * (uy > 0 ? 1 : 0);
    drawDonJose(ctx, {
      x: 292, y: 1572 + lerp(700, 0, dj), s: 1.12, t, mood: 'frustrated',
      mouth: mouthAt(t), blink: blinkAt(t, 0.4), lookX: 0.55, lookY: -0.65,
      tilt: Math.sin(t * 2.1) * 0.03 + tiltShake, sweat: prog(t, 1.7, 0.4), scribble: prog(t, A.marks.cuadran - 0.2, 0.5),
    });

    // Globo de diálogo con lo que dice
    const bp = popInOut(t, A.speechStart - 0.12, null, 3.0, 0.5);
    if (bp > 0) {
      ctx.save();
      const bx = 468, by = 1296, bw = 580, bh = 188;
      ctx.translate(440, 1520);
      ctx.scale(bp, bp);
      ctx.translate(-440, -1520);
      speechBubble(ctx, bx, by, bw, bh, 46, { x: 430, y: 1532, bx: 560 }, C.white, { color: 'rgba(46,38,34,0.22)', blur: 30, y: 12 });
      syncWords(ctx, djWords1, djTimes1, t, { x: bx + bw / 2, y: by + 80, maxW: bw - 64, size: 43, color: C.ink, align: 'center' });
      ctx.restore();
    }

    // Cortina circular terracota (transición a la marca)
    const cp = E.inOutCubic(prog(t, T.wipe1, 0.5));
    if (cp > 0) {
      circle(ctx, 560, 860, 2300 * cp + 40, C.peach);
      circle(ctx, 560, 860, 2300 * cp, C.terra);
    }
  }

  // ======================================================== ESCENA 2
  // Palabra rotativa ("Tu bodega / boutique / … / negocio"): índice actual y dibujo.
  function rotIndex(t, t0, step, n) {
    return Math.max(0, Math.min(n - 1, Math.floor((t - t0) / step)));
  }
  function rotatorLine(ctx, t, { x, y, size, prefix, words, t0, step }) {
    if (t < t0 - 0.01) return;
    ctx.save();
    ctx.font = `${size}px P800`;
    ctx.letterSpacing = '-1.5px';
    const space = ctx.measureText(' ').width;
    const pw = ctx.measureText(prefix).width;
    const n = words.length;
    const i = rotIndex(t, t0, step, n);
    const local = t - t0 - i * step;
    const trans = 0.13;   // duración del giro entre palabras
    const k = i === 0 ? 1 : E.inOutCubic(clamp(local / trans));
    const wPrev = ctx.measureText(words[Math.max(0, i - 1)]).width;
    const wCur = ctx.measureText(words[i]).width;
    const ww = lerp(wPrev, wCur, k);
    const total = pw + space + ww;
    const x0 = x - total / 2;
    const pIn = E.outCubic(prog(t, t0, 0.55));
    // prefijo con máscara (como headline)
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - size * 0.3, y - size * 1.05, pw + size * 0.6, size * 1.4);
    ctx.clip();
    ctx.fillStyle = C.onTerra;
    ctx.fillText(prefix, x0, y + (1 - pIn) * size * 1.15);
    ctx.restore();
    // palabra: la anterior sube y la nueva entra desde abajo
    const wx = x0 + pw + space;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx - size * 0.3, y - size * 1.0, Math.max(wPrev, wCur) + size * 0.6, size * 1.32);
    ctx.clip();
    const last = i === n - 1;
    const col = last ? C.peach : '#FFE2D2';
    if (i > 0 && k < 1) {
      ctx.fillStyle = '#FFE2D2';
      ctx.globalAlpha *= 1 - k;
      ctx.fillText(words[i - 1], wx, y - k * size * 1.05);
      ctx.globalAlpha = 1;
    }
    const dy = i === 0 ? (1 - pIn) * size * 1.15 : (1 - k) * size * 1.05;
    ctx.fillStyle = col;
    ctx.fillText(words[i], wx, y + dy);
    ctx.restore();
    // subrayado al llegar a la última palabra
    if (last) {
      const mp = E.outCubic(clamp((local - trans) / 0.4));
      if (mp > 0) {
        ctx.fillStyle = rgba(C.peach, 0.9);
        ctx.beginPath();
        ctx.roundRect(wx, y + size * 0.14, wCur * mp, size * 0.09, size * 0.045);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function sc2(ctx, t) {
    bgTerra(ctx, t, 540, 700);
    particles(ctx, t, '#FFF1E6', 0.55);
    const [sx, sy] = shake(t, T.drop, 16, 0.45);
    ctx.save();
    ctx.translate(sx, sy);
    burstRings(ctx, t, T.drop, 540, 690, { color: '#FFE6D8', maxR: 760, n: 3, lw: 14 });
    sparkBurst(ctx, t, T.drop + 0.04, 540, 690, { color: '#FFF4EC', dist: 360, n: 12, size: 30 });

    // Logo + nombre: centrado grande → logotipo horizontal arriba
    const lk = E.inOutCubic(prog(t, T.lock, 0.62));
    ctx.save();
    ctx.font = '112px P800';
    ctx.letterSpacing = '-1.5px';
    const wBig = ctx.measureText('Manos a la Obra').width;
    ctx.font = '60px P800';
    const wSm = ctx.measureText('Manos a la Obra').width;
    ctx.restore();
    const lockLogo = 98, gap = 24;
    const left = 540 - (lockLogo + gap + wSm) / 2;
    const logoX = lerp(540, left + lockLogo / 2, lk);
    const logoY = lerp(680, 196, lk);
    const logoSize = lerp(250, lockLogo, lk);
    const ls = spring(t - T.logo, 2.5, 0.42);
    if (lk <= 0) {
      headline(ctx, { text: 'Manos a la Obra', x: 540, y: 948, size: 112, color: C.onTerra, tIn: T.word, stagger: 0.08, dur: 0.5 }, t);
      const sp = E.outCubic(prog(t, T.word + 0.45, 0.4)) * (1 - prog(t, T.lock - 0.15, 0.15));
      text(ctx, TH.brandSub, 540, 1032 + (1 - sp) * 20, { font: 'P500', size: 46, color: C.peachSoft, align: 'center', alpha: sp });
    } else {
      // el nombre grande se encoge y desaparece; el pequeño sale "desde detrás" del logo
      const out = E.inCubic(clamp(lk / 0.35));
      if (out < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - out;
        ctx.translate(540, 948 - 40 * out);
        ctx.scale(1 - 0.25 * out, 1 - 0.25 * out);
        text(ctx, 'Manos a la Obra', 0, 0, { font: 'P800', size: 112, color: C.onTerra, align: 'center', ls: -1.5 });
        ctx.restore();
      }
      const rv = E.outCubic(clamp((lk - 0.72) / 0.28));
      if (rv > 0) {
        const tx = left + lockLogo + gap;
        ctx.save();
        ctx.beginPath();
        ctx.rect(logoX + logoSize * 0.3, 100, 900, 200);
        ctx.clip();
        text(ctx, 'Manos a la Obra', tx - (1 - rv) * (wSm * 0.6), logoY + 21, { font: 'P800', size: 60, color: C.onTerra, ls: -1.5 });
        ctx.restore();
      }
    }
    // Logo: el ícono real de la app (robot asistente) con aro crema para despegarlo del fondo
    const lsz = logoSize * ls;
    if (lsz > 1) {
      ctx.save();
      ctx.translate(logoX, logoY + Math.sin(t * 2) * 6 * (1 - lk));
      ctx.rotate((1 - ls) * -0.6);
      fillRR(ctx, -lsz * 0.54, -lsz * 0.54, lsz * 1.08, lsz * 1.08, lsz * 0.27, C.onTerra, { color: 'rgba(40,22,14,0.35)', blur: lsz * 0.3, y: lsz * 0.1 });
      ctx.restore();
    }
    appIcon(ctx, IMG.appIcon, logoX, logoY + Math.sin(t * 2) * 6 * (1 - lk), logoSize, { shadow: false, scale: ls, rot: (1 - ls) * -0.6 });
    if (TH.rotator) {
      rotatorLine(ctx, t, { x: 540, y: 410, size: 98, prefix: 'Tu', words: TH.rotator.map((r) => r.word), t0: T.lock + 0.22, step: TH.rotStep || 0.21 });
      headline(ctx, { text: '*en tu celular*', x: 540, y: 410 + 98 * 1.08, size: 98, color: C.onTerra, hl: C.peach, tIn: T.lock + 0.3, stagger: 0.08 }, t);
    } else {
      headline(ctx, { text: TH.headline2, x: 540, y: 410, size: 98, color: C.onTerra, hl: C.peach, tIn: T.lock + 0.22, stagger: 0.08 }, t);
    }

    // Teléfono que sube con la pantalla de Inicio (en la versión general cambia de rubro con la palabra)
    const pp = spring(t - T.phoneUp, 1.7, 0.66);
    if (pp > 0) {
      const ph = { cx: 540, cy: lerp(2800, 1270, pp), sw: 500, rot: lerp(0.2, 0, pp) };
      // el rubro del teléfono cambia a mitad del giro de la palabra
      const biz = TH.rotator ? TH.rotator[rotIndex(t - 0.07, T.lock + 0.22, TH.rotStep || 0.21, TH.rotator.length)].biz : (TH.biz2 || 'ferreteria');
      UI.setBiz(biz);
      drawPhone(ctx, { ...ph, screen: (c) => UI.homeScreen(c, { enter: (i) => clamp(spring(t - T.homeIn - i * 0.06, 2.4, 0.7)), sales: counter(t, T.homeIn + 0.35, 0.9, 0, 94) }) });
    }
    // Etiquetas de funciones
    const pills = [
      ['Ventas por voz', 'mic', 248, 880, -0.05],
      ['Lee tus listas', 'camera', 836, 1030, 0.05],
      ['Controla tu stock', 'inventory', 240, 1300, 0.04],
      ['Reportes al día', 'sales', 846, 1500, -0.04],
    ];
    pills.forEach(([label, ic, x, y, r], i) => {
      const s = popInOut(t, T.pills[i], T.pillsOut + i * 0.03, 3.2, 0.5, 0.25);
      pillTag(ctx, x, y + Math.sin(t * 2.2 + i) * 8, label, {
        scale: s, rot: r, size: 37,
        iconFn: (ix, iy, d) => { circle(ctx, ix, iy, d / 2, C.terra); icon(ctx, ic, ix, iy, d * 0.56, C.onTerra); },
      });
    });
    ctx.restore();
  }

  // ======================================================== ESCENA 3
  const ITEMS3 = TH.items3;
  const TOTAL3 = ITEMS3.reduce((a, it) => a + it.qty * it.unit, 0);
  function voiceState(t, final = false) {
    if (final) {
      return { t, listen: 0, level: 0, transcript: djWords2.join(' '), items: ITEMS3.map((it) => ({ ...it, p: 1 })), total: TOTAL3, totalP: 1, done: 1 };
    }
    const listen = clamp((t - T.listen) / 0.3) * (1 - clamp((t - (L.speechStart - 0.15)) / 0.3));
    const lvl = Math.max(env('donjose', t) * 1.1, 0.12 + 0.06 * Math.sin(t * 13));
    const nWords = djTimes2.filter((x) => t >= x - 0.02).length;
    return {
      t, listen, level: clamp(lvl),
      transcript: t >= D.speechStart - 0.05 ? djWords2.slice(0, nWords).join(' ') : '',
      caret: listen > 0.5,
      items: ITEMS3.map((it, i) => ({ ...it, p: clamp(prog(t, i ? T.item2 : T.item1, 0.5)) })),
      total: counter(t, T.count, 0.85, 0, TOTAL3),
      totalP: prog(t, T.totalIn, 0.45),
      done: prog(t, T.done, 0.5),
      enter: (i) => clamp(spring(t - T.voiceIn - 0.05 - i * 0.07, 2.6, 0.75)),
    };
  }
  function screen3(c, t) {
    const s0 = T.voiceIn, s1 = T.voiceIn + 0.38;
    if (t < s0) {
      UI.homeScreen(c, { sales: 94, press: Math.sin(Math.PI * clamp((t - T.tap + 0.05) / 0.3)) });
    } else if (t < s1) {
      const p = E.inOutCubic((t - s0) / (s1 - s0));
      c.save(); c.translate(-390 * p, 0); UI.homeScreen(c, { sales: 94 }); c.restore();
      c.save(); c.translate(390 * (1 - p), 0); UI.voiceScreen(c, voiceState(t)); c.restore();
    } else UI.voiceScreen(c, voiceState(t));
  }
  function phone3(t) {
    const sh = E.inOutCubic(prog(t, T.phoneShift, 0.5)) * (1 - E.inOutCubic(prog(t, T.djOut, 0.5)));
    return { cx: lerp(540, 618, sh), cy: lerp(1270, 1300, sh), sw: lerp(500, 456, sh) };
  }
  function sc3(ctx, t) {
    UI.setBiz(TH.biz3 || 'ferreteria');
    bgCream(ctx, t);
    headline(ctx, { text: 'Registra ventas|*solo hablando*', x: 540, y: 300, size: 96, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: T.h3In, tOut: T.h3Out }, t);
    const ph = phone3(t);
    drawPhone(ctx, { ...ph, screen: (c) => screen3(c, t) });
    // toque en "Registrar hablando"
    const tp = appToCanvas(ph, 230, 497);
    tapRipple(ctx, tp.x, tp.y, prog(t, T.tap - 0.12, 0.6), '#FFFFFF', 90);

    // Don José en burbuja de videollamada + globo con su pedido
    const ap = popInOut(t, T.djIn, T.djOut, 2.8, 0.55, 0.28);
    if (ap > 0) {
      const ax = 196, ay = 1050, r = 150;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(ap, ap);
      ctx.save();
      applyShadow(ctx, { color: 'rgba(46,38,34,0.3)', blur: 34, y: 14 });
      circle(ctx, 0, 0, r + 10, C.terra);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
      const g = ctx.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, C.peachSoft); g.addColorStop(1, C.peach);
      ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
      drawDonJose(ctx, { x: 0, y: 30, s: 0.66, t, mood: 'happy', mouth: mouthAt(t), blink: blinkAt(t, 1.3), lookX: 0.6, lookY: 0.1, tilt: Math.sin(t * 2.4) * 0.04 });
      ctx.restore();
      // indicador "hablando"
      const lv = env('donjose', t);
      for (let i = 0; i < 3; i++) {
        const hgt = 10 + 26 * clamp(lv * (0.6 + 0.4 * Math.sin(t * 18 + i * 2)));
        fillRR(ctx, 92 + i * 14, 112 - hgt / 2, 8, hgt, 4, C.white);
      }
      fillRR(ctx, -92, r - 4, 184, 54, 27, C.white, { color: 'rgba(46,38,34,0.2)', blur: 16, y: 6 });
      text(ctx, 'Don José', 0, r + 33, { font: 'P700', size: 30, color: C.ink, align: 'center' });
      ctx.restore();

      const bp = popInOut(t, T.djIn + 0.12, T.djOut, 3.0, 0.55, 0.25);
      if (bp > 0) {
        const bx = 64, by = 470, bw = 952, bh = 210;
        ctx.save();
        ctx.translate(230, 860);
        ctx.scale(bp, bp);
        ctx.translate(-230, -860);
        speechBubble(ctx, bx, by, bw, bh, 50, { x: 230, y: 868, bx: 250 }, C.white, { color: 'rgba(46,38,34,0.2)', blur: 30, y: 12 });
        syncWords(ctx, djWords2, djTimes2, t, { x: bx + bw / 2, y: by + 92, maxW: bw - 90, size: 54, color: C.ink, align: 'center' });
        ctx.restore();
      }
    }

    // ¡Y listo! + total
    headline(ctx, { text: '¡Y listo!', x: 540, y: 330, size: 130, color: C.terra, tIn: T.h3bIn, stagger: 0.1, dur: 0.5 }, t);
    headline(ctx, { text: 'El total, *al instante*', x: 540, y: 440, size: 66, font: 'P700', color: C.ink, hl: C.terraDeep, tIn: L.marks.total - 0.1, stagger: 0.07 }, t);
    const bs = popInOut(t, T.badge3, null, 3.0, 0.5);
    pillTag(ctx, 540, 590, `Venta registrada · ${soles(TOTAL3)}`, {
      scale: bs, size: 36, bg: C.cocoa, color: C.onCocoa, font: 'P700',
      iconFn: (ix, iy, d) => { circle(ctx, ix, iy, d / 2, C.success); checkStroke(ctx, ix, iy, d * 0.62, clamp((t - T.badge3 - 0.1) / 0.3), '#FFFFFF', 6); },
    });
    confetti(ctx, t, T.confetti, 540, 820, { n: 120, seed: 11, power: 1.1 });
  }

  // ======================================================== ESCENA 4
  const ROWS4 = TH.rows4;
  // momento en que el escaneo pasa por cada renglón de la lista
  const scanAt = (i) => {
    const frac = (listItemY(i) - 20 - (-370 + 40)) / 680;
    return T.scan0 + (T.scan1 - T.scan0) * frac;
  };
  function screen4(c, t) {
    const jit = t < T.shutter ? 1 : 0;
    UI.cameraScreen(c, {
      preview: (cc) => {
        cc.save();
        cc.translate(195 + noise(t * 1.5, 3) * 6 * jit, 402 + noise(t * 1.3, 4) * 6 * jit);
        cc.rotate(-0.035 + noise(t * 1.1, 5) * 0.012 * jit);
        cc.scale(0.53, 0.53);
        cc.fillStyle = '#6B5A4F';
        cc.fillRect(-700, -900, 1400, 1800);
        noteList(cc, {
          ...TH.list,
          hl: [0, 1, 2, 3].map((i) => prog(t, scanAt(i), 0.3)),
          scan: (t - T.scan0) / (T.scan1 - T.scan0),
        });
        cc.restore();
      },
      brackets: prog(t, T.brackets, 0.35),
      bracketColor: t > T.brackets + 0.3 ? C.peach : '#FFFFFF',
      flash: t >= T.shutter ? 1 - prog(t, T.shutter, 0.32) : 0,
      shutter: Math.sin(Math.PI * clamp((t - T.shutter + 0.1) / 0.3)),
      chip: prog(t, T.chip, 0.3),
      chipText: t > T.scan1 ? '¡Lista leída!' : 'Leyendo con IA…',
      sheet: prog(t, T.sheet, 0.45),
      rows: ROWS4.map((r, i) => ({ ...r, p: prog(t, T.rows[i], 0.4) })),
      thumbImg: TH.camThumb,
    });
  }
  function phone4(t) {
    const cp = spring(t - T.camUp, 1.8, 0.68);
    const rc = E.inOutCubic(prog(t, T.paperOut, 0.6));
    return { cx: 540, cy: lerp(2800, 1300, cp) - 50 * rc, sw: lerp(470, 500, rc) };
  }
  function sc4(ctx, t) {
    bgCocoa(ctx, t);
    headline(ctx, { text: 'Tómale foto|*a tu lista*', x: 540, y: 290, size: 98, color: C.onCocoa, hl: C.peach, tIn: T.h4In, tOut: T.h4bIn - 0.36 }, t);
    headline(ctx, { text: 'La IA la lee|*por ti*', x: 540, y: 290, size: 98, color: C.onCocoa, hl: C.peach, tIn: T.h4bIn }, t);
    // la lista de papel
    const pp = spring(t - T.paperIn, 1.9, 0.62);
    const po = E.inBack(prog(t, T.paperOut, 0.55), 1.3);
    if (po < 1) {
      ctx.save();
      ctx.translate(lerp(1600, 540, pp) - po * 1100, 930 - po * 180);
      ctx.rotate(lerp(0.7, 0.06, pp) - po * 0.5);
      noteList(ctx, { ...TH.list });
      ctx.restore();
    }
    const ph = phone4(t);
    // destellos de IA alrededor
    const tw = prog(t, T.chip, 0.3) * (1 - prog(t, T.sheet + 0.8, 0.4));
    if (tw > 0) {
      twinkles(ctx, t, [[230, 820, 30, 0], [860, 760, 24, 1.3], [880, 1180, 34, 2.1], [190, 1290, 26, 3.2], [820, 1560, 22, 4.1], [250, 1640, 30, 5.3]], C.peach, tw);
    }
    drawPhone(ctx, { ...ph, screen: (c) => screen4(c, t) });
    const ts = popInOut(t, T.tag4, null, 3.0, 0.5);
    pillTag(ctx, 540, 560, '4 productos cargados', {
      scale: ts, size: 38, font: 'P700',
      iconFn: (ix, iy, d) => { circle(ctx, ix, iy, d / 2, C.success); checkStroke(ctx, ix, iy, d * 0.62, clamp((t - T.tag4 - 0.1) / 0.3), '#FFFFFF', 6); },
    });
  }

  // ======================================================== ESCENA 5
  const finalVoice = voiceState(0, true);
  function screen5(c, t) {
    const sel = (a, b) => prog(t, a, 0.18) * (b == null ? 1 : 1 - prog(t, b, 0.18));
    const cobro = (cc) => UI.cobroScreen(cc, {
      total: TOTAL3, count: ITEMS3.reduce((a, it) => a + it.qty, 0), changeValue: TH.cash5.change,
      under: (u) => UI.voiceScreen(u, finalVoice),
      sheet: prog(t, T.sheet5, 0.45),
      sel: { Yape: sel(T.yape, T.plin), Plin: sel(T.plin, T.efec), Efectivo: sel(T.efec) },
      cash: prog(t, T.cash, 0.3),
      received: typed(TH.cash5.received, t, T.typing, T.typing + 0.22),
      change: prog(t, T.change, 0.35),
      press: Math.sin(Math.PI * clamp((t - T.confirm + 0.04) / 0.26)),
      paid: prog(t, T.paid, 0.35),
    });
    const sales = (cc) => UI.salesScreen(cc, {
      enter: (i) => clamp(spring(t - T.sales - 0.12 - i * 0.05, 2.6, 0.75)),
      today: counter(t, T.today, 0.9, 94, 94 + TOTAL3),
      count: t > T.today + 0.35 ? 4 : 3,
      week: counter(t, T.today, 0.9, 206.5, 206.5 + TOTAL3),
      newRow: prog(t, T.today + 0.35, 0.5),
      rowName: TH.sale.rowName, rowMeta: TH.sale.rowMeta, rowValue: TOTAL3,
    });
    const s0 = T.sales, s1 = T.sales + 0.38;
    if (t < s0) cobro(c);
    else if (t < s1) {
      const p = E.inOutCubic((t - s0) / (s1 - s0));
      c.save(); c.translate(-390 * p, 0); cobro(c); c.restore();
      c.save(); c.translate(390 * (1 - p), 0); sales(c); c.restore();
    } else sales(c);
  }
  const PH5 = { cx: 540, cy: 1250, sw: 500 };
  function sc5(ctx, t) {
    UI.setBiz(TH.biz5 || 'ferreteria');
    bgCream(ctx, t);
    headline(ctx, { text: 'Cobra con', x: 540, y: 300, size: 100, color: C.ink, tIn: T.h5In, tOut: T.h5Out }, t);
    // chips de medios de pago
    const chips = [['Yape', C.yape, T.yape, null], ['Plin', C.plin, T.plin, null], ['Efectivo', C.success, T.efec, 'wallet']];
    ctx.save();
    ctx.font = '50px P700';
    const ws = chips.map(([l, , , ic]) => ctx.measureText(l).width + 76 + (ic ? 62 : 0));
    ctx.restore();
    const totalW = ws.reduce((a, b) => a + b, 0) + 26 * (chips.length - 1);
    let x = 540 - totalW / 2;
    chips.forEach(([label, col, t0, ic], i) => {
      const w = ws[i];
      const s = popInOut(t, t0, T.h5Out + i * 0.04, 3.2, 0.45, 0.25);
      if (s > 0) {
        ctx.save();
        ctx.translate(x + w / 2, 450);
        ctx.rotate((1 - Math.min(1, s)) * 0.3 * (i % 2 ? 1 : -1));
        ctx.scale(s, s);
        fillRR(ctx, -w / 2, -54, w, 108, 54, col, { color: rgba(col, 0.45), blur: 26, y: 12 });
        if (ic) { icon(ctx, ic, -w / 2 + 64, 0, 46, '#FFFFFF'); }
        text(ctx, label, ic ? 31 : 0, 18, { font: 'P700', size: 50, color: '#FFFFFF', align: 'center' });
        if (label === 'Efectivo') {
          const gp = prog(t, T.efec + 0.25, 0.5);
          if (gp > 0 && gp < 1) { ctx.save(); rr(ctx, -w / 2, -54, w, 108, 54); ctx.clip(); glint(ctx, -w / 2, -54, w, 108, gp, 0.5); ctx.restore(); }
        }
        ctx.restore();
        sparkBurst(ctx, t, t0, x + w / 2, 450, { n: 8, dist: 150, color: col, size: 18, seed: 20 + i, dur: 0.6 });
      }
      x += w + 26;
    });
    headline(ctx, { text: 'Mira cuánto|*vendiste hoy*', x: 540, y: 290, size: 98, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: T.h5bIn }, t);

    drawPhone(ctx, { ...PH5, screen: (c) => screen5(c, t) });
    // tarjeta flotante con gráfico semanal
    const cs = popInOut(t, T.chart, null, 2.8, 0.55);
    if (cs > 0) {
      ctx.save();
      ctx.translate(236, 1452 + Math.sin(t * 2) * 6);
      ctx.rotate(-0.05);
      ctx.scale(cs, cs);
      fillRR(ctx, -190, -150, 380, 300, 34, C.white, { color: 'rgba(46,38,34,0.25)', blur: 36, y: 16 });
      text(ctx, 'Ventas de la semana', -160, -98, { font: 'P600', size: 26, color: C.muted });
      icon(ctx, 'trending', 150, -108, 36, C.success);
      const hs = [0.32, 0.46, 0.38, 0.58, 0.5, 0.74, 1.0];
      const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
      hs.forEach((hh, i) => {
        const gp = E.outBack(clamp(prog(t, T.chart + 0.15 + i * 0.07, 0.45)), 1.4);
        const bh = 150 * hh * gp;
        const bx = -150 + i * 46;
        fillRR(ctx, bx, 98 - bh, 30, bh, 9, i === 6 ? C.terra : C.peach);
        text(ctx, days[i], bx + 15, 132, { font: 'P600', size: 20, color: C.muted, align: 'center' });
      });
      ctx.restore();
    }
    // toque en "Confirmar pago"
    const cb = appToCanvas(PH5, 195, 300 + 432);
    tapRipple(ctx, cb.x + 60, cb.y, prog(t, T.confirm - 0.1, 0.55), '#FFFFFF', 90);
    // monedas del vuelto
    const vp = appToCanvas(PH5, 330, 300 + 364);
    for (let i = 0; i < 6; i++) {
      const dt = t - T.change - i * 0.04;
      if (dt < 0 || dt > 1.3) continue;
      const ang = -Math.PI / 2 + (i - 2.5) * 0.32;
      const sp = 900 + (i % 3) * 120;
      const cx = vp.x + Math.cos(ang) * sp * dt * 0.75;
      const cy = vp.y + Math.sin(ang) * sp * dt + 1900 * dt * dt * 0.5;
      coin(ctx, cx, cy, 36, t * 2 + i, clamp((1.3 - dt) / 0.3));
    }
  }

  // ======================================================== ESCENA 6
  function sc6(ctx, t) {
    bgTerra(ctx, t, 540, 520);
    particles(ctx, t, '#FFF1E6', 0.75);
    burstRings(ctx, t, T.logo6, 540, 410, { color: '#FFE6D8', maxR: 620, n: 3, lw: 12 });
    sparkBurst(ctx, t, T.logo6 + 0.05, 540, 410, { color: '#FFF4EC', dist: 300, n: 10, size: 28, seed: 9 });
    const ls = spring(t - T.logo6, 2.5, 0.45);
    if (ls > 0.01) {
      ctx.save();
      ctx.translate(540, 410 + Math.sin(t * 2) * 6);
      ctx.rotate((1 - ls) * 0.5);
      ctx.scale(ls, ls);
      fillRR(ctx, -114, -114, 228, 228, 58, C.onTerra, { color: 'rgba(40,22,14,0.35)', blur: 60, y: 22 });
      ctx.restore();
    }
    appIcon(ctx, IMG.appIcon, 540, 410 + Math.sin(t * 2) * 6, 210, { shadow: false, scale: ls, rot: (1 - ls) * 0.5 });
    headline(ctx, { text: 'Manos a la Obra', x: 540, y: 650, size: 106, color: C.onTerra, tIn: T.word6, stagger: 0.07 }, t);
    headline(ctx, { text: 'Vende más,', x: 540, y: 792, size: 84, color: C.onTerra, font: 'P700', tIn: T.vende, stagger: 0.07 }, t);
    headline(ctx, { text: '*anota menos.*', x: 540, y: 890, size: 84, font: 'P700', color: C.onTerra, hl: C.peach, tIn: T.anota, stagger: 0.07 }, t);

    // teléfonos de fondo (Inicio y Ventas)
    const p1 = spring(t - T.phones6, 1.7, 0.62);
    const p2 = spring(t - T.phones6 - 0.12, 1.7, 0.62);
    const [b1, b2] = TH.phones6 || ['ferreteria', 'ferreteria'];
    const today = 94 + TOTAL3, week = 206.5 + TOTAL3;
    drawPhone(ctx, { cx: 330, cy: lerp(2900, 1745, p1) + Math.sin(t * 1.6) * 8, sw: 420, rot: -0.11, screen: (c) => UI.withBiz(b1, () => UI.homeScreen(c, { sales: today, count: 4, units: 161, week })) });
    drawPhone(ctx, { cx: 752, cy: lerp(2900, 1785, p2) + Math.sin(t * 1.6 + 1) * 8, sw: 420, rot: 0.1, screen: (c) => UI.withBiz(b2, () => UI.salesScreen(c, { today, count: 4, week, rowName: TH.sale.rowName, rowMeta: TH.sale.rowMeta, rowValue: TOTAL3 })) });

    // Llamada a la acción: WhatsApp con el número (los dígitos se encienden al decirlos)
    waButton(ctx, t, { cx: 540, cy: 1118, w: 900, h: 196, tIn: T.cta, tTap: T.ctaTap, digits: T.digits });
  }

  // ======================================================== COMPOSICIÓN
  const scenes = [
    { t0: -1, t1: T.drop, draw: sc1 },
    { t0: T.drop, t1: T.tr23 + 0.45, draw: sc2 },
    { t0: T.tr23, t1: T.tr34 + 0.45, draw: sc3 },
    { t0: T.tr34, t1: T.tr45 + 0.45, draw: sc4 },
    { t0: T.tr45, t1: T.tr56 + 0.5, draw: sc5 },
    { t0: T.tr56, t1: END + 1, draw: sc6 },
  ];
  const transitions = [
    { t0: T.tr23, dur: 0.45, from: sc2, to: sc3, type: 'circle', cx: 540, cy: 1270, band: 38, bandColor: C.peach },
    { t0: T.tr34, dur: 0.45, from: sc3, to: sc4, type: 'push' },
    { t0: T.tr45, dur: 0.45, from: sc4, to: sc5, type: 'circle', cx: 540, cy: 1250, band: 38, bandColor: C.terra },
    { t0: T.tr56, dur: 0.5, from: sc5, to: sc6, type: 'stripes' },
  ];

  function renderFrame(ctx, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    const tr = transitions.find((x) => t >= x.t0 && t < x.t0 + x.dur);
    if (tr) {
      const p = (t - tr.t0) / tr.dur;
      if (tr.type === 'circle') {
        tr.from(ctx, t);
        circleReveal(ctx, E.inOutCubic(p), tr.cx, tr.cy, () => tr.to(ctx, t), { band: tr.band, bandColor: tr.bandColor });
      } else if (tr.type === 'push') {
        const k = E.inOutCubic(p);
        ctx.save(); ctx.translate(0, -H * k); tr.from(ctx, t); ctx.restore();
        ctx.save(); ctx.translate(0, H * (1 - k)); tr.to(ctx, t); ctx.restore();
      } else if (tr.type === 'stripes') {
        tr.from(ctx, t);
        stripeWipe(ctx, p, () => tr.to(ctx, t));
      }
    } else {
      const sc = scenes.find((s) => t >= s.t0 && t < s.t1) || scenes[scenes.length - 1];
      sc.draw(ctx, t);
    }
    vignette(ctx, 0.16);
  }

  // ======================================================== EFECTOS DE SONIDO
  const cues = [];
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, gain: 1, pan: 0, ...o });
  // Escena 1
  cue(0.0, 'whoosh', { gain: 0.5, dur: 0.6 });
  T.lines.forEach((l, i) => cue(l.t0, 'scribble', { dur: l.dur, gain: 0.55, pan: -0.1 + i * 0.05 }));
  cue(T.total, 'scribble', { dur: 0.42, gain: 0.6 });
  cue(T.strike, 'scribble', { dur: 0.28, gain: 0.7, pan: 0.1 });
  T.q.forEach((q, i) => cue(q, 'boing', { gain: 0.55, pitch: [1, 1.2, 0.9][i], pan: [0.4, 0.6, -0.5][i] }));
  cue(T.circleTot, 'scribble', { dur: 0.45, gain: 0.5 });
  cue(T.wipe1 - 0.35, 'riser', { dur: T.drop - T.wipe1 + 0.35, gain: 0.7 });
  cue(T.wipe1, 'whoosh', { gain: 0.8, dur: 0.55 });
  // Escena 2
  cue(T.drop, 'impact', { gain: 1.0 });
  cue(T.logo + 0.05, 'shimmer', { gain: 0.6 });
  cue(T.lock, 'whoosh', { gain: 0.35, dur: 0.5 });
  cue(T.phoneUp, 'swoosh_up', { gain: 0.7 });
  T.pills.forEach((tp, i) => cue(tp, 'pop', { gain: 0.6, pitch: 1 + i * 0.12, pan: i % 2 ? 0.45 : -0.45 }));
  // Escena 3
  cue(T.tr23, 'whoosh', { gain: 0.6, dur: 0.5 });
  cue(T.tap, 'tap', { gain: 0.9 });
  cue(T.voiceIn, 'swipe', { gain: 0.5 });
  cue(T.listen, 'mic_on', { gain: 0.6 });
  cue(T.phoneShift, 'whoosh', { gain: 0.3, dur: 0.45 });
  cue(T.djIn, 'pop', { gain: 0.55, pitch: 0.85, pan: -0.5 });
  cue(T.item1, 'pop', { gain: 0.7, pitch: 1.1 });
  cue(T.item2, 'pop', { gain: 0.7, pitch: 1.25 });
  cue(T.done, 'success', { gain: 0.8 });
  cue(T.confetti, 'confetti', { gain: 0.7 });
  cue(T.count, 'ticks', { dur: 0.85, gain: 0.45 });
  cue(T.badge3, 'pop', { gain: 0.6, pitch: 1.0 });
  // Escena 4
  cue(T.tr34, 'whoosh', { gain: 0.8, dur: 0.5 });
  cue(T.paperIn + 0.05, 'paper', { gain: 0.6 });
  cue(T.camUp, 'swoosh_up', { gain: 0.6 });
  cue(T.brackets + 0.15, 'focus', { gain: 0.5 });
  cue(T.shutter, 'shutter', { gain: 0.9 });
  cue(T.paperOut, 'whoosh', { gain: 0.45, dur: 0.5, pan: -0.4 });
  cue(T.chip, 'shimmer', { gain: 0.55 });
  cue(T.scan0, 'scan', { dur: T.scan1 - T.scan0, gain: 0.45 });
  cue(T.sheet, 'swipe', { gain: 0.5 });
  T.rows.forEach((tr, i) => cue(tr + 0.12, 'pop', { gain: 0.5, pitch: 1.0 + i * 0.12 }));
  cue(T.tag4, 'success_small', { gain: 0.6 });
  // Escena 5
  cue(T.tr45, 'whoosh', { gain: 0.6, dur: 0.5 });
  cue(T.sheet5, 'swipe', { gain: 0.45 });
  cue(T.yape, 'pop', { gain: 0.7, pitch: 1.0, pan: -0.4 });
  cue(T.plin, 'pop', { gain: 0.7, pitch: 1.12 });
  cue(T.efec, 'pop', { gain: 0.7, pitch: 1.26, pan: 0.4 });
  cue(T.typing, 'typing', { dur: 0.24, gain: 0.4 });
  cue(T.change, 'coins', { gain: 0.75 });
  cue(T.confirm, 'tap', { gain: 0.8 });
  cue(T.paid, 'success_small', { gain: 0.6 });
  cue(T.sales, 'swipe', { gain: 0.5 });
  cue(T.chart, 'pop', { gain: 0.55, pitch: 0.9, pan: -0.4 });
  for (let i = 0; i < 7; i++) cue(T.chart + 0.15 + i * 0.07, 'blip', { gain: 0.32, pitch: 1 + i * 0.09, pan: -0.4 });
  cue(T.today, 'ticks', { dur: 0.9, gain: 0.4 });
  // Escena 6
  cue(T.tr56, 'whoosh', { gain: 0.85, dur: 0.55 });
  cue(T.logo6, 'impact', { gain: 0.85 });
  cue(T.logo6 + 0.04, 'logo', { gain: 0.75 });
  cue(T.phones6, 'swoosh_up', { gain: 0.5 });
  cue(T.vende, 'pop', { gain: 0.45, pitch: 1.0 });
  cue(T.anota, 'pop', { gain: 0.45, pitch: 1.15 });
  cue(T.cta, 'pop_big', { gain: 0.8 });
  cue(T.cta + 0.05, 'shimmer', { gain: 0.55 });
  T.digits.forEach((td, i) => cue(td, 'blip', { gain: 0.22, pitch: 1 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.12 }));
  cue(T.ctaTap, 'tap', { gain: 0.8 });
  cues.sort((a, b) => a.t - b.t);

  return { T, renderFrame, cues, duration: END, output: TH.output };
}

// ------------------------------------------------------------ tema: ferretería
export const AD_FERRETERIA = {
  output: 'manos-a-la-obra_anuncio-ferreteria_35s_9x16.mp4',
  pattern: 'herramientas',
  biz: 'ferreteria',
  // escena 1: el cuaderno que no cuadra
  nbTitle: 'Ventas · sábado',
  nbLines: ['Martillo x3 ....... 85.50', 'Clavos x2 ............. 10', 'Foco LED ............. ¿?', 'Cemento x3 .......... 75'],
  nbTotal: 'Total:  170.50',
  // escena 2: marca
  brandSub: 'La app de tu ferretería',
  headline2: 'Tu ferretería|*en tu celular*',
  // escena 3: venta por voz
  djWords2: ['“Tres', 'martillos', 'de', 'uña', 'y', 'dos', 'cajas', 'de', 'clavos”'],
  djAnchors2: (m) => ({ 0: m.tres, 1: m.martillos, 5: m.dos, 6: m.cajas, 8: m.clavos }),
  item1: (m) => m.una_fin - 0.05,
  items3: [
    { img: 'hammer', name: 'Martillo de uña', qty: 3, unit: 28.5 },
    { img: 'nails', name: 'Clavos 2 pulgadas', qty: 2, unit: 5 },
  ],
  // escena 4: lista del cliente
  list: { title: 'Pedido · Sra. Rosa', items: ['2 tubos PVC ½"', '1 llave inglesa', '1 foco LED 12 W', '1 pintura blanca 1 gal'] },
  rows4: [
    { img: 'pvc', name: 'Tubo PVC ½"', qty: 2 },
    { img: 'wrench', name: 'Llave inglesa', qty: 1 },
    { img: 'bulb', name: 'Foco LED 12 W', qty: 1 },
    { img: 'paint', name: 'Pintura blanca 1 gal', qty: 1 },
  ],
  camThumb: 'paint',
  // escena 5: cobro y ventas
  cash5: { received: 'S/ 100.00', change: 4.5 },
  sale: { rowName: 'Martillos y clavos', rowMeta: '11:02 a. m. · 5 productos · Efectivo' },
  phones6: ['ferreteria', 'ferreteria'],
};

export const buildStoryboard = (tl) => makeAnuncio(tl, AD_FERRETERIA);
