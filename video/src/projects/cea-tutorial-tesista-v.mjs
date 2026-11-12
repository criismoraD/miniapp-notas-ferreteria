// GROUP CEA · Tutorial del Portal del Cliente (tesista) — versión VERTICAL 9:16 con el celular (≈ 56 s).
// Guion visual y locución compartidos con la versión horizontal: src/lib/cea/tutorial-tesista.mjs.
import { LAYOUT_V } from '../lib/cea/tutorial.mjs';
import { storyboardTesista } from '../lib/cea/tutorial-tesista.mjs';

export async function buildStoryboard(tl) {
  return storyboardTesista(tl, LAYOUT_V, { output: 'group-cea_tutorial-portal-tesista_56s_9x16.mp4' });
}
