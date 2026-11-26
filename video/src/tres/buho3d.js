// El búho de GROUP CEA en 3D (estética nueva): el mismo personaje —cuerpo azul, cara crema con borde dorado, lentes
// negros, ojos ámbar, pico dorado y penachos— modelado con formas suaves, como un muñeco de vinilo.
// Habla con la voz (pico), parpadea, se balancea, cambia de expresión con un cambio seco + «pop» (nunca un fundido),
// mueve las alas y puede ponerse el birrete.
import * as THREE from 'three';
import { lienzo, textura } from './piezas.js';

const AZUL = '#2447AE', AZUL_O = '#1A3486', CREMA = '#FBF1DD', BORDE = '#E3A23C', PICO = '#F3B437', CEJA = '#152C72';

// expresiones: cejas (alto, giro: + = extremo externo arriba), apertura de ojos, pupilas (mirada), alegría (párpado
// inferior), guiño (0 ninguno, 1 izquierdo), extra de pico abierto e inclinación de cabeza
export const EXPR = {
  neutral: { cy: [0, 0], cr: [0, 0], ojo: 1, mir: [0, 0], fel: 0.15 },
  sorprendido: { cy: [0.07, 0.07], cr: [0.18, 0.18], ojo: 1.16, mir: [0, 0.01], fel: 0, pico: 0.45 },
  preocupado: { cy: [0.03, 0.03], cr: [-0.5, -0.5], ojo: 0.98, mir: [0, -0.01], fel: 0 },
  pensativo: { cy: [0.06, -0.005], cr: [0.25, -0.15], ojo: 0.9, mir: [-0.028, 0.03], fel: 0, inc: 0.12 },
  idea: { cy: [0.06, 0.06], cr: [0.12, 0.12], ojo: 1.12, mir: [0.01, 0.025], fel: 0.25, chispa: 1 },
  confiado: { cy: [0.0, 0.0], cr: [0.08, 0.08], ojo: 0.9, mir: [0, 0], fel: 0.55 },
  feliz: { cy: [0.03, 0.03], cr: [0.1, 0.1], ojo: 1, mir: [0, 0], fel: 0.8 },
  guino: { cy: [0.02, 0.04], cr: [0.05, 0.15], ojo: 1, mir: [0, 0], fel: 0.7, guino: 1 },
  curioso: { cy: [0.07, -0.01], cr: [0.25, 0], ojo: 1.05, mir: [0.02, 0.015], fel: 0.1, inc: -0.14 },
  serio: { cy: [-0.012, -0.012], cr: [0.32, 0.32], ojo: 0.94, mir: [0, 0], fel: 0 },
};

function texIris() {
  const c = lienzo(256, 256), g = c.getContext('2d');
  const d = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  d.addColorStop(0, '#5A2C06'); d.addColorStop(0.35, '#B4610F'); d.addColorStop(0.7, '#E2952B'); d.addColorStop(0.92, '#8A4708'); d.addColorStop(1, '#3A1A03');
  g.fillStyle = d; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 48; i++) {   // estrías
    const a = (i / 48) * Math.PI * 2;
    g.strokeStyle = `rgba(255,214,140,${0.12 + (i % 3) * 0.06})`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke();
  }
  g.fillStyle = '#0B0806'; g.beginPath(); g.arc(128, 128, 56, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(160, 92, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(98, 168, 10, 0, Math.PI * 2); g.fill();
  const t = textura(c);
  return t;
}

function texPecho() {
  const c = lienzo(512, 512), g = c.getContext('2d');
  g.fillStyle = CREMA; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(196,140,62,0.55)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let fila = 0; fila < 7; fila++) {
    const y = 120 + fila * 52, n = 5 - (fila % 2), off = fila % 2 ? 46 : 0;
    for (let k = 0; k < n; k++) {
      const x = 92 + off + k * 92;
      g.beginPath(); g.moveTo(x - 18, y - 8); g.quadraticCurveTo(x, y + 12, x + 18, y - 8); g.stroke();
    }
  }
  return textura(c);
}

const mezcla = (a, b, k) => a + (b - a) * k;

export function crearBuho() {
  const raiz = new THREE.Group();      // origen a los pies
  const cuerpo = new THREE.Group();    // se balancea / respira
  raiz.add(cuerpo);
  // materiales estándar: el «terciopelo» (sheen) y el barniz (clearcoat) cuestan el triple por píxel en SwiftShader
  const pluma = new THREE.MeshStandardMaterial({ color: AZUL, roughness: 0.62 });
  const plumaO = new THREE.MeshStandardMaterial({ color: AZUL_O, roughness: 0.66 });
  const crema = new THREE.MeshStandardMaterial({ color: CREMA, roughness: 0.7 });
  const borde = new THREE.MeshStandardMaterial({ color: BORDE, roughness: 0.55 });
  const picoMat = new THREE.MeshStandardMaterial({ color: PICO, roughness: 0.3 });
  const negro = new THREE.MeshStandardMaterial({ color: '#15171D', roughness: 0.16, metalness: 0.2 });
  const cejaMat = new THREE.MeshStandardMaterial({ color: CEJA, roughness: 0.6 });

  // cuerpo (huevo) y pecho
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 44, 30), pluma);
  torso.scale.set(1, 1.1, 0.95); torso.position.y = 0.46;
  cuerpo.add(torso);
  const pecho = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 20), new THREE.MeshStandardMaterial({ map: texPecho(), roughness: 0.75 }));
  pecho.scale.set(1, 1.02, 0.5); pecho.position.set(0, 0.34, 0.26);
  cuerpo.add(pecho);

  // penachos
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 20), pluma);
    p.position.set(sx * 0.25, 0.9, -0.02);
    p.rotation.set(-0.12, 0, -sx * 0.55);
    cuerpo.add(p);
  }

  // cara: discos crema con borde dorado
  const cara = new THREE.Group();
  cuerpo.add(cara);
  const ojos = [];
  for (const sx of [-1, 1]) {
    const cx = sx * 0.135, cy = 0.665;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.188, 36, 18), borde);
    b.scale.set(1, 1, 0.38); b.position.set(cx, cy, 0.305);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.172, 36, 18), crema);
    d.scale.set(1, 1, 0.4); d.position.set(cx, cy, 0.318);
    cara.add(b, d);
    // ojo
    const ojo = new THREE.Group();
    ojo.position.set(cx, cy + 0.005, 0.372);
    const blanco = new THREE.Mesh(new THREE.SphereGeometry(0.102, 28, 16), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.12 }));
    blanco.scale.z = 0.55;
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.066, 32), new THREE.MeshStandardMaterial({ map: texIris(), roughness: 0.1 }));
    iris.position.z = 0.0575;
    const chispa = new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }));
    chispa.position.set(0.022, 0.024, 0.0595);
    const abierto = new THREE.Group();
    abierto.add(blanco, iris, chispa);
    // párpado inferior (alegría) y ojo cerrado (arco)
    const parp = new THREE.Mesh(new THREE.SphereGeometry(0.108, 28, 14), crema);
    parp.scale.set(1.08, 1, 0.62);
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.013, 10, 32, Math.PI), new THREE.MeshStandardMaterial({ color: '#2B1D10', roughness: 0.5 }));
    arco.position.set(0, -0.02, 0.06);
    ojo.add(abierto, parp, arco);
    cara.add(ojo);
    // ceja
    const ceja = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.11, 6, 12), cejaMat);
    ceja.rotation.z = Math.PI / 2;
    const cejaPiv = new THREE.Group();
    cejaPiv.position.set(cx, cy + 0.15, 0.39);
    cejaPiv.add(ceja);
    cara.add(cejaPiv);
    ojos.push({ ojo, abierto, iris, chispa, parp, arco, cejaPiv, sx });
  }
  // lentes
  const lentes = new THREE.Group();
  for (const sx of [-1, 1]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.017, 8, 48), negro);
    aro.position.set(sx * 0.135, 0.67, 0.445);
    const vidrioMat = new THREE.MeshStandardMaterial({ color: '#DDEBFF', roughness: 0.05, transparent: true, opacity: 0.12 });
    vidrioMat.userData.siempreTransp = true;
    const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.122, 40), vidrioMat);
    vidrio.position.set(sx * 0.135, 0.67, 0.446);
    const patilla = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 10), negro);
    patilla.rotation.x = Math.PI / 2; patilla.rotation.y = sx * 0.55;
    patilla.position.set(sx * 0.31, 0.68, 0.3);
    lentes.add(aro, vidrio, patilla);
  }
  const puente = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.013, 10, 20, Math.PI), negro);
  puente.position.set(0, 0.69, 0.452);
  lentes.add(puente);
  cara.add(lentes);

  // pico (superior fijo, inferior con bisagra)
  const picoS = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.15, 32), picoMat);
  picoS.rotation.x = Math.PI + 0.28; picoS.position.set(0, 0.555, 0.43);
  picoS.scale.z = 0.75;
  const bocaPiv = new THREE.Group(); bocaPiv.position.set(0, 0.565, 0.4);
  const picoI = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.075, 28), picoMat);
  picoI.rotation.x = Math.PI - 0.2; picoI.position.set(0, -0.045, 0.02);
  picoI.scale.z = 0.7;
  bocaPiv.add(picoI);
  const garganta = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), new THREE.MeshStandardMaterial({ color: '#6B2418', roughness: 0.6 }));
  garganta.position.set(0, 0.535, 0.415); garganta.scale.set(1, 0.8, 0.5);
  cara.add(picoS, bocaPiv, garganta);

  // alas (con pivote en el hombro)
  const alas = [];
  for (const sx of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(sx * 0.37, 0.62, 0.02);
    const ala = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 18), plumaO);
    ala.scale.set(0.36, 1, 0.72);
    ala.position.set(sx * 0.03, -0.2, 0);
    piv.add(ala);
    cuerpo.add(piv);
    alas.push({ piv, sx });
  }
  // patas
  for (const sx of [-1, 1]) {
    const pata = new THREE.Group();
    pata.position.set(sx * 0.14, 0.03, 0.24);
    for (const a of [-0.45, 0, 0.45]) {
      const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.027, 0.07, 6, 12), picoMat);
      dedo.rotation.x = Math.PI / 2; dedo.rotation.y = a;
      dedo.position.set(Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05);
      pata.add(dedo);
    }
    raiz.add(pata);
  }

  // birrete
  const birrete = new THREE.Group();
  const navy = new THREE.MeshStandardMaterial({ color: '#0B2E59', roughness: 0.4 });
  const oro = new THREE.MeshStandardMaterial({ color: '#D9A949', metalness: 0.9, roughness: 0.3 });
  const gorro = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.13, 28), navy);
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.035, 0.6), navy);
  tabla.position.y = 0.08; tabla.rotation.y = Math.PI / 4;
  const boton = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 20), oro);
  boton.position.y = 0.105;
  const cordon = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), oro);
  cordon.rotation.z = Math.PI / 2; cordon.position.set(0.15, 0.105, 0);
  const borla = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 16), oro);
  borla.position.set(0.3, 0.03, 0);
  birrete.add(gorro, tabla, boton, cordon, borla);
  birrete.position.set(0, 0.95, -0.02);
  birrete.rotation.set(-0.12, 0.2, 0.12);
  cuerpo.add(birrete);

  // ---------------------------------------------------------------- animación
  let actual = EXPR.neutral, prevNombre = 'neutral';
  const parpadeos = [];
  for (let t = 1.3, k = 0; t < 400; k++) { parpadeos.push(t); t += 2.4 + ((k * 7919) % 17) / 10; }
  const cerrado = (t) => {
    for (const p of parpadeos) {
      if (t < p - 0.2) break;
      const u = (t - p) / 0.17;
      if (u >= 0 && u <= 1) return Math.sin(u * Math.PI);
    }
    return 0;
  };

  /**
   * estado: { t, expr, tExpr (cuándo empezó la expresión), boca 0..1, habla 0..1, alaI, alaD (radianes, + = arriba),
   *           birrete 0..1, giro (y), inclina, salto }
   */
  function actualizar(e) {
    const t = e.t;
    const X = EXPR[e.expr] || EXPR.neutral;
    if (e.expr !== prevNombre) { prevNombre = e.expr; }
    actual = X;
    // «pop» al cambiar de expresión (cambio seco de rasgos + pequeño rebote del cuerpo)
    const dt = Math.max(0, t - (e.tExpr ?? -9));
    const pop = dt < 0.45 ? Math.exp(-dt * 9) * Math.sin(dt * 34) * 0.05 : 0;
    const resp = Math.sin(t * 2.3) * 0.012;
    const habla = e.habla || 0, boca = Math.min(1, (e.boca || 0) + (X.pico || 0) * 0.6);
    cuerpo.scale.set(1 - pop * 0.6 - resp * 0.4, 1 + pop + resp + boca * 0.018, 1 - pop * 0.6);
    cuerpo.rotation.z = Math.sin(t * 0.95) * 0.035 + (X.inc || 0) + (e.inclina || 0) + Math.sin(t * 7.3) * 0.012 * habla;
    cuerpo.rotation.y = (e.giro || 0) + Math.sin(t * 0.6) * 0.06;
    cuerpo.rotation.x = -boca * 0.035 + Math.sin(t * 5.1) * 0.01 * habla;
    raiz.position.y = (e.salto || 0);
    // ojos, cejas, mirada
    const c = cerrado(t);
    ojos.forEach((o, i) => {
      const cerr = X.guino && i === 0 ? 1 : c;
      const fel = X.fel || 0;
      const ab = Math.max(0.06, X.ojo * (1 - cerr));
      o.abierto.scale.set(X.ojo, ab, 1);
      o.arco.visible = cerr > 0.85;
      o.arco.rotation.z = X.guino && i === 0 ? 0 : 0;
      o.parp.visible = fel > 0.05 && cerr < 0.85;
      o.parp.position.set(0, mezcla(-0.215, -0.1, fel), 0.012);
      const m = X.mir || [0, 0];
      o.iris.position.x = m[0]; o.iris.position.y = m[1];
      o.chispa.position.x = m[0] + 0.022; o.chispa.position.y = m[1] + 0.024;
      o.chispa.scale.setScalar(X.chispa ? 1.35 + Math.sin(t * 9) * 0.15 : 1);
      const k = i === 0 ? 0 : 1;
      o.cejaPiv.position.y = 0.815 + X.cy[k] + boca * 0.008;
      o.cejaPiv.rotation.z = -o.sx * X.cr[k] * 0.9;
    });
    // pico
    bocaPiv.rotation.x = boca * 0.55;
    picoS.rotation.x = Math.PI + 0.28 - boca * 0.06;
    garganta.visible = boca > 0.08;
    // alas
    alas[0].piv.rotation.z = -(e.alaI ?? 0.08);
    alas[1].piv.rotation.z = (e.alaD ?? 0.08);
    alas[0].piv.rotation.x = -(e.alaIx ?? 0);
    alas[1].piv.rotation.x = -(e.alaDx ?? 0);
    // birrete
    const b = e.birrete || 0;
    birrete.visible = b > 0.001;
    birrete.position.y = 0.95 + (1 - b) * 0.6;
    birrete.scale.setScalar(0.6 + 0.4 * Math.min(1, b * 1.4));
  }
  actualizar({ t: 0, expr: 'neutral' });
  return { raiz, actualizar, alto: 1.1 };
}
