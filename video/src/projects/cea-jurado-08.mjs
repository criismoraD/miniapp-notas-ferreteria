// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» 8 — ¿Qué significan los resultados de tu investigación?
// Escenas, búho y efectos en src/lib/cea/jurado-guiones.mjs (GUIONES[8]); motor común en src/lib/cea/jurado.mjs.
import { juradoStoryboard } from '../lib/cea/jurado.mjs';
import { GUIONES } from '../lib/cea/jurado-guiones.mjs';

export const buildStoryboard = (tl) => juradoStoryboard(tl, GUIONES[8]);
