// Plantilla común de «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (9:16, lienzo 2D puro, sin Chromium).
// Capas de cada fotograma (de atrás hacia adelante):
//   fondo azul con signos de cita flotando · polvo dorado · MUNDO (opcional: hojas de la tesis en 3D y estelas del viaje)
//   · ESCENARIO (escenas del video, con cámara: golpes de zoom, sacudidas y deriva; el búho va aquí, antes de las
//   escenas, cuando se asoma DETRÁS de una tarjeta) · barra de la serie · pista de errores/pasos · cabeceras · tarjeta de
//   marca · personaje del video (opcional) · búho CEA (pico con la voz, expresiones con cambio seco; fijo o movido por
//   un director con claves de posición) · reacciones · subtítulos karaoke · efectos encima · viñeta.
// Salida de cada escena: por defecto se desliza a la izquierda; pasa: 'camara' (vuela junto a la cámara: crece y se
// desvanece, el viaje avanza) o 'fondo' (se aleja hacia el punto de fuga, la cámara retrocede).
// Cada video define G (ver v01.mjs): escenas [{ desde, hasta, dibujar(ctx, t), pasa }], buho { claves, x, y, w } o
// buho { claves, glow } + director (viaje.mjs → directorBuho), mundo(ctx, t, cam),
// jurado { ficha, claves, asiente, niega, aplaude, paletas, pos } o tesista { ficha, claves, asiente, niega, aplaude,
// teclear, pos }, reacciones(ctx, t), subs { claves, excluir },
// pista(t), cabeceras [], marca {}, camara(t) → { z, sx, sy }, rojo(t), destello(t), encima(ctx, t), cues, T, output.
import { clamp } from '../../core.mjs';
import { voiceCurves } from '../buho.mjs';
import { W, H, eo, eio, sstep, escalarEn } from './base.mjs';
import { fondo, vineta, polvo, destello } from './fondo.mjs';
import { prepararSubs, dibujarSubs } from './subtitulos.mjs';
import { tesistaEscritorio, juradoMesa, buho } from './personajes.mjs';
import { barraSerie, pista, cabeceraError, tarjetaMarca } from './piezas.mjs';
import { dibujarBuho, VP } from './viaje.mjs';

export function apa7Storyboard(tl, G) {
  const END = tl.duration;
  const voz = voiceCurves(tl.env.buho, tl.envRate);
  const subs = prepararSubs(tl.extraSubs?.length ? { ...tl, segments: [...tl.segments, ...tl.extraSubs].sort((a, b) => a.start - b.start) } : tl, G.subs || {});
  const tes = G.tesista ? tesistaEscritorio(G.tesista.ficha, G.tesista) : null;
  const jur = G.jurado ? juradoMesa(G.jurado.ficha, G.jurado) : null;
  const escenas = G.escenas.map((e, i) => ({ salida: 0.28, ...e, i }));

  function renderFrame(ctx, t) {
    const cam = G.camara ? G.camara(t) : { z: 1, sx: 0, sy: 0 };
    fondo(ctx, t, { cam: [cam.sx, cam.sy], rojo: G.rojo ? G.rojo(t) : 0 });
    polvo(ctx, t, { a: 0.55 });
    G.mundo?.(ctx, t, cam);
    const est = G.director ? G.director.estado(t) : null;
    const pintarBuho = () => dibujarBuho(ctx, t, est, { claves: G.buho.claves, voz, glow: G.buho.glow ?? 0.85 });
    // búho DETRÁS de las tarjetas (en coordenadas de pantalla: no salta al cambiar de capa)
    if (est && est.capa === 'detras') pintarBuho();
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
        if (e.pasa === 'camara') {
          // vuela junto a la cámara: crece desde el punto de fuga y se desvanece
          escalarEn(ctx, VP.x, VP.y, 1 + 1.6 * u * u + 0.3 * u);
          ctx.globalAlpha *= 1 - sstep(u * 2.2);
        } else if (e.pasa === 'fondo') {
          // se aleja hacia el punto de fuga
          const sc = 1 - 0.62 * eo(u);
          escalarEn(ctx, VP.x, VP.y, sc);
          ctx.globalAlpha *= 1 - sstep(u * 1.8);
        } else {
          ctx.globalAlpha *= 1 - sstep(u);
          ctx.translate(-eo(u) * 260, -eo(u) * 30);
        }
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
    if (!est) buho(ctx, t, { ...G.buho, claves: G.buho.claves, voz });
    else if (est.capa !== 'detras') pintarBuho();
    G.reacciones?.(ctx, t);
    // ---- textos y efectos
    dibujarSubs(ctx, t, subs, { y: G.subY ?? 1226, alpha: G.subsAlpha ? G.subsAlpha(t) : 1 });
    G.encima?.(ctx, t);
    vineta(ctx, 0.42);
    if (G.destello) destello(ctx, G.destello(t));
  }

  return { duration: END, T: G.T || {}, cues: G.cues || [], renderFrame, output: G.output, width: W, height: H, crf: G.crf ?? 18 };
}
