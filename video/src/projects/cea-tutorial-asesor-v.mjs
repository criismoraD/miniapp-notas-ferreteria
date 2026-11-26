// GROUP CEA · Tutorial del Portal del Asesor — versión VERTICAL 9:16 con el celular (≈ 56 s).
// Guion visual y locución compartidos con la versión horizontal: src/lib/cea/tutorial-asesor.mjs.
import { LAYOUT_V } from '../lib/cea/tutorial.mjs';
import { storyboardAsesor } from '../lib/cea/tutorial-asesor.mjs';

export async function buildStoryboard(tl) {
  return storyboardAsesor(tl, LAYOUT_V, { output: 'group-cea_tutorial-portal-asesor_56s_9x16.mp4' });
}
