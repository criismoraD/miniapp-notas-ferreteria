// Piezas 3D procedurales para la estética «3D suave» (three.js, se ejecuta en el navegador).
// Todo se arma con geometría simple (cajas redondeadas, tubos, discos) y materiales PBR mate/brillantes, con los
// colores de GROUP CEA: azul marino #0B2E59, dorado #C89B3C y blanco. Los textos van en texturas de lienzo con
// Montserrat (el motor carga la fuente antes de crear la escena).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  navy: '#0B2E59', navyD: '#061B3A', navyN: '#030E22', navyM: '#16477F', azul: '#2F6BC4', celeste: '#8DC2FF',
  oro: '#C89B3C', oroL: '#F2C96A', oroD: '#8F6A22', crema: '#F5EEDF', papel: '#FBF7EE', blanco: '#FFFFFF',
  tinta: '#0B1B33', gris: '#9AA7BC', rojo: '#E0564B', verde: '#3FC07E',
};

// ------------------------------------------------------------------ materiales
export const M = {
  mate: (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o }),
  // «brillante» sin capa de barniz (clearcoat): en SwiftShader el material físico cuesta el doble por píxel
  brillo: (color, o = {}) => { const { clearcoat, clearcoatRoughness, sheen, ...r } = o; void clearcoat; void clearcoatRoughness; void sheen;
    return new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.05, ...r }); },
  oro: (o = {}) => new THREE.MeshStandardMaterial({ color: '#D9A949', metalness: 0.95, roughness: 0.27, ...o }),
  papel: (o = {}) => new THREE.MeshStandardMaterial({ color: C.papel, roughness: 0.9, ...o }),
  luz: (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o }),
};

/** Recorre un objeto y ajusta la opacidad de todos sus materiales (para entradas y salidas suaves). */
export function opacidad(obj, a) {
  obj.visible = a > 0.003;
  obj.traverse((o) => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (m.userData.op0 === undefined) m.userData.op0 = m.opacity;
      const v = m.userData.op0 * a;
      m.transparent = v < 0.999 || m.userData.siempreTransp === true;
      m.opacity = v;
      if (!m.userData.siempreTransp) m.depthWrite = v > 0.6;
    }
  });
}

/** Clona materiales para poder variar su opacidad o brillo sin afectar a otras piezas. */
export function propio(obj) {
  obj.traverse((o) => {
    if (o.material && !o.userData.compartido) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
  return obj;
}

// ------------------------------------------------------------------ lienzos y textos
export function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
export function textura(c, { srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const fuente = (peso, tam) => `${peso} ${tam}px Montserrat`;
export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
export function degradadoOro(g, x0, y0, x1, y1) {
  const d = g.createLinearGradient(x0, y0, x1, y1);
  d.addColorStop(0, '#A87A2A'); d.addColorStop(0.35, '#D9AA4E'); d.addColorStop(0.55, '#F3CD6E');
  d.addColorStop(0.8, '#C89536'); d.addColorStop(1, '#9E7024');
  return d;
}

/** Texto (una o varias líneas) centrado en un lienzo; devuelve el lienzo. */
export function lienzoTexto(lineas, { w = 1024, h = 256, peso = 800, tam = 120, color = '#FFFFFF', fondo = null, borde = null,
  grosor = 8, radio = 60, ls = 0, interlinea = 1.12, sombra = null, mayus = false, oro = false } = {}) {
  const c = lienzo(w, h);
  const g = c.getContext('2d');
  if (fondo || borde) {
    rr(g, grosor, grosor, w - grosor * 2, h - grosor * 2, radio);
    if (fondo) { g.fillStyle = fondo === 'oro' ? degradadoOro(g, 0, 0, w, h) : fondo; g.fill(); }
    if (borde) { g.lineWidth = grosor; g.strokeStyle = borde === 'oro' ? degradadoOro(g, 0, 0, w, h) : borde; g.stroke(); }
  }
  const ls_ = Array.isArray(lineas) ? lineas : [lineas];
  g.font = fuente(peso, tam);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${ls}px`;
  if (sombra) { g.shadowColor = sombra; g.shadowBlur = tam * 0.25; }
  const alto = tam * interlinea;
  ls_.forEach((s, i) => {
    const y = h / 2 + (i - (ls_.length - 1) / 2) * alto + tam * 0.04;
    g.fillStyle = oro ? degradadoOro(g, 0, y - tam / 2, 0, y + tam / 2) : color;
    g.fillText(mayus ? s.toUpperCase() : s, w / 2, y);
  });
  return c;
}

/** Placa plana con texto (sin iluminación: nítida y con los colores exactos). */
export function placa(lineas, o = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256;
  const tex = textura(lienzoTexto(lineas, { ...o, w, h }));
  const ancho = o.ancho ?? 1;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false });
  mat.userData.siempreTransp = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, (ancho * h) / w), mat);
  m.renderOrder = o.orden ?? 12;
  return m;
}

// ------------------------------------------------------------------ brillos, sombras y partículas
let _texBrillo = null;
function texBrillo() {
  if (_texBrillo) return _texBrillo;
  const c = lienzo(256, 256);
  const g = c.getContext('2d');
  const d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  d.addColorStop(0, 'rgba(255,255,255,1)');
  d.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  d.addColorStop(0.45, 'rgba(255,255,255,0.16)');
  d.addColorStop(0.75, 'rgba(255,255,255,0.04)');
  d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 256, 256);
  _texBrillo = textura(c, { srgb: false });
  return _texBrillo;
}
/** Halo aditivo (imita el «bloom» de un render 3D sin el costo de un pase de posprocesado). */
export function brillo(color = C.oroL, tam = 1, intensidad = 1) {
  const m = new THREE.SpriteMaterial({ map: texBrillo(), color, blending: THREE.AdditiveBlending, transparent: true,
    depthWrite: false, depthTest: true, toneMapped: false, opacity: intensidad });
  m.userData.siempreTransp = true;
  const s = new THREE.Sprite(m);
  s.scale.setScalar(tam);
  s.renderOrder = 30;
  return s;
}

let _texSombra = null;
/** Sombra de contacto suave (mancha radial sobre el piso). */
export function sombra(ancho = 1, prof = 0.7, op = 0.55) {
  if (!_texSombra) {
    const c = lienzo(256, 256);
    const g = c.getContext('2d');
    const d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(0.45, 'rgba(0,0,0,0.55)'); d.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    _texSombra = textura(c, { srgb: false });
  }
  const mat = new THREE.MeshBasicMaterial({ map: _texSombra, color: '#000611', transparent: true, depthWrite: false, opacity: op });
  mat.userData.siempreTransp = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, prof), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  m.renderOrder = 2;
  return m;
}

/** Polvo dorado en suspensión (puntos aditivos con deriva lenta y determinista). */
export function polvo(n = 260, caja = [12, 7, 10], semilla = 7, colores = [C.oroL, '#FFFFFF', C.celeste]) {
  let a = semilla >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = [];
  const cc = colores.map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const p = [(rnd() - 0.5) * caja[0], rnd() * caja[1], (rnd() - 0.65) * caja[2]];
    base.push({ p, f: 0.15 + rnd() * 0.35, fase: rnd() * 6.28, amp: 0.05 + rnd() * 0.18 });
    const k = cc[i % cc.length].clone().multiplyScalar(0.5 + rnd() * 0.7);
    col.set([k.r, k.g, k.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const c = lienzo(64, 64), g = c.getContext('2d');
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.35, 'rgba(255,255,255,0.5)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const mat = new THREE.PointsMaterial({ size: 0.075, map: textura(c, { srgb: false }), vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false, opacity: 0.85 });
  mat.userData.siempreTransp = true;
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 25;
  pts.userData.mover = (t) => {
    for (let i = 0; i < n; i++) {
      const b = base[i];
      pos[i * 3] = b.p[0] + Math.sin(t * b.f + b.fase) * b.amp;
      pos[i * 3 + 1] = b.p[1] + ((t * 0.06 * b.f * 3 + b.fase) % 1) * 0.6 - 0.3 + Math.cos(t * b.f * 0.7 + b.fase) * b.amp;
      pos[i * 3 + 2] = b.p[2] + Math.cos(t * b.f * 0.8 + b.fase) * b.amp;
    }
    geo.attributes.position.needsUpdate = true;
  };
  pts.userData.mover(0);
  return pts;
}

/** Trazos de luz curvos (como los del video de ejemplo), muy finos y aditivos. */
export function trazos(n = 5, semilla = 3, color = C.oroL) {
  const g = new THREE.Group();
  let a = semilla;
  const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let i = 0; i < n; i++) {
    const r = 3 + rnd() * 4, y0 = rnd() * 5 - 0.5, fase = rnd() * 6.28, z0 = -3 - rnd() * 4;
    const pts = [];
    for (let k = 0; k <= 40; k++) {
      const u = k / 40;
      pts.push(new THREE.Vector3(Math.cos(fase + u * 2.4) * r, y0 + Math.sin(u * 3.1 + fase) * 1.2 + u * 1.5, z0 + Math.sin(fase + u * 2.4) * r * 0.5));
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? color : C.celeste, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    mat.userData.siempreTransp = true;
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 160, 0.008 + rnd() * 0.006, 6, false), mat);
    tubo.userData.curva = curva;
    tubo.renderOrder = 4;
    g.add(tubo);
  }
  return g;
}

// ------------------------------------------------------------------ geometrías base
export const caja = (w, h, d, r = 0.04, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));

/** Tubo con extremos redondeados a lo largo de una lista de puntos [[x,y,z], …]. */
export function trazo3d(puntos, radio, material, { seg = 96, suave = true } = {}) {
  const v = puntos.map((p) => new THREE.Vector3(...p));
  const curva = suave ? new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.35) : new THREE.CatmullRomCurve3(v, false, 'chordal');
  const g = new THREE.Group();
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, seg, radio, 20, false), material);
  g.add(tubo);
  const tapa = new THREE.SphereGeometry(radio, 20, 12);
  const a = new THREE.Mesh(tapa, material); a.position.copy(v[0]); g.add(a);
  const b = new THREE.Mesh(tapa, material); b.position.copy(v[v.length - 1]); g.add(b);
  g.userData = { tubo, curva, a, b, seg };
  return g;
}

/** Signo de interrogación 3D (dorado), base en y = 0, alto ≈ 1.6·s. */
export function interrogacion(s = 1, material = M.oro()) {
  const P = [];
  for (let k = 0; k <= 28; k++) {           // gancho: arco de 200° que baja hacia el centro
    const u = k / 28, ang = Math.PI * (1.05 - 1.25 * u);
    P.push([Math.cos(ang) * 0.42, 1.12 + Math.sin(ang) * 0.38, 0]);
  }
  P.push([0.16, 0.78, 0], [0.02, 0.62, 0], [0, 0.48, 0], [0, 0.4, 0]);
  const g = new THREE.Group();
  const cuerpo = trazo3d(P.map(([x, y, z]) => [x * s, y * s, z]), 0.115 * s, material, { seg: 120 });
  g.add(cuerpo);
  const punto = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 32, 20), material);
  punto.position.set(0, 0.1 * s, 0);
  g.add(punto);
  g.userData = { cuerpo, punto };
  return g;
}

/** Visto ✓ en 3D. */
export function visto(s = 1, material = M.oro()) {
  return trazo3d([[-0.42 * s, 0.02 * s, 0], [-0.25 * s, -0.16 * s, 0], [-0.12 * s, -0.3 * s, 0], [0.12 * s, -0.02 * s, 0], [0.45 * s, 0.36 * s, 0]], 0.085 * s, material, { seg: 64 });
}

// ------------------------------------------------------------------ libros
let _texHojas = null;
function texHojas() {
  if (_texHojas) return _texHojas;
  const c = lienzo(256, 256), g = c.getContext('2d');
  g.fillStyle = '#F7F0E2'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) { g.fillStyle = `rgba(150,128,96,${0.12 + ((y * 7) % 5) * 0.03})`; g.fillRect(0, y, 256, 1); }
  _texHojas = textura(c);
  _texHojas.wrapS = _texHojas.wrapT = THREE.RepeatWrapping;
  return _texHojas;
}

/**
 * Libro acostado: largo L (eje x), grosor T (y), ancho D (z); el lomo mira a +z (hacia la cámara) y el origen está en
 * el centro de la cara de abajo.
 */
export function libro({ L = 1.7, T = 0.3, D = 1.2, color = C.navy, lomo = null, tinta = null, franjas = true, brillante = true } = {}) {
  const g = new THREE.Group();
  const tc = T * 0.12, sp = Math.max(0.06, T * 0.3), ins = 0.035;
  const matTapa = brillante ? M.brillo(color) : M.mate(color);
  const tapaS = new THREE.Mesh(caja(L, tc, D, tc * 0.45, 2), matTapa); tapaS.position.y = T - tc / 2;
  const tapaI = new THREE.Mesh(caja(L, tc, D, tc * 0.45, 2), matTapa); tapaI.position.y = tc / 2;
  const lom = new THREE.Mesh(caja(L, T, sp, Math.min(sp, T) * 0.42, 3), matTapa); lom.position.set(0, T / 2, D / 2 - sp / 2);
  const hojasMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: texHojas(), roughness: 0.92 });
  const hojas = new THREE.Mesh(new THREE.BoxGeometry(L - ins * 2, T - tc * 2, D - sp - ins), hojasMat);
  hojas.position.set(0, T / 2, (ins - sp) / 2);
  g.add(tapaS, tapaI, lom, hojas);
  if (franjas) {
    for (const sx of [-1, 1]) {
      const f = new THREE.Mesh(caja(0.035, T * 0.94, 0.02, 0.008, 1), M.oro());
      f.position.set(sx * L * 0.42, T / 2, D / 2 + 0.004);
      g.add(f);
    }
  }
  if (lomo) {
    const ancho = L * 0.7, hPx = Math.round((1024 * T * 0.62) / ancho);
    const p = placa(lomo, { w: 1024, h: hPx, tam: Math.min(96, hPx * 0.6), peso: 800, ls: 5, ancho,
      color: tinta || (color === C.crema || color === C.papel ? C.navy : C.oroL) });
    p.position.set(0, T / 2, D / 2 + 0.006);
    g.add(p);
  }
  g.userData = { L, T, D, matTapa };
  return g;
}

/**
 * Tesis de pie que se abre: frente hacia +z, bisagra a la izquierda. Origen al pie, centrado.
 * abrir(p) gira la tapa (0 cerrada … 1 abierta); hojear(p) pasa las hojas sueltas.
 */
export function tesis({ W = 1.5, H = 2.0, T = 0.26, color = C.navy, portada = null, pagina = null, hojas = 3 } = {}) {
  const g = new THREE.Group();
  const tc = 0.035, sp = 0.07, ins = 0.03;
  const matTapa = M.brillo(color);
  const atras = new THREE.Mesh(caja(W, H, tc, 0.02, 2), matTapa); atras.position.set(0, H / 2, -T / 2 + tc / 2);
  const lom = new THREE.Mesh(caja(sp, H, T, 0.03, 3), matTapa); lom.position.set(-W / 2 + sp / 2, H / 2, 0);
  const hojasMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: texHojas(), roughness: 0.92 });
  const bloque = new THREE.Mesh(new THREE.BoxGeometry(W - sp - ins, H - ins * 2, T - tc * 2 - 0.01), hojasMat);
  bloque.position.set((sp - ins) / 2, H / 2, -0.005);
  g.add(atras, lom, bloque);
  // página visible al abrir (capítulo)
  const zPag = T / 2 - tc - 0.004;
  const anchoPag = W - sp - ins - 0.02, altoPag = H - ins * 2 - 0.02;
  let pag = null;
  if (pagina) {
    const mat = new THREE.MeshStandardMaterial({ map: textura(pagina), roughness: 0.9 });
    pag = new THREE.Mesh(new THREE.PlaneGeometry(anchoPag, altoPag), mat);
    pag.position.set((sp - ins) / 2, H / 2, zPag + 0.002);
    g.add(pag);
  }
  // hojas que se pasan (curvas)
  const bisagra = new THREE.Vector3(-W / 2 + sp, 0, zPag);
  const sueltas = [];
  for (let i = 0; i < hojas; i++) {
    const geo = new THREE.PlaneGeometry(anchoPag, altoPag, 18, 1);
    geo.translate(anchoPag / 2, 0, 0);
    const mat = new THREE.MeshStandardMaterial({ color: '#FBF6EA', roughness: 0.9, side: THREE.DoubleSide });
    const h = new THREE.Mesh(geo, mat);
    h.position.set(bisagra.x, H / 2, zPag + 0.004 + i * 0.002);
    h.userData.base = Float32Array.from(geo.attributes.position.array);
    g.add(h);
    sueltas.push(h);
  }
  // tapa frontal con bisagra
  const piv = new THREE.Group(); piv.position.set(-W / 2, 0, T / 2 - tc / 2);
  const tapa = new THREE.Mesh(caja(W, H, tc, 0.02, 2), matTapa); tapa.position.set(W / 2, H / 2, 0);
  piv.add(tapa);
  if (portada) {
    const mat = new THREE.MeshBasicMaterial({ map: textura(portada), transparent: true, toneMapped: false });
    mat.userData.siempreTransp = true;
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.9), mat);
    pp.position.set(W / 2, H / 2, tc / 2 + 0.003);
    piv.add(pp);
  }
  const dentro = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.94, H * 0.94), new THREE.MeshStandardMaterial({ color: '#EDE3CF', roughness: 0.9 }));
  dentro.rotation.y = Math.PI; dentro.position.set(W / 2, H / 2, -tc / 2 - 0.003);
  piv.add(dentro);
  g.add(piv);

  function curvar(h, ang) {
    // la hoja se curva: el borde libre va un poco detrás del giro (como una hoja de papel real)
    const pos = h.geometry.attributes.position, b = h.userData.base;
    const n = pos.count, cols = 19;
    for (let i = 0; i < n; i++) {
      const u = b[i * 3] / anchoPag;
      const col = i % cols;
      // integración a lo largo de la hoja
      let x = 0, z = 0;
      const pasos = col;
      const du = anchoPag / (cols - 1);
      for (let k = 0; k < pasos; k++) {
        const uk = (k + 0.5) / (cols - 1);
        const a = ang + Math.sin(ang) * 0.55 * uk * (1 - uk * 0.4);
        x += Math.cos(a) * du; z += Math.sin(a) * du;
      }
      pos.array[i * 3] = x; pos.array[i * 3 + 2] = z; pos.array[i * 3 + 1] = b[i * 3 + 1];
      void u;
    }
    pos.needsUpdate = true;
    h.geometry.computeVertexNormals();
  }
  g.userData = {
    W, H, T, matTapa, tapa: piv, pag, sueltas,
    abrir(p) { piv.rotation.y = -Math.PI * 0.94 * p; },
    hojear(p) {   // p de 0 a 1: las hojas pasan escalonadas
      sueltas.forEach((h, i) => {
        const q = Math.min(1, Math.max(0, p * (1 + sueltas.length * 0.35) - i * 0.35));
        const e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        curvar(h, Math.PI * 0.93 * e);
        h.visible = true;
      });
    },
  };
  g.userData.hojear(0);
  return g;
}

// ------------------------------------------------------------------ fichas, pedestales e íconos
/** Pedestal cilíndrico azul con aro dorado (exhibidor). */
export function pedestal(r = 0.5, h = 0.32) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 64), M.brillo(C.navyM, { roughness: 0.3 }));
  base.position.y = h / 2;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, 0.018, 12, 96), M.oro());
  aro.rotation.x = Math.PI / 2; aro.position.y = h;
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.02, 64), M.brillo(C.navy, { roughness: 0.25 }));
  tapa.position.y = h + 0.01;
  g.add(base, aro, tapa);
  g.add(sombra(r * 3.2, r * 2.2, 0.6));
  g.userData.alto = h + 0.02;
  return g;
}

/** Ficha de cita «(Autor, año)»: tarjeta crema con canto dorado. */
export function ficha(texto, { ancho = 1.15, alto = 0.42, color = C.papel, tinta = C.navy, canto = true } = {}) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(caja(ancho, alto, 0.06, 0.08, 3), M.brillo(color, { roughness: 0.5, clearcoat: 0.4 }));
  g.add(cuerpo);
  if (canto) {
    const c2 = new THREE.Mesh(caja(ancho + 0.03, alto + 0.03, 0.04, 0.09, 3), M.oro());
    c2.position.z = -0.015;
    g.add(c2);
  }
  const p = placa(texto, { w: 1024, h: Math.round((1024 * alto) / ancho), tam: 120, peso: 700, color: tinta, ancho: ancho * 0.94 });
  p.position.z = 0.032;
  g.add(p);
  return g;
}

/** Libro abierto (ícono de TEORÍA): dos hojas inclinadas sobre una tapa. */
export function libroAbierto(s = 1, { color = C.navy } = {}) {
  const g = new THREE.Group();
  const tapa = new THREE.Mesh(caja(1.25 * s, 0.05 * s, 0.86 * s, 0.025 * s, 2), M.brillo(color));
  g.add(tapa);
  const hojaMat = new THREE.MeshStandardMaterial({ color: C.papel, roughness: 0.85, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.58 * s, 0.8 * s, 12, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 0.29 * s;      // 0 … 0.58 desde el lomo
      const u = x / (0.58 * s);
      pos.setX(i, sx * x);
      pos.setZ(i, Math.sin(u * Math.PI) * 0.06 * s + u * 0.05 * s);
    }
    geo.computeVertexNormals();
    const h = new THREE.Mesh(geo, hojaMat);
    h.rotation.x = -Math.PI / 2;
    h.position.y = 0.035 * s;
    g.add(h);
    for (let k = 0; k < 4; k++) {   // renglones
      const r = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * s, 0.025 * s), M.mate('#C8BBA0'));
      r.rotation.x = -Math.PI / 2;
      r.position.set(sx * 0.3 * s, 0.1 * s, -0.22 * s + k * 0.13 * s);
      g.add(r);
    }
  }
  return g;
}

/** Pluma estilográfica (ícono de AUTOR). Origen en el centro. */
export function pluma(s = 1) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 0.9 * s, 40), M.brillo(C.navy, { roughness: 0.25 }));
  cuerpo.position.y = 0.2 * s;
  const anillo = new THREE.Mesh(new THREE.CylinderGeometry(0.079 * s, 0.079 * s, 0.06 * s, 40), M.oro());
  anillo.position.y = -0.22 * s;
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.074 * s, 0.03 * s, 0.16 * s, 40), M.brillo(C.navy, { roughness: 0.25 }));
  cono.position.y = -0.33 * s;
  const plumin = new THREE.Mesh(new THREE.ConeGeometry(0.05 * s, 0.22 * s, 4, 1), M.oro());
  plumin.rotation.y = Math.PI / 4; plumin.position.y = -0.52 * s; plumin.rotation.z = Math.PI; plumin.scale.z = 0.35;
  const clip = new THREE.Mesh(caja(0.03 * s, 0.42 * s, 0.03 * s, 0.012 * s, 2), M.oro());
  clip.position.set(0, 0.42 * s, 0.085 * s);
  const tapon = new THREE.Mesh(new THREE.SphereGeometry(0.075 * s, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.brillo(C.navy, { roughness: 0.25 }));
  tapon.position.y = 0.65 * s;
  g.add(cuerpo, anillo, cono, plumin, clip, tapon);
  return g;
}

/** Barras (ícono de VARIABLE). */
export function barras(s = 1, valores = [0.45, 0.75, 1.0], color = C.oro) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(caja(0.95 * s, 0.06 * s, 0.4 * s, 0.03 * s, 2), M.brillo(C.navyM));
  g.add(base);
  const bars = valores.map((v, i) => {
    const b = new THREE.Mesh(caja(0.22 * s, 1, 0.22 * s, 0.05 * s, 3), i === valores.length - 1 ? M.oro() : M.brillo(i ? '#4D86D8' : '#2F6BC4'));
    b.userData.v = v;
    b.position.x = (i - (valores.length - 1) / 2) * 0.3 * s;
    g.add(b);
    return b;
  });
  g.userData.crecer = (p) => bars.forEach((b, i) => {
    const q = Math.min(1, Math.max(0, p * 1.6 - i * 0.3));
    const h = Math.max(0.001, b.userData.v * 0.75 * s * (q < 1 ? 1 - Math.pow(1 - q, 3) : 1));
    b.scale.y = h; b.position.y = 0.03 * s + h / 2;
  });
  g.userData.crecer(1);
  return g;
}

/** Lupa. Origen en el centro del aro, mirando a +z. */
export function lupa(s = 1) {
  const g = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.34 * s, 0.055 * s, 20, 72), M.oro());
  const vidrioMat = new THREE.MeshStandardMaterial({ color: '#CFE6FF', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22 });
  vidrioMat.userData.siempreTransp = true;
  const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.31 * s, 64), vidrioMat);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.07 * s, 0.6 * s, 32), M.brillo(C.navy, { roughness: 0.3 }));
  mango.position.set(0.42 * s, -0.42 * s, 0); mango.rotation.z = Math.PI / 4;
  const virola = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 0.09 * s, 32), M.oro());
  virola.position.set(0.27 * s, -0.27 * s, 0); virola.rotation.z = Math.PI / 4;
  const destello = new THREE.Mesh(new THREE.RingGeometry(0.2 * s, 0.24 * s, 32, 1, 2.2, 0.9), M.luz('#FFFFFF', { transparent: true, opacity: 0.5 }));
  destello.position.z = 0.01;
  g.add(aro, vidrio, mango, virola, destello);
  return g;
}

/** Escudo (respaldo conceptual): azul con borde dorado y visto. */
export function escudo(s = 1) {
  const forma = (k) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.62 * k);
    sh.bezierCurveTo(0.2 * k, 0.5 * k, 0.38 * k, 0.5 * k, 0.5 * k, 0.5 * k);
    sh.bezierCurveTo(0.5 * k, 0.1 * k, 0.45 * k, -0.35 * k, 0, -0.62 * k);
    sh.bezierCurveTo(-0.45 * k, -0.35 * k, -0.5 * k, 0.1 * k, -0.5 * k, 0.5 * k);
    sh.bezierCurveTo(-0.38 * k, 0.5 * k, -0.2 * k, 0.5 * k, 0, 0.62 * k);
    return sh;
  };
  const g = new THREE.Group();
  const ext = (k, d, mat) => new THREE.Mesh(new THREE.ExtrudeGeometry(forma(k), { depth: d, bevelEnabled: true, bevelThickness: 0.03 * s, bevelSize: 0.03 * s, bevelSegments: 4, curveSegments: 32 }), mat);
  const borde = ext(1.0 * s, 0.08 * s, M.oro()); borde.position.z = -0.06 * s;
  const cara = ext(0.86 * s, 0.1 * s, M.brillo(C.navy, { roughness: 0.3 }));
  const v = visto(0.62 * s, M.oro()); v.position.set(0, -0.02 * s, 0.16 * s);
  g.add(borde, cara, v);
  return g;
}

/** Marcador de libro («Guarda este video»). */
export function marcador(s = 1) {
  const sh = new THREE.Shape();
  const w = 0.5 * s, h = 0.78 * s, r = 0.08 * s;
  sh.moveTo(-w + r, h); sh.lineTo(w - r, h); sh.quadraticCurveTo(w, h, w, h - r);
  sh.lineTo(w, -h); sh.lineTo(0, -h + 0.32 * s); sh.lineTo(-w, -h); sh.lineTo(-w, h - r); sh.quadraticCurveTo(-w, h, -w + r, h);
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12 * s, bevelEnabled: true, bevelThickness: 0.03 * s, bevelSize: 0.03 * s, bevelSegments: 4, curveSegments: 16 }), M.brillo(C.navy, { roughness: 0.3 }));
  cuerpo.position.z = -0.06 * s;
  const borde = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06 * s, bevelEnabled: true, bevelThickness: 0.02 * s, bevelSize: 0.06 * s, bevelSegments: 3, curveSegments: 16 }), M.oro());
  borde.position.z = -0.08 * s; borde.scale.set(1.0, 1.0, 1);
  const v = visto(0.5 * s, M.oro()); v.position.set(0, 0.18 * s, 0.13 * s);
  g.add(borde, cuerpo, v);
  g.userData.visto = v;
  return g;
}

/** Insignia (criterio): disco azul, aro dorado y visto. */
export function insignia(s = 1) {
  const g = new THREE.Group();
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.42 * s, 0.12 * s, 64), M.brillo(C.navy, { roughness: 0.28 }));
  disco.rotation.x = Math.PI / 2;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42 * s, 0.05 * s, 16, 80), M.oro());
  aro.position.z = 0.02 * s;
  const v = visto(0.5 * s, M.oro()); v.position.set(0, 0, 0.1 * s);
  g.add(disco, aro, v);
  g.userData.visto = v;
  return g;
}

/** Bloque con texto en la cara frontal (cimientos, problemática, etc.). */
export function bloque(texto, { w = 1.3, h = 0.3, d = 0.7, color = C.crema, tinta = C.navy, tam = 110, oro = false, brillante = false } = {}) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(caja(w, h, d, Math.min(0.05, h * 0.25), 3), brillante ? M.brillo(color) : M.mate(color, { roughness: 0.75 }));
  b.position.y = h / 2;
  g.add(b);
  if (texto) {
    const p = placa(texto, { w: 1024, h: Math.round((1024 * h * 0.8) / (w * 0.9)), tam, peso: 800, color: tinta, oro, ls: 4, ancho: w * 0.9 });
    p.position.set(0, h / 2, d / 2 + 0.004);
    g.add(p);
  }
  g.userData.alto = h;
  return g;
}

/** Arco de luz entre dos puntos que se dibuja progresivamente (dibujar(p)) con un brillo en la punta. */
export function arcoLuz(p0, p1, { altura = 0.8, radio = 0.025, color = C.oroL, seg = 90 } = {}) {
  const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1);
  const m = a.clone().add(b).multiplyScalar(0.5); m.y += altura;
  const curva = new THREE.QuadraticBezierCurve3(a, m, b);
  const g = new THREE.Group();
  const mat = M.luz(color, { transparent: true, opacity: 1 });
  mat.userData.siempreTransp = true;
  const geo = new THREE.TubeGeometry(curva, seg, radio, 10, false);
  const tubo = new THREE.Mesh(geo, mat);
  tubo.renderOrder = 15;
  const halo = new THREE.Mesh(new THREE.TubeGeometry(curva, seg, radio * 3.2, 10, false), M.luz(color, { transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.material.userData.siempreTransp = true;
  halo.renderOrder = 14;
  const punta = brillo(color, 0.7, 1);
  const pulso = brillo('#FFFFFF', 0.45, 0.9);
  g.add(tubo, halo, punta, pulso);
  const total = geo.index.count, porSeg = total / seg;
  g.userData = {
    curva,
    dibujar(p, t = 0) {
      const q = Math.min(1, Math.max(0, p));
      const n = Math.floor(q * seg) * porSeg;
      tubo.geometry.setDrawRange(0, n);
      halo.geometry.setDrawRange(0, n);
      tubo.visible = halo.visible = n > 0;
      const pt = curva.getPoint(Math.max(0.001, q));
      punta.position.copy(pt);
      punta.visible = q > 0.001 && q < 0.999;
      // pulso que recorre el arco una vez dibujado
      const u = ((t * 0.9) % 1);
      pulso.position.copy(curva.getPoint(u));
      pulso.visible = q >= 0.999;
    },
  };
  g.userData.dibujar(0);
  return g;
}

/** Retícula de enfoque: cuatro esquinas doradas alrededor de un rectángulo w×h. */
export function reticula(w = 1.4, h = 1.6, grosor = 0.05, largo = 0.32) {
  const g = new THREE.Group();
  const mat = M.oro({ emissive: '#5A3F0E', emissiveIntensity: 0.6 });
  const esquinas = [];
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const e = new THREE.Group();
    const a = new THREE.Mesh(caja(largo, grosor, grosor, grosor * 0.45, 2), mat); a.position.x = -sx * (largo / 2 - grosor / 2);
    const b = new THREE.Mesh(caja(grosor, largo, grosor, grosor * 0.45, 2), mat); b.position.y = -sy * (largo / 2 - grosor / 2);
    e.add(a, b);
    e.userData.dir = [sx, sy];
    g.add(e);
    esquinas.push(e);
  }
  g.userData.ajustar = (k) => esquinas.forEach((e) => { e.position.set(e.userData.dir[0] * (w / 2) * k, e.userData.dir[1] * (h / 2) * k, 0); });
  g.userData.ajustar(1);
  return g;
}

/** Tarjeta de autor (sin rostro): pluma dibujada, nombre y año. */
export function tarjetaAutor(nombre, sub, { ancho = 1.15, alto = 1.45, acento = C.oro } = {}) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(caja(ancho, alto, 0.09, 0.12, 4), M.brillo(C.papel, { roughness: 0.45, clearcoat: 0.5 }));
  const canto = new THREE.Mesh(caja(ancho + 0.05, alto + 0.05, 0.05, 0.14, 4), M.oro());
  canto.position.z = -0.03;
  g.add(canto, cuerpo);
  const c = lienzo(720, 908), x = c.getContext('2d');
  // cabecera azul
  rr(x, 0, 0, 720, 908, 70); x.save(); x.clip();
  const grad = x.createLinearGradient(0, 0, 0, 330); grad.addColorStop(0, '#0F3C74'); grad.addColorStop(1, '#0B2E59');
  x.fillStyle = grad; x.fillRect(0, 0, 720, 330);
  x.restore();
  // pluma (ícono) en un círculo dorado
  x.beginPath(); x.arc(360, 300, 118, 0, Math.PI * 2); x.fillStyle = degradadoOro(x, 240, 180, 480, 420); x.fill();
  x.beginPath(); x.arc(360, 300, 100, 0, Math.PI * 2); x.fillStyle = '#0B2E59'; x.fill();
  x.save(); x.translate(360, 300); x.rotate(-0.75);
  x.fillStyle = '#F2C96A';
  x.beginPath(); x.moveTo(0, -70); x.bezierCurveTo(30, -40, 30, 20, 0, 62); x.bezierCurveTo(-30, 20, -30, -40, 0, -70); x.fill();
  x.fillStyle = '#0B2E59'; x.fillRect(-3, -40, 6, 70);
  x.beginPath(); x.arc(0, 2, 9, 0, Math.PI * 2); x.fill();
  x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#0B2E59'; x.font = fuente(800, 92); x.fillText(nombre, 360, 560);
  x.fillStyle = '#5C6B84'; x.font = fuente(600, 56); x.fillText(sub, 360, 650);
  x.fillStyle = acento; rr(x, 230, 730, 260, 14, 7); x.fill();
  rr(x, 270, 780, 180, 12, 6); x.fillStyle = 'rgba(11,46,89,0.25)'; x.fill();
  const mat = new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, toneMapped: false });
  mat.userData.siempreTransp = true;
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.98, alto * 0.98), mat);
  cara.position.z = 0.047;
  cara.renderOrder = 11;
  g.add(cara);
  return g;
}

/** Señal de advertencia: triángulo dorado redondeado con «!» azul. Origen en el centro. */
export function advertencia(s = 1) {
  const g = new THREE.Group();
  const tri = new THREE.Shape();
  const R = 0.62 * s, r = 0.12 * s;
  const v = [0, 1, 2].map((i) => [Math.cos(Math.PI / 2 + (i * 2 * Math.PI) / 3) * R, Math.sin(Math.PI / 2 + (i * 2 * Math.PI) / 3) * R]);
  for (let i = 0; i < 3; i++) {
    const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
    const p1 = [a[0] + (b[0] - a[0]) * (r / R / 1.7), a[1] + (b[1] - a[1]) * (r / R / 1.7)];
    const p0 = [a[0] + (c[0] - a[0]) * (r / R / 1.7), a[1] + (c[1] - a[1]) * (r / R / 1.7)];
    if (i === 0) tri.moveTo(...p0); else tri.lineTo(...p0);
    tri.quadraticCurveTo(a[0], a[1], ...p1);
  }
  tri.closePath();
  const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.16 * s, bevelEnabled: true, bevelThickness: 0.04 * s, bevelSize: 0.04 * s, bevelSegments: 5, curveSegments: 24 }), M.oro());
  cuerpo.position.z = -0.08 * s;
  const marca = new THREE.Group();
  const palo = new THREE.Mesh(new THREE.CapsuleGeometry(0.055 * s, 0.34 * s, 8, 20), M.brillo(C.navyD, { roughness: 0.25 }));
  palo.position.y = 0.02 * s;
  const punto = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 24, 16), M.brillo(C.navyD, { roughness: 0.25 }));
  punto.position.y = -0.3 * s;
  marca.add(palo, punto);
  marca.position.set(0, -0.04 * s, 0.14 * s);
  g.add(cuerpo, marca);
  return g;
}

let _texRenglones = null;
/** Hoja suelta con renglones (planteamientos, documentos). Origen en el centro, mirando a +z. */
export function hoja(s = 1, { titulo = null } = {}) {
  if (!_texRenglones) {
    const c = lienzo(512, 680), x = c.getContext('2d');
    x.fillStyle = '#FFFDF7'; x.fillRect(0, 0, 512, 680);
    x.fillStyle = '#0B2E59'; rr(x, 60, 70, 250, 34, 10); x.fill();
    x.fillStyle = '#C89B3C'; rr(x, 60, 130, 120, 14, 7); x.fill();
    x.fillStyle = 'rgba(11,46,89,0.22)';
    for (let i = 0; i < 9; i++) { rr(x, 60, 200 + i * 48, i % 3 === 2 ? 260 : 392, 14, 7); x.fill(); }
    _texRenglones = textura(c);
  }
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: _texRenglones, roughness: 0.85, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(0.62 * s, 0.82 * s, 6, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / (0.62 * s) + 0.5) * Math.PI) * 0.025 * s);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mat));
  void titulo;
  return g;
}

/** Píldora con texto (y un visto opcional) dibujada en lienzo: etiquetas flotantes legibles. */
export function pildora(texto, { ancho = 1.2, alto = 0.3, fondo = C.navy, borde = 'oro', color = '#FFFFFF', visto: conVisto = false, tam = null } = {}) {
  const w = 1024, h = Math.round((1024 * alto) / ancho);
  const c = lienzo(w, h), x = c.getContext('2d');
  const gro = Math.max(6, h * 0.06);
  rr(x, gro, gro, w - gro * 2, h - gro * 2, (h - gro * 2) / 2);
  x.fillStyle = fondo === 'oro' ? degradadoOro(x, 0, 0, w, h) : fondo; x.fill();
  if (borde) { x.lineWidth = gro; x.strokeStyle = borde === 'oro' ? degradadoOro(x, 0, 0, w, 0) : borde; x.stroke(); }
  const T = tam ?? h * 0.46;
  x.font = fuente(800, T);
  if ('letterSpacing' in x) x.letterSpacing = `${Math.round(T * 0.06)}px`;
  x.textBaseline = 'middle';
  const tw = x.measureText(texto).width;
  const ic = conVisto ? h * 0.62 : 0;
  const x0 = (w - tw - ic) / 2 + ic;
  if (conVisto) {
    const cx = x0 - ic * 0.62, cy = h / 2, R = h * 0.27;
    x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fillStyle = degradadoOro(x, cx - R, cy - R, cx + R, cy + R); x.fill();
    x.strokeStyle = C.navy; x.lineWidth = R * 0.28; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(cx - R * 0.45, cy + R * 0.02); x.lineTo(cx - R * 0.1, cy + R * 0.36); x.lineTo(cx + R * 0.5, cy - R * 0.34); x.stroke();
  }
  x.fillStyle = color;
  x.fillText(texto, x0, h / 2 + T * 0.04);
  const mat = new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, toneMapped: false, depthWrite: false });
  mat.userData.siempreTransp = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat);
  m.renderOrder = 13;
  return m;
}
