// GROUP CEA · «EL JURADO PREGUNTA – NIVEL 3» · 10 (tercera tanda: diálogo con varias voces y gancho tipo meme).
// Plantilla src/lib/cea/jurado3/plantilla.mjs con la ficha src/lib/cea/jurado3/v10.mjs.
import { jurado2Storyboard } from '../lib/cea/jurado2.mjs';
import { crearProyecto3 } from '../lib/cea/jurado3/plantilla.mjs';
import V from '../lib/cea/jurado3/v10.mjs';

export function buildStoryboard(tl) {
  return jurado2Storyboard(tl, crearProyecto3(V, tl));
}
