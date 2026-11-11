// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» 2 — ¿Cuál es el aporte de tu investigación?
// Escenas, búho y efectos en src/lib/cea/jurado-guiones.mjs (GUIONES[2]); motor común en src/lib/cea/jurado.mjs.
import { juradoStoryboard } from '../lib/cea/jurado.mjs';
import { GUIONES } from '../lib/cea/jurado-guiones.mjs';

export const buildStoryboard = (tl) => juradoStoryboard(tl, GUIONES[2]);
