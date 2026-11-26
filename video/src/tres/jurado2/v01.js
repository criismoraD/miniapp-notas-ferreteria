// «EL JURADO PREGUNTA – NIVEL 2» · Video 1 (versión híbrida): las POCAS piezas 3D que acompañan a la escena 2D.
// La sala, el jurado, el tesista y las diapositivas son 2D (src/lib/cea/jurado2/); aquí solo hay objetos 3D que se
// dibujan cada uno en su rectángulo de pantalla (src/tres/capas.js) y que Node ancla a la cámara 2D:
//   alerta    · señal dorada «!» del «¡Cuidado!»
//   teorias   · el libro TEORÍAS que se eleva sobre la mesa del jurado
//   tesis     · la tesis que se abre en el Capítulo II · Marco teórico (y enfoca «2.2 Bases teóricas»)
//   pregunta  · el gran «?» dorado de las preguntas del jurado
//   escudo    · escudo con visto («respaldo conceptual»)
//   marcador  · marcador de libro («Guarda este video»)
// Cada pieza: { escena, camara, actualizar(t, p) }; p trae el estado que decide Node (entrada k, giros, apertura…).
import * as THREE from 'three';
import { C, M, libro, tesis, interrogacion, escudo, marcador, advertencia, reticula, brillo, placa, lienzo, rr, fuente,
  degradadoOro } from '../piezas.js';
import { clamp, lerp } from '../anim.js';

const escalar = (o, k) => { o.visible = k > 0.003; o.scale.setScalar(Math.max(0.003, k)); };

// ------------------------------------------------------------------ lienzos de la tesis
function lienzoPortada() {
  const c = lienzo(1024, 1365), g = c.getContext('2d');
  g.strokeStyle = degradadoOro(g, 0, 0, 1024, 1365);
  g.lineWidth = 12; rr(g, 46, 46, 932, 1273, 26); g.stroke();
  g.lineWidth = 4; rr(g, 80, 80, 864, 1205, 16); g.stroke();
  g.beginPath(); g.arc(512, 330, 112, 0, Math.PI * 2); g.lineWidth = 10; g.stroke();
  g.fillStyle = degradadoOro(g, 420, 260, 600, 400);
  g.beginPath(); g.moveTo(512, 300); g.quadraticCurveTo(462, 270, 420, 282); g.lineTo(420, 372); g.quadraticCurveTo(462, 360, 512, 390); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(512, 300); g.quadraticCurveTo(562, 270, 604, 282); g.lineTo(604, 372); g.quadraticCurveTo(562, 360, 512, 390); g.closePath(); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = fuente(900, 196); if ('letterSpacing' in g) g.letterSpacing = '24px';
  g.fillStyle = degradadoOro(g, 0, 560, 0, 720); g.fillText('TESIS', 524, 650);
  if ('letterSpacing' in g) g.letterSpacing = '6px';
  g.fillStyle = degradadoOro(g, 300, 0, 724, 0); g.fillRect(352, 770, 320, 8);
  g.font = fuente(600, 56); g.fillStyle = '#DDE6F4'; g.fillText('Informe de investigación', 512, 860);
  g.font = fuente(700, 58); g.fillStyle = '#E8C46E'; g.fillText('2026', 512, 1190);
  return c;
}

function lienzoPagina() {
  const c = lienzo(1024, 1424), g = c.getContext('2d');
  g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, 1024, 1424);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if ('letterSpacing' in g) g.letterSpacing = '10px';
  g.font = fuente(800, 50); g.fillStyle = '#8F6A22'; g.fillText('CAPÍTULO II', 92, 170);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.font = fuente(900, 94); g.fillStyle = '#0B2E59'; g.fillText('MARCO', 88, 290); g.fillText('TEÓRICO', 88, 392);
  g.fillStyle = degradadoOro(g, 92, 0, 600, 0); g.fillRect(92, 430, 420, 9);
  const barrasTexto = (y0, n, largos) => {
    g.fillStyle = 'rgba(11,46,89,0.2)';
    for (let i = 0; i < n; i++) { rr(g, 92, y0 + i * 44, largos[i % largos.length], 16, 8); g.fill(); }
  };
  g.font = fuente(700, 52); g.fillStyle = '#0B2E59'; g.fillText('2.1  Antecedentes', 92, 548);
  barrasTexto(582, 3, [840, 790, 610]);
  g.font = fuente(800, 56); g.fillStyle = '#0B2E59'; g.fillText('2.2  Bases teóricas', 92, 772);
  barrasTexto(806, 3, [840, 820, 540]);
  g.font = fuente(700, 52); g.fillStyle = '#0B2E59'; g.fillText('2.3  Definición de', 92, 1010);
  g.fillText('       términos', 92, 1072);
  barrasTexto(1104, 3, [840, 700, 760]);
  g.font = fuente(600, 40); g.fillStyle = 'rgba(11,46,89,0.5)'; g.textAlign = 'center'; g.fillText('23', 512, 1372);
  return c;
}

/** Cámara que encuadra un objeto centrado en el origen de alto `alto` (unidades de mundo) en todo el rectángulo. */
function camaraPara(alto, { fov = 24, margen = 1.08, y = 0, inclina = 0 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 60);
  const d = ((alto / 2) * margen) / Math.tan((fov * Math.PI) / 360);
  cam.position.set(0, y + Math.sin(inclina) * d, Math.cos(inclina) * d);
  cam.lookAt(0, y, 0);
  return cam;
}

export function crearPiezas(E) {
  // ================================================================ alerta «!»
  function piezaAlerta() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const senal = advertencia(1);
    const glow = brillo('#FFB347', 2.6, 0.6);
    glow.position.z = -0.3;
    g.add(glow, senal);
    escena.add(g);
    const camara = camaraPara(1.55, { margen: 1.25 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(-0.08, Math.sin(t * 3.2) * 0.25, Math.sin(t * 4.1) * 0.05 + (p.sacude || 0));
      glow.material.opacity = 0.55 + 0.15 * Math.sin(t * 9);
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ libro TEORÍAS
  function piezaTeorias() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const b = libro({ L: 1.74, T: 0.34, D: 1.2, color: C.navy, lomo: 'TEORÍAS' });
    b.position.set(0, -0.17, 0);
    const tapa = placa('TEORÍAS', { w: 1024, h: 260, tam: 150, peso: 900, oro: true, ls: 12, ancho: 1.25 });
    tapa.rotation.x = -Math.PI / 2;
    tapa.position.set(0, 0.34 + 0.004, -0.05);
    b.add(tapa);
    const glow = brillo(C.oroL, 3.6, 0.7);
    glow.position.set(0, 0.1, -0.5);
    g.add(glow, b);
    escena.add(g);
    const emi = new THREE.Color('#2A62C9');
    const camara = camaraPara(1.6, { margen: 1.3 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(0.42 + (p.inclina || 0), -0.38 + Math.sin(t * 0.9) * 0.12 + (p.giro || 0), Math.sin(t * 1.3) * 0.04);
      g.position.y = Math.sin(t * 2.3) * 0.03;
      const mat = b.userData.matTapa;
      mat.emissive.copy(emi);
      mat.emissiveIntensity = (p.brillo ?? 0.35) * (0.85 + 0.15 * Math.sin(t * 7));
      glow.material.opacity = 0.75 * clamp(p.halo ?? 1);
      glow.scale.setScalar(3.6 * (1 + (p.pulso || 0) * 0.25));
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ tesis que se abre
  function piezaTesis() {
    const escena = E.escenaPieza({ luz: 1.0 });
    const TW = 1.5, TH = 2.0, TT = 0.3;
    const th = tesis({ W: TW, H: TH, T: TT, color: C.navy, portada: lienzoPortada(), pagina: lienzoPagina(), hojas: 4 });
    const g = new THREE.Group();
    th.position.set(0.0, -TH / 2, 0);
    g.add(th);
    // «2.2 Bases teóricas» en la página (lienzo de 1024 × 1424)
    const anchoPag = TW - 0.07 - 0.03 - 0.02, altoPag = TH - 0.06 - 0.02, zPag = TT / 2 - 0.035 - 0.004;
    const px = (x) => 0.02 + (x / 1024 - 0.5) * anchoPag, py = (y) => TH / 2 + (0.5 - y / 1424) * altoPag;
    const item = { x: px(512), y: py(800), w: (900 / 1024) * anchoPag, h: (250 / 1424) * altoPag };
    const ret = reticula(item.w + 0.1, item.h + 0.08, 0.032, 0.16);
    ret.position.set(item.x, item.y, zPag + 0.06);
    th.add(ret);
    const resalte = new THREE.Mesh(new THREE.PlaneGeometry(item.w, item.h), M.luz(C.oroL, { transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
    resalte.material.userData.siempreTransp = true;
    resalte.position.set(item.x, item.y, zPag + 0.01);
    th.add(resalte);
    const glow = brillo(C.oroL, 3.4, 0.0);
    glow.position.set(0.1, 0.1, -0.7);
    g.add(glow);
    escena.add(g);
    // abierta, la tesis mide ~2 × 1.5 (tapa abierta hacia la izquierda)
    const camara = camaraPara(2.3, { margen: 1.12 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(0.04, (p.giro ?? -0.12) + Math.sin(t * 0.6) * 0.025, 0);
      g.position.x = (p.dx ?? 0.35) * clamp(p.abrir ?? 0);
      th.userData.abrir(clamp(p.abrir ?? 0));
      th.userData.hojear(clamp(p.hojear ?? 0));
      const kR = p.resalte ?? 0;
      ret.visible = kR > 0.01;
      ret.userData.ajustar(lerp(1.8, 1, Math.min(1.15, kR)));
      resalte.visible = kR > 0.01;
      resalte.material.opacity = 0.2 * clamp(kR) + (p.destello || 0) * 0.25;
      glow.material.opacity = 0.35 * clamp(p.halo ?? 0);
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

  // ================================================================ escudo
  function piezaEscudo() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const e = escudo(1);
    const glow = brillo(C.oroL, 2.6, 0.5);
    glow.position.z = -0.35;
    g.add(glow, e);
    escena.add(g);
    const camara = camaraPara(1.35, { margen: 1.22 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(0.05, Math.sin(t * 1.4) * 0.28 + (p.giro || 0), 0);
      glow.material.opacity = 0.45 + 0.1 * Math.sin(t * 6) + (p.destello || 0) * 0.4;
    }
    return { escena, camara, actualizar };
  }

  // ================================================================ marcador
  function piezaMarcador() {
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    const m = marcador(1);
    const glow = brillo(C.oroL, 2.9, 0.5);
    glow.position.z = -0.35;
    g.add(glow, m);
    escena.add(g);
    const camara = camaraPara(1.75, { margen: 1.2 });
    function actualizar(t, p) {
      escalar(g, p.k ?? 1);
      g.rotation.set(0.06, Math.sin(t * 1.5) * 0.3 + (p.giro || 0), Math.sin(t * 2) * 0.04);
      escalar(m.userData.visto, clamp(p.visto ?? 1) * 1);
      glow.material.opacity = 0.45 + 0.1 * Math.sin(t * 6) + (p.destello || 0) * 0.4;
    }
    return { escena, camara, actualizar };
  }

  return {
    alerta: piezaAlerta(), teorias: piezaTeorias(), tesis: piezaTesis(), pregunta: piezaPregunta(),
    escudo: piezaEscudo(), marcador: piezaMarcador(),
  };
}
