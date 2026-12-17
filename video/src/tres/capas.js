// Capa 3D «híbrida» (Nivel 2 con personas 2D): fondo TRANSPARENTE y solo unos pocos elementos 3D —el búho
// presentador y algunas piezas (el «?», un libro, la tesis, el escudo, el marcador)—, cada uno dibujado en su propio
// rectángulo de pantalla. Node (src/lib/cea/jurado2.mjs) arma la escena 2D (sala, jurado, tesista), decide dónde va
// cada pieza 3D (la ancla a la cámara 2D) y la compone en la capa que le toca (detrás o delante de las personas).
//
// cuadro({ t, boca, habla, buho: { rect, podio, extra }, piezas: [{ id, rect, p }] })
//   → { capas: [{ id, rect (px de salida, recortado a la pantalla), img (WebP con alfa en base64) }] }
// Cada pieza se dibuja y se lee por separado (aunque los rectángulos se crucen, cada recorte trae solo su pieza).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, M, brillo, sombra } from './piezas.js';
import { crearBuho } from './buho3d.js';
import { luzEstudio, animBuho } from './escenario.js';
import { clamp } from './anim.js';

export function crearCapas({ W: WS, H: HS, escala = 0.8 }) {
  const W = Math.round(WS * escala), H = Math.round(HS * escala);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  document.body.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // ---- búho (escena propia) con su podio (solo cuando hace de presentador en una esquina)
  const escB = new THREE.Scene();
  escB.environment = env;
  escB.environmentIntensity = 0.75;
  luzEstudio(escB, 0.95);
  const buho = crearBuho();
  escB.add(buho.raiz);
  const podio = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 64), M.brillo(C.navyM, { roughness: 0.3 }));
  base.position.y = -0.05;
  base.material.envMap = env;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.014, 10, 96), M.oro());
  aro.material.envMap = env;
  aro.rotation.x = Math.PI / 2;
  const luzPodio = brillo(C.oroL, 1.6, 0.35);
  luzPodio.position.set(0, -0.02, 0);
  podio.add(base, aro, luzPodio);
  const sombraB = sombra(1.25, 0.8, 0.5);
  escB.add(podio, sombraB);
  const camB = new THREE.PerspectiveCamera(22, 1, 0.1, 50);

  /** Escena para una pieza: luces de estudio y reflejos del entorno en los metales. */
  function escenaPieza({ luz = 1 } = {}) {
    const e = new THREE.Scene();
    luzEstudio(e, luz);
    return e;
  }
  function metales(escena) {
    escena.traverse((o) => {
      for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
        if (m.isMeshStandardMaterial && m.metalness > 0.5) { m.envMap = env; m.envMapIntensity = 1; m.needsUpdate = true; }
      }
    });
  }
  return { renderer, env, escB, buho, podio, sombraB, camB, W, H, k: escala, escenaPieza, metales };
}

// Encuadre del búho dentro de su rectángulo: los pies quedan a PIE_BUHO de la altura (desde arriba).
export const PIE_BUHO = 0.889;

export function crearMotorCapas(E, piezas, plan) {
  const { renderer, escB, buho, podio, sombraB, camB, W, H, k: KS } = E;
  for (const p of Object.values(piezas)) if (p.escena) E.metales(p.escena);
  const { exprEn, gesto } = animBuho(plan.buho || {});
  const lienzo2d = document.createElement('canvas');
  const g2 = lienzo2d.getContext('2d');

  /** Rectángulo de salida (px de 1080×1920) → píxeles del lienzo, recortado a la pantalla. */
  function aLienzo(r) {
    const x0 = Math.max(0, Math.floor(r[0] * KS)), y0 = Math.max(0, Math.floor(r[1] * KS));
    const x1 = Math.min(W, Math.ceil((r[0] + r[2]) * KS)), y1 = Math.min(H, Math.ceil((r[1] + r[3]) * KS));
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }
  function dibujar(escena, camara, r) {
    // viewport con el rectángulo completo (puede salirse de la pantalla); scissor solo en la parte visible
    const vx = Math.round(r[0] * KS), vy = Math.round(r[1] * KS), vw = Math.round(r[2] * KS), vh = Math.round(r[3] * KS);
    const c = aLienzo(r);
    if (c.w <= 1 || c.h <= 1) return null;
    renderer.setViewport(vx, H - vy - vh, vw, vh);
    renderer.setScissor(c.x0, H - c.y1, c.w, c.h);
    renderer.setScissorTest(true);
    renderer.clear(true, true, true);
    renderer.render(escena, camara);
    return c;
  }
  function leer(id, c, formato, calidad) {
    lienzo2d.width = c.w; lienzo2d.height = c.h;
    g2.clearRect(0, 0, c.w, c.h);
    g2.drawImage(renderer.domElement, c.x0, c.y0, c.w, c.h, 0, 0, c.w, c.h);
    const img = lienzo2d.toDataURL(formato === 'png' ? 'image/png' : 'image/webp', calidad);
    return { id, rect: [c.x0 / KS, c.y0 / KS, c.w / KS, c.h / KS], img };
  }

  function cuadro({ t, boca = 0, habla = 0, buho: ob = null, piezas: lista = [], formato = 'webp', calidad = 0.92, medir = false }) {
    const perf = [performance.now()];
    const capas = [];
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.clear(true, true, true);
    for (const it of lista) {
      const P = piezas[it.id];
      if (!P) throw new Error(`Pieza 3D desconocida: ${it.id}`);
      const r = it.rect;
      if (!r || r[2] < 4 || r[3] < 4) continue;
      P.actualizar(t, it.p || {}, r);
      const cam = P.camara;
      cam.aspect = r[2] / r[3];
      cam.updateProjectionMatrix();
      const c = dibujar(P.escena, cam, r);
      if (c) capas.push(leer(it.id, c, formato, calidad));
    }
    if (medir) perf.push(performance.now());
    if (ob && ob.rect && ob.rect[2] > 4) {
      const ex = exprEn(t);
      const hablaB = ob.mudo ? 0 : habla, bocaB = ob.mudo ? 0 : boca;
      buho.actualizar({ t, expr: ob.expr || ex.expr, tExpr: ob.expr ? ob.tExpr ?? ex.t0 : ex.t0, boca: bocaB, habla: hablaB, ...gesto(t), ...(ob.extra || {}) });
      const r = ob.rect;
      camB.aspect = r[2] / r[3];
      camB.fov = 22;
      camB.position.set(0, 0.92, 3.75);
      camB.lookAt(0, 0.58, 0);
      camB.updateProjectionMatrix();
      const kp = clamp(ob.podio ?? 1);
      podio.visible = kp > 0.02;
      podio.scale.setScalar(Math.max(0.02, kp));
      podio.position.y = (1 - kp) * -0.12;
      sombraB.visible = kp < 0.98;
      sombraB.material.opacity = 0.5 * (1 - kp) * (ob.sombra ?? 1);
      const c = dibujar(escB, camB, r);
      if (c) capas.push(leer('buho', c, formato, calidad));
    }
    if (medir) perf.push(performance.now());
    renderer.setScissorTest(false);
    return { capas, perf: medir ? perf.slice(1).map((v, i) => Math.round(v - perf[i])) : null };
  }
  return { cuadro };
}
