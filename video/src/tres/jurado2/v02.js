// «EL JURADO PREGUNTA – NIVEL 2» · Video 2: «¿Cuál es la diferencia entre tu hipótesis general y las específicas?»
// Las piezas 3D que acompañan a las escenas 2D (sala, jurado, tesista y diapositivas en src/lib/cea/jurado2/v02.mjs).
// Cada pieza se dibuja en su rectángulo de pantalla (src/tres/capas.js) y Node la ancla a la cámara 2D:
//   documentos · dos documentos «HIPÓTESIS GENERAL» y «HIPÓTESIS ESPECÍFICAS» que se intercambian los títulos
//                (con alarma roja) y luego los recuperan (destello dorado)
//   bombilla   · la bombilla que se enciende con «un ejemplo sencillo»
//   arbol      · la HIPÓTESIS GENERAL que se divide en ramas de luz hasta las específicas HE1, HE2, HE3 (o dos ramas)
//   general    · el bloque HIPÓTESIS GENERAL que se ilumina en la pregunta
//   pregunta   · el gran «?» dorado
//   relaciones · VARIABLE ↔ VARIABLE: dos fichas que se voltean (CALIDAD DEL SERVICIO ↔ SATISFACCIÓN DEL CLIENTE),
//                unidas por un arco de luz; en la respuesta 2, la primera se divide en DIMENSIÓN 1 y DIMENSIÓN 2, cada
//                una con su propio arco hacia la variable (las relaciones concretas de las hipótesis específicas)
// Cada pieza: { escena, camara, actualizar(t, p) }; p trae el estado que decide Node (entradas, giros, divisiones…).
// Los encuadres de cámara se exportan (ENCUADRE) para que Node ubique sus efectos 2D sobre los nodos 3D.
import * as THREE from 'three';
import { C, M, caja, placa, lienzo, textura, rr, fuente, brillo, interrogacion, trazo3d } from '../piezas.js';
import { clamp, lerp, eo, eio } from '../anim.js';

const TAU = Math.PI * 2;
const escalar = (o, k) => { o.visible = k > 0.003; o.scale.setScalar(Math.max(0.003, k)); };

/** Cámara que encuadra un objeto centrado en el origen de alto `alto` (unidades de mundo) en todo el rectángulo. */
function camaraPara(alto, { fov = 24, margen = 1.08, y = 0, inclina = 0 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 60);
  const d = ((alto / 2) * margen) / Math.tan((fov * Math.PI) / 360);
  cam.position.set(0, y + Math.sin(inclina) * d, Math.cos(inclina) * d);
  cam.lookAt(0, y, 0);
  return cam;
}
// (los mismos números que usa Node en src/lib/cea/jurado2/v02.mjs para proyectar los nodos)
// (los brillos aditivos se mantienen por dentro del encuadre para que no se vea su borde recortado)
export const ENCUADRE = {
  documentos: { alto: 2.3, margen: 1.12, y: 0 },
  arbol: { alto: 2.5, margen: 1.06, y: 0.1 },
  relaciones: { alto: 2.75, margen: 1.0, y: 0 },
  general: { alto: 1.0, margen: 1.45, y: 0 },
};

/** Losa con texto en la cara: cuerpo brillante, marco (dorado o de color) y la placa de texto nítida. */
function losa(lineas, { w = 1.6, h = 0.6, d = 0.2, color = C.navy, tinta = '#FFFFFF', oro = false, tam = 130, peso = 900, ls = 6,
  interlinea = 1.0, marco = 'oro' } = {}) {
  const g = new THREE.Group();
  const mat = M.brillo(color, { roughness: 0.32 });
  const rad = Math.min(0.09, h * 0.2);
  g.add(new THREE.Mesh(caja(w, h, d, rad, 4), mat));
  let matM = null;
  if (marco) {
    matM = marco === 'oro' ? M.oro() : M.brillo(marco, { roughness: 0.3 });
    g.add(new THREE.Mesh(caja(w + 0.07, h + 0.07, d * 0.55, rad + 0.03, 4), matM));
  }
  const ph = Math.max(64, Math.round((1024 * h) / w));
  const cara = placa(lineas, { w: 1024, h: ph, tam, peso, color: tinta, oro, ls, interlinea, ancho: w * 0.94 });
  cara.position.z = d / 2 + 0.004;
  g.add(cara);
  g.userData = { mat, matM, cara, w, h, d };
  return g;
}

/** Ficha que se voltea: al frente un «?», al dorso el nombre (se lee cuando rotation.y = π). */
function fichaGiro(dorso, { w = 1.55, h = 0.92, d = 0.16, color = C.navy, tinta = '#FFFFFF', tamD = 110, frenteOro = true, tinteF = null } = {}) {
  const g = new THREE.Group();
  const mat = M.brillo(color, { roughness: 0.3 });
  const rad = Math.min(0.1, h * 0.18);
  g.add(new THREE.Mesh(caja(w, h, d, rad, 4), mat));
  const matM = M.oro();
  g.add(new THREE.Mesh(caja(w + 0.07, h + 0.07, d * 0.55, rad + 0.03, 4), matM));
  const ph = Math.round((1024 * h) / w);
  const caraF = placa('?', { w: 1024, h: ph, tam: Math.round(ph * 0.78), peso: 900, oro: frenteOro, color: tinteF || C.navy, ancho: w * 0.92 });
  caraF.position.z = d / 2 + 0.004;
  const caraD = placa(dorso, { w: 1024, h: ph, tam: tamD, peso: 900, color: tinta, ls: 4, interlinea: 1.06, ancho: w * 0.94 });
  caraD.position.z = -d / 2 - 0.004;
  caraD.rotation.y = Math.PI;
  g.add(caraF, caraD);
  g.userData = { mat, matM };
  return g;
}

/** Tubo de luz a lo largo de una curva, que se dibuja progresivamente, con brillo en la punta y un pulso que lo recorre. */
function tuboLuz(curva, { radio = 0.026, color = C.oroL, seg = 80 } = {}) {
  const g = new THREE.Group();
  const mat = M.luz(color, { transparent: true, opacity: 1 });
  mat.userData.siempreTransp = true;
  const geo = new THREE.TubeGeometry(curva, seg, radio, 10, false);
  const tubo = new THREE.Mesh(geo, mat);
  tubo.renderOrder = 15;
  const matH = M.luz(color, { transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
  matH.userData.siempreTransp = true;
  const halo = new THREE.Mesh(new THREE.TubeGeometry(curva, seg, radio * 3.2, 10, false), matH);
  halo.renderOrder = 14;
  const punta = brillo(color, 0.62, 1);
  const pulso = brillo('#FFFFFF', 0.42, 0.95);
  g.add(tubo, halo, punta, pulso);
  const porSeg = geo.index.count / seg;
  function dibujar(p, t = 0, { vel = 0.9, fase = 0, brilla = 0 } = {}) {
    const q = clamp(p);
    const n = Math.floor(q * seg) * porSeg;
    tubo.geometry.setDrawRange(0, n);
    halo.geometry.setDrawRange(0, n);
    tubo.visible = halo.visible = n > 0;
    matH.opacity = 0.2 + 0.35 * brilla;
    punta.position.copy(curva.getPoint(Math.max(0.001, q)));
    punta.visible = q > 0.001 && q < 0.999;
    pulso.position.copy(curva.getPoint((t * vel + fase) % 1));
    pulso.visible = q >= 0.999;
    pulso.scale.setScalar(0.42 * (1 + brilla));
  }
  dibujar(0);
  return { g, curva, dibujar };
}

// ------------------------------------------------------------------ lienzos de los documentos
function lienzoDocumento(tipo) {
  const c = lienzo(512, 664), g = c.getContext('2d');
  g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, 512, 664);
  g.strokeStyle = 'rgba(200,155,60,0.55)'; g.lineWidth = 6; rr(g, 18, 18, 476, 628, 18); g.stroke();
  if (tipo === 'general') {
    // un solo enunciado amplio (recuadro grande con renglones)
    g.fillStyle = 'rgba(11,46,89,0.07)'; rr(g, 52, 268, 408, 300, 22); g.fill();
    g.strokeStyle = 'rgba(11,46,89,0.35)'; g.lineWidth = 5; rr(g, 52, 268, 408, 300, 22); g.stroke();
    g.fillStyle = 'rgba(11,46,89,0.24)';
    for (let i = 0; i < 6; i++) { rr(g, 84, 300 + i * 42, i === 5 ? 200 : 344, 16, 8); g.fill(); }
  } else {
    // tres enunciados numerados (más concretos)
    for (let i = 0; i < 3; i++) {
      const y = 272 + i * 104;
      g.fillStyle = '#C89B3C'; g.beginPath(); g.arc(86, y + 30, 28, 0, TAU); g.fill();
      g.fillStyle = '#0B2E59'; g.font = fuente(900, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(i + 1), 86, y + 32);
      g.fillStyle = 'rgba(11,46,89,0.24)';
      rr(g, 132, y + 8, 320, 16, 8); g.fill();
      rr(g, 132, y + 38, 230, 16, 8); g.fill();
    }
  }
  return c;
}

export function crearPiezas(E) {
  // ================================================================ dos documentos que se intercambian los títulos
  function piezaDocumentos() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const W = 1.25, H = 1.62, D = 0.07, X = 0.72;
    const docs = ['general', 'especificas'].map((tipo, i) => {
      const d = new THREE.Group();
      const atras = new THREE.Mesh(caja(W, H, D * 0.6, 0.03, 2), M.mate('#E4DCCB', { roughness: 0.85 }));
      atras.position.set(0.07, -0.07, -0.07); atras.rotation.z = -0.04;
      const cuerpo = new THREE.Mesh(caja(W, H, D, 0.03, 2), M.mate('#F1EADB', { roughness: 0.85 }));
      const frente = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.97, H * 0.97), new THREE.MeshStandardMaterial({ map: textura(lienzoDocumento(tipo)), roughness: 0.8 }));
      frente.position.z = D / 2 + 0.002;
      const rojo = brillo('#FF4A3D', 3.1, 0); rojo.position.z = -0.35;
      const oroB = brillo(C.oroL, 3.3, 0); oroB.position.z = -0.4;
      d.add(rojo, oroB, atras, cuerpo, frente);
      d.position.x = i ? X : -X;
      d.userData = { rojo, oroB };
      g.add(d);
      return d;
    });
    const bandaG = losa(['HIPÓTESIS', 'GENERAL'], { w: 1.12, h: 0.46, d: 0.1, color: C.navy, tinta: '#FFFFFF', tam: 128 });
    const bandaE = losa(['HIPÓTESIS', 'ESPECÍFICAS'], { w: 1.12, h: 0.46, d: 0.1, color: '#E5B04F', tinta: C.navy, tam: 112, marco: C.navy });
    g.add(bandaG, bandaE);
    escena.add(g);
    const camara = camaraPara(ENCUADRE.documentos.alto, { margen: ENCUADRE.documentos.margen });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      const sw = clamp(p.swap ?? 0), arco = Math.sin(Math.PI * sw);
      bandaG.position.set(lerp(-X, X, sw), 0.5 + 0.36 * arco, 0.06 + 0.75 * arco);
      bandaG.rotation.set(TAU * sw, 0, -0.22 * arco);
      bandaE.position.set(lerp(X, -X, sw), 0.5 - 0.3 * arco, 0.06 + 1.05 * arco);
      bandaE.rotation.set(-TAU * sw, 0, 0.22 * arco);
      const al = clamp(p.alarma ?? 0), ok = clamp(p.ok ?? 0);
      docs.forEach((d, i) => {
        const s = i ? 1 : -1;
        d.rotation.set(0, s * -0.1, s * -0.045 + (p.sacude || 0) * (i ? -1 : 1) + al * 0.035 * Math.sin(t * 38 + i * 2));
        d.position.y = Math.sin(t * 2.1 + i * 1.7) * 0.03 + (p.salto || 0) * 0.12;
        d.userData.rojo.material.opacity = al * (0.6 + 0.25 * Math.sin(t * 16));
        d.userData.oroB.material.opacity = ok * 0.8;
      });
      g.rotation.set(0.05 + (p.inclina || 0), Math.sin(t * 0.9) * 0.07, 0);
      g.position.y = Math.sin(t * 2.3) * 0.02;
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ bombilla
  function piezaBombilla() {
    const escena = E.escenaPieza({ luz: 1.0 });
    const g = new THREE.Group();
    const vidrioMat = new THREE.MeshStandardMaterial({ color: '#FFF4D2', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.42,
      emissive: new THREE.Color('#FFC24A'), emissiveIntensity: 0 });
    vidrioMat.userData.siempreTransp = true;
    vidrioMat.depthWrite = false;   // (deja ver el brillo del filamento a través del vidrio)
    const vidrio = new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 32), vidrioMat);
    vidrio.scale.set(1, 1.06, 1); vidrio.position.y = 0.42;
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.32, 40, 1, true), vidrioMat);
    cuello.position.y = -0.08;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.36, 40), M.oro({ roughness: 0.34 }));
    base.position.y = -0.4;
    const anillos = [-0.29, -0.4, -0.51].map((y) => {
      const a = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.026, 10, 48), M.oro({ roughness: 0.3 }));
      a.rotation.x = Math.PI / 2; a.position.y = y;
      return a;
    });
    const punta = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), M.brillo('#1B2230'));
    punta.position.y = -0.58;
    const filMat = M.luz('#7A6448');
    const fil = trazo3d([[-0.17, 0.12, 0], [-0.12, 0.44, 0], [-0.05, 0.3, 0], [0.01, 0.46, 0], [0.07, 0.3, 0], [0.13, 0.44, 0], [0.18, 0.12, 0]], 0.02, filMat, { seg: 80 });
    const soporteMat = M.brillo('#3A4152');
    const sop = [-0.17, 0.18].map((x) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 8), soporteMat);
      s.position.set(x * 0.8, -0.06, 0); s.rotation.z = x > 0 ? -0.12 : 0.12;
      return s;
    });
    const glow = brillo(C.oroL, 2.2, 0); glow.position.set(0, 0.42, -0.2);
    const nucleo = brillo('#FFFFFF', 1.1, 0); nucleo.position.set(0, 0.34, 0.1);
    g.add(glow, base, ...anillos, punta, ...sop, fil, cuello, vidrio, nucleo);
    escena.add(g);
    const apagado = new THREE.Color('#7A6448'), encendido = new THREE.Color('#FFF3C8');
    const camara = camaraPara(1.75, { margen: 1.3, y: 0.18 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      const on = clamp(p.on ?? 0);
      const parpadeo = on > 0 && on < 1 ? 0.6 + 0.4 * Math.sin(t * 60) : 1;
      filMat.color.copy(apagado).lerp(encendido, on * parpadeo);
      vidrioMat.emissiveIntensity = 1.7 * on * parpadeo;
      vidrioMat.opacity = 0.42 + 0.4 * on * parpadeo;
      glow.material.opacity = 0.95 * on * parpadeo;
      nucleo.material.opacity = 0.9 * on * parpadeo;
      g.rotation.set(0.06, Math.sin(t * 1.3) * 0.35 + (p.giro || 0), Math.sin(t * 2.1) * 0.08);
      g.position.y = Math.sin(t * 2.4) * 0.03;
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ árbol: la general se divide en las específicas
  const YG = 0.85, YH = -0.7;
  function nuevaGeneral() {
    return losa(['HIPÓTESIS', 'GENERAL'], { w: 1.9, h: 0.66, d: 0.22, color: C.navy, tinta: '#FFFFFF', tam: 128 });
  }
  function piezaArbol() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const HG = nuevaGeneral();
    HG.position.set(0, YG, 0);
    const glowG = brillo(C.oroL, 1.5, 0); glowG.position.set(0, YG, -0.45);
    g.add(glowG, HG);
    const juegos = {};
    for (const n of [2, 3]) {
      const xs = n === 3 ? [-1.12, 0, 1.12] : [-0.86, 0.86];
      juegos[n] = xs.map((x, i) => {
        const h = losa([`HE${i + 1}`], { w: 0.92, h: 0.5, d: 0.18, color: '#E5B04F', tinta: C.navy, tam: 280, marco: C.navy });
        const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.18, YG - 0.34, 0.06),
          new THREE.Vector3(x * 0.55, (YG + YH) / 2 + 0.12, 0.2), new THREE.Vector3(x, YH + 0.26, 0.06));
        const tubo = tuboLuz(curva, { radio: 0.03 });
        const glow = brillo(C.oroL, 1.2, 0); glow.position.set(x, YH, -0.3);
        g.add(tubo.g, glow, h);
        return { h, x, tubo, glow };
      });
    }
    escena.add(g);
    const camara = camaraPara(ENCUADRE.arbol.alto, { margen: ENCUADRE.arbol.margen, y: ENCUADRE.arbol.y });
    const emiG = new THREE.Color('#2A62C9'), emiOro = new THREE.Color('#B07A1C');
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      const kG = p.kG ?? 1;
      escalar(HG, kG);
      HG.rotation.set(0.04, Math.sin(t * 0.8) * 0.09 + (p.giroG || 0), 0);
      HG.position.y = YG + Math.sin(t * 2) * 0.02;
      const bG = clamp(p.brilloG ?? 0);
      HG.userData.mat.emissive.copy(emiG); HG.userData.mat.emissiveIntensity = 0.12 + 0.5 * bG;
      HG.userData.matM.emissive.copy(emiOro); HG.userData.matM.emissiveIntensity = 0.7 * bG;
      glowG.material.opacity = 0.25 * kG + 0.6 * bG;
      const n = p.n === 2 ? 2 : 3;
      for (const m of [2, 3]) {
        juegos[m].forEach((it, i) => {
          const visible = m === n;
          it.tubo.g.visible = visible;
          if (!visible) { escalar(it.h, 0); it.glow.visible = false; return; }
          // las específicas salen de la general por su rama, escalonadas
          const q = clamp((p.split ?? 0) * (1 + 0.32 * (m - 1)) - i * 0.32);
          const e = eo(q);
          it.tubo.dibujar(e, t, { fase: i * 0.31, brilla: clamp(p.brilloE ?? 0) });
          const pt = it.tubo.curva.getPoint(Math.max(0.001, e));
          it.h.position.set(pt.x, pt.y - 0.26 * e, pt.z * (1 - e));
          const s = q <= 0 ? 0 : q < 1 ? 0.35 + 0.65 * e + 0.25 * Math.sin(q * Math.PI) : 1 + 0.08 * Math.max(0, Math.sin((t - i * 0.4) * 2.2)) * clamp(p.pulso ?? 0);
          escalar(it.h, s);
          it.h.rotation.set(0.05, Math.sin(t * 0.9 + i) * 0.12 + (1 - e) * 1.4 * (i - (m - 1) / 2), (1 - e) * 0.5 * (i - (m - 1) / 2));
          const bE = clamp(p.brilloE ?? 0);
          it.h.userData.mat.emissive.copy(emiOro); it.h.userData.mat.emissiveIntensity = 0.45 * bE;
          it.glow.visible = q > 0;
          it.glow.material.opacity = 0.2 * e + 0.55 * bE;
        });
      }
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ la HIPÓTESIS GENERAL sola (se ilumina)
  function piezaGeneral() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const HG = nuevaGeneral();
    const glow = brillo(C.oroL, 1.3, 0); glow.position.z = -0.6;
    const nucleo = brillo('#FFFFFF', 0.9, 0); nucleo.position.z = -0.3;
    g.add(glow, nucleo, HG);
    escena.add(g);
    const camara = camaraPara(1.0, { margen: 1.45 });
    const emiG = new THREE.Color('#2A62C9'), emiOro = new THREE.Color('#C08A22');
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      const luz = clamp(p.luz ?? 0);
      g.rotation.set(0.08 + Math.sin(t * 1.1) * 0.04, Math.sin(t * 0.9) * 0.22 + (p.giro || 0), Math.sin(t * 1.4) * 0.03);
      g.position.y = Math.sin(t * 2.2) * 0.02;
      HG.userData.mat.emissive.copy(emiG); HG.userData.mat.emissiveIntensity = 0.15 + 0.6 * luz;
      HG.userData.matM.emissive.copy(emiOro); HG.userData.matM.emissiveIntensity = 1.1 * luz;
      glow.material.opacity = 0.2 + 0.7 * luz * (0.9 + 0.1 * Math.sin(t * 9));
      nucleo.material.opacity = 0.45 * luz;
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ «?»
  function piezaPregunta() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const q = interrogacion(1);
    q.position.y = -0.82;
    const glow = brillo(C.oroL, 2.8, 0.55);
    glow.position.set(0, 0.05, -0.4);
    g.add(glow, q);
    escena.add(g);
    const camara = camaraPara(1.75, { margen: 1.18 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      // oscila (un giro completo se lee como «!» de canto)
      g.rotation.set(0.05, Math.sin(t * 1.7) * 0.45 + (p.giro || 0), Math.sin(t * 2.3) * 0.06 + (p.inclina || 0));
      g.position.y = Math.sin(t * 2.1) * 0.04;
      glow.material.opacity = 0.5 + 0.12 * Math.sin(t * 6) + (p.destello || 0) * 0.4;
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ relaciones entre variables (y dimensiones)
  function piezaRelaciones() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const XX = -1.33, XY = 1.33, Y0 = -0.1;
    const fX = fichaGiro(['CALIDAD DEL', 'SERVICIO'], { color: C.navy, tinta: '#FFFFFF', tamD: 112 });
    const fY = fichaGiro(['SATISFACCIÓN', 'DEL CLIENTE'], { color: '#E5B04F', tinta: C.navy, tamD: 100, frenteOro: false, tinteF: C.navy });
    fX.position.set(XX, Y0, 0); fY.position.set(XY, Y0, 0);
    const gX = brillo(C.oroL, 2.4, 0); gX.position.set(XX, Y0, -0.4);
    const gY = brillo(C.oroL, 2.4, 0); gY.position.set(XY, Y0, -0.4);
    // arco de la relación (general)
    const arco = tuboLuz(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.66, Y0 + 0.36, 0.1), new THREE.Vector3(0, Y0 + 1.0, 0.3),
      new THREE.Vector3(0.66, Y0 + 0.36, 0.1)), { radio: 0.032 });
    // dimensiones (específicas)
    const D1 = losa(['DIMENSIÓN 1'], { w: 1.35, h: 0.6, d: 0.16, color: '#16477F', tinta: '#FFFFFF', tam: 112 });
    const D2 = losa(['DIMENSIÓN 2'], { w: 1.35, h: 0.6, d: 0.16, color: '#16477F', tinta: '#FFFFFF', tam: 112 });
    const DY = [0.42, -0.62];
    const a1 = tuboLuz(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.72, DY[0], 0.1), new THREE.Vector3(-0.05, DY[0] + 0.12, 0.25),
      new THREE.Vector3(0.6, Y0 + 0.16, 0.1)), { radio: 0.028 });
    const a2 = tuboLuz(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.72, DY[1], 0.1), new THREE.Vector3(-0.05, DY[1] - 0.12, 0.25),
      new THREE.Vector3(0.6, Y0 - 0.24, 0.1)), { radio: 0.028 });
    g.add(gX, gY, arco.g, a1.g, a2.g, fX, fY, D1, D2);
    escena.add(g);
    const camara = camaraPara(ENCUADRE.relaciones.alto, { margen: ENCUADRE.relaciones.margen });
    const emiOro = new THREE.Color('#B07A1C');
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(0.03, Math.sin(t * 0.7) * 0.05, 0);
      const split = clamp(p.split ?? 0), es = eio(split);
      // fichas: entran con resorte (kX, kY) y se voltean (flipX, flipY: 0 → 1, admite rebote > 1)
      const kX = (p.kX ?? 1) * (1 - es);
      escalar(fX, kX);
      fX.position.set(XX - 0.25 * es, Y0 + Math.sin(t * 1.8) * 0.02, 0);
      fX.rotation.set(0.04, Math.PI * (p.flipX ?? 0) + Math.sin(t * 1.1) * 0.06, 0);
      escalar(fY, p.kY ?? 1);
      fY.position.y = Y0 + Math.sin(t * 1.8 + 1.3) * 0.02;
      fY.rotation.set(0.04, Math.PI * (p.flipY ?? 0) + Math.sin(t * 1.1 + 2) * 0.06, 0);
      const pulso = clamp(p.pulso ?? 0);
      for (const f of [fX, fY]) { f.userData.matM.emissive.copy(emiOro); f.userData.matM.emissiveIntensity = 0.8 * pulso; }
      gX.material.opacity = 0.15 * kX + 0.5 * pulso * (1 - es);
      gY.material.opacity = 0.15 * (p.kY ?? 1) + 0.5 * pulso;
      arco.dibujar((p.arco ?? 0) * (1 - es), t, { brilla: pulso });
      // dimensiones: salen de la primera variable
      [D1, D2].forEach((d, i) => {
        const q = clamp(split * 1.3 - i * 0.3), e = eo(q);
        escalar(d, q <= 0 ? 0 : 0.4 + 0.6 * e + 0.2 * Math.sin(q * Math.PI));
        d.position.set(lerp(XX, -1.45, e), lerp(Y0, DY[i], e) + Math.sin(t * 1.8 + i) * 0.02, 0);
        d.rotation.set(0.04, Math.sin(t * 1.0 + i) * 0.07 + (1 - e) * 0.8, 0);
        d.userData.matM.emissive.copy(emiOro); d.userData.matM.emissiveIntensity = 0.7 * clamp(p.pulso2 ?? 0);
      });
      const ar = clamp(p.arcos ?? 0);
      a1.dibujar(eo(clamp(ar * 1.25)), t, { fase: 0, brilla: clamp(p.pulso2 ?? 0) });
      a2.dibujar(eo(clamp(ar * 1.25 - 0.25)), t, { fase: 0.5, brilla: clamp(p.pulso2 ?? 0) });
    }
    return { escena, camara, actualizar };
  }

  return {
    documentos: piezaDocumentos(), bombilla: piezaBombilla(), arbol: piezaArbol(), general: piezaGeneral(),
    pregunta: piezaPregunta(), relaciones: piezaRelaciones(),
  };
}
