// Plantilla común de «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (9:16, lienzo 2D puro, sin Chromium).
// Capas de cada fotograma (de atrás hacia adelante):
//   fondo azul con signos de cita flotando · polvo dorado · ESCENARIO (escenas del video, con cámara: golpes de zoom
//   y sacudidas) · barra de la serie · pista de errores/pasos · cabeceras · tarjeta de marca · personaje del video
//   (jurado con paletas o tesista en su escritorio) · búho CEA (pico con la voz, expresiones con cambio seco) ·
//   reacciones · subtítulos karaoke · efectos encima · viñeta.
// Cada video define G (ver v01.mjs): escenas [{ desde, hasta, dibujar(ctx, t) }], buho { claves, x, y, w },
// jurado { ficha, claves, asiente, niega, aplaude, paletas, pos } o tesista { ficha, claves, asiente, niega, aplaude,
// teclear, pos }, reacciones(ctx, t), subs { claves, excluir },
// pista(t), cabeceras [], marca {}, camara(t) → { z, sx, sy }, rojo(t), destello(t), encima(ctx, t), cues, T, output.
import { clamp } from '../../core.mjs';
import { voiceCurves } from '../buho.mjs';
import { W, H, eo, sstep } from './base.mjs';
import { fondo, vineta, polvo, destello } from './fondo.mjs';
import { prepararSubs, dibujarSubs } from './subtitulos.mjs';
import { tesistaEscritorio, juradoMesa, buho } from './personajes.mjs';
import { barraSerie, pista, cabeceraError, tarjetaMarca } from './piezas.mjs';

export function apa7Storyboard(tl, G) {
  const END = tl.duration;
  const voz = voiceCurves(tl.env.buho, tl.envRate);
  const subs = prepararSubs(tl, G.subs || {});
  const tes = G.tesista ? tesistaEscritorio(G.tesista.ficha, G.tesista) : null;
  const jur = G.jurado ? juradoMesa(G.jurado.ficha, G.jurado) : null;
  const escenas = G.escenas.map((e, i) => ({ salida: 0.28, ...e, i }));

  function renderFrame(ctx, t) {
    const cam = G.camara ? G.camara(t) : { z: 1, sx: 0, sy: 0 };
    fondo(ctx, t, { cam: [cam.sx, cam.sy], rojo: G.rojo ? G.rojo(t) : 0 });
    polvo(ctx, t, { a: 0.55 });
    // ---- escenario
    ctx.save();
    ctx.translate(540 + cam.sx, 760 + cam.sy);
    ctx.scale(cam.z, cam.z);
    ctx.translate(-540, -760);
    for (const e of escenas) {
      if (t < e.desde - 1e-6 || t >= e.hasta + e.salida) continue;
      ctx.save();
      if (t > e.hasta && !e.sinSalida) {
        const u = clamp((t - e.hasta) / e.salida);
        ctx.globalAlpha *= 1 - sstep(u);
        ctx.translate(-eo(u) * 260, -eo(u) * 30);
      }
      e.dibujar(ctx, t);
      ctx.restore();
    }
    ctx.restore();
    // ---- interfaz fija
    const aBarra = G.barraAlpha ? G.barraAlpha(t) : 1;
    barraSerie(ctx, t, { alpha: aBarra });
    if (G.pista) pista(ctx, t, G.pista(t));
    for (const c of G.cabeceras || []) cabeceraError(ctx, t, c);
    if (G.marca) tarjetaMarca(ctx, t, G.marca);
    // ---- personajes
    if (tes) tes(ctx, t, G.tesista.pos || {});
    if (jur) jur(ctx, t, G.jurado.pos || {});
    buho(ctx, t, { ...G.buho, claves: G.buho.claves, voz });
    G.reacciones?.(ctx, t);
    // ---- textos y efectos
    dibujarSubs(ctx, t, subs, { y: G.subY ?? 1226, alpha: G.subsAlpha ? G.subsAlpha(t) : 1 });
    G.encima?.(ctx, t);
    vineta(ctx, 0.42);
    if (G.destello) destello(ctx, G.destello(t));
  }

  return { duration: END, T: G.T || {}, cues: G.cues || [], renderFrame, output: G.output, width: W, height: H, crf: G.crf ?? 18 };
}
