// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» 10 — ¿Qué mejorarías si volvieras a realizar tu investigación?
// Escenas, búho y efectos en src/lib/cea/jurado-guiones.mjs (GUIONES[10]); motor común en src/lib/cea/jurado.mjs.
import { juradoStoryboard } from '../lib/cea/jurado.mjs';
import { GUIONES } from '../lib/cea/jurado-guiones.mjs';

export const buildStoryboard = (tl) => juradoStoryboard(tl, GUIONES[10]);
