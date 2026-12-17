// «EL JURADO PREGUNTA – NIVEL 2» · piezas 3D comunes de los videos 3 a 10 (plantilla: src/lib/cea/jurado2/plantilla.mjs).
// Cada video declara sus piezas en src/tres/jurado2/vNN.js con crearPiezasDe(E, { id: { tipo, …opciones } }); siempre
// están «pregunta» (el gran «?» dorado) y «bombilla». Tipos: losa (bloque con texto), lupa, barras, advertencia,
// candado, escudo, hoja (documento). Movimiento lento y sin parpadeos (ritmo tranquilo pedido por el cliente).
// Estado que manda Node por pieza: { k (entrada 0…1), luz (brillo 0…1), on (bombilla), cierra (candado), crece (barras),
// giro, roja (advertencia/alarma) }.
import * as THREE from 'three';
import { C, M, caja, brillo, interrogacion, lupa, barras, advertencia, escudo, hoja } from '../piezas.js';
import { clamp, eo } from '../anim.js';
import { losa } from './v02.js';

const escalar = (o, k) => { o.visible = k > 0.003; o.scale.setScalar(Math.max(0.003, k)); };

/** Cámara que encuadra un objeto centrado en el origen de alto `alto` (unidades de mundo) en todo el rectángulo. */
export function camaraPara(alto, { fov = 24, margen = 1.08, y = 0 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 60);
  cam.position.set(0, y, ((alto / 2) * margen) / Math.tan((fov * Math.PI) / 360));
  cam.lookAt(0, y, 0);
  return cam;
}

/** Candado: cuerpo dorado con ojo de cerradura y arco que baja al cerrarse (cierra 0…1). */
function candado() {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(caja(0.92, 0.72, 0.3, 0.12, 4), M.oro());
  cuerpo.position.y = -0.22;
  const placaN = new THREE.Mesh(caja(0.62, 0.44, 0.06, 0.08, 3), M.brillo(C.navy, { roughness: 0.3 }));
  placaN.position.set(0, -0.22, 0.16);
  const ojo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), M.oro());
  ojo.rotation.x = Math.PI / 2; ojo.position.set(0, -0.17, 0.2);
  const ranura = new THREE.Mesh(caja(0.05, 0.16, 0.04, 0.02, 2), M.oro());
  ranura.position.set(0, -0.28, 0.2);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 18, 48, Math.PI), M.brillo('#C9CED8', { roughness: 0.25, metalness: 0.9 }));
  const patas = [-0.28, 0.28].map((x) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 18), arco.material);
    p.position.set(x, -0.16, 0);
    return p;
  });
  const grillete = new THREE.Group();
  grillete.add(arco, ...patas);
  g.add(cuerpo, placaN, ojo, ranura, grillete);
  g.userData.cerrar = (k) => { grillete.position.y = 0.36 - 0.2 * k; grillete.rotation.y = (1 - k) * 0.5; };
  g.userData.cerrar(0);
  return g;
}

/** Bombilla sencilla: vidrio que se enciende (on 0…1), rosca y brillo. */
function bombilla() {
  const g = new THREE.Group();
  const vidrioMat = new THREE.MeshStandardMaterial({ color: '#FFF6DC', emissive: new THREE.Color('#FFD976'), emissiveIntensity: 0,
    roughness: 0.15, transparent: true, opacity: 0.5 });
  const vidrio = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), vidrioMat);
  vidrio.position.y = 0.22;
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.24, 32), vidrioMat);
  cuello.position.y = -0.18;
  const base = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 40), M.brillo('#9AA3B5', { metalness: 0.9, roughness: 0.3 }));
    a.rotation.x = Math.PI / 2; a.position.y = -0.33 - i * 0.07;
    base.add(a);
  }
  const punta = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 10), M.brillo('#1B2230'));
  punta.position.y = -0.55;
  const glow = brillo(C.oroL, 2.2, 0); glow.position.set(0, 0.2, -0.3);
  g.add(glow, vidrio, cuello, base, punta);
  g.userData.encender = (on) => { vidrioMat.emissiveIntensity = 1.6 * on; vidrioMat.opacity = 0.5 + 0.4 * on; glow.material.opacity = 0.9 * on; };
  return g;
}

const TIPOS = {
  pregunta: () => { const q = interrogacion(1); q.position.y = -0.82; return { obj: q, alto: 1.75, margen: 1.18, glow: [2.8, 0.5] }; },
  bombilla: () => ({ obj: bombilla(), alto: 1.6, margen: 1.25, glow: null }),
  losa: (o) => ({ obj: losa(o.lineas, { w: o.w ?? 1.9, h: o.h ?? 0.66, d: 0.22, color: o.color ?? C.navy, tinta: o.tinta ?? '#FFFFFF',
    tam: o.tam ?? 128, oro: !!o.oro, marco: o.marco ?? 'oro' }), alto: (o.w ?? 1.9) / 1.9, margen: 1.45, glow: [1.4, 0.15] }),
  lupa: () => { const l = lupa(1.25); l.rotation.z = -0.15; return { obj: l, alto: 1.35, margen: 1.2, glow: [1.8, 0.25] }; },
  barras: (o) => { const b = barras(1.4, o.valores ?? [0.45, 0.75, 1.0], o.color ?? C.oro); b.position.y = -0.55; return { obj: b, alto: 1.3, margen: 1.15, glow: [1.6, 0.2] }; },
  advertencia: () => ({ obj: advertencia(1.1), alto: 1.25, margen: 1.25, glow: [2.0, 0.25], rojo: true }),
  candado: () => ({ obj: candado(), alto: 1.25, margen: 1.25, glow: [1.9, 0.3] }),
  escudo: () => ({ obj: escudo(1.2), alto: 1.5, margen: 1.2, glow: [2.0, 0.3] }),
  hoja: () => { const h = hoja(1.6); return { obj: h, alto: 1.35, margen: 1.15, glow: [1.6, 0.18] }; },
};

/** Crea las piezas del video: { id: { tipo, …opciones } } (+ «pregunta» y «bombilla» siempre). */
export function crearPiezasDe(E, lista = {}) {
  const todas = { pregunta: { tipo: 'pregunta' }, bombilla: { tipo: 'bombilla' }, ...lista };
  const salida = {};
  let fase = 0;
  for (const [id, o] of Object.entries(todas)) {
    const def = TIPOS[o.tipo](o);
    const escena = E.escenaPieza({ luz: 1.05 });
    const g = new THREE.Group();
    let glow = null;
    if (def.glow) { glow = brillo(def.rojo ? '#FF6A5A' : C.oroL, def.glow[0], def.glow[1]); glow.position.z = -0.45; g.add(glow); }
    g.add(def.obj);
    escena.add(g);
    // encuadre: alto visible (las losas anchas se encuadran por su ancho en un rectángulo apaisado)
    const camara = camaraPara(o.alto ?? def.alto, { margen: o.margen ?? def.margen });
    const f = (fase += 1.7);
    const base = def.glow ? def.glow[1] : 0;
    const emi = new THREE.Color(def.rojo ? '#B5281C' : '#C08A22');
    salida[id] = {
      escena, camara,
      actualizar(t, p) {
        escalar(g, p.k ?? 1);
        const luz = clamp(p.luz ?? 0);
        // vaivén lento (sin pulsos)
        g.rotation.set(0.05 + Math.sin(t * 0.7 + f) * 0.03, Math.sin(t * 0.6 + f) * (o.tipo === 'losa' ? 0.16 : 0.28) + (p.giro || 0), Math.sin(t * 0.8 + f) * 0.025);
        g.position.y = Math.sin(t * 0.9 + f) * 0.02;
        if (glow) glow.material.opacity = base + 0.55 * luz + (def.rojo ? 0.35 * clamp(p.roja ?? 0) : 0);
        if (o.tipo === 'bombilla') def.obj.userData.encender(clamp(p.on ?? 0));
        if (o.tipo === 'candado') def.obj.userData.cerrar(eo(clamp(p.cierra ?? 0)));
        if (o.tipo === 'barras') def.obj.userData.crecer(clamp(p.crece ?? 1));
        if (o.tipo === 'losa') {
          const u = def.obj.userData;
          if (u.matM) { u.matM.emissive.copy(emi); u.matM.emissiveIntensity = 1.0 * luz; }
        }
      },
    };
  }
  return salida;
}
