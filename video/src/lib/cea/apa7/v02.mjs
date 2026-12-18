// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 2: «¿Sabes la diferencia entre una cita narrativa y una parentética?»
// (≈42 s, 9:16). Sincronizado con las marcas de la voz del búho (timeline.json).
//  1) Gancho «DUELO»: señal de ¡CUIDADO! colgada que se balancea, con cintas, desde el fotograma 0; llegan las dos citas
//     (una arriba, otra abajo), cae un «≠» entre ellas y la pantalla se parte en dos (azul / dorado) como en un duelo:
//     el «≠» gira y se vuelve «VS» → NARRATIVA contra PARENTÉTICA.
//  2) Intro: dos fichas (1 y 2) que se voltean, se barajan («para que nunca vuelvas a confundirlas») y suben a la pista.
//  3) Ejemplo 1 · cita narrativa: la tarjeta llega desde el fondo y la cita se escribe en vivo; el apellido se resalta
//     («forma parte de la redacción») y el año entre paréntesis. El búho se asoma por detrás de la tarjeta con la lupa.
//  4) Ejemplo 2 · cita parentética: dos paréntesis gigantes vuelan desde los costados y se cierran sobre «Pérez, 2023».
//  5) Cierre: las dos formas con visto («AMBAS SON CORRECTAS») y el sello «FUENTE RECONOCIDA» con confeti.
//  6) Invitación a comentar: encuesta NARRATIVA / PARENTÉTICA con barras que se llenan.
//  7) Llamada final (el búho pulsa SÍGUENOS y COMPARTE) y 8) marca.
// Autores y años: ejemplos ilustrativos (lo dice la franja de cada tarjeta).
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, sstep, ventana, resorte, pulso, sacudida, insignia,
  icoAlerta, halo, escalarEn, oroGrad, flecha } from './base.mjs';
import { onda, rafaga, brillitos, rayos, confeti } from './fondo.mjs';
import { tarjetaCita, selloGoma } from './documento.mjs';
import { pildora, cinta } from './piezas.mjs';
import { signo } from './personajes.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, invitaComentar, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca,
  cue as C, seguidas, fichaNumero } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-02_narrativa-vs-parentetica_42s_9x16.mp4';

/** Rayo dorado (para el emblema «VS»). */
function rayo(ctx, x, y, s, rot, a = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  ctx.globalAlpha *= a;
  ctx.beginPath();
  ctx.moveTo(-10, -50); ctx.lineTo(22, -50); ctx.lineTo(6, -8); ctx.lineTo(26, -8); ctx.lineTo(-18, 52); ctx.lineTo(-4, 4); ctx.lineTo(-24, 4);
  ctx.closePath();
  ctx.fillStyle = oroGrad(ctx, -24, -50, 26, 52); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = A.navyN; ctx.stroke();
  ctx.restore();
}

export function buildStoryboard(tl) {
  const { porId, mk, sw } = tiempos(tl, { s3_narrativa: 0.3, s4_parentetica: 0.3, s5_cierre: 0.4 });
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_narrativa'), s4 = mk('s4_parentetica'), s5 = mk('s5_cierre');
  const s6 = mk('s6_comenta'), s7 = mk('s7_cta'), s8 = mk('s8_marca');
  const FIJO = sw.map((v) => v + 0.62);
  const desde = (k, tt) => Math.max(FIJO[k] + 0.1, tt);
  const HECHOS = [s3('parentesis') + 0.3, s4('parentesis') + 0.3];

  // ================================================================ 1) GANCHO · duelo NARRATIVA vs PARENTÉTICA
  const CA = [{ s: 'Pérez (2023)', f: 'T700', id: 'au' }, { s: ' sostiene que la investigación…' }];
  const CB = [{ s: '…permite generar nuevos conocimientos ' }, { s: '(Pérez, 2023)', f: 'T700', id: 'au' }, { s: '.' }];
  const yA = 430, yB = 820;
  function gancho(ctx, t) {
    const tC = s1('cuidado'), tNo = s1('no'), tTod = s1('todas'), tMis = s1('misma'), tSab = s1('sabes'), tCit = s1('cita');
    const tNar = s1('narrativa'), tPar = s1('parentetica');
    const tSale = tNo - 0.2;
    // ---- ¡CUIDADO! (visible desde el fotograma 0)
    if (t < tSale + 0.45) {
      const kOut = sstep((t - tSale) / 0.32);
      ctx.save();
      ctx.globalAlpha *= 1 - kOut;
      ctx.save(); ctx.translate(kOut * 900, 0); cinta(ctx, t, 318, -0.07, { txt: 'CUIDADO' }); ctx.restore();
      ctx.save(); ctx.translate(-kOut * 900, 0); cinta(ctx, t, 1118, 0.05, { txt: 'CITAS APA 7', vel: -110 }); ctx.restore();
      rafaga(ctx, 540, 600, t, tC - 0.02, { r0: 240, r1: 640, n: 18, color: '255,235,200' });
      onda(ctx, 540, 600, t, tC, { r0: 230, r1: 580, color: '255,210,90', ancho: 14 });
      // señal triangular colgada que se balancea
      const bal = Math.sin(t * 5.4 + 0.6) * 0.13 * Math.exp(-t * 0.9) + Math.sin(t * 2.3) * 0.02;
      const esc = (1 + 0.1 * pulso(t, tC, 0.35)) * (1 - 0.6 * eo(kOut));
      ctx.save();
      ctx.translate(540, 330 - kOut * 160);
      ctx.rotate(bal + kOut * 0.5);
      ctx.scale(esc, esc);
      ctx.strokeStyle = 'rgba(230,235,245,0.85)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(0, 70); ctx.lineTo(70, -40); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 70, 9, 0, TAU); ctx.fillStyle = A.gris; ctx.fill();
      sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
      icoAlerta(ctx, 0, 300, 440, A.ambar, A.navyN);
      sinSombra(ctx);
      ctx.restore();
      const kT = 1 + 0.14 * pulso(t, tC, 0.32);
      ctx.save();
      escalarEn(ctx, 540, 900, kT * (1 - 0.4 * eo(kOut)));
      texto(ctx, '¡CUIDADO!', 540, 900, { f: 'M900', size: 142, color: A.blanco, align: 'center', trazo: '#8E0F0B', grosor: 26,
        sombra: ['rgba(40,0,0,0.6)', 30, 10], ls: 2 });
      ctx.restore();
      ctx.restore();
    }
    // ---- la pantalla se parte en dos (duelo)
    const kS = eio(clamp((t - (tSab - 0.12)) / 0.5));
    if (kS > 0) {
      ctx.save();
      ctx.save();
      ctx.translate((1 - kS) * -1250, 0);
      ctx.beginPath(); ctx.moveTo(-80, 300); ctx.lineTo(1160, 300); ctx.lineTo(1160, 650); ctx.lineTo(-80, 770); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, 300, 1080, 770, [[0, '#2464B4'], [1, '#0A2A55']]);
      ctx.globalAlpha *= 0.94; ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate((1 - kS) * 1250, 0);
      ctx.beginPath(); ctx.moveTo(-80, 800); ctx.lineTo(1160, 680); ctx.lineTo(1160, 1150); ctx.lineTo(-80, 1150); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, 700, 1080, 1150, [[0, '#E7BD5C'], [1, '#93691F']]);
      ctx.globalAlpha *= 0.94; ctx.fill();
      ctx.restore();
      // costura luminosa con chispas
      const kL = clamp((kS - 0.6) / 0.4);
      if (kL > 0) {
        ctx.save();
        ctx.globalAlpha *= kL;
        ctx.strokeStyle = 'rgba(255,248,220,0.95)'; ctx.lineWidth = 6;
        ctx.shadowColor = 'rgba(255,230,160,0.9)'; ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.moveTo(-80, 785); ctx.lineTo(1160, 665); ctx.stroke();
        ctx.restore();
        brillitos(ctx, 540, 725, t, tSab + 0.3, { r: 420, n: 12, tam: 16 });
      }
      ctx.restore();
    }
    // ---- las dos citas (arriba llega desde la izquierda, abajo desde la derecha)
    const kA = eo(clamp((t - (tNo - 0.12)) / 0.45)), kB = eo(clamp((t - (tTod - 0.06)) / 0.45));
    const sacA = sacudida(t, tMis, 0.35, 10, 2), sacB = sacudida(t, tMis, 0.35, 10, 5);
    const rA = tarjetaCita(ctx, t, { x: 80, y: yA, w: 920, estado: null, size: 52, k: kA, desde: 'izq', tramos: CA, sacudir: sacA,
      brillo: ventana(t, tNar, tNar + 0.6, 0.01, 0.01) * clamp((t - tNar) / 0.6) });
    const rB = tarjetaCita(ctx, t, { x: 80, y: yB, w: 920, estado: null, size: 52, k: kB, desde: 'der', tramos: CB, sacudir: sacB,
      brillo: ventana(t, tPar, tPar + 0.6, 0.01, 0.01) * clamp((t - tPar) / 0.6) });
    // ---- «≠» que cae entre las dos y gira hasta volverse «VS»
    const kN = resorte(t, tMis - 0.05, Infinity, 3.4, 0.45);
    if (kN > 0.01) {
      const yE = 728;
      const giro = eio(clamp((t - (tCit - 0.2)) / 0.42));
      const vs = giro >= 0.5;
      onda(ctx, 540, yE, t, tMis, { r0: 80, r1: 360, ancho: 14 });
      rafaga(ctx, 540, yE, t, tCit + 0.02, { r0: 120, r1: 520, n: 20, color: '255,232,170' });
      if (vs) rayos(ctx, 540, yE, t, ventana(t, tCit, sw[1] - 0.1, 0.3, 0.3) * 0.6, { n: 14, r: 700 });
      ctx.save();
      ctx.translate(540, yE);
      const esc = kN * (vs ? 1.18 + 0.05 * Math.sin(t * 6) : 1) * (1 + 0.15 * pulso(t, tCit + 0.2, 0.4));
      ctx.scale(esc * Math.max(0.04, Math.abs(Math.cos(giro * Math.PI))), esc);
      sombra(ctx, 'rgba(0,4,16,0.6)', 30, 10);
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU);
      ctx.fillStyle = vs ? lin(ctx, 0, -96, 0, 96, [[0, '#FF4A3D'], [1, A.rojoD]]) : oroGrad(ctx, -96, -96, 96, 96);
      ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 8; ctx.strokeStyle = A.blanco; ctx.stroke();
      if (vs) texto(ctx, 'VS', 0, 6, { f: 'M900', size: 104, color: A.blanco, align: 'center', trazo: A.navyN, grosor: 14, ls: -2 });
      else {
        // «≠» dibujado (Montserrat no trae el signo)
        ctx.fillStyle = A.navyD;
        rr(ctx, -52, -30, 104, 20, 10); ctx.fill();
        rr(ctx, -52, 12, 104, 20, 10); ctx.fill();
        ctx.save(); ctx.rotate(0.5); rr(ctx, -11, -68, 22, 136, 11); ctx.fill(); ctx.restore();
      }
      ctx.restore();
      if (vs) {
        const kR = resorte(t, tCit + 0.1, Infinity, 3, 0.5);
        rayo(ctx, 400, yE - 10, 110 * kR, -0.35, clamp(kR));
        rayo(ctx, 680, yE + 10, 110 * kR, 0.35 + Math.PI, clamp(kR));
      }
    }
    // ---- rótulos de los luchadores
    const kLN = resorte(t, tNar - 0.06, Infinity, 3.2, 0.5), kLP = resorte(t, tPar - 0.06, Infinity, 3.2, 0.5);
    if (kLN > 0.01) {
      onda(ctx, 540, yA - 52, t, tNar, { r0: 60, r1: 380, achata: 0.35, ancho: 12, color: '156,195,255' });
      pildora(ctx, 'NARRATIVA', 540, yA - 46, { k: kLN, bg: A.navyD, fg: A.blanco, borde: A.oroL, size: 58, h: 96, f: 'M900', ls: 4 });
    }
    if (kLP > 0.01 && rB) {
      const yL = rB.y + rB.h + 50;
      onda(ctx, 540, yL, t, tPar, { r0: 60, r1: 380, achata: 0.35, ancho: 12 });
      pildora(ctx, 'PARENTÉTICA', 540, yL, { k: kLP, bg: oroGrad(ctx, 300, yL - 48, 780, yL + 48), fg: A.navyD, borde: A.blanco, size: 58, h: 96, f: 'M900', ls: 4 });
    }
    signo(ctx, '?', 150, 640, t, tSab, { tOut: sw[1] + 0.2, color: A.oroL, tam: 110, rot: -0.2 });
    signo(ctx, '?', 935, 980, t, tSab + 0.25, { tOut: sw[1] + 0.2, color: A.blanco, tam: 92, rot: 0.2 });
    void rA;
  }

  // ================================================================ 2) INTRO · dos fichas que se barajan y suben a la pista
  function intro(ctx, t) {
    const tDos = s2('dos'), tEj = s2('ejemplos'), tSen = s2('sencillos'), tNun = s2('nunca'), tCon = s2('confundirlas');
    const uS = clamp((t - (tCon - 0.04)) / 0.75);
    const mezcla = Math.sin(Math.PI * eio(uS));                  // 0 → 1 → 0: se cruzan y vuelven
    const kUp = eio(clamp((t - (sw[2] - 0.55)) / 0.5));          // suben y se encogen hacia la pista
    const fichas = [
      { n: '1', lbl: 'NARRATIVA', t0: tDos - 0.1, x: 292, xP: 498, oro: false, dy: -1 },
      { n: '2', lbl: 'PARENTÉTICA', t0: tEj - 0.04, x: 788, xP: 582, oro: true, dy: 1 },
    ];
    fichas.forEach((f, i) => {
      const k = resorte(t, f.t0, Infinity, 3, 0.55);
      if (k <= 0.01) return;
      const otro = fichas[1 - i].x;
      let x = lerp(f.x, otro, mezcla), y = 700 + f.dy * 150 * mezcla;
      let esc = 1 + 0.06 * pulso(t, tSen + i * 0.12, 0.4);
      x = lerp(x, f.xP, kUp); y = lerp(y, 268, kUp); esc *= lerp(1, 0.14, kUp);
      ctx.save();
      escalarEn(ctx, x, y, esc);
      fichaNumero(ctx, x, y, { n: f.n, lbl: f.lbl, oro: f.oro, k, rot: (i ? 0.04 : -0.04) * (1 - kUp), alpha: 1 - sstep((kUp - 0.7) / 0.3),
        sub: i ? '(Pérez, 2023)' : 'Pérez (2023)' });
      ctx.restore();
      brillitos(ctx, f.x, 600, t, tSen + i * 0.12, { r: 200, n: 8 });
    });
    selloGoma(ctx, '¡NUNCA MÁS!', 540, 1010, t, tNun - 0.04, { color: A.verde, tam: 46, rot: -0.08, icono: 'visto', tOut: sw[2] - 0.45 });
  }

  // ================================================================ 3) EJEMPLO 1 · cita narrativa
  const Y1 = 556;
  function ejemplo1(ctx, t) {
    const tAp = s3('apellido'), tForma = s3('forma'), tAno = s3('ano'), tPar = s3('parentesis');
    const t0 = desde(2, sw[2] + 0.7);
    const p = clamp((t - (t0 + 0.2)) / 1.0);
    const tramos = seguidas([
      { s: 'Pérez', id: 'ap', f: 'T700', c: A.navyM, hl: '120,175,255', hlK: eo(clamp((t - tAp) / 0.3)), hlA: 0.4 },
      { s: ' (' },
      { s: '2023', id: 'an', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tAno) / 0.3)), hlA: 0.55 },
      { s: ')' },
      { s: ' sostiene que la investigación permite generar nuevos conocimientos.', cursor: p < 1 },
    ], p);
    const r = tarjetaCita(ctx, t, { x: 70, y: Y1, w: 940, estado: 'oro', etiqueta: 'PRIMER EJEMPLO', nota: 'Ejemplo ilustrativo', size: 54,
      k: eo(clamp((t - t0) / 0.45)), desde: 'fondo', tramos, brillo: clamp((t - (tForma - 0.1)) / 0.8) });
    const ap = r.cajas.ap, an = r.cajas.an;
    // el apellido forma parte de la oración · el año entre paréntesis
    const yP1 = Math.max(r.y + r.h + 70, 930), yP2 = yP1 + 108;
    const k1 = resorte(t, tForma - 0.06, Infinity, 3, 0.55), k2 = resorte(t, tPar - 0.06, Infinity, 3, 0.55);
    if (ap && k1 > 0.01) {
      flecha(ctx, ap.cx, ap.y1 + 8, 250, yP1 - 36, eo(clamp((t - tForma) / 0.35)), { color: A.celeste, ancho: 6, curva: 0.2, punta: 20 });
      pildora(ctx, 'EL AUTOR ES PARTE DE LA ORACIÓN', 540, yP1, { k: k1, bg: A.navyD, fg: A.blanco, borde: A.celeste, size: 32, h: 70, f: 'M900' });
    }
    if (an && k2 > 0.01) {
      flecha(ctx, an.cx, an.y1 + 8, 700, yP2 - 36, eo(clamp((t - tPar) / 0.35)), { color: A.oroL, ancho: 6, curva: -0.25, punta: 20 });
      pildora(ctx, 'EL AÑO, ENTRE ( )', 540, yP2, { k: k2, bg: oroGrad(ctx, 300, yP2 - 35, 780, yP2 + 35), fg: A.navyD, size: 34, h: 70, f: 'M900' });
    }
    if (an) brillitos(ctx, an.cx, an.cy, t, tAno + 0.1, { r: 110, n: 8 });
  }

  // ================================================================ 4) EJEMPLO 2 · cita parentética (paréntesis gigantes)
  const Y2 = 590;
  function ejemplo2(ctx, t) {
    const tAp = s4('apellido'), tAno = s4('ano'), tDen = s4('dentro'), tPar = s4('parentesis');
    const t0 = desde(3, sw[3] + 0.7);
    const p = clamp((t - (t0 + 0.2)) / 1.0);
    const tLand = tDen + 0.32;
    const kVuelo = clamp((t - (tDen - 0.2)) / 0.52);
    const tramos = seguidas([
      { s: 'La investigación permite generar nuevos conocimientos ', cursor: p < 1 },
      { s: '(', id: 'pa', f: 'T700', alpha: t >= tLand ? 1 : 0.15 },
      { s: 'Pérez', id: 'ap', f: 'T700', c: A.navyM, hl: '120,175,255', hlK: eo(clamp((t - tAp) / 0.3)), hlA: 0.4 },
      { s: ', ' },
      { s: '2023', id: 'an', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tAno) / 0.3)), hlA: 0.55 },
      { s: ')', id: 'pc', f: 'T700', alpha: t >= tLand ? 1 : 0.15 },
      { s: '.' },
    ], p);
    const r = tarjetaCita(ctx, t, { x: 70, y: Y2, w: 940, estado: 'oro', etiqueta: 'SEGUNDO EJEMPLO', nota: 'Ejemplo ilustrativo', size: 54,
      k: eo(clamp((t - t0) / 0.45)), desde: 'fondo', tramos, sacudir: sacudida(t, tLand, 0.3, 9, 4) });
    const pa = r.cajas.pa, pc = r.cajas.pc;
    if (pa && pc) {
      // caja dorada alrededor de «(Pérez, 2023)» cuando se cierra
      const kC = eo(clamp((t - tLand) / 0.3));
      if (kC > 0) {
        ctx.save();
        ctx.globalAlpha *= kC;
        halo(ctx, (pa.x0 + pc.x1) / 2, pa.cy, 260, '242,201,106', 0.4);
        ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 40;
        ctx.lineWidth = 4; ctx.strokeStyle = A.oro;
        rr(ctx, pa.x0 - 12, Math.min(pa.y0, pc.y0) - 8, pc.x1 - pa.x0 + 24, Math.max(pa.y1, pc.y1) - Math.min(pa.y0, pc.y0) + 16, 14);
        ctx.stroke();
        ctx.restore();
      }
      // los paréntesis gigantes vuelan desde los costados y se encogen hasta su lugar
      if (kVuelo > 0 && kVuelo < 1) {
        const e = eio(kVuelo);
        const tam = lerp(560, 54, e);
        const ax = lerp(-160, pa.cx, e), cxp = lerp(1240, pc.cx, e), yy = lerp(pa.cy - 120, pa.cy, e);
        ctx.save();
        ctx.globalAlpha *= clamp(kVuelo * 4);
        texto(ctx, '(', ax, yy, { f: 'T700', size: tam, color: A.oroL, align: 'center', trazo: A.navyN, grosor: tam * 0.06 });
        texto(ctx, ')', cxp, lerp(pc.cy + 120, pc.cy, e), { f: 'T700', size: tam, color: A.oroL, align: 'center', trazo: A.navyN, grosor: tam * 0.06 });
        ctx.restore();
      }
      if (t >= tLand) {
        onda(ctx, (pa.x0 + pc.x1) / 2, pa.cy, t, tLand, { r0: 60, r1: 320, ancho: 10 });
        brillitos(ctx, (pa.x0 + pc.x1) / 2, pa.cy, t, tLand, { r: 160, n: 10 });
      }
    }
    // rótulos
    const yP1 = Math.max(r.y + r.h + 80, 940), yP2 = yP1 + 112;
    const kA = resorte(t, tAno - 0.06, Infinity, 3, 0.55), kD = resorte(t, tPar - 0.06, Infinity, 3, 0.55);
    if (kA > 0.01) {
      const w1 = pildora(ctx, 'APELLIDO', 0, 0, { k: 0, size: 32, h: 66, f: 'M900' });
      const w2 = pildora(ctx, 'AÑO', 0, 0, { k: 0, size: 32, h: 66, f: 'M900' });
      const x0 = 540 - (w1 + w2 + 90) / 2;
      pildora(ctx, 'APELLIDO', x0, yP1, { k: resorte(t, tAp, Infinity, 3, 0.55), bg: A.navyD, fg: A.blanco, borde: A.celeste, size: 32, h: 66, f: 'M900', align: 'left' });
      texto(ctx, '+', x0 + w1 + 45, yP1 + 2, { f: 'M900', size: 50, color: A.oroL, align: 'center', alpha: clamp(kA) });
      pildora(ctx, 'AÑO', x0 + w1 + 90, yP1, { k: kA, bg: oroGrad(ctx, 500, yP1 - 33, 800, yP1 + 33), fg: A.navyD, size: 32, h: 66, f: 'M900', align: 'left' });
    }
    if (kD > 0.01) {
      pildora(ctx, 'TODO DENTRO DE ( )', 540, yP2, { k: kD, bg: A.verdeP, fg: A.verdeD, borde: A.verde, size: 36, h: 74, f: 'M900',
        icono: (c, x, y, s) => insignia(c, x, y, s * 0.62, 'bien', 1, 1, { borde: null }) });
    }
  }

  // ================================================================ 5) CIERRE · ambas formas son correctas
  const tFuente = s5('fuente');
  function cierre(ctx, t) {
    const tAsi = s5('asi'), tAm = s5('ambas'), tCor = s5('correctas'), tRec = s5('reconozcas');
    const kIn = (d) => eo(clamp((t - (sw[4] + 0.15 + d)) / 0.45));
    const rN = tarjetaCita(ctx, t, { x: 70, y: 476, w: 940, estado: 'bien', etiqueta: 'NARRATIVA', nota: 'Ejemplo ilustrativo', size: 50,
      k: kIn(0), desde: 'fondo', kTrazo: clamp((t - tAm) / 0.3), tramos: [{ s: 'Pérez (2023)', f: 'T700', c: A.verdeD }, { s: ' sostiene que la investigación permite…' }] });
    const rP = tarjetaCita(ctx, t, { x: 70, y: rN.y + rN.h + 40, w: 940, estado: 'bien', etiqueta: 'PARENTÉTICA', nota: 'Ejemplo ilustrativo', size: 50,
      k: kIn(0.18), desde: 'fondo', giro: 0.08, kTrazo: clamp((t - tCor) / 0.3),
      tramos: [{ s: '…generar nuevos conocimientos ' }, { s: '(Pérez, 2023)', f: 'T700', c: A.verdeD }, { s: '.' }] });
    const yA = Math.min(1090, rP.y + rP.h + 68);
    const kA = resorte(t, tAm - 0.06, Infinity, 3, 0.55);
    if (kA > 0.01) {
      onda(ctx, 540, yA, t, tAm, { r0: 80, r1: 420, achata: 0.3, color: '30,200,120', ancho: 12 });
      pildora(ctx, '¡AMBAS SON CORRECTAS!', 540, yA, { k: kA, bg: oroGrad(ctx, 240, yA - 40, 840, yA + 40), fg: A.navyD, size: 40, h: 82, f: 'M900', ls: 1.5 });
    }
    selloGoma(ctx, 'FUENTE RECONOCIDA', 735, rP.y + rP.h - 46, t, tFuente - 0.08, { color: A.verde, tam: 40, rot: -0.1, icono: 'visto' });
    void tAsi; void tRec;
  }

  // ================================================================ 6) INVITACIÓN A COMENTAR (encuesta)
  function comenta(ctx, t) {
    invitaComentar(ctx, t, {
      t0: sw[5] + 0.05, tOut: sw[6] - 0.12, pregunta: '¿Y TÚ CUÁL USAS MÁS?', tPreg: s6('y'),
      opciones: [{ txt: 'NARRATIVA', t: s6('cual') - 0.05, tLlena: s6('narrativa'), pct: 0.54 },
        { txt: 'PARENTÉTICA', t: s6('usas') + 0.05, tLlena: s6('parentetica'), pct: 0.46 }],
    });
  }

  // ================================================================ 7) LLAMADA FINAL
  const { tapS, tapC } = toquesCTA(s7);
  function cta(ctx, t) {
    llamadaFinal(ctx, t, { tSig: s7('siguenos'), tCom: s7('comparte'), tTes: s7('tesis'), tApa: s7('apa'), tapS, tapC });
  }

  // ================================================================ búho narrador
  const { ESQ, BI, PRI, PRC } = EST;
  const director = directorBuho([
    [0, { ...ESQ, capa: 'frente', piso: 1 }, 0],
    // gancho: mira la cita de arriba y la de abajo
    [s1('narrativa') - 0.12, { rot: -0.1 }, 0.25],
    [s1('parentetica') - 0.12, { rot: 0.08 }, 0.25],
    // intro: al centro, bajo las fichas
    [sw[1] - 0.05, { x: 540, y: 1840, w: 440, rot: 0 }, 0.5, { arco: -120 }],
    // → ejemplo 1: se zambulle en la tesis…
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.6, { curva: 'entra', arco: -150 }],
    // …y se asoma por encima de la tarjeta (detrás de ella) con la lupa
    [sw[2] + 1.45, { x: 812, y: Y1 + 300, w: 236, alpha: 1, capa: 'detras', piso: 0 }, 0],
    [sw[2] + 1.47, { y: Y1 + 46 }, 0.34, { curva: 'sale', rebote: 0 }],
    [s3('apellido') - 0.2, { lupa: 1, rot: -0.12 }, 0.3],
    [s3('redaccion') + 0.1, { lupa: 0, rot: 0 }, 0.3],
    // salta por encima de la tarjeta y cae en primer plano («…y el año va entre paréntesis»)
    [s3('y') - 0.32, { ...PRI, capa: 'frente', piso: 1 }, 0.55, { arco: -560, cambio: 0.35 }],
    // → ejemplo 2: pasa junto a la cámara y entra deslizándose desde la izquierda
    [sw[3] - 0.12, { x: 720, y: 2550, w: 1500, rot: 0, alpha: 0, piso: 0 }, 0.42, { curva: 'entra' }],
    [sw[3] + 0.5, { x: -260, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[3] + 0.52, { x: 215, rot: 0 }, 0.5, { curva: 'sale' }],
    // primer plano al centro cuando se cierran los paréntesis
    [s4('dentro') - 0.28, { ...PRC }, 0.42, { arco: -70 }],
    // → cierre: se zambulle y vuelve desde el fondo
    [sw[4] - 0.12, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.5, { curva: 'entra', arco: -120 }],
    [sw[4] + 0.42, { ...BI, x: 230, alpha: 1, piso: 1 }, 0.55, { curva: 'sale' }],
    // invitación a comentar: al centro, más cerca
    [sw[5] - 0.05, { x: 520, y: 1880, w: 520 }, 0.5, { arco: -90 }],
    [s6('narrativa') - 0.1, { rot: -0.08 }, 0.25],
    [s6('parentetica') - 0.1, { rot: 0.08 }, 0.25],
    [sw[6] - 0.25, { rot: 0 }, 0.2],
    ...clavesCTA({ tapS, tapC, tPara: s7('para'), tMarca: sw[7] }),
  ], {
    saltos: [[s1('misma') - 0.05, 60, 0.3], [s2('dos') - 0.05, 50, 0.28], [s5('sencillo') - 0.05, 70, 0.3], [tFuente - 0.02, 80, 0.34],
      [s6('comenta') - 0.05, 60, 0.3]],
    niega: [[s1('no') - 0.02, s1('todas') + 0.35]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'sorprendido'], [s1('no') - 0.06, 'serio'], [s1('misma') - 0.05, 'preocupado'], [s1('sabes') - 0.06, 'curioso'],
      [s1('narrativa') - 0.05, 'pensativo'], [s1('parentetica') - 0.05, 'confundido'],
      [s2('te') - 0.06, 'feliz'], [s2('dos') - 0.05, 'emocionado'], [s2('nunca') - 0.05, 'guino'], [s2('confundirlas') - 0.05, 'riendo'],
      [sw[2] - 0.06, 'emocionado'], [sw[2] + 1.45, 'curioso'], [s3('apellido') - 0.05, 'pensativo'], [s3('y') - 0.32, 'sorprendido'],
      [s3('ano') - 0.05, 'idea'], [s3('parentesis') + 0.2, 'confiado'],
      [sw[3] + 0.48, 'curioso'], [s4('apellido') - 0.05, 'serio'], [s4('dentro') - 0.28, 'sorprendido'], [s4('parentesis') - 0.05, 'idea'],
      [s4('parentesis') + 0.45, 'feliz'],
      [sw[4], 'emocionado'], [s5('sencillo') - 0.05, 'riendo'], [s5('ambas') - 0.05, 'confiado'], [s5('reconozcas') - 0.05, 'serio'],
      [tFuente - 0.05, 'feliz'],
      [sw[5], 'curioso'], [s6('comenta') - 0.05, 'guino'], [s6('narrativa') - 0.05, 'pensativo'], [s6('parentetica') - 0.05, 'emocionado'],
      [sw[6], 'emocionado'], [s7('siguenos') - 0.05, 'guino'], [s7('para') - 0.05, 'feliz'],
      [sw[7], 'birrete'],
    ],
  };

  // ================================================================ mundo, cámara, efectos encima
  const mundo = viajeTesis([[sw[2] - 0.12, 2.6, 0.85], [sw[3] - 0.1, 2.2, 0.7], [sw[4] - 0.08, -2.4, 0.9]], { desde: sw[2], hasta: sw[7] });
  const tLand2 = s4('dentro') + 0.32;
  const camara = camaraSerie({
    punches: [[s1('cuidado'), 0.05, 0.5], [s1('misma'), 0.04, 0.45], [s1('cita'), 0.06, 0.55], [s1('narrativa'), 0.04, 0.45],
      [s1('parentetica'), 0.04, 0.45], [tLand2, 0.035, 0.45], [tFuente, 0.04, 0.5]],
    golpes: [[s1('cuidado'), 12], [s1('misma'), 10], [s1('cita'), 14], [s1('narrativa'), 8], [s1('parentetica'), 8], [tLand2, 7], [tFuente, 6]],
    respira: [[sw[2], sw[3]], [sw[3], sw[4]]],
    deriva: [sw[2], sw[7]],
  });
  function encima(ctx, t) {
    confeti(ctx, t, tFuente - 0.02, { n: 110, d: 3.2, semilla: 13 });
    confeti(ctx, t, s8('grupo') + 0.1, { n: 70, d: 3.2, semilla: 29, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const cues = [
    { ...C(0.0, 'sirena', 0.55), dur: 0.9, duck: [0.18, 0.9] }, C(s1('cuidado') - 0.02, 'boom', 0.7), C(s1('cuidado'), 'pop_big', 0.6),
    C(s1('no') - 0.3, 'whoosh', 0.7), C(s1('no') - 0.1, 'swipe', 0.6, -0.5), C(s1('todas') - 0.05, 'swipe', 0.6, 0.5),
    C(s1('misma') - 0.05, 'impact', 0.75), C(s1('misma'), 'pop', 0.5),
    C(s1('sabes') - 0.15, 'whoosh', 0.7), C(s1('sabes') + 0.1, 'swoosh_up', 0.5), C(s1('cita') - 0.2, 'riser', 0.45),
    C(s1('cita') + 0.02, 'boom', 0.85), C(s1('cita') + 0.04, 'impact', 0.6),
    C(s1('narrativa') - 0.04, 'pop_big', 0.7, -0.2), C(s1('parentetica') - 0.04, 'pop_big', 0.7, 0.2),
    C(sw[1] - 0.12, 'whoosh', 0.7),
    C(s2('dos') - 0.1, 'swoosh_up', 0.55, -0.4), C(s2('ejemplos') - 0.05, 'swoosh_up', 0.55, 0.4), C(s2('sencillos'), 'shimmer', 0.45),
    C(s2('nunca') - 0.04, 'pop', 0.6), C(s2('nunca'), 'success_small', 0.55), C(s2('confundirlas') - 0.04, 'swipe', 0.55),
    C(sw[2] - 0.45, 'whoosh', 0.6),
    // ejemplo 1
    C(sw[2] + 0.02, 'swoosh_up', 0.6), C(sw[2] + 0.72, 'pop', 0.45), C(desde(2, sw[2] + 0.7) + 0.2, 'typing', 0.5),
    C(s3('apellido') - 0.02, 'tap', 0.5), C(s3('forma') - 0.06, 'pop', 0.55, -0.3), C(s3('ano') - 0.02, 'tap', 0.5, 0.3),
    C(s3('parentesis') - 0.06, 'pop', 0.55, 0.3), C(s3('parentesis') + 0.3, 'success_small', 0.55),
    C(sw[3] - 0.15, 'whoosh', 0.7),
    // ejemplo 2
    C(sw[3] + 0.02, 'swoosh_up', 0.6), C(desde(3, sw[3] + 0.7) + 0.2, 'typing', 0.5),
    C(s4('apellido') - 0.02, 'tap', 0.5, -0.3), C(s4('ano') - 0.02, 'tap', 0.5, 0.3), C(s4('dentro') - 0.22, 'whoosh', 0.6),
    C(tLand2 - 0.02, 'snap', 0.6), C(tLand2, 'impact', 0.55), C(s4('parentesis') - 0.06, 'pop', 0.55), C(s4('parentesis') + 0.3, 'success', 0.65),
    C(sw[4] - 0.15, 'whoosh', 0.7),
    // cierre
    C(sw[4] + 0.15, 'paper', 0.6), C(s5('ambas') - 0.02, 'success_small', 0.5, -0.3), C(s5('correctas') - 0.02, 'success_small', 0.5, 0.3),
    C(s5('ambas') - 0.04, 'pop_big', 0.55), C(tFuente - 0.1, 'impact', 0.5), C(tFuente - 0.02, 'confetti', 0.8), C(tFuente, 'success', 0.6),
    // invitación a comentar
    C(sw[5] + 0.02, 'swoosh_up', 0.6), C(sw[5] + 0.1, 'pop_big', 0.6), C(s6('comenta') - 0.05, 'ding', 0.45),
    C(s6('narrativa') - 0.04, 'pop', 0.6, -0.2), C(s6('narrativa') + 0.3, 'ticks', 0.4), C(s6('parentetica') - 0.04, 'pop', 0.6, 0.2),
    C(s6('parentetica') + 0.3, 'ticks', 0.4),
    C(sw[6] - 0.15, 'whoosh', 0.6),
    ...cuesCTA(s7, { tapS, tapC }),
    // búho narrador
    C(sw[2] + 1.47, 'pop', 0.4, 0.45), C(s3('y') - 0.3, 'boing', 0.45, -0.3), C(s3('y') + 0.25, 'step', 0.5, -0.35),
    C(sw[3] + 0.52, 'swipe', 0.45, -0.5), C(s4('dentro') - 0.28, 'swoosh_up', 0.4),
    C(sw[4] + 0.42, 'whoosh', 0.4), C(sw[5] - 0.05, 'swipe', 0.35), C(s1('misma') - 0.05, 'boing', 0.35, -0.5),
    ...cuesMarca(sw[7], s8, 'correctamente'),
  ];

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[1], dibujar: gancho, pasa: 'camara', salida: 0.42 },
      { desde: sw[1], hasta: sw[2], dibujar: intro },
      { desde: sw[2], hasta: sw[3], dibujar: ejemplo1, pasa: 'camara', salida: 0.42 },
      { desde: sw[3], hasta: sw[4], dibujar: ejemplo2, pasa: 'fondo', salida: 0.5 },
      { desde: sw[4], hasta: sw[5], dibujar: cierre, pasa: 'camara', salida: 0.42 },
      { desde: sw[5], hasta: sw[6], dibujar: comenta },
      { desde: sw[6], hasta: sw[7], dibujar: cta },
    ],
    cabeceras: [
      { n: 1, etiqueta: 'EJEMPLO', color: A.oro, titulo: 'CITA *NARRATIVA*', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: sw[3] - 0.1 },
      { n: 2, etiqueta: 'EJEMPLO', color: A.oro, titulo: 'CITA *PARENTÉTICA*', tIn: sw[3] + 0.12, tFijo: FIJO[3], tOut: sw[4] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[2] - 0.15) return { kIn: 0 };
      const act = t < sw[3] ? 0 : t < sw[4] ? 1 : -1;
      return { n: 2, m: 1, kIn: eo(clamp((t - (sw[2] - 0.15)) / 0.35)), activo: act, hechos: HECHOS, alpha: 1 - sstep((t - sw[7]) / 0.3),
        fiesta: s5('correctas') };
    },
    marca: { tIn: sw[7] + 0.02, tLogo: s8('grupo') - 0.05, lemaPals: lema(porId.s8_marca, 1), tWa: s8('correctamente') + 0.2,
      tWeb: s8('correctamente') + 0.55, y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[7]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['narrativa', 'parentética?'], s2_intro: ['dos ejemplos sencillos'], s3_narrativa: ['apellido del autor', 'entre paréntesis.'],
        s4_parentetica: ['dentro de los paréntesis.'], s5_cierre: ['Ambas formas son correctas,'], s6_comenta: ['narrativa', 'parentética.'],
        s7_cta: ['APA 7!'],
      },
      excluir: ['s8_marca'],
    },
    subsAlpha: (t) => Math.min(sstep((t - (s1('no') - 0.25)) / 0.12), 1 - ventana(t, s1('narrativa') - 0.15, sw[1] - 0.1, 0.1, 0.12),
      1 - ventana(t, sw[5] + 0.05, sw[6] - 0.15, 0.12, 0.12),
      // «Ambas formas son correctas»: lo dice la píldora «¡AMBAS SON CORRECTAS!» (sin subtítulo duplicado)
      1 - ventana(t, s5('ambas') - 0.1, s5('siempre') - 0.08, 0.1, 0.1)),
    camara,
    rojo: (t) => 0.85 * (1 - sstep((t - 0.8) / 0.8)),
    destello: (t) => 0.4 * pulso(t, s1('cuidado'), 0.25) + 0.35 * pulso(t, s1('cita'), 0.3),
    encima,
    cues,
    T: { gancho: 0, alto: s1('cuidado'), drop: s1('cita'), intro: sw[1], e1: sw[2], e2: sw[3], cierre: sw[4], comenta: sw[5], cta: sw[6],
      marca: sw[7], fin: s8('correctamente') + 0.6, confeti: tFuente, logo: s8('grupo'), tono: 2, lead: 11 },
  });
}
