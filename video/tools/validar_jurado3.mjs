// «EL JURADO PREGUNTA – NIVEL 3» · control de una ficha contra su línea de tiempo, antes de renderizar:
//   · que existan todos los momentos de la ficha (palabras de las tarjetas, ilustraciones, piezas 3D, zoom, lema…);
//   · que ninguna frase clave de los subtítulos pase de 950 px (la capa de subtítulos no parte una clave);
//   · que el lema del cierre deje margen en la tarjeta (dos líneas a partir de 840 px).
// Uso (en video/, después de explica_seg y audio_prep):  node tools/validar_jurado3.mjs 03 04 …
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { registerCeaFonts } from '../src/lib/cea/brand.mjs';
import { tiempos3, crearProyecto3 } from '../src/lib/cea/jurado3/plantilla.mjs';
registerCeaFonts();
const ctx = createCanvas(10, 10).getContext('2d');
const CAMPOS = ['en', 'visto', 'brillo', 'cruz', 'tachar', 'sale', 'pregunta', 'distinto', 'firma', 'cierra', 'enciende', 'crece'];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, '');
let fallos = 0;
for (const nn of process.argv.slice(2)) {
  const V = (await import(`../src/lib/cea/jurado3/v${nn}.mjs`)).default;
  const tl = JSON.parse(fs.readFileSync(`build/cea-jurado3-${nn}/timeline.json`, 'utf8'));
  const T = tiempos3(V, tl);
  const errs = [];
  let n = 0;
  const prueba = (sid, v, donde) => {
    try { const t = T.R(sid)(v); n++; if (!Number.isFinite(t)) errs.push(`${donde}: ${v} → ${t}`); } catch (e) { errs.push(`${donde}: «${v}» (${e.message})`); }
  };
  const lista = (sid, L, nombre) => [].concat(L || []).forEach((e, i) => {
    for (const c of CAMPOS) if (e[c] != null && typeof e[c] !== 'boolean') prueba(sid, e[c], `${nombre}[${i}].${c}`);
    (e.pasos || []).forEach((p, j) => p.en != null && prueba(sid, p.en, `${nombre}[${i}].pasos[${j}]`));
    (e.vistos || []).forEach((p, j) => prueba(sid, p, `${nombre}[${i}].vistos[${j}]`));
  });
  V.zooms.forEach((z, i) => prueba('s1_pregunta', z, `zooms[${i}]`));
  lista('s3_alto', V.alto, 'alto'); lista('s3_alto', V.piezaAlto, 'piezaAlto');
  lista('s4_respuesta', V.respuesta, 'respuesta'); lista('s4_respuesta', V.piezaG, 'piezaG');
  lista('s5_leccion', V.leccion, 'leccion');
  if (V.caraAlto) prueba('s3_alto', V.caraAlto[0], 'caraAlto');
  if (V.caraIdea) prueba('s3_alto', V.caraIdea, 'caraIdea');
  prueba('s4_respuesta', V.senala, 'senala'); prueba('s4_respuesta', V.vuelve, 'vuelve');
  prueba('s6_cta', V.tFin, 'tFin');
  V.lema.forEach(([w], i) => prueba('s6_cta', w, `lema[${i}]`));
  try { crearProyecto3(V, tl); } catch (e) { errs.push(`crearProyecto3: ${e.message}`); }
  // el ¡ALTO! se ve hasta que entra la primera tarjeta de la pausa
  const vAlto = T.R('s3_alto')(V.alto[0].en) - 0.12 - (T.tFreeze + 0.08);
  const avisos = vAlto < 0.45 ? [`el cartel «¡ALTO!» se ve solo ${vAlto.toFixed(2)} s (que la primera tarjeta entre más tarde)`] : [];
  // anchos de las claves (66 px M800 + aire) y del lema (50 px M800)
  ctx.font = '66px M800';
  const sp = ctx.measureText(' ').width + 6;
  for (const [sid, frases] of Object.entries(V.claves)) {
    const seg = tl.segments.find((s) => s.id === sid);
    const toks = seg ? String(seg.sub || seg.text).split(/\s+/) : [];
    for (const f of frases) {
      const fn = f.split(/\s+/).map(norm);
      let txt = null;
      for (let i = 0; i + fn.length <= toks.length; i++) if (fn.every((x, j) => norm(toks[i + j]) === x)) { txt = toks.slice(i, i + fn.length).join(' '); break; }
      if (!txt) { errs.push(`clave «${f}» no está en ${sid}`); continue; }
      const w = txt.split(' ').reduce((a, p) => a + ctx.measureText(p).width, 0) + sp * (txt.split(' ').length - 1) + 28;
      if (w > 950) errs.push(`clave «${txt}» mide ${Math.round(w)} px (máx. 950): se cortaría en los bordes`);
    }
  }
  ctx.font = '50px M800';
  const wl = V.lema.reduce((a, [, t]) => a + ctx.measureText(t).width, 0) + ctx.measureText(' ').width * (V.lema.length - 1);
  console.log(`== ${nn} · ${T.END.toFixed(2)} s · pregunta a los ${T.p1.speechStart.toFixed(2)} s · ¡ALTO! ${vAlto.toFixed(2)} s · lema ${Math.round(wl)} px${wl > 840 ? ' (2 líneas)' : ''}`);
  if (T.END > 45) errs.push(`dura ${T.END.toFixed(2)} s (máx. 45 s)`);
  for (const a of avisos) console.log('   aviso: ' + a);
  if (errs.length) { fallos++; console.log('   ERRORES:\n     ' + errs.join('\n     ')); } else console.log(`   OK (${n} momentos)`);
}
process.exit(fallos ? 1 : 0);
