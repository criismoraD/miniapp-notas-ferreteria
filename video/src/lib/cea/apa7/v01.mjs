// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 1: «5 errores que cometes al citar con APA 7» (≈60 s, 9:16).
// Todo va sincronizado con las marcas de la voz del búho (timeline.json). Se cuenta como una historia: la tesis del gancho
// tiene 5 subrayados rojos; la cámara se sumerge en ella (hojas de la tesis en 3D que pasan junto a la cámara, saltos con
// estelas de luz, tarjetas que llegan desde el punto de fuga) y cada error es un capítulo que el búho narrador recorre
// moviéndose por la pantalla (cambia de lugar, de tamaño y de capa); al final salimos de la tesis y queda corregida.
// Escenas:
//  1) Gancho: señal «ALTO» con cintas de precaución y velo rojo desde el fotograma 0 («¡TESISTA!»); el documento de
//     tesis se llena de subrayados rojos (1…5) y cae un «5» gigante: ERRORES AL CITAR CON APA 7.
//  2) Intro: la pista de 5 errores se llena hasta el final; el 5.º tiene candado (se abrirá en el error 5); tarjeta
//     «ERROR 5 · AL FINAL DEL VIDEO» y fuentes (libro, artículo, web) marcadas con ✗.
//  3–7) Cada error: cabecera «ERROR n» que entra grande y se acomoda; tarjeta INCORRECTO (roja) y CORRECTO (verde) que
//     llegan desde el fondo, con la corrección escrita en vivo (cursor) y resaltada en dorado; sellos, avatares de
//     autores, localizadores alternativos, páginas «Tu tesis» / «Referencias» y partes de la referencia. El búho:
//     (1) se zambulle en la tesis, se asoma por encima de la tarjeta con su lupa y salta a primer plano; (2) pasa junto
//     a la cámara, entra deslizándose y se acerca en primer plano; (3) cae desde arriba, la tarjeta le cae encima y
//     vuela sobre los apellidos de sobra tachándolos; (4) llega desde el fondo y revisa la lista de referencias con la
//     lupa; (5) sube en primer plano y un hilo dorado une la cita con su referencia.
//  8) Cierre: salimos de la tesis (la cámara retrocede): vuelve el documento del gancho y cada subrayado se corrige con
//     un visto («SIN ERRORES», confeti); el búho pulsa SÍGUENOS (se vuelve SIGUIENDO) y COMPARTE con corazones; chips
//     TESIS y NORMAS APA 7.
//  9) Marca: tarjeta blanca con el logo oficial, lema con la voz, WhatsApp y web.
// Los autores, años y títulos son ejemplos ilustrativos (lo dice la franja de cada tarjeta).
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, sstep, ventana, resorte, pulso, sacudida, insignia,
  trazoVisto, icoLibro, icoDoc, icoWeb, icoReloj, icoAlerta, icoCandado, icoCompartir, icoMas, lupa, bombilla, flecha, mano,
  toque, halo, escalarEn, oroGrad } from './base.mjs';
import { onda, rafaga, brillitos, rayos, confeti } from './fondo.mjs';
import { tarjetaCita, pagina, ventanaDoc, selloGoma, maquetar } from './documento.mjs';
import { pildora, botonCTA, corazones, octagono, cinta, numeroGigante, avatar } from './piezas.mjs';
import { signo } from './personajes.mjs';
import { camaraViaje, mundoHojas, lineasWarp, directorBuho, haciaFondo, hiloDorado } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';

export const SALIDA = 'group-cea_apa7-01_5-errores-al-citar_60s_9x16.mp4';
const punch = (t, t0, a = 0.06, d = 0.55) => {
  if (t < t0 || t > t0 + d) return 1;
  const u = (t - t0) / d;
  return 1 + a * (u < 0.12 ? sstep(u / 0.12) : (1 - (u - 0.12) / 0.88) ** 2);
};
/** Bandera a cuadros (meta). */
function bandera(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x - s * 0.42, y - s * 0.52);
  ctx.fillStyle = A.navyD;
  ctx.fillRect(0, 0, s * 0.1, s * 1.08);
  const cw = s * 0.2, ch = s * 0.19;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#FFFFFF' : A.navyD;
    ctx.fillRect(s * 0.1 + i * cw, j * ch, cw, ch);
  }
  ctx.restore();
}
const iconoTexto = (s, f = 'T700') => (ctx, x, y, sz, col = A.navy) => texto(ctx, s, x, y + 1, { f, size: sz * 1.05, color: col, align: 'center' });

export function buildStoryboard(tl) {
  const S = tl.segments;
  const END = tl.duration;
  const porId = Object.fromEntries(S.map((s) => [s.id, s]));
  const mk = (id) => (k) => {
    const v = porId[id]?.marks?.[k];
    if (v == null) throw new Error(`Falta la marca ${id}.${k}`);
    return v;
  };
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_error1'), s4 = mk('s4_error2'), s5 = mk('s5_error3');
  const s6 = mk('s6_error4'), s7 = mk('s7_error5'), s8 = mk('s8_cierre'), s9 = mk('s9_marca');
  // cambios de escena: un poco antes de cada frase (nunca antes de que termine la anterior)
  // en los errores el cambio ocurre en la pausa, para que el título grande «ERROR n» se lea antes de la frase
  const FRAC = { s3_error1: 0.3, s4_error2: 0.3, s5_error3: 0.45, s6_error4: 0.3, s7_error5: 0.5 };
  const sw = [0];
  for (let k = 1; k < S.length; k++) {
    const a = S[k - 1].speechEnd, b = S[k].speechStart;
    sw.push(FRAC[S[k].id] != null ? a + FRAC[S[k].id] * (b - a) : Math.max(a + 0.05, b - 0.25));
  }
  sw.push(END);
  const FIJO = sw.map((v) => v + 0.62);                     // la cabecera del error ya está arriba
  const desde = (k, tt) => Math.max(FIJO[k] + 0.1, tt);     // el contenido entra después de la cabecera
  // momentos en que cada error queda resuelto (el chip de arriba se pone verde)
  const HECHOS = [s3('pagina') + 0.5, s4('citar') + 0.35, s5('al') + 0.3, s6('lector') + 0.72, s7('localizarla') + 0.2];

  // ================================================================ 1) GANCHO
  function gancho(ctx, t) {
    const tA = s1('alto'), tT = s1('tesista'), tSi = s1('si'), tPod = s1('podrias'), t5 = s1('cinco'), tErr = s1('errores');
    const tAl = s1('al'), tApa = s1('apa'), tY = s1('y'), tFin = sw[1];
    const tSale = tSi - 0.2;
    // ---- alerta (visible desde el fotograma 0)
    if (t < tSale + 0.45) {
      const kOut = sstep((t - tSale) / 0.32);
      ctx.save();
      ctx.globalAlpha *= 1 - kOut;
      ctx.save(); ctx.translate(kOut * 900, 0); cinta(ctx, t, 318, -0.07, { txt: 'ATENCIÓN' }); ctx.restore();
      ctx.save(); ctx.translate(-kOut * 900, 0); cinta(ctx, t, 1118, 0.05, { txt: 'ERRORES APA 7', vel: -110 }); ctx.restore();
      rafaga(ctx, 540, 590, t, tA - 0.02, { r0: 240, r1: 620, n: 18, color: '255,235,200' });
      onda(ctx, 540, 590, t, tA, { r0: 230, r1: 560, color: '255,255,255', ancho: 14 });
      onda(ctx, 540, 590, t, tT, { r0: 230, r1: 520, color: '255,210,120', ancho: 10 });
      const esc = (1 + 0.1 * pulso(t, tA, 0.35) + 0.07 * pulso(t, tT, 0.3)) * (1 - 0.7 * eo(kOut));
      octagono(ctx, 540, 590 - kOut * 120, 235, { k: esc, rot: kOut * 0.6 + Math.sin(t * 3) * 0.015, txt: 'ALTO' });
      const kT = 1 + 0.14 * pulso(t, tT, 0.32);
      ctx.save();
      escalarEn(ctx, 540, 930, kT);
      texto(ctx, '¡TESISTA!', 540, 930, { f: 'M900', size: 138, color: A.blanco, align: 'center', trazo: '#8E0F0B', grosor: 26,
        sombra: ['rgba(40,0,0,0.6)', 30, 10], ls: 2 });
      ctx.restore();
      ctx.restore();
    }
    // ---- documento de la tesis con los 5 errores subrayados
    const kDoc = resorte(t, tSale + 0.08, Infinity, 2.3, 0.72);
    if (kDoc > 0.01) {
      const atras = eo(clamp((t - (t5 - 0.06)) / 0.32));
      ctx.save();
      ctx.globalAlpha *= clamp(kDoc * 1.4) * (1 - 0.68 * atras);
      escalarEn(ctx, 540, 720, lerp(0.82, 1, eo(clamp(kDoc))) * (1 - 0.1 * atras));
      ctx.translate(0, (1 - eo(clamp(kDoc))) * 220);
      ventanaDoc(ctx, t, { x: 70, y: 318, w: 940, h: 800, archivo: 'Tesis_final_v7.docx' });
      const tE = (i) => tPod + i * 0.27;
      const ondaE = (i) => (t >= tE(i) ? { onda: '224,49,43', ondaA: clamp((t - tE(i)) / 0.14) } : {});
      const visRef = clamp((t - (tSale + 0.35)) / 1.2);
      const filas = [
        { i: 0, size: 27, tramos: [{ s: '“Es un proceso sistemático” ' }, { s: '(Pérez, 2023)', id: 'e0', ...ondaE(0) }, { s: '.' }] },
        { i: 2, size: 27, tramos: [{ s: 'El aprendizaje mejora con la participación activa.', id: 'e1', ...ondaE(1) }] },
        { i: 4, size: 27, tramos: [{ s: 'Diversos autores ' }, { s: '(Pérez, López, García y Torres, 2023)', id: 'e2', ...ondaE(2) }, { s: '.' }] },
        { i: 6, size: 27, tramos: [{ s: 'Según ' }, { s: 'Rojas (2021)', id: 'e3', ...ondaE(3) }, { s: ', la tesis exige rigor.' }] },
        { i: 8, size: 27, tramos: [{ s: 'Referencias: ', f: 'T700' }, { s: '(Pérez, 2023).', id: 'e4', vis: visRef, cursor: t < tPod, ...ondaE(4) }] },
      ];
      const pg = pagina(ctx, t, { x: 104, y: 478, w: 872, h: 610, titulo: 'Capítulo II · Marco teórico', tamTitulo: 30, paso: 52, renglones: 11,
        yTexto: 118, filas, margen: 64 });
      for (let i = 0; i < 5; i++) {
        const c = pg.cajas['e' + i];
        if (!c || t < tE(i)) continue;
        const k = resorte(t, tE(i), Infinity, 3.4, 0.45);
        ctx.save();
        escalarEn(ctx, 136, c.cy, k);
        ctx.beginPath(); ctx.arc(136, c.cy, 19, 0, TAU);
        ctx.fillStyle = A.rojo; ctx.fill();
        texto(ctx, String(i + 1), 136, c.cy + 1, { f: 'M900', size: 22, color: A.blanco, align: 'center' });
        ctx.restore();
        halo(ctx, c.cx, c.cy, 120, '224,49,43', 0.25 * pulso(t, tE(i), 0.5));
      }
      ctx.restore();
    }
    // ---- «5» gigante: ERRORES AL CITAR CON APA 7
    const k5 = resorte(t, t5 - 0.04, Infinity, 3.4, 0.42);
    if (k5 > 0.01) {
      rayos(ctx, 540, 600, t, ventana(t, t5, tFin - 0.05, 0.3, 0.3) * 0.95, { n: 16, r: 900 });
      onda(ctx, 540, 600, t, t5, { r0: 120, r1: 560, ancho: 18 });
      rafaga(ctx, 540, 600, t, t5, { r0: 200, r1: 600, n: 20 });
      const wob = t > tY ? Math.sin((t - tY) * 4.5) * 0.05 : 0;
      numeroGigante(ctx, '5', 540, 600, 460, { k: k5, rot: -0.05 + wob });
    }
    const kE = resorte(t, tErr - 0.04, Infinity, 3.2, 0.5);
    if (kE > 0.01) {
      ctx.save();
      escalarEn(ctx, 540, 880, kE);
      texto(ctx, 'ERRORES', 540, 880, { f: 'M900', size: 122, color: A.blanco, align: 'center', trazo: A.navyN, grosor: 22, ls: 3,
        sombra: ['rgba(0,4,16,0.6)', 24, 8] });
      ctx.restore();
    }
    const kAl = eo(clamp((t - tAl + 0.06) / 0.25));
    texto(ctx, 'AL CITAR CON', 540, 985, { f: 'M800', size: 50, color: A.blanco, align: 'center', ls: 5, alpha: kAl, trazo: A.navyN, grosor: 10 });
    const kApa = resorte(t, tApa - 0.04, Infinity, 3.2, 0.48);
    if (kApa > 0.01) {
      onda(ctx, 540, 1090, t, tApa, { r0: 60, r1: 300, achata: 0.45, ancho: 10 });
      pildora(ctx, 'APA 7', 540, 1090, { k: kApa, bg: oroGrad(ctx, 380, 1030, 700, 1150), fg: A.navyD, size: 84, h: 124, f: 'M900', ls: 4 });
    }
    // «?» al «ni siquiera te has dado cuenta»
    signo(ctx, '?', 168, 540, t, s1('quizas'), { tOut: tFin + 0.3, color: A.oroL, tam: 120, rot: -0.22 });
    signo(ctx, '?', 912, 450, t, s1('ni'), { tOut: tFin + 0.3, color: A.blanco, tam: 96, rot: 0.2 });
    signo(ctx, '?', 930, 780, t, s1('te'), { tOut: tFin + 0.3, color: A.oroL, tam: 84, rot: 0.1 });
  }

  // ================================================================ 2) INTRO (la pista grande la dibuja la plantilla)
  function intro(ctx, t) {
    const tQ5 = s2('quinto'), tE = s2('error'), tP = s2('presentes'), tI = s2('incorrectamente'), tInf = s2('informacion');
    const kF = resorte(t, s2('hasta') - 0.05, tQ5 - 0.4, 3, 0.55);
    if (kF > 0.01) {
      pildora(ctx, '¡HASTA EL FINAL!', 540, 840, { k: kF, bg: oroGrad(ctx, 300, 800, 780, 880), fg: A.navyD, size: 42, h: 86, f: 'M900', ls: 2,
        icono: bandera });
    }
    const kM = resorte(t, tQ5 - 0.06, Infinity, 2.6, 0.58);
    if (kM > 0.01) {
      const [dx, dy] = sacudida(t, tE, 0.45, 12, 2);
      ctx.save();
      ctx.translate(dx, dy);
      escalarEn(ctx, 540, 745, kM);
      halo(ctx, 540, 745, 420, '242,201,106', 0.35);
      sombra(ctx, 'rgba(0,4,16,0.6)', 40, 14);
      rr(ctx, 230, 630, 620, 230, 36);
      ctx.fillStyle = lin(ctx, 0, 630, 0, 860, [[0, '#123E78'], [1, A.navyD]]); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = oroGrad(ctx, 230, 630, 850, 860); ctx.stroke();
      ctx.save();
      const sac = t > tE && t < tE + 0.5 ? Math.sin((t - tE) * 48) * 0.2 * (1 - (t - tE) / 0.5) : 0;
      ctx.translate(345, 745); ctx.rotate(sac);
      icoCandado(ctx, 0, 0, 150, A.oroL, 0);
      ctx.restore();
      texto(ctx, 'ERROR 5', 445, 712, { f: 'M900', size: 74, color: A.blanco, ls: 3 });
      texto(ctx, 'AL FINAL DEL VIDEO', 448, 790, { f: 'M800', size: 30, color: A.oroL, ls: 3 });
      ctx.restore();
    }
    const fuentes = [['LIBRO', icoLibro], ['ARTÍCULO', icoDoc], ['WEB', icoWeb]];
    fuentes.forEach(([lbl, ico], i) => {
      const k = resorte(t, tP + i * 0.1, Infinity, 2.8, 0.55);
      if (k <= 0.01) return;
      const cx = 230 + i * 310, cy = 1010;
      const [dx, dy] = sacudida(t, tInf, 0.5, 10, i + 1);
      ctx.save();
      ctx.translate(dx, dy);
      escalarEn(ctx, cx, cy, k);
      ctx.translate(cx, cy); ctx.rotate((i - 1) * 0.06); ctx.translate(-cx, -cy);
      sombra(ctx, 'rgba(0,4,16,0.5)', 24, 10);
      rr(ctx, cx - 128, cy - 98, 256, 196, 28);
      ctx.fillStyle = A.papel; ctx.fill();
      sinSombra(ctx);
      ico(ctx, cx, cy - 26, 92, A.navy);
      texto(ctx, lbl, cx, cy + 62, { f: 'M900', size: 30, color: A.navy, align: 'center', ls: 2 });
      const tX = tI + 0.08 + i * 0.3;
      insignia(ctx, cx + 104, cy - 82, 36, 'mal', resorte(t, tX, Infinity, 3.4, 0.45), clamp((t - tX) / 0.25));
      ctx.restore();
    });
  }

  // ================================================================ 3) ERROR 1 · la página en la cita textual
  const Q = '“La investigación es un proceso sistemático”';
  function error1(ctx, t) {
    const tLit = s3('literalmente'), tAu = s3('autor'), tDeb = s3('debes'), tPag = s3('pagina'), tLoc = s3('localizador'), tAlt = s3('alternativo');
    const t0 = desde(2, tLit - 0.2), tC = tPag - 0.14;
    const oI = { x: 70, w: 940, estado: 'mal', nota: 'Ejemplo ilustrativo', size: 44, extraB: 40,
      tramos: [
        { s: Q, id: 'q', hl: '120,175,255', hlK: eo(clamp((t - tLit) / 0.7)), hlA: 0.24 },
        { s: ' (' },
        { s: 'Pérez, 2023', id: 'ay', hl: '242,201,106', hlK: eo(clamp((t - tAu) / 0.3)), hlA: 0.35 },
        { s: '?', id: 'hueco', padX: 24, vis: t >= tDeb ? 1 : 0, caja: { color: A.rojo }, c: A.rojo, f: 'M900' },
        { s: ').' },
      ] };
    // entra centrada y sube cuando llega la tarjeta CORRECTO
    const hI = tarjetaCita(ctx, t, { ...oI, y: 0, k: 0 }).h;
    const yI = lerp(800 - hI / 2, 478, eio(clamp((t - (tC - 0.42)) / 0.45)));
    const rI = tarjetaCita(ctx, t, { ...oI, y: yI, k: eo(clamp((t - t0) / 0.45)), desde: 'fondo', kTrazo: clamp((t - t0 - 0.2) / 0.3),
      sacudir: sacudida(t, tDeb + 0.12, 0.3, 8, 3) });
    selloGoma(ctx, 'FALTA LA PÁGINA', 760, rI.y + rI.h - 36, t, tDeb + 0.12, { tam: 30, rot: -0.06, icono: 'cruz' });
    const yC = 478 + hI + 30;
    const kC = eo(clamp((t - tC) / 0.42));
    const rC = tarjetaCita(ctx, t, { x: 70, y: yC, w: 940, estado: 'bien', nota: 'Ejemplo ilustrativo', k: kC, desde: 'fondo', giro: 0.08, size: 44,
      kTrazo: clamp((t - tPag) / 0.3),
      tramos: [
        { s: Q + ' (Pérez, 2023' },
        { s: ', p. 25', id: 'pag', vis: clamp((t - tPag - 0.04) / 0.36), cursor: t < tPag + 0.95, c: A.verdeD, f: 'T700', hl: '242,201,106',
          hlK: eo(clamp((t - tPag - 0.45) / 0.3)), hlA: 0.45 },
        { s: ').' },
      ] });
    if (rC.cajas.pag) brillitos(ctx, rC.cajas.pag.cx, rC.cajas.pag.cy, t, tPag + 0.42, { r: 120, n: 9 });
    // mano que toca la casilla vacía
    const h = rI.cajas.hueco;
    if (h) {
      const tTap = tPag - 0.1;
      const kM = ventana(t, tDeb + 0.32, tPag + 0.3, 0.28, 0.3);
      const llega = eo(clamp((t - (tDeb + 0.32)) / 0.35));
      mano(ctx, lerp(h.cx + 260, h.cx + 4, llega), lerp(h.cy + 330, h.cy + 10, llega), { alpha: kM, s: 0.8, press: pulso(t, tTap, 0.25) });
      toque(ctx, h.cx, h.cy, t, tTap, { color: '242,201,106' });
    }
    // localizadores alternativos (fuentes sin páginas)
    const yL = Math.min(1092, rC.y + rC.h + 60);
    const piezas = [
      { txt: 'SIN PÁGINAS:', t0: tLoc - 0.05, o: { bg: oroGrad(ctx, 0, yL - 30, 400, yL + 30), fg: A.navyD, f: 'M900', size: 28 } },
      { txt: 'párr. 4', t0: tAlt - 0.05, o: { bg: A.blanco, fg: A.navy, icono: iconoTexto('¶'), icoBg: A.grisP, size: 30, f: 'M800' } },
      { txt: '00:12:35', t0: tAlt + 0.25, o: { bg: A.blanco, fg: A.navy, icono: (c, x, y, s) => icoReloj(c, x, y, s, A.navy), icoBg: A.grisP, size: 30, f: 'M800' } },
    ];
    const ws = piezas.map((p) => pildora(ctx, p.txt, 0, 0, { ...p.o, k: 0 }));
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + 18 * (ws.length - 1)) / 2;
    piezas.forEach((p, i) => {
      pildora(ctx, p.txt, x, yL, { ...p.o, k: resorte(t, p.t0, Infinity, 3, 0.55), align: 'left', h: 60 });
      x += ws[i] + 18;
    });
  }

  // ================================================================ 4) ERROR 2 · parafrasear sin reconocer al autor
  function error2(ctx, t) {
    const tEsc = s4('escribas'), tPal = s4('palabras'), tTam = s4('tambien'), tCit = s4('citar');
    const t0 = desde(3, tEsc - 0.12), tC = tTam - 0.14;
    const oI = { x: 70, w: 940, estado: 'mal', size: 38, lh: 1.32, extraB: 44,
      tramos: [{ s: 'Escribir una idea tomada de otro investigador ', f: 'M700', c: A.tinta }, { s: 'sin mencionar su fuente.', f: 'M800', c: A.rojo, id: 'sin', onda: '224,49,43' }] };
    const hI = tarjetaCita(ctx, t, { ...oI, y: 0, k: 0 }).h;
    const yI = lerp(800 - hI / 2, 478, eio(clamp((t - (tC - 0.42)) / 0.45)));
    const rI = tarjetaCita(ctx, t, { ...oI, y: yI, k: eo(clamp((t - t0) / 0.42)), desde: 'fondo', kTrazo: clamp((t - t0 - 0.15) / 0.3),
      sacudir: sacudida(t, tPal - 0.05, 0.3, 8, 4) });
    selloGoma(ctx, 'SIN FUENTE', 790, rI.y + rI.h - 38, t, tPal - 0.05, { tam: 32, rot: -0.06, icono: 'cruz' });
    const yC = 478 + hI + 30;
    const kC = eo(clamp((t - tC) / 0.42));
    const rC = tarjetaCita(ctx, t, { x: 70, y: yC, w: 940, estado: 'bien', nota: 'Ejemplo ilustrativo', k: kC, desde: 'fondo', giro: 0.08, size: 44,
      kTrazo: clamp((t - tTam) / 0.3),
      tramos: [
        { s: 'La investigación permite generar nuevos conocimientos ' },
        { s: '(Pérez, 2023)', id: 'cit', vis: clamp((t - tCit + 0.1) / 0.36), cursor: t < tCit + 0.8, c: A.verdeD, f: 'T700', hl: '242,201,106',
          hlK: eo(clamp((t - tCit - 0.3) / 0.3)), hlA: 0.45 },
        { s: '.' },
      ] });
    if (rC.cajas.cit) brillitos(ctx, rC.cajas.cit.cx, rC.cajas.cit.cy, t, tCit + 0.3, { r: 130, n: 9 });
    // la idea (bombilla) y su autor: la bombilla «vuelve» con su dueño en la versión correcta
    const kB = resorte(t, tTam + 0.1, Infinity, 2.6, 0.55);
    if (kB > 0.01 && rC.cajas.cit) {
      const yB = Math.min(1080, rC.y + rC.h + 70);
      avatar(ctx, 420, yB, 40, { k: kB, color: A.azul });
      flecha(ctx, 470, yB, 600, yB, eo(clamp((t - tTam - 0.25) / 0.35)), { color: A.oroL, ancho: 7, punta: 22 });
      bombilla(ctx, 660, yB + 4, 70, { k: kB, luz: 0.8 });
      texto(ctx, 'idea con autor', 720, yB + 4, { f: 'M800', size: 28, color: A.oroL, alpha: kB });
    }
  }

  // ================================================================ 5) ERROR 3 · et al.
  function error3(ctx, t) {
    const tTres = s5('tres'), tO = s5('o'), tMas = s5('mas'), tAut = s5('autores'), tApa = s5('apa'), tUt = s5('utiliza');
    const tPri = s5('primer'), tSeg = s5('seguido'), tEt = s5('et'), tAl = s5('al'), tPrim = s5('primera'), tSal = s5('salvo');
    const autores = [['Pérez', A.azul, '#E0AC84', '#2B1B12'], ['López', '#8C2F4B', '#C68B66', '#151012'], ['García', '#2E7D7A', '#EBC0A1', '#6B4A2E'],
      ['Torres', '#C9973F', '#93623F', '#1A1214']];
    const tPop = [tTres, tO, tMas, tAut];
    const kCol = eio(clamp((t - tEt) / 0.5));
    const yA = 560;
    for (let i = autores.length - 1; i >= 0; i--) {
      const [nom, col, piel, pelo] = autores[i];
      const k = resorte(t, tPop[i] - 0.06, Infinity, 3, 0.5);
      const x0 = 228 + i * 208;
      const x = i === 0 ? lerp(x0, 300, kCol) : lerp(x0, 300 + 30 * i, kCol);
      const dimO = i > 0 ? Math.max(0.55 * ventana(t, tPri, tEt, 0.2, 0.2), kCol * 0.5) : 0;
      avatar(ctx, x, yA, 50 * (i > 0 ? lerp(1, 0.82, kCol) : 1), { k, color: col, piel, pelo, nombre: i === 0 || kCol < 0.4 ? nom : null,
        dim: dimO, brillo: i === 0 ? ventana(t, tPri, Infinity, 0.25) : 0 });
    }
    const kN = resorte(t, tAut + 0.05, Infinity, 3, 0.5) * (1 - kCol);
    if (kN > 0.01) pildora(ctx, '4 autores', 540, yA - 84, { k: kN, bg: A.rojo, fg: A.blanco, size: 26, h: 46, f: 'M900' });
    const kEt = resorte(t, tAl - 0.05, Infinity, 3, 0.5);
    if (kEt > 0.01) {
      pildora(ctx, 'et al. = «y otros»', 470, yA, { k: kEt, bg: oroGrad(ctx, 470, yA - 30, 900, yA + 30), fg: A.navyD, size: 34, h: 70, f: 'M900', align: 'left' });
    }
    const yI = 680;
    const kI = eo(clamp((t - (tApa - 0.15)) / 0.42));
    const rI = tarjetaCita(ctx, t, { x: 70, y: yI, w: 940, estado: 'mal', nota: 'Ejemplo ilustrativo', k: kI, desde: 'fondo', size: 44, kTrazo: clamp((t - tApa) / 0.3),
      tramos: [
        { s: '(' },
        { s: 'Pérez', id: 'p1', hl: '242,201,106', hlK: eo(clamp((t - tPri) / 0.3)), hlA: 0.45 },
        { s: ', ' },
        { s: 'López, García y Torres', id: 'otros', ...(t > tUt ? { onda: '224,49,43', ondaA: clamp((t - tUt) / 0.2) } : {}), tachar: eo(clamp((t - tSeg) / 0.35)) },
        { s: ', 2023).' },
      ] });
    // (los apellidos de sobra los tacha el búho volando sobre ellos: ver el director del búho)
    const yC = rI.y + rI.h + 30;
    const kC = eo(clamp((t - (tEt - 0.25)) / 0.42));
    const rC = tarjetaCita(ctx, t, { x: 70, y: yC, w: 940, estado: 'bien', nota: 'Ejemplo ilustrativo', k: kC, desde: 'fondo', giro: 0.08, size: 44, kTrazo: clamp((t - tEt) / 0.3),
      tramos: [
        { s: '(Pérez ' },
        { s: 'et al.', id: 'etal', vis: clamp((t - tEt) / 0.3), cursor: t < tEt + 0.95, c: A.verdeD, f: 'T700', hl: '242,201,106',
          hlK: eo(clamp((t - tAl - 0.12) / 0.3)), hlA: 0.45 },
        { s: ', 2023).' },
      ] });
    if (rC.cajas.etal) brillitos(ctx, rC.cajas.etal.cx, rC.cajas.etal.cy, t, tAl + 0.15, { r: 120, n: 9 });
    const yCh = Math.min(1098, rC.y + rC.h + 50);
    pildora(ctx, 'Desde la 1.ª cita', 292, yCh, { k: resorte(t, tPrim - 0.06, Infinity, 3, 0.55), bg: A.verdeP, fg: A.verdeD, size: 30, h: 60,
      icono: (c, x, y, s) => insignia(c, x, y, s * 0.62, 'bien', 1, 1, { borde: null }) });
    pildora(ctx, 'Salvo ambigüedad', 790, yCh, { k: resorte(t, tSal - 0.06, Infinity, 3, 0.55), bg: '#FFF1D6', fg: '#8A5300', size: 30, h: 60,
      icono: (c, x, y, s) => icoAlerta(c, x, y, s * 1.05) });
  }

  // ================================================================ 6) ERROR 4 · la fuente que falta en referencias
  const size4 = 33;
  const malTr4 = [{ s: 'Citar a ', f: 'M700' }, { s: 'Pérez (2023)', f: 'M800', c: A.rojo }, { s: ' en tu tesis, pero no incluir su obra en las referencias.', f: 'M700' }];
  const bienTr4 = [{ s: 'Comprobar que las obras citadas aparezcan en la ', f: 'M700' }, { s: 'lista de referencias', f: 'M800', c: A.verdeD },
    { s: ', salvo las excepciones previstas por APA.', f: 'M700' }];
  const alto4 = (tr) => maquetar(tr, { size: size4, lh: 1.3, maxW: 940 - 68 }).alto;
  const minH4 = 62 + 34 * 0.85 + Math.max(alto4(malTr4), alto4(bienTr4)) + 34 * 0.75;
  const yP4 = 478 + minH4 + 30;                              // las páginas «Tu tesis» / «Referencias»
  const filaR4 = (i) => yP4 + 112 + i * 58;                  // renglones de «Referencias»
  function error4(ctx, t) {
    const tNo = s6('no'), tBas = s6('basta'), tCit = s6('citar'), tTam = s6('tambien'), tQue = s6('que'), tLec = s6('lector'), tFue = s6('fuente');
    const size = size4, malTr = malTr4, bienTr = bienTr4, minH = minH4;
    const t0 = desde(5, tNo - 0.12);
    const kF = eo(clamp((t - t0) / 0.42));
    const kG = clamp((t - (s6('permitir') + 0.1)) / 0.42);     // gira a CORRECTO mientras la lupa revisa la lista
    const verso = kG >= 0.5;
    ctx.save();
    const cyF = 478 + minH / 2;
    ctx.translate(0, cyF); ctx.scale(1, Math.max(0.03, Math.abs(Math.cos(kG * Math.PI)))); ctx.translate(0, -cyF);
    tarjetaCita(ctx, t, { x: 70, y: 478, w: 940, estado: verso ? 'bien' : 'mal', nota: 'Ejemplo ilustrativo', k: kF, desde: 'fondo', size, lh: 1.3, minH,
      tramos: verso ? bienTr : malTr, kTrazo: verso ? clamp((kG - 0.5) * 3) : clamp((t - t0 - 0.15) / 0.3) });
    ctx.restore();
    if (kG > 0.2 && kG < 1) halo(ctx, 540, cyF, 520, '120,230,170', 0.4 * Math.sin(kG * Math.PI));
    // páginas «Tu tesis» y «Referencias»
    const yP = 478 + minH + 30, hP = 1128 - yP;
    const kP = eo(clamp((t - Math.max(t0 + 0.12, tBas - 0.12)) / 0.45));
    const tLand = tLec + 0.52;
    const pl = pagina(ctx, t, { x: 70, y: yP, w: 410, h: hP, titulo: 'Tu tesis', tamTitulo: 28, paso: 46, k: kP, margen: 30, renglones: 7, yTexto: 104,
      filas: [{ i: 2, size: 27, tramos: [{ s: 'Como señala ' }, { s: 'Pérez (2023)', id: 'cita', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tCit) / 0.3)), hlA: 0.5 }, { s: ',' }] }] });
    const filasR = [
      { i: 0, size: 23, tramos: [{ s: 'García, M. (2021). ' }, { s: 'Título del libro.', f: 'T400i' }] },
      { i: 1, size: 23, tramos: [{ s: 'López, A. (2022). ' }, { s: 'Título del libro.', f: 'T400i' }] },
      { i: 3, size: 23, tramos: [{ s: 'Torres, R. (2020). ' }, { s: 'Título del libro.', f: 'T400i' }] },
    ];
    if (t >= tLand) filasR.push({ i: 2, size: 23, tramos: [{ s: 'Pérez, J. (2023). ', id: 'nueva', c: A.verdeD, f: 'T700', hl: '30,158,94', hlA: 0.18 }, { s: 'Título del libro.', f: 'T400i', c: A.verdeD }] });
    const xR = 500, wR = 510;
    const pr = pagina(ctx, t, { x: xR, y: yP, w: wR, h: hP, titulo: 'Referencias', tamTitulo: 28, paso: 58, k: kP, margen: 28, renglones: 5, yTexto: 112, filas: filasR, vacios: [2, 4] });
    const filaY = (i) => yP + 112 + i * 58;
    // flecha de la cita hacia la lista
    const c = pl.cajas.cita;
    if (c) flecha(ctx, c.x1 + 6, c.cy - 10, xR + 60, yP + 60, eo(clamp((t - tCit - 0.08) / 0.4)), { color: A.oroL, ancho: 6, curva: -0.35, punta: 22,
      alpha: 1 - sstep((t - tQue) / 0.3), guion: [14, 10] });
    // (la lista la revisa el búho con su lupa: ver el director del búho)
    // casilla vacía, «NO ESTÁ» y el arrastre de la referencia correcta
    if (t >= tQue && t < tLand + 0.1) {
      ctx.save();
      ctx.setLineDash([10, 8]); ctx.lineWidth = 4; ctx.strokeStyle = A.rojo;
      rr(ctx, xR + 22, filaY(2) - 24, wR - 44, 48, 10);
      ctx.fillStyle = 'rgba(224,49,43,0.1)'; ctx.fill(); ctx.stroke();
      ctx.restore();
      texto(ctx, '?', xR + wR / 2, filaY(2) + 2, { f: 'M900', size: 34, color: A.rojo, align: 'center' });
    }
    selloGoma(ctx, 'NO ESTÁ', xR + wR - 96, filaY(2) + 58, t, tQue + 0.05, { tam: 30, rot: -0.12, icono: 'cruz', tOut: tLec + 0.15 });
    if (c && t >= tLec - 0.05 && t < tLand) {
      const u = eio(clamp((t - tLec) / 0.5));
      const x0 = c.cx, y0 = c.cy, x1 = xR + wR / 2, y1 = filaY(2);
      const px = lerp(x0, x1, u), py = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 120;
      ctx.save();
      escalarEn(ctx, px, py, 1 + 0.15 * Math.sin(u * Math.PI));
      pildora(ctx, 'Pérez, J. (2023)…', px, py, { bg: A.verdeP, fg: A.verdeD, borde: A.verde, size: 24, h: 48, f: 'T700' });
      ctx.restore();
      mano(ctx, px + 10, py + 12, { s: 0.66, press: 1, alpha: ventana(t, tLec - 0.05, tLand, 0.12, 0.1) });
    }
    if (t >= tLand) {
      insignia(ctx, xR + wR - 34, filaY(2), 22, 'bien', resorte(t, tLand, Infinity, 3.4, 0.45), clamp((t - tLand) / 0.25));
      brillitos(ctx, xR + wR / 2, filaY(2), t, tLand, { r: 170, n: 10 });
    }
  }

  // ================================================================ 7) ERROR 5 · cita vs. referencia
  function error5(ctx, t) {
    const tCi = s7('cita'), tDen = s7('dentro'), tRef = s7('referencia'), tDat = s7('datos'), tNec = s7('necesarios'), tPara = s7('para');
    const t0 = desde(6, tCi - 0.18), tC = tRef - 0.18;
    const oI = { x: 70, w: 940, estado: 'mal', nota: 'Ejemplo ilustrativo', size: 44, cab: 'En tu lista de referencias:',
      tramos: [{ s: 'CITA:', f: 'M900', c: A.rojo }, { s: ' ' }, { s: '(Pérez, 2023).', id: 'cita', hl: '120,175,255', hlK: eo(clamp((t - tCi) / 0.3)), hlA: 0.22 }] };
    const hI = tarjetaCita(ctx, t, { ...oI, y: 0, k: 0 }).h;
    const yI = lerp(800 - hI / 2, 478, eio(clamp((t - (tC - 0.42)) / 0.45)));
    const rI = tarjetaCita(ctx, t, { ...oI, y: yI, k: eo(clamp((t - t0) / 0.42)), desde: 'fondo', kTrazo: clamp((t - t0 - 0.15) / 0.3) });
    const ci = rI.cajas.cita;
    if (ci) {
      const kCo = resorte(t, tDen - 0.06, Infinity, 3, 0.55);
      pildora(ctx, 'va dentro del texto', ci.x1 + 40, ci.cy, { k: kCo, bg: A.navy, fg: A.blanco, size: 28, h: 56, f: 'M800', align: 'left',
        icono: (cc, x, y, s) => icoDoc(cc, x, y, s * 1.05, A.oroL) });
      flecha(ctx, ci.x1 + 36, ci.cy, ci.x1 + 6, ci.cy, kCo, { color: A.navy, ancho: 6, punta: 18 });
    }
    const yC = 478 + hI + 30;
    const kC = eo(clamp((t - tC) / 0.42));
    const cols = { au: '47,107,196', an: '30,158,94', ti: '200,155,60', ed: '140,90,200' };
    const tL = { au: tDat - 0.04, an: tNec - 0.04, ti: tNec + 0.24, ed: tPara - 0.04 };
    const hl = (id) => ({ id, hl: cols[id], hlK: eo(clamp((t - tL[id]) / 0.25)), hlA: 0.32 });
    const rC = tarjetaCita(ctx, t, { x: 70, y: yC, w: 940, estado: 'bien', nota: 'Ejemplo ilustrativo', k: kC, desde: 'fondo', giro: 0.08, size: 44, kTrazo: clamp((t - tRef) / 0.3),
      cab: 'En tu lista de referencias:',
      tramos: [{ s: 'REFERENCIA:', f: 'M900', c: A.verdeD }, { s: ' ' }, { s: 'Pérez, J.', ...hl('au') }, { s: ' ' }, { s: '(2023).', ...hl('an') }, { s: ' ' },
        { s: 'Título del libro.', f: 'T400i', ...hl('ti') }, { s: ' ' }, { s: 'Editorial.', ...hl('ed') }] });
    // hilo dorado: la cita te lleva a su referencia («…para localizarla»)
    const au = rC.cajas.au;
    if (ci && au) {
      const kH = clamp((t - (tPara - 0.05)) / 0.55);
      const P0 = [ci.x0 - 6, ci.cy + 10], P3 = [au.x0 - 8, au.cy];
      hiloDorado(ctx, [P0, [P0[0] - 170, P0[1] + 70], [P3[0] - 200, P3[1] - 90], P3], eio(kH), t, { ancho: 6 });
      if (kH >= 1) brillitos(ctx, P3[0], P3[1], t, tPara + 0.5, { r: 90, n: 7, tam: 12 });
    }
    // leyenda: los datos que permiten localizar la fuente
    const yL = Math.min(1100, rC.y + rC.h + 48);
    const ley = [['AUTOR', 'au'], ['AÑO', 'an'], ['TÍTULO', 'ti'], ['EDITORIAL', 'ed']];
    const ws = ley.map(([s]) => medir(s, 'M900', 26, 2) + 70);
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + 14 * 3) / 2;
    ley.forEach(([s, id], i) => {
      const k = resorte(t, tL[id], Infinity, 3.2, 0.5);
      if (k > 0.01) {
        ctx.save();
        escalarEn(ctx, x + ws[i] / 2, yL, k);
        sombra(ctx, 'rgba(0,6,22,0.4)', 14, 5);
        rr(ctx, x, yL - 26, ws[i], 52, 26);
        ctx.fillStyle = A.blanco; ctx.fill();
        sinSombra(ctx);
        ctx.beginPath(); ctx.arc(x + 26, yL, 11, 0, TAU); ctx.fillStyle = `rgb(${cols[id]})`; ctx.fill();
        texto(ctx, s, x + 46, yL + 2, { f: 'M900', size: 26, ls: 2, color: A.navy });
        ctx.restore();
        const cj = rC.cajas[id];
        if (cj) {
          ctx.save();
          ctx.globalAlpha *= 0.5 * clamp(k);
          ctx.strokeStyle = `rgb(${cols[id]})`; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(x + ws[i] / 2, yL - 26); ctx.lineTo(cj.cx, cj.y1 + 6); ctx.stroke();
          ctx.restore();
        }
      }
      x += ws[i] + 14;
    });
  }

  // ================================================================ 8) CIERRE · salimos de la tesis y queda corregida
  const tapS = s8('siguenos') + 0.3, tapC = s8('comparte') + 0.36;
  function cierre(ctx, t) {
    const tYa = s8('ya'), tCon = s8('conoces'), tEst = s8('estos'), tCin = s8('cinco'), tErr = s8('errores');
    const tSig = s8('siguenos'), tCom = s8('comparte'), tTes = s8('tesis'), tApa = s8('apa');
    const ticks = [tYa, tCon, tEst, tCin, tErr - 0.06];
    // ---- la tesis del gancho vista desde fuera (la cámara retrocede): cada subrayado rojo se corrige con un visto
    const kIn = clamp((t - (sw[7] + 0.16)) / 0.6);
    const kOut = clamp((t - (tSig - 0.34)) / 0.42);
    if (kIn > 0 && kOut < 1) {
      ctx.save();
      ctx.globalAlpha *= clamp(kIn * 1.8);
      escalarEn(ctx, 540, 720, lerp(1.7, 1, eo(kIn)));
      if (kOut > 0) haciaFondo(ctx, 540, 720, kOut);
      ventanaDoc(ctx, t, { x: 70, y: 318, w: 940, h: 800, archivo: t >= ticks[4] ? 'Tesis_final_corregida.docx' : 'Tesis_final_v7.docx' });
      const hecho = (i) => t >= ticks[i];
      const tip = (i) => clamp((t - ticks[i]) / 0.3);
      const verde = (i) => ({ c: A.verdeD, f: 'T700', hl: '30,158,94', hlK: eo(clamp((t - ticks[i] - 0.12) / 0.3)), hlA: 0.2 });
      const mal = { onda: '224,49,43', ondaA: 1 };
      const filas = [
        { i: 0, size: 27, tramos: hecho(0)
          ? [{ s: '“Es un proceso sistemático” (Pérez, 2023' }, { s: ', p. 25', id: 'e0', vis: tip(0), ...verde(0) }, { s: ').' }]
          : [{ s: '“Es un proceso sistemático” ' }, { s: '(Pérez, 2023)', id: 'e0', ...mal }, { s: '.' }] },
        { i: 2, size: 27, tramos: hecho(1)
          ? [{ s: 'El aprendizaje mejora con la participación activa' }, { s: ' (Pérez, 2023)', id: 'e1', vis: tip(1), ...verde(1) }, { s: '.' }]
          : [{ s: 'El aprendizaje mejora con la participación activa.', id: 'e1', ...mal }] },
        { i: 4, size: 27, tramos: hecho(2)
          ? [{ s: 'Diversos autores (Pérez ' }, { s: 'et al.', id: 'e2', vis: tip(2), ...verde(2) }, { s: ', 2023).' }]
          : [{ s: 'Diversos autores ' }, { s: '(Pérez, López, García y Torres, 2023)', id: 'e2', ...mal }, { s: '.' }] },
        { i: 6, size: 27, tramos: [{ s: 'Según ' }, { s: 'Rojas (2021)', id: 'e3', ...(hecho(3) ? verde(3) : mal) }, { s: ', la tesis exige rigor.' }] },
        { i: 8, size: 27, tramos: hecho(4) ? [{ s: 'Referencias:', f: 'T700', id: 'e4' }]
          : [{ s: 'Referencias: ', f: 'T700' }, { s: '(Pérez, 2023).', id: 'e4', ...mal }] },
      ];
      // las referencias que faltaban se escriben en la lista (las piezas se escriben una tras otra)
      const seguidas = (partes, p) => {
        let n = p * partes.reduce((a, q) => a + q.s.length, 0);
        return partes.map((q) => { const vis = clamp(n / q.s.length); n -= q.s.length; return { ...q, vis }; });
      };
      const ref = (i, k, autor) => ({ i, size: 25, tramos: seguidas([{ s: autor, ...verde(k) }, { s: 'Título del libro.', f: 'T400i', c: A.verdeD },
        { s: ' Editorial.', c: A.verdeD }], clamp((t - ticks[k]) / 0.45)) });
      if (hecho(4)) filas.push(ref(9, 4, 'Pérez, J. (2023). '));
      if (hecho(3)) filas.push(ref(10, 3, 'Rojas, M. (2021). '));
      const pg = pagina(ctx, t, { x: 104, y: 478, w: 872, h: 610, titulo: 'Capítulo II · Marco teórico', tamTitulo: 30, paso: 47, renglones: 11,
        yTexto: 112, filas, margen: 64, vacios: [9, 10] });
      for (let i = 0; i < 5; i++) {
        const c = pg.cajas['e' + i];
        if (!c) continue;
        if (hecho(i)) {
          insignia(ctx, 136, c.cy, 20, 'bien', resorte(t, ticks[i], Infinity, 3.4, 0.45), clamp((t - ticks[i]) / 0.25), { borde: null });
          brillitos(ctx, c.cx, c.cy, t, ticks[i], { r: 110, n: 7, tam: 12 });
        } else {
          ctx.beginPath(); ctx.arc(136, c.cy, 19, 0, TAU); ctx.fillStyle = A.rojo; ctx.fill();
          texto(ctx, String(i + 1), 136, c.cy + 1, { f: 'M900', size: 22, color: A.blanco, align: 'center' });
        }
      }
      selloGoma(ctx, 'SIN ERRORES', 800, 925, t, tErr + 0.02, { color: A.verde, tam: 40, rot: -0.12, icono: 'visto' });
      ctx.restore();
    }
    // llamadas a la acción (los botones los pulsa el búho con un cabezazo: ver el director del búho)
    const kS = resorte(t, tSig - 0.12, Infinity, 3, 0.5);
    const siguiendo = t >= tapS + 0.06;
    botonCTA(ctx, siguiendo ? 'SIGUIENDO' : 'SÍGUENOS', 540, 580, { k: kS, w: 640, h: 134, estilo: siguiendo ? 'verde' : 'oro', press: pulso(t, tapS, 0.28),
      icono: siguiendo ? (c, x, y, s, col) => trazoVisto(c, x, y, s * 1.1, 1, col, s * 0.2) : (c, x, y, s, col) => icoMas(c, x, y, s, col) });
    onda(ctx, 540, 590, t, tapS, { r0: 120, r1: 460, achata: 0.32, color: '30,200,120', ancho: 12 });
    const kC = resorte(t, tCom - 0.1, Infinity, 3, 0.5);
    botonCTA(ctx, 'COMPARTE', 540, 790, { k: kC, w: 640, h: 134, estilo: 'blanco', press: pulso(t, tapC, 0.28),
      icono: (c, x, y, s, col) => icoCompartir(c, x, y, s, col) });
    onda(ctx, 540, 800, t, tapC, { r0: 120, r1: 460, achata: 0.32, color: '242,201,106', ancho: 12 });
    toque(ctx, 812, 580, t, tapS, { color: '255,255,255', r1: 80 });
    toque(ctx, 812, 790, t, tapC, { color: '242,201,106', r1: 80 });
    corazones(ctx, t, tapC + 0.05, tapC + 2.4, { x: 860, y: 1010, n: 16 });
    // TESIS · NORMAS APA 7
    const kT = resorte(t, tTes - 0.06, Infinity, 3, 0.55), kA = resorte(t, tApa - 0.06, Infinity, 3, 0.55);
    pildora(ctx, 'TESIS', 330, 985, { k: kT, bg: A.blanco, fg: A.navy, size: 36, h: 72, f: 'M900', icono: (c, x, y, s) => icoLibro(c, x, y, s * 1.1, A.navy) });
    pildora(ctx, 'NORMAS APA 7', 690, 985, { k: kA, bg: oroGrad(ctx, 480, 950, 900, 1020), fg: A.navyD, size: 36, h: 72, f: 'M900' });
  }

  // ================================================================ búho narrador: se mueve por la pantalla
  // Cambia de lugar, de tamaño (profundidad) y de capa en cada momento de la historia; las expresiones cambian en seco.
  // Posiciones: la esquina del gancho/intro, abajo a la izquierda, y primeros planos que suben desde el borde inferior
  // (la cabeza queda por debajo de los subtítulos).
  const ESQ = { x: 262, y: 1756, w: 455 };
  const BI = { x: 215, y: 1800, w: 400 };
  const PRI = { x: 250, y: 1960, w: 600 };
  const PRC = { x: 540, y: 1975, w: 640 };
  // bordes de tarjetas que usa el búho (se miden sin dibujar)
  const hI1 = tarjetaCita(null, 0, { x: 70, y: 0, w: 940, estado: 'mal', nota: 'Ejemplo ilustrativo', size: 44, extraB: 40, k: 0,
    tramos: [{ s: Q }, { s: ' (' }, { s: 'Pérez, 2023' }, { s: ').' }] }).h;
  const top1 = 800 - hI1 / 2;                              // borde superior de la tarjeta INCORRECTO del error 1 (centrada)
  const otros3 = tarjetaCita(null, 0, { x: 70, y: 680, w: 940, estado: 'mal', nota: 'Ejemplo ilustrativo', size: 44, k: 0,
    tramos: [{ s: '(' }, { s: 'Pérez', id: 'p1' }, { s: ', ' }, { s: 'López, García y Torres', id: 'otros' }, { s: ', 2023).' }] }).cajas.otros;
  // error 4: la lupa (en el ojo derecho del búho) recorre los renglones de «Referencias» y se detiene en el hueco
  const wL = 230, ojoX = 0.165 * wL, ojoY = 0.4 * wL;
  const tScan0 = s6('tambien') - 0.1, tScan1 = s6('que') - 0.05;
  const lenteX = (u) => 755 + Math.sin(u * 8) * 110 * (1 - sstep((u - 0.8) / 0.2));
  const filaU = (u) => (u < 0.75 ? lerp(0, 3, u / 0.75) : lerp(3, 2, (u - 0.75) / 0.25));
  const director = directorBuho([
    [0, { ...ESQ, capa: 'frente', piso: 1 }, 0],
    // → error 1: se zambulle en la tesis (vuela hacia el punto de fuga y se hace pequeño)
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.6, { curva: 'entra', arco: -150 }],
    // se asoma por encima de la tarjeta INCORRECTO (detrás de ella) y revisa la cita con su lupa
    [sw[2] + 1.62, { x: 805, y: top1 + 300, w: 300, alpha: 1, capa: 'detras', piso: 0 }, 0],
    [sw[2] + 1.64, { y: top1 + 52 }, 0.34, { curva: 'sale', rebote: 0 }],
    [sw[2] + 1.9, { lupa: 1, rot: -0.1 }, 0.3],
    [s3('autor') + 0.15, { lupa: 0, rot: 0 }, 0.3],
    // salta por encima de la tarjeta y cae en primer plano («¡debes incluir la página!»)
    [s3('debes') - 0.26, { ...PRI, capa: 'frente', piso: 1 }, 0.55, { arco: -560, cambio: 0.35 }],
    // al centro para los localizadores alternativos
    [s3('localizador') - 0.2, { x: 560, y: 1835, w: 430, rot: -0.05 }, 0.5, { arco: -90 }],
    [s3('cuando'), { rot: 0.08 }, 0.4],
    // → error 2: pasa junto a la cámara (crece y sale por abajo)…
    [sw[3] - 0.12, { x: 720, y: 2550, w: 1500, rot: 0, alpha: 0, piso: 0 }, 0.42, { curva: 'entra' }],
    // …y entra deslizándose desde la izquierda
    [sw[3] + 0.5, { x: -260, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[3] + 0.52, { x: 215, rot: 0 }, 0.5, { curva: 'sale' }],
    // primer plano al centro: «¡también debes citar!»
    [s4('tambien') - 0.22, { ...PRC }, 0.42, { arco: -70 }],
    // → error 3: se agacha y sale por abajo…
    [sw[4] - 0.25, { y: 2500 }, 0.3, { curva: 'entra' }],
    // …y cae desde arriba al centro, de pie sobre los subtítulos
    [sw[4] + 0.6, { x: 540, y: -260, w: 470, piso: 0 }, 0],
    [sw[4] + 0.62, { y: 1135 }, 0.45, { curva: 'entra', rebote: 1 }],
    // la tarjeta INCORRECTO llega desde el fondo y le cae encima (queda detrás, asomándose por debajo)
    [s5('apa') - 0.25, { capa: 'detras' }, 0],
    [s5('apa') + 0.28, { y: 1148, w: 452 }, 0.14, { rebote: 1 }],
    // baja, sale de detrás y vuela sobre los apellidos de sobra, que se tachan a su paso
    [s5('seguido') - 0.6, { y: 1430, w: 400 }, 0.2, { curva: 'entra', rebote: 0 }],
    [s5('seguido') - 0.38, { capa: 'frente' }, 0],
    [s5('seguido') - 0.36, { x: (otros3?.x0 ?? 360) - 30, y: (otros3?.cy ?? 800) + 88, w: 210 }, 0.32, { arco: -80, rebote: 0 }],
    [s5('seguido'), { x: (otros3?.x1 ?? 860) + 20 }, 0.36, { curva: 'lineal', rebote: 0 }],
    [s5('seguido') + 0.42, { ...BI, piso: 1 }, 0.45, { arco: -110 }],
    [s5('salvo'), { rot: 0.1 }, 0.35],
    // → error 4: sale volando por la derecha y vuelve desde el fondo
    [sw[5] - 0.22, { x: 1260, y: 1150, w: 380, rot: 0, piso: 0 }, 0.42, { curva: 'entra', arco: -220 }],
    [sw[5] + 0.34, { x: 540, y: 880, w: 40, alpha: 0 }, 0],
    [sw[5] + 0.36, { ...BI, x: 230, alpha: 1, piso: 1 }, 0.55, { curva: 'sale' }],
    // detective: revisa la lista de referencias con la lupa…
    [tScan0 - 0.34, { x: lenteX(0) - ojoX, y: filaR4(0) + ojoY, w: wL, lupa: 1, piso: 0 }, 0.34, { arco: -60 }],
    [tScan0, {}, tScan1 - tScan0, { curva: 'lineal', rebote: 0, ruta: (e, u) => ({ x: lenteX(u) - ojoX, y: filaR4(filaU(u)) + ojoY }) }],
    // …«¡no está!»: salta fuera para dejar ver el hueco
    [s6('que') + 0.08, { ...BI, x: 240, lupa: 0, piso: 1 }, 0.42, { arco: -120 }],
    // → error 5: se zambulle otra vez…
    [sw[6] - 0.08, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.55, { curva: 'entra', arco: -120 }],
    // …y sube desde el borde inferior en primer plano («la cita identifica la fuente…»)
    [sw[6] + 0.45, { ...PRC, y: 2400, alpha: 1, piso: 1 }, 0],
    [sw[6] + 0.47, { y: PRC.y }, 0.42, { curva: 'sale', rebote: 0 }],
    // a la izquierda cuando llega la referencia
    [s7('referencia') - 0.4, { ...BI }, 0.45, { arco: -70 }],
    [s7('datos') - 0.1, { rot: -0.06 }, 0.35],
    [s7('localizarla') - 0.2, { rot: 0 }, 0.3],
    // → cierre: salimos de la tesis; primer plano al centro
    [sw[7] - 0.1, { ...PRC }, 0.55, { arco: -120 }],
    // pulsa SÍGUENOS y COMPARTE con un cabezazo
    [tapS - 0.5, { x: 905, y: 655, w: 250, piso: 0 }, 0.42, { arco: -60 }],
    [tapS - 0.05, { x: 866 }, 0.06, { curva: 'lineal', rebote: 0 }],
    [tapS + 0.02, { x: 905 }, 0.16, { rebote: 0 }],
    [tapC - 0.42, { y: 865 }, 0.3, { arco: -40, rebote: 0 }],
    [tapC - 0.05, { x: 866 }, 0.06, { curva: 'lineal', rebote: 0 }],
    [tapC + 0.02, { x: 905 }, 0.16, { rebote: 0 }],
    [s8('para') - 0.15, { x: 540, y: 1840, w: 440, piso: 1 }, 0.5, { arco: -60 }],
    // marca
    [sw[8] - 0.12, { ...ESQ }, 0.5, { arco: -80 }],
  ], {
    saltos: [[s4('palabras') - 0.02, 70, 0.3], [s5('al') + 0.12, 60, 0.3], [s6('lector') + 0.62, 70, 0.3],
      [s7('localizarla') + 0.12, 90, 0.36], [s8('errores') - 0.02, 130, 0.42]],
    niega: [[s4('propias') - 0.1, s4('palabras') - 0.08], [s6('no') - 0.02, s6('citar') + 0.15]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'serio'], [s1('si') - 0.06, 'curioso'], [s1('podrias') - 0.05, 'preocupado'], [s1('cinco') - 0.05, 'sorprendido'], [s1('apa') - 0.05, 'confiado'],
      [s1('y') - 0.05, 'confundido'], [s2('quedate') - 0.06, 'guino'], [s2('quinto') - 0.05, 'serio'], [s2('incorrectamente') - 0.05, 'preocupado'],
      // error 1
      [sw[2] - 0.06, 'emocionado'], [sw[2] + 1.6, 'curioso'], [s3('autor') - 0.05, 'pensativo'], [s3('debes') - 0.28, 'sorprendido'],
      [s3('debes') + 0.3, 'serio'], [s3('pagina') - 0.05, 'idea'], [s3('cuando') - 0.05, 'feliz'],
      // error 2
      [sw[3] + 0.48, 'curioso'], [s4('palabras') - 0.05, 'sorprendido'], [s4('tambien') - 0.05, 'idea'], [s4('citar') + 0.1, 'confiado'],
      // error 3
      [sw[4] + 0.58, 'emocionado'], [s5('tres') - 0.05, 'sorprendido'], [s5('apa') + 0.25, 'confundido'], [s5('primer') - 0.05, 'serio'],
      [s5('seguido') - 0.4, 'riendo'], [s5('et') - 0.05, 'idea'], [s5('primera') - 0.05, 'feliz'], [s5('salvo') - 0.05, 'curioso'],
      // error 4
      [sw[5] + 0.3, 'serio'], [tScan0 - 0.36, 'pensativo'], [s6('que') - 0.05, 'sorprendido'], [s6('lector') + 0.45, 'feliz'], [s6('fuente') + 0.1, 'confiado'],
      // error 5
      [sw[6] - 0.08, 'emocionado'], [s7('cita') - 0.05, 'serio'], [s7('referencia') - 0.05, 'idea'], [s7('datos') - 0.05, 'confiado'],
      [s7('localizarla') + 0.05, 'feliz'],
      // cierre
      [sw[7], 'emocionado'], [s8('errores') - 0.05, 'riendo'], [s8('siguenos') - 0.05, 'guino'], [s8('para') - 0.05, 'feliz'],
      [sw[8], 'birrete'],
    ],
  };
  // ================================================================ mundo: hojas de la tesis en 3D y saltos del viaje
  const viaje = camaraViaje([[sw[2] - 0.12, 2.6, 0.85], [sw[3] - 0.1, 2.2, 0.7], [sw[4] - 0.1, 2.2, 0.7], [sw[5] - 0.1, 2.2, 0.7],
    [sw[6] - 0.1, 2.2, 0.7], [sw[7] - 0.06, -2.6, 0.9]], { v: 0.12 });
  const aMundo = (t) => Math.min(sstep((t - (sw[2] - 0.4)) / 0.6), 1 - sstep((t - (sw[8] - 0.15)) / 0.5));
  function mundo(ctx, t, cam) {
    const a = aMundo(t);
    if (a <= 0.01) return;
    mundoHojas(ctx, t, { camZ: viaje.z(t), camX: -cam.sx / 620, camY: -cam.sy / 620, a });
    lineasWarp(ctx, t, viaje.warp(t) * a);
  }
  // ================================================================ cámara, destellos, efectos encima
  const golpes = [[s1('alto'), 12], [s1('tesista'), 9], [s1('cinco'), 18], [s1('errores'), 8], [s1('apa'), 8], [s2('error'), 6],
    [s3('debes') + 0.12, 7], [s4('palabras') - 0.05, 7], [s6('que') + 0.05, 8], [s8('errores'), 6]];
  function camara(t) {
    let z = punch(t, s1('alto'), 0.05, 0.5) * punch(t, s1('cinco'), 0.07, 0.6) * punch(t, s2('quinto'), 0.035, 0.5) * punch(t, s8('errores'), 0.04, 0.5);
    // la cámara «respira» dentro de cada capítulo (se acerca y vuelve) y deriva suave durante la historia (paralaje)
    for (let k = 2; k <= 6; k++) if (t >= sw[k] && t < sw[k + 1]) z *= 1 + 0.022 * Math.sin(Math.PI * clamp((t - sw[k]) / (sw[k + 1] - sw[k])));
    let sx = 0, sy = 0;
    golpes.forEach(([t0, a], i) => { const [dx, dy] = sacudida(t, t0, 0.38, a, i + 1); sx += dx; sy += dy; });
    const kd = sstep((t - sw[2]) / 1.2) * (1 - sstep((t - (sw[8] - 0.3)) / 0.6));
    sx += kd * (Math.sin(t * 0.47) * 11 + Math.sin(t * 0.19 + 2) * 7);
    sy += kd * Math.sin(t * 0.37 + 1) * 8;
    return { z, sx, sy };
  }
  function encima(ctx, t) {
    confeti(ctx, t, s8('errores') - 0.02, { n: 110, d: 3.4, semilla: 11 });
    confeti(ctx, t, s9('grupo') + 0.1, { n: 70, d: 3.2, semilla: 23, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const C = (t, type, gain = 1, pan = 0) => ({ t, type, gain, pan });
  const cues = [
    C(0.02, 'whistle', 0.9), C(s1('alto') - 0.02, 'boom', 0.75), C(s1('tesista') - 0.02, 'pop_big', 0.8),
    C(s1('si') - 0.25, 'whoosh', 0.7), C(s1('si') - 0.1, 'swoosh_up', 0.55), C(s1('si') + 0.15, 'typing', 0.45, 0.35),
    ...[0, 1, 2, 3, 4].map((i) => C(s1('podrias') + i * 0.27, 'blip', 0.55, -0.3 + i * 0.15)),
    C(s1('cinco') - 0.05, 'boom', 1.0), C(s1('cinco') - 0.04, 'impact', 0.8), C(s1('errores') - 0.03, 'pop_big', 0.7),
    C(s1('apa') - 0.03, 'success_small', 0.7), C(s1('quizas'), 'boing', 0.55, -0.4), C(s1('ni'), 'pop', 0.5, 0.4), C(s1('te'), 'pop', 0.5, 0.45),
    C(sw[1] - 0.12, 'whoosh', 0.7),
    ...[0, 1, 2, 3, 4].map((i) => C(s2('quedate') - 0.08 + i * 0.07, 'pop', 0.5, -0.5 + i * 0.25)),
    C(s2('hasta') - 0.05, 'riser', 0.5), C(s2('final') + 0.02, 'ding', 0.7, 0.5),
    C(s2('quinto') - 0.08, 'impact', 0.7), C(s2('error') + 0.02, 'freeze', 0.4),
    C(s2('presentes') - 0.02, 'paper', 0.6), ...[0, 1, 2].map((i) => C(s2('incorrectamente') + 0.08 + i * 0.3, 'error', 0.42, -0.4 + i * 0.4)),
    C(sw[2] - 0.15, 'whoosh', 0.7),
    // error 1
    C(sw[2] + 0.02, 'swoosh_up', 0.6), C(sw[2] + 0.72, 'pop', 0.45), C(s3('literalmente') - 0.2, 'swipe', 0.6, -0.4), C(s3('autor') - 0.02, 'tap', 0.45),
    C(s3('debes') + 0.1, 'buzzer', 0.55), C(s3('pagina') - 0.12, 'tap', 0.6, 0.3), C(s3('pagina') - 0.1, 'swipe', 0.55, 0.4), C(s3('pagina'), 'typing', 0.5),
    C(s3('pagina') + 0.42, 'success', 0.7), C(s3('localizador') - 0.05, 'pop', 0.5), C(s3('alternativo') - 0.05, 'pop', 0.5, -0.2),
    C(s3('alternativo') + 0.25, 'pop', 0.5, 0.2),
    C(sw[3] - 0.15, 'whoosh', 0.7),
    // error 2
    C(sw[3] + 0.02, 'swoosh_up', 0.6), C(s4('escribas') - 0.12, 'swipe', 0.6, -0.4), C(s4('palabras') - 0.05, 'buzzer', 0.55),
    C(s4('tambien') - 0.14, 'swipe', 0.55, 0.4), C(s4('citar') - 0.1, 'typing', 0.5), C(s4('citar') + 0.3, 'success', 0.7),
    C(sw[4] - 0.15, 'whoosh', 0.7),
    // error 3
    C(sw[4] + 0.02, 'swoosh_up', 0.6),
    ...[s5('tres'), s5('o'), s5('mas'), s5('autores')].map((tt, i) => C(tt - 0.06, 'pop', 0.5, -0.5 + i * 0.33)),
    C(s5('apa') - 0.15, 'swipe', 0.6, -0.4), C(s5('utiliza'), 'error', 0.4), C(s5('primer'), 'tap', 0.5), C(s5('seguido'), 'scribble', 0.6),
    C(s5('et') - 0.25, 'swipe', 0.55, 0.4), C(s5('et'), 'typing', 0.5), C(s5('al') + 0.1, 'success', 0.7), C(s5('al') - 0.05, 'shimmer', 0.4),
    C(s5('primera') - 0.06, 'pop', 0.5, -0.3), C(s5('salvo') - 0.06, 'pop', 0.5, 0.3),
    C(sw[5] - 0.15, 'whoosh', 0.7),
    // error 4
    C(sw[5] + 0.02, 'swoosh_up', 0.6), C(s6('no') - 0.12, 'swipe', 0.6, -0.4), C(s6('basta') - 0.12, 'paper', 0.6),
    C(s6('citar'), 'tap', 0.5, -0.3), C(s6('tambien') - 0.1, 'scan', 0.55, 0.3), C(s6('que') + 0.05, 'buzzer', 0.6),
    C(s6('lector') - 0.05, 'swoosh_up', 0.5), C(s6('lector') + 0.52, 'pop', 0.6, 0.3), C(s6('lector') + 0.55, 'success_small', 0.6),
    C(s6('fuente') - 0.22, 'swipe', 0.55), C(s6('fuente') + 0.1, 'success', 0.6),
    C(sw[6] - 0.15, 'whoosh', 0.7),
    // error 5 (el candado se abre)
    C(sw[6] + 0.02, 'swoosh_up', 0.6), C(sw[6] + 0.3, 'snap', 0.6), C(sw[6] + 0.32, 'shimmer', 0.5),
    C(s7('cita') - 0.18, 'swipe', 0.6, -0.4), C(s7('dentro') - 0.06, 'pop', 0.5, 0.3), C(s7('referencia') - 0.18, 'swipe', 0.6, 0.4),
    ...[s7('datos'), s7('necesarios'), s7('necesarios') + 0.28, s7('para')].map((tt, i) => C(tt - 0.04, 'tap', 0.5, -0.45 + i * 0.3)),
    C(s7('localizarla') + 0.2, 'success', 0.7),
    C(sw[7] - 0.15, 'whoosh', 0.7),
    // cierre
    C(s8('ahora') - 0.12, 'swoosh_up', 0.6),
    ...[s8('ya'), s8('conoces'), s8('estos'), s8('cinco'), s8('errores') - 0.06].map((tt, i) => C(tt, 'success_small', 0.45, -0.4 + i * 0.2)),
    C(s8('errores') - 0.02, 'confetti', 0.8), C(s8('errores'), 'success', 0.6),
    C(s8('siguenos') - 0.12, 'pop_big', 0.7), C(s8('siguenos') + 0.3, 'tap', 0.7), C(s8('siguenos') + 0.34, 'ding', 0.5),
    C(s8('comparte') - 0.1, 'pop_big', 0.6), C(s8('comparte') + 0.36, 'tap', 0.7), C(s8('comparte') + 0.4, 'shimmer', 0.5),
    C(s8('tesis') - 0.06, 'pop', 0.55, -0.3), C(s8('apa') - 0.06, 'pop', 0.6, 0.3),
    // búho narrador: saltos, caídas y vuelos
    C(sw[2] + 1.64, 'pop', 0.4, 0.45), C(s3('debes') - 0.26, 'boing', 0.45, 0.3), C(s3('debes') + 0.29, 'step', 0.5, -0.35),
    C(sw[3] + 0.52, 'swipe', 0.45, -0.5),
    C(sw[4] + 0.62, 'whoosh', 0.45), C(sw[4] + 1.06, 'boing', 0.5), C(s5('apa') + 0.4, 'boing', 0.4),
    C(s5('seguido') - 0.36, 'swoosh_up', 0.4, -0.2),
    C(sw[5] + 0.36, 'whoosh', 0.4), C(tScan0 - 0.34, 'swipe', 0.45, 0.3), C(s6('que') + 0.08, 'boing', 0.45),
    C(sw[6] + 0.47, 'swoosh_up', 0.5),
    C(s7('para') - 0.05, 'shimmer', 0.45),
    C(sw[7] + 0.1, 'paper', 0.6),
    C(tapS - 0.5, 'whoosh', 0.4, 0.4), C(tapC - 0.42, 'swipe', 0.35, 0.4), C(s8('para') - 0.15, 'whoosh', 0.35),
    // marca
    C(sw[8] - 0.05, 'whoosh', 0.7), C(s9('grupo') - 0.05, 'logo', 0.8), C(s9('grupo') + 0.1, 'confetti', 0.5),
    C(s9('calidad') + 0.2, 'pop', 0.55), C(s9('calidad') + 0.55, 'pop', 0.5),
  ];

  const lemaPals = porId.s9_marca.words.slice(2).map(([w, tt], i) => ({ t: tt, txt: w, oro: i >= 2 }));
  lemaPals.forEach((p, i) => { p.txt = String(porId.s9_marca.sub).split(/\s+/).filter(Boolean)[i + 2]; });

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[1], dibujar: gancho },
      { desde: sw[1], hasta: sw[2], dibujar: intro, pasa: 'camara', salida: 0.42 },
      { desde: sw[2], hasta: sw[3], dibujar: error1, pasa: 'camara', salida: 0.42 },
      { desde: sw[3], hasta: sw[4], dibujar: error2, pasa: 'camara', salida: 0.42 },
      { desde: sw[4], hasta: sw[5], dibujar: error3, pasa: 'camara', salida: 0.42 },
      { desde: sw[5], hasta: sw[6], dibujar: error4, pasa: 'camara', salida: 0.42 },
      { desde: sw[6], hasta: sw[7], dibujar: error5, pasa: 'fondo', salida: 0.5 },
      { desde: sw[7], hasta: sw[8], dibujar: cierre },
    ],
    cabeceras: [
      { n: 1, titulo: 'NO COLOCAR *LA PÁGINA* EN UNA CITA TEXTUAL', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: sw[3] - 0.1 },
      { n: 2, titulo: 'PARAFRASEAR *SIN RECONOCER AL AUTOR*', tIn: sw[3] + 0.12, tFijo: FIJO[3], tOut: sw[4] - 0.1 },
      { n: 3, titulo: 'ESCRIBIR INCORRECTAMENTE *ET\u00A0AL.*', tIn: sw[4] + 0.12, tFijo: FIJO[4], tOut: sw[5] - 0.1 },
      { n: 4, titulo: 'OLVIDAR UNA FUENTE EN LA *LISTA DE REFERENCIAS*', tIn: sw[5] + 0.12, tFijo: FIJO[5], tOut: sw[6] - 0.1 },
      { n: 5, titulo: 'CONFUNDIR UNA *CITA* CON UNA *REFERENCIA*', tIn: sw[6] + 0.12, tFijo: FIJO[6], tOut: sw[7] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[1] + 0.25) return { kIn: 0 };
      const m = clamp((t - (sw[2] - 0.8)) / 0.55);
      const act = t < sw[2] ? (t >= s2('final') ? 4 : -1) : t < sw[3] ? 0 : t < sw[4] ? 1 : t < sw[5] ? 2 : t < sw[6] ? 3 : t < sw[7] ? 4 : -1;
      const llen = eo(clamp((t - s2('hasta')) / (s2('final') - s2('hasta') + 0.06))) * (1 - m);
      return { n: 5, m, tIn: s2('quedate') - 0.08, llenado: llen, activo: act, hechos: HECHOS, candado: { i: 4, tSacude: s2('error'), tAbre: sw[6] + 0.3 },
        alpha: 1 - sstep((t - sw[8]) / 0.3), yG: lerp(690, 480, eio(clamp((t - (s2('quinto') - 0.42)) / 0.45))), fiesta: s8('errores') };
    },
    marca: { tIn: sw[8] + 0.02, tLogo: s9('grupo') - 0.05, lemaPals, tWa: s9('calidad') + 0.2, tWeb: s9('calidad') + 0.55, y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[8]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['5 errores', 'APA 7.'], s2_intro: ['quinto error'], s3_error1: ['página', 'localizador alternativo'],
        s4_error2: ['también debes citar!'], s5_error3: ['primer apellido', 'et al.,'], s6_error4: ['encuentre la fuente.'],
        s7_error5: ['cita', 'referencia'], s8_cierre: ['5 errores!', 'APA 7!'],
      },
      excluir: ['s9_marca'],
    },
    subsAlpha: (t) => Math.min(sstep((t - (s1('si') - 0.3)) / 0.12), 1 - ventana(t, s1('cinco') - 0.12, s1('y') - 0.12, 0.1, 0.12)),
    camara,
    rojo: (t) => 0.85 * (1 - sstep((t - 0.8) / 0.8)),
    destello: (t) => 0.4 * pulso(t, s1('alto'), 0.25) + 0.35 * pulso(t, s1('cinco'), 0.3),
    encima,
    cues,
    T: { gancho: 0, alto: s1('alto'), drop: s1('cinco'), stop: s2('quinto'), intro: sw[1], e1: sw[2], e2: sw[3], e3: sw[4], e4: sw[5], e5: sw[6], cierre: sw[7], marca: sw[8],
      fin: s9('calidad') + 0.6, confeti: s8('errores'), logo: s9('grupo') },
  });
}
