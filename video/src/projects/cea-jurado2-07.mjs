// GROUP CEA · «EL JURADO PREGUNTA – NIVEL 2» · 7 — plantilla de los videos 3 a 10
// (src/lib/cea/jurado2/plantilla.mjs) con la ficha src/lib/cea/jurado2/v07.mjs.
import { jurado2Storyboard } from '../lib/cea/jurado2.mjs';
import { crearProyecto } from '../lib/cea/jurado2/plantilla.mjs';
import V from '../lib/cea/jurado2/v07.mjs';

export function buildStoryboard(tl) {
  return jurado2Storyboard(tl, crearProyecto(V));
}
