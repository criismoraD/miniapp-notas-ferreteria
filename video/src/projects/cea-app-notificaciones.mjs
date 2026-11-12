// GROUP CEA · «Notificaciones del Portal» para clientes y asesores — vertical 9:16, ≈ 45 s.
// Guion visual en src/lib/cea/app-notificaciones.mjs; pantallas de Android en src/lib/cea/android.mjs.
import { LAYOUT_V } from '../lib/cea/tutorial.mjs';
import { storyboardNotificaciones } from '../lib/cea/app-notificaciones.mjs';

export async function buildStoryboard(tl) {
  return storyboardNotificaciones(tl, LAYOUT_V, { output: `group-cea_app-portal-notificaciones_${Math.round(tl.duration)}s_9x16.mp4` });
}
