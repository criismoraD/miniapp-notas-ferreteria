// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» 5 — ¿Cómo determinaste tu población y muestra?
// Escenas, búho y efectos en src/lib/cea/jurado-guiones.mjs (GUIONES[5]); motor común en src/lib/cea/jurado.mjs.
import { juradoStoryboard } from '../lib/cea/jurado.mjs';
import { GUIONES } from '../lib/cea/jurado-guiones.mjs';

export const buildStoryboard = (tl) => juradoStoryboard(tl, GUIONES[5]);
