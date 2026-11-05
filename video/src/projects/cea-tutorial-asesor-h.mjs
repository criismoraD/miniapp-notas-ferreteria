// GROUP CEA · Tutorial del Portal del Asesor — versión HORIZONTAL 16:9 con la laptop (≈ 56 s).
// Guion visual y locución compartidos con la versión vertical: src/lib/cea/tutorial-asesor.mjs.
import { LAYOUT_H } from '../lib/cea/tutorial.mjs';
import { storyboardAsesor } from '../lib/cea/tutorial-asesor.mjs';

export async function buildStoryboard(tl) {
  return storyboardAsesor(tl, LAYOUT_H, { output: 'group-cea_tutorial-portal-asesor_56s_16x9.mp4' });
}
