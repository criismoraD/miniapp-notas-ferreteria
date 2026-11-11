// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» 3 — ¿Por qué elegiste ese tipo de investigación?
// Escenas, búho y efectos en src/lib/cea/jurado-guiones.mjs (GUIONES[3]); motor común en src/lib/cea/jurado.mjs.
import { juradoStoryboard } from '../lib/cea/jurado.mjs';
import { GUIONES } from '../lib/cea/jurado-guiones.mjs';

export const buildStoryboard = (tl) => juradoStoryboard(tl, GUIONES[3]);
