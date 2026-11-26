// Escenario 3D común (three.js en Chromium sin pantalla): fondo, luces, piso con retícula, polvo dorado, trazos de luz,
// cámara con transiciones entre «sets» y el búho presentador en su propia capa (siempre en el mismo lugar de la pantalla).
//
// Cada video define sus sets (src/tres/<serie>/vNN.js): { grupo, desde, hasta, actualizar(t), camara(t) } donde la cámara
// devuelve { pos, mira, fov, dy } en coordenadas del set (dy: desplazamiento vertical del encuadre en píxeles; positivo
// = el centro de la toma sube en pantalla, para dejar sitio a la tarjeta de respuesta).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, M, brillo, polvo, trazos, sombra, lienzo, textura } from './piezas.js';
import { crearBuho } from './buho3d.js';
import { clamp, lerp, eio, eio5, mezclar, resorte } from './anim.js';

export const SEP = 40;     // separación entre sets en el eje x

function fondo() {
  const c = lienzo(540, 960), g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 960);
  v.addColorStop(0, '#0C2A57'); v.addColorStop(0.45, '#081F45'); v.addColorStop(1, '#020B1E');
  g.fillStyle = v; g.fillRect(0, 0, 540, 960);
  const r = g.createRadialGradient(270, 440, 10, 270, 440, 520);
  r.addColorStop(0, 'rgba(52,108,190,0.42)'); r.addColorStop(0.5, 'rgba(24,66,140,0.16)'); r.addColorStop(1, 'rgba(10,30,70,0)');
  g.fillStyle = r; g.fillRect(0, 0, 540, 960);
  const o = g.createRadialGradient(270, 980, 10, 270, 980, 420);
  o.addColorStop(0, 'rgba(200,155,60,0.12)'); o.addColorStop(1, 'rgba(200,155,60,0)');
  g.fillStyle = o; g.fillRect(0, 0, 540, 960);
  const vi = g.createRadialGradient(270, 470, 260, 270, 470, 720);
  vi.addColorStop(0, 'rgba(0,0,0,0)'); vi.addColorStop(1, 'rgba(0,4,14,0.6)');
  g.fillStyle = vi; g.fillRect(0, 0, 540, 960);
  return textura(c);
}

let _texPiso = null;
function texPiso() {
  if (_texPiso) return _texPiso;
  const N = 1024, c = lienzo(N, N), g = c.getContext('2d');
  const r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  r.addColorStop(0, 'rgba(36,88,165,0.62)'); r.addColorStop(0.35, 'rgba(20,58,120,0.42)');
  r.addColorStop(0.7, 'rgba(10,34,78,0.16)'); r.addColorStop(1, 'rgba(6,20,50,0)');
  g.fillStyle = r; g.fillRect(0, 0, N, N);
  // retícula dorada que se desvanece hacia el borde
  for (let i = 0; i <= 24; i++) {
    const p = (i / 24) * N;
    for (const [x0, y0, x1, y1] of [[p, 0, p, N], [0, p, N, p]]) {
      const lg = g.createLinearGradient(x0, y0, x1, y1);
      const d = Math.abs(p - N / 2) / (N / 2);
      const a = Math.max(0, 0.2 * (1 - d * 1.15));
      lg.addColorStop(0, 'rgba(214,170,80,0)'); lg.addColorStop(0.5, `rgba(214,170,80,${a})`); lg.addColorStop(1, 'rgba(214,170,80,0)');
      g.strokeStyle = lg; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  }
  // anillos concéntricos
  for (const [rr, a] of [[0.16, 0.22], [0.3, 0.14], [0.44, 0.07]]) {
    g.strokeStyle = `rgba(242,201,106,${a})`; g.lineWidth = 3;
    g.beginPath(); g.arc(N / 2, N / 2, rr * N, 0, Math.PI * 2); g.stroke();
  }
  _texPiso = textura(c);
  return _texPiso;
}

/** Piso (disco con retícula), resplandor de fondo, polvo y trazos de luz para un set. */
export function ambiente(semilla = 1, { radio = 9, polvoN = 150, trazosN = 4, glow = 1 } = {}) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: texPiso(), transparent: true, depthWrite: false, toneMapped: false });
  mat.userData.siempreTransp = true;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), mat);
  piso.rotation.x = -Math.PI / 2;
  piso.renderOrder = 1;
  g.add(piso);
  const b2 = brillo(C.oroL, 4.5, 0.08 * glow);
  b2.position.set(0, 0.2, -1.5);
  g.add(b2);
  const p = polvo(polvoN, [9, 6, 9], semilla * 13 + 5);
  g.add(p);
  const tz = trazos(trazosN, semilla * 7 + 3);
  g.add(tz);
  g.userData.mover = (t) => p.userData.mover(t);
  return g;
}

// ------------------------------------------------------------------ escenario
export function crearEscenario({ W: WS, H: HS, escala = 1 }) {
  const W = Math.round(WS * escala), H = Math.round(HS * escala);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;
  document.body.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const escena = new THREE.Scene();
  escena.environment = env;
  escena.environmentIntensity = 0.55;
  escena.background = fondo();
  const luces = luzEstudio(escena);

  const cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 300);

  // ---- capa del búho (escena propia, cámara fija, recorte de pantalla)
  const escB = new THREE.Scene();
  escB.environment = env;            // el búho sí lleva entorno: sin él se ve oscuro y se pierde contra el fondo
  escB.environmentIntensity = 0.75;
  luzEstudio(escB, 0.95);
  const buho = crearBuho();
  escB.add(buho.raiz);
  const podio = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 64), M.brillo(C.navyM, { roughness: 0.3 }));
  base.position.y = -0.05;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.014, 10, 96), M.oro());
  aro.rotation.x = Math.PI / 2; aro.position.y = 0.0;
  const luzPodio = brillo(C.oroL, 1.6, 0.35);
  luzPodio.position.set(0, -0.02, 0);
  podio.add(base, aro, luzPodio, sombra(1.4, 0.9, 0.5));
  escB.add(podio);
  const camB = new THREE.PerspectiveCamera(22, 1, 0.1, 50);

  return { renderer, escena, cam, escB, buho, podio, camB, luces, W, H, k: escala, env };
}

export function luzEstudio(escena, k = 1) {
  const hemi = new THREE.HemisphereLight('#AFC6FF', '#0A1730', 0.65 * k);
  const key = new THREE.DirectionalLight('#FFE4BC', 2.3 * k);
  key.position.set(4, 8, 7);
  const rim = new THREE.DirectionalLight('#5E98FF', 2.6 * k);
  rim.position.set(-6, 5, -6);
  const fill = new THREE.DirectionalLight('#D9A94C', 0.55 * k);
  fill.position.set(3, 1.5, 6);
  escena.add(hemi, key, rim, fill, key.target, rim.target, fill.target);
  return { hemi, key, rim, fill };
}

// ------------------------------------------------------------------ motor de fotogramas
/**
 * sets: [{ grupo, desde, hasta, actualizar(t), camara(t), x }] (desde/hasta: índices de bloque del guion)
 * plan: { sw: [inicio de cada bloque…, fin], trans: duración de las transiciones, buho: { claves, rect, gestos } }
 */
export function crearMotor(E, sets, plan) {
  const { renderer, escena, cam, escB, buho, podio, camB, W, H, k: KS } = E;
  sets.forEach((s, i) => {
    s.x = s.x ?? i * SEP;
    s.grupo.position.x = s.x;
    escena.add(s.grupo);
  });
  // Reflejos del entorno solo en los metales (dorado): en SwiftShader el mapa de entorno global cuesta ~0.5 s por
  // fotograma cuando las superficies llenan la pantalla; el resto se ilumina con las luces de estudio.
  if ((plan.env ?? 'oro') === 'oro') {
    escena.environment = null;
    escena.traverse((o) => {
      for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
        if (m.isMeshStandardMaterial && m.metalness > 0.5) { m.envMap = E.env; m.envMapIntensity = 1; m.needsUpdate = true; }
      }
    });
    E.luces.hemi.intensity *= 1.45;
  }
  const sw = plan.sw;
  const TR = plan.trans ?? 0.6;
  const inicio = (s) => (s.desde === 0 ? -1 : sw[s.desde]);
  const fin = (s) => sw[s.hasta + 1] ?? 1e9;
  // transición k: entre el set que termina en el bloque k-1 y el que empieza en k
  const cortes = sets.slice(1).map((s, i) => ({ t: sw[s.desde], a: sets[i], b: s, tipo: s.entrada || 'barrido' }));

  function poseMundo(s, t) {
    const p = s.camara(t);
    return { pos: [p.pos[0] + s.x, p.pos[1], p.pos[2]], mira: [p.mira[0] + s.x, p.mira[1], p.mira[2]], fov: p.fov ?? 32, dy: p.dy ?? 0, roll: p.roll ?? 0 };
  }

  function camaraEn(t) {
    for (const c of cortes) {
      const a = c.t - TR / 2, b = c.t + TR / 2;
      if (t >= a && t < b) {
        const u = (t - a) / TR;
        const A = poseMundo(c.a, Math.min(t, fin(c.a) + TR / 2)), B = poseMundo(c.b, t);
        if (c.tipo === 'corte') return u < 0.5 ? A : B;
        const k = c.tipo === 'zoom' ? eio5(u) : eio(u);
        const pos = mezclar(A.pos, B.pos, k), mira = mezclar(A.mira, B.mira, k);
        // barrido: arco suave hacia atrás para que se vea el desplazamiento
        if (c.tipo === 'barrido') { pos[2] += Math.sin(u * Math.PI) * 2.2; pos[1] += Math.sin(u * Math.PI) * 0.6; }
        if (c.tipo === 'subida') { pos[1] += Math.sin(u * Math.PI) * 3; mira[1] += Math.sin(u * Math.PI) * 2; }
        return { pos, mira, fov: lerp(A.fov, B.fov, k), dy: lerp(A.dy, B.dy, k), roll: lerp(A.roll, B.roll, k) + (c.tipo === 'barrido' ? Math.sin(u * Math.PI) * 0.06 : 0) };
      }
    }
    const s = sets.find((s) => t >= inicio(s) && t < fin(s)) || sets[sets.length - 1];
    return poseMundo(s, t);
  }

  function colocar(cm, pose) {
    cm.position.set(...pose.pos);
    cm.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
    cm.lookAt(...pose.mira);
    cm.fov = pose.fov;
    if (pose.dy) cm.setViewOffset(W, H, 0, pose.dy * KS, W, H); else cm.clearViewOffset();
    cm.updateProjectionMatrix();
  }

  const proy = new THREE.Vector3();
  const _px = new Uint8Array(4);
  const tmpCam = new THREE.PerspectiveCamera(32, W / H, 0.05, 300);
  /** Velocidad en pantalla (px por fotograma) del centro de la toma: para el desenfoque de movimiento en Node. */
  function velocidad(t, fps) {
    const p1 = camaraEn(t), p0 = camaraEn(t - 1 / fps);
    colocar(tmpCam, p0);
    tmpCam.updateMatrixWorld();
    proy.set(...p1.mira).project(tmpCam);
    const a = [proy.x, proy.y];
    proy.set(...p0.mira).project(tmpCam);
    return [((a[0] - proy.x) * W) / 2 / KS, (-(a[1] - proy.y) * H) / 2 / KS];
  }

  // ---- búho: claves de expresión, rectángulo en pantalla y gestos
  const { exprEn, rectEn, gesto } = animBuho(plan.buho || {});

  function cuadro({ t, fps = 30, boca = 0, habla = 0, calidad = 0.93, sinBuho = false, medir = false }) {
    // sets visibles: el actual y los que participan de una transición
    for (const s of sets) {
      const vis = t >= inicio(s) - TR && t < fin(s) + TR;
      s.grupo.visible = vis;
      if (vis) { s.actualizar(t); s.grupo.traverse((o) => o.userData.mover && o.userData.mover(t)); }
    }
    colocar(cam, camaraEn(t));
    const gl = renderer.getContext();
    const perf = [performance.now()];
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.clear();
    renderer.render(escena, cam);
    if (medir) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); perf.push(performance.now()); }

    // búho
    const r = rectEn(t);
    if (!sinBuho && r[2] > 4) {
      const ex = exprEn(t);
      buho.actualizar({ t, expr: ex.expr, tExpr: ex.t0, boca, habla, ...gesto(t) });
      const [x, y, w, h] = r.map((v) => Math.round(v * KS));
      camB.aspect = w / h;
      camB.fov = 22;
      const d = 3.75;
      camB.position.set(0, 0.92, d);
      camB.lookAt(0, 0.58, 0);
      camB.updateProjectionMatrix();
      podio.visible = true;
      renderer.setViewport(x, H - y - h, w, h);
      renderer.setScissor(x, H - y - h, w, h);
      renderer.setScissorTest(true);
      renderer.clearDepth();
      renderer.render(escB, camB);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, W, H);
    }
    if (medir) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); perf.push(performance.now()); }
    const img = renderer.domElement.toDataURL('image/jpeg', calidad);
    if (medir) perf.push(performance.now());
    return { img, vel: velocidad(t, fps), perf: medir ? perf.slice(1).map((v, i) => Math.round(v - perf[i])) : null };
  }

  return { cuadro, camaraEn };
}

// ------------------------------------------------------------------ animación del búho (compartida)
/** B: { claves [[t, expr]], rect [[t, [x, y, w, h], d?]], gestos [[a, b, tipo]] } → { exprEn(t), rectEn(t), gesto(t) }. */
export function animBuho(B = {}) {
  const claves = B.claves || [[0, 'neutral']];
  function exprEn(t) {
    let i = 0;
    while (i + 1 < claves.length && claves[i + 1][0] <= t) i++;
    return { expr: claves[i][1], t0: claves[i][0] };
  }
  const rects = B.rect || [[0, [340, 1420, 400, 480]]];
  function rectEn(t) {
    let i = 0;
    while (i + 1 < rects.length && rects[i + 1][0] <= t) i++;
    const r0 = rects[i][1];
    if (i + 1 < rects.length) {
      const [t1, r1] = rects[i + 1];
      const d = rects[i + 1][2] ?? 0.5;
      if (t > t1 - d) {
        const k = eio((t - (t1 - d)) / d);
        return r0.map((v, j) => lerp(v, r1[j], k));
      }
    }
    return r0;
  }
  const gestos = B.gestos || [];
  function gesto(t) {
    const e = { alaI: 0.08, alaD: 0.08, alaIx: 0, alaDx: 0, salto: 0, birrete: 0, giro: 0, inclina: 0 };
    for (const [a, b, tipo] of gestos) {
      const k = clamp(Math.min((t - a) / 0.25, (b - t) / 0.3));
      if (k <= 0 && tipo !== 'birrete') continue;
      if (tipo === 'alas') { e.alaI = lerp(e.alaI, 1.15, k); e.alaD = lerp(e.alaD, 1.15, k); e.salto += Math.max(0, Math.sin((t - a) * 9)) * 0.05 * k; }
      // (giro + = la cara hacia la derecha de la pantalla; alaI = ala del lado izquierdo de la pantalla)
      if (tipo === 'senala') { e.alaD = lerp(e.alaD, 1.35, k); e.alaDx = lerp(0, 0.5, k); e.giro += 0.25 * k; }
      if (tipo === 'senalaI') { e.alaI = lerp(e.alaI, 1.35, k); e.alaIx = lerp(0, 0.5, k); e.giro += -0.25 * k; }
      if (tipo === 'piensa') { e.alaD = lerp(e.alaD, 0.95, k); e.alaDx = lerp(0, 0.95, k); e.inclina += 0.06 * k; }
      if (tipo === 'salto') { const u = clamp((t - a) / 0.5); e.salto += Math.sin(u * Math.PI) * 0.18; }
      if (tipo === 'birrete') { e.birrete = Math.max(e.birrete, t < a ? 0 : resorte(t - a, 2.2, 0.45)); }
      if (tipo === 'mira') { e.giro += (b > 0 ? 0.3 : -0.3) * clamp((t - a) / 0.3); }
      // aleteo (vuelo corto): las dos alas baten rápido
      if (tipo === 'vuela') { const w = Math.sin((t - a) * 26); e.alaI = lerp(e.alaI, 0.7 + 0.6 * w, k); e.alaD = lerp(e.alaD, 0.7 + 0.6 * w, k); }
      // saluda con el ala derecha
      if (tipo === 'saluda') { e.alaD = lerp(e.alaD, 1.5 + 0.25 * Math.sin((t - a) * 14), k); e.alaDx = lerp(0, 0.25, k); }
      // aplaude: las alas se juntan adelante
      if (tipo === 'aplaude') { const w = Math.abs(Math.sin((t - a) * 11)); e.alaI = lerp(e.alaI, 0.9, k); e.alaD = lerp(e.alaD, 0.9, k); e.alaIx = lerp(0, 0.9 + 0.35 * w, k); e.alaDx = lerp(0, 0.9 + 0.35 * w, k); }
      // mirar a un punto: giro libre (b ≥ a; el valor va en el 4.º elemento)
    }
    for (const g of gestos) if (g[2] === 'giro') { const k = clamp(Math.min((t - g[0]) / 0.3, (g[1] - t) / 0.3)); e.giro += (g[3] ?? 0.3) * k; }
    return e;
  }
  return { exprEn, rectEn, gesto };
}
