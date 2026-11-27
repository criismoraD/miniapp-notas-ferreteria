// GROUP CEA · «EL JURADO PREGUNTA – NIVEL 2» · 3 — ¿Cómo operacionalizaste tus variables?
// Plantilla de los videos 3 a 10 (src/lib/cea/jurado2/plantilla.mjs) con la ficha src/lib/cea/jurado2/v03.mjs.
import { jurado2Storyboard } from '../lib/cea/jurado2.mjs';
import { crearProyecto } from '../lib/cea/jurado2/plantilla.mjs';
import V from '../lib/cea/jurado2/v03.mjs';

export function buildStoryboard(tl) {
  return jurado2Storyboard(tl, crearProyecto(V));
}
