// GROUP CEA · Tutorial del Portal del Cliente (tesista) — versión HORIZONTAL 16:9 con la laptop (≈ 56 s).
// Guion visual y locución compartidos con la versión vertical: src/lib/cea/tutorial-tesista.mjs.
import { LAYOUT_H } from '../lib/cea/tutorial.mjs';
import { storyboardTesista } from '../lib/cea/tutorial-tesista.mjs';

export async function buildStoryboard(tl) {
  return storyboardTesista(tl, LAYOUT_H, { output: 'group-cea_tutorial-portal-tesista_56s_16x9.mp4' });
}
