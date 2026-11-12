// GROUP CEA · «Instala la app del Portal» (APK con QR o enlace) — vertical 9:16, ≈ 45 s.
// Guion visual en src/lib/cea/app-instalar.mjs; pantallas de Android en src/lib/cea/android.mjs.
import { LAYOUT_V } from '../lib/cea/tutorial.mjs';
import { storyboardInstalar } from '../lib/cea/app-instalar.mjs';

export async function buildStoryboard(tl) {
  return storyboardInstalar(tl, LAYOUT_V, { output: `group-cea_app-portal-instalar-apk_${Math.round(tl.duration)}s_9x16.mp4` });
}
