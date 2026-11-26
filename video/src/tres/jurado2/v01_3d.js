// «EL JURADO PREGUNTA – NIVEL 2» · Video 1: «¿En qué teorías se sustenta tu investigación?»
// Siete sets 3D (el 6 abarca la segunda pregunta y su respuesta), sincronizados con las palabras de la locución.
//  1 Gancho: pila de libros, «¡Cuidado!», la lupa del jurado revisa los lomos, se ilumina TEORÍAS y el resto desaparece.
//  2 Introducción: la tesis se abre en el Capítulo II · Marco teórico y se enfoca «2.2 Bases teóricas».
//  3 Información útil: las citas sueltas no bastan → TEORÍA · AUTOR · VARIABLE, y la teoría respalda la variable.
//  4 Pregunta 1: un gran «?» cae sobre el libro de la teoría (sin revelar la respuesta).
//  5 Respuesta 1: la teoría se conecta con la variable, le da fundamentos y respaldo conceptual; la lupa analiza la
//    problemática (la tarjeta con la respuesta va debajo, en 2D).
//  6 Pregunta 2 y respuesta 2: dos autores y un «?»; se elige uno (pertinencia y relevancia).
//  7 Cierre: «Guarda este video», la tesis y el birrete del búho; luego la tarjeta de marca (2D).
import * as THREE from 'three';
import { C, M, libro, tesis, pedestal, ficha, libroAbierto, pluma, barras, lupa, escudo, marcador, bloque, arcoLuz,
  reticula, tarjetaAutor, interrogacion, advertencia, hoja, pildora, brillo, sombra, placa, lienzo, rr, fuente,
  degradadoOro, opacidad } from '../piezas.js';
import { ambiente } from '../escenario.js';
import { clamp, lerp, prog, eo, eo5, ei, eio, resorte, vida, mezclar, golpe, sacudir } from '../anim.js';

const escala = (o, k) => { o.visible = k > 0.003; o.scale.setScalar(Math.max(0.003, k)); };
const AZUL_EMI = new THREE.Color('#2A62C9');

// ------------------------------------------------------------------ lienzos de la tesis
function lienzoPortada() {
  const c = lienzo(1024, 1365), g = c.getContext('2d');
  g.strokeStyle = degradadoOro(g, 0, 0, 1024, 1365);
  g.lineWidth = 12; rr(g, 46, 46, 932, 1273, 26); g.stroke();
  g.lineWidth = 4; rr(g, 80, 80, 864, 1205, 16); g.stroke();
  // emblema: libro abierto dentro de un aro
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

function foco(alto = 4.2, rBajo = 1.35) {
  const c = lienzo(8, 256), g = c.getContext('2d');
  const d = g.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, 'rgba(255,236,190,0.0)'); d.addColorStop(0.15, 'rgba(255,236,190,0.5)'); d.addColorStop(1, 'rgba(255,236,190,0.05)');
  g.fillStyle = d; g.fillRect(0, 0, 8, 256);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, opacity: 0.55 });
  mat.userData.siempreTransp = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, rBajo, alto, 48, 1, true), mat);
  m.renderOrder = 20;
  return m;
}

function anillo(color = C.oroL) {
  const mat = M.luz(color, { transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
  mat.userData.siempreTransp = true;
  const a = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 96), mat);
  a.rotation.x = -Math.PI / 2;
  a.renderOrder = 3;
  a.userData.pulso = (t, t0, { d = 0.9, r0 = 0.4, r1 = 3.2, y = 0.02, op = 0.8 } = {}) => {
    const k = prog(t, t0, d);
    a.visible = k > 0 && k < 1;
    a.scale.setScalar(lerp(r0, r1, eo(k)));
    a.position.y = y;
    a.material.opacity = (1 - k) * op;
  };
  return a;
}

// ------------------------------------------------------------------ sets
export function crearSets(E, plan) {
  const S = Object.fromEntries(plan.seg.map((s) => [s.id, s]));
  const mk = (id, k) => {
    const v = S[id]?.marks?.[k];
    if (v == null) throw new Error(`Falta la marca ${id}.${k}`);
    return v;
  };
  const sw = plan.sw;

  // ================================================================ 1 · GANCHO
  function setPila() {
    const g = new THREE.Group();
    g.add(ambiente(1));
    const pila = new THREE.Group();
    g.add(pila);
    const specs = [
      { L: 1.95, T: 0.3, D: 1.32, color: C.navy, lomo: 'MARCO TEÓRICO' },
      { L: 1.78, T: 0.26, D: 1.22, color: C.crema, lomo: 'ANTECEDENTES' },
      { L: 1.88, T: 0.31, D: 1.26, color: C.azul, lomo: 'MÉTODO', tinta: '#FFFFFF' },
      { L: 1.74, T: 0.32, D: 1.2, color: C.navy, lomo: 'TEORÍAS' },
      { L: 1.84, T: 0.24, D: 1.22, color: '#B98A2E', lomo: 'VARIABLES', tinta: C.navyD },
      { L: 1.66, T: 0.29, D: 1.14, color: C.crema, lomo: 'AUTORES' },
      { L: 1.72, T: 0.27, D: 1.18, color: C.navyM, lomo: 'APA 7' },
    ];
    const HI = 3;
    let y = 0;
    const libros = specs.map((sp, i) => {
      const b = libro(sp);
      const rotY = [0.07, -0.1, 0.12, -0.05, 0.1, -0.13, 0.05][i];
      const dx = [0.02, -0.06, 0.05, -0.02, 0.07, -0.04, 0.03][i];
      b.userData.base = { y, rotY, dx, T: sp.T };
      y += sp.T;
      pila.add(b);
      return b;
    });
    const alto = y;
    const heroe = libros[HI];
    const hb = heroe.userData.base;
    // título en la tapa del libro elegido
    const tapa = placa('TEORÍAS', { w: 1024, h: 260, tam: 150, peso: 900, oro: true, ls: 12, ancho: 1.25 });
    tapa.rotation.x = -Math.PI / 2;
    tapa.position.set(0, hb.T + 0.004, -0.05);
    heroe.add(tapa);
    const glowH = brillo(C.oroL, 1, 0.75);
    g.add(glowH);
    g.add(sombra(3.4, 2.6, 0.6));
    const senal = advertencia(0.8);
    g.add(senal);
    const glowS = brillo('#FFB347', 2.4, 0.55);
    senal.add(glowS);
    const pulso = anillo('#FFC861');
    g.add(pulso);
    const pulso2 = anillo(C.oroL);
    g.add(pulso2);
    const lp = lupa(0.9);
    g.add(lp);
    const tC = mk('s1_gancho', 'cuidado'), tJ = mk('s1_gancho', 'jurado'), tD = mk('s1_gancho', 'descubrir');
    const tR = mk('s1_gancho', 'realmente'), tL = mk('s1_gancho', 'las'), tTe = mk('s1_gancho', 'teorias');
    const tTs = mk('s1_gancho', 'tesis');
    const yCentroHeroe = hb.y + hb.T / 2;
    const HEROE_FIN = [0, 1.08, 0.55];

    function actualizar(t) {
      pila.rotation.z = sacudir(t, tC + 0.04, 0.55, 0.035);
      const kL = eo(prog(t, tR + 0.06, 0.45));
      const kH = eio(prog(t, tTe - 0.05, 0.75));
      libros.forEach((b, i) => {
        const bs = b.userData.base;
        const kc = resorte(t + 0.16 - i * 0.05, 2.5, 0.62);           // la pila se arma desde el primer fotograma
        let yy = bs.y + (1 - kc) * (1.4 + i * 0.3);
        if (i === HI) {
          const sale = eo(prog(t, tR + 0.12, 0.5)) * 0.5;
          b.position.set(lerp(bs.dx, HEROE_FIN[0], kH), lerp(yy, HEROE_FIN[1] - bs.T / 2, kH) + Math.sin(t * 2.3) * 0.03 * kH, lerp(sale, HEROE_FIN[2], kH));
          b.rotation.set(lerp(0, 0.32, kH), lerp(bs.rotY, -0.32, kH), 0);
          b.scale.setScalar(1 + golpe(t, tTs - 0.05, 0.5, 0.07));
          const mat = b.userData.matTapa;
          mat.emissive.copy(AZUL_EMI);
          mat.emissiveIntensity = kL * (0.32 + 0.08 * Math.sin(t * 7)) + golpe(t, tTs - 0.05, 0.5, 0.35);
          return;
        }
        const orden = Math.abs(i - HI);
        const kv = eio(prog(t, tL - 0.12 + orden * 0.05, 0.38));
        opacidad(b, 1 - eo(kv));
        b.scale.setScalar(Math.max(0.003, 1 - 0.45 * kv));
        b.position.set(bs.dx + kv * (i < HI ? -1.3 : 1.3), yy + kv * (i < HI ? -0.3 : 0.4), -kv * 0.6);
        b.rotation.set(0, bs.rotY + kv * (i % 2 ? 0.9 : -0.9), kv * (i % 2 ? 0.5 : -0.5));
      });
      // brillo detrás del libro elegido
      glowH.position.copy(heroe.position).add(new THREE.Vector3(0, 0.15, -0.35));
      glowH.scale.setScalar(lerp(0.1, 3.4, kL) * (1 + golpe(t, tTs - 0.05, 0.6, 0.25)));
      glowH.material.opacity = 0.7 * kL;
      glowH.visible = kL > 0.01;
      // señal de advertencia
      const kW = vida(t, tC - 0.08, tJ + 0.05, { f: 2.6, z: 0.42, dOut: 0.3 });
      escala(senal, kW);
      const sube = ei(prog(t, tJ - 0.05, 0.35));
      senal.position.set(0.05, 1.25 + (1 - Math.min(1, kW)) * -0.5 + sube * 1.8, 1.55);
      senal.rotation.set(-0.1, Math.sin(t * 3.2) * 0.22, Math.sin(t * 4.1) * 0.05);
      pulso.userData.pulso(t, tC, { d: 0.85, r0: 0.6, r1: 3.6 });
      pulso2.userData.pulso(t, tR + 0.08, { d: 0.9, r0: 0.4, r1: 2.6, y: 0.03, op: 0.6 });
      // lupa: entra con «el jurado», baja revisando los lomos y se detiene en TEORÍAS
      const kE = eo(prog(t, tJ - 0.14, 0.45)), kS = eio(prog(t, tD - 0.05, tR + 0.05 - tD)), kX = ei(prog(t, tL - 0.12, 0.45));
      lp.visible = kE > 0 && kX < 1;
      lp.position.set(lerp(3.3, 0.6, kE) + kX * 3.6 + Math.sin(t * 5) * 0.035 * (1 - kX), lerp(alto - 0.05, yCentroHeroe + 0.02, kS), 1.05);
      lp.rotation.set(0, -0.32, -0.25 + Math.sin(t * 2.6) * 0.06);
    }

    function camara(t) {
      const k1 = eio(prog(t, 0, 3.8));
      let pos = mezclar([1.7, 1.05, 7.6], [0.55, 1.75, 6.7], k1);
      let mira = mezclar([0, 1.08, 0], [0, 1.12, 0], k1);
      const kd = ei(prog(t, sw[1] - 1.0, 1.0));          // se zambulle en el libro elegido
      pos = mezclar(pos, [HEROE_FIN[0] + 0.04, HEROE_FIN[1] + 0.2, HEROE_FIN[2] + 0.62], kd);
      mira = mezclar(mira, HEROE_FIN, kd);
      return { pos, mira, fov: 32 - kd * 6, dy: 0 };
    }
    return { grupo: g, desde: 0, hasta: 0, actualizar, camara };
  }

  // ================================================================ 2 · INTRODUCCIÓN
  function setTesis() {
    const g = new THREE.Group();
    g.add(ambiente(2));
    const ped = pedestal(1.0, 0.26);
    g.add(ped);
    const TW = 1.5, TH = 2.0, TT = 0.3;
    const th = tesis({ W: TW, H: TH, T: TT, color: C.navy, portada: lienzoPortada(), pagina: lienzoPagina(), hojas: 4 });
    const y0 = ped.userData.alto;
    th.position.y = y0;
    g.add(th);
    // ubicación de «2.2 Bases teóricas» en la página (lienzo de 1024 × 1424)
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
    const glow = brillo(C.oroL, 3.2, 0.0);
    glow.position.set(0.1, 1.1, -0.6);
    th.add(glow);
    const pulso = anillo(C.oroL);
    g.add(pulso);
    const tQ = mk('s2_intro', 'quedate'), tA = mk('s2_intro', 'aprende'), tS = mk('s2_intro', 'sustento');
    const tI = mk('s2_intro', 'investigacion');
    const mundoItem = () => new THREE.Vector3(item.x, item.y + y0, zPag);

    function actualizar(t) {
      th.rotation.y = lerp(-0.42, -0.12, eo(prog(t, sw[1], 1.0))) + Math.sin(t * 0.6) * 0.025;
      th.userData.abrir(eio(prog(t, tA - 0.08, 0.85)));
      th.userData.hojear(eo(prog(t, tA + 0.1, 1.05)));
      const kR = vida(t, tS - 0.1, Infinity, { f: 2.0, z: 0.55 });
      ret.visible = kR > 0.01;
      ret.userData.ajustar(lerp(1.8, 1, Math.min(1.15, kR)));
      ret.scale.z = 1;
      resalte.material.opacity = 0.2 * clamp(kR) + golpe(t, tI - 0.05, 0.7, 0.25);
      resalte.visible = kR > 0.01;
      glow.material.opacity = 0.35 * eo(prog(t, tQ, 0.6)) + golpe(t, tI - 0.05, 0.8, 0.3);
      pulso.userData.pulso(t, tQ - 0.05, { d: 1.0, r0: 0.5, r1: 3.4, y: 0.03 });
    }

    function camara(t) {
      const it = mundoItem();
      const k1 = eo5(prog(t, sw[1], 0.9));
      let pos = mezclar([0.05, 1.3, 3.3], [-0.35, 1.4, 6.3], k1);
      let mira = mezclar([0.0, 1.3, 0], [0.05, 1.2, 0], k1);
      const k2 = eio(prog(t, tA + 0.25, 1.0));
      pos = mezclar(pos, [0.55, 1.4, 5.6], k2);
      mira = mezclar(mira, [0.2, 1.2, 0], k2);
      const k3 = eio(prog(t, tS - 0.12, 1.1));
      pos = mezclar(pos, [it.x + 0.35, 1.5, 4.7], k3);
      mira = mezclar(mira, [it.x + 0.02, 1.3, 0], k3);
      pos[0] += Math.sin(t * 0.55) * 0.06;
      return { pos, mira, fov: 32, dy: -110 };
    }
    return { grupo: g, desde: 1, hasta: 1, actualizar, camara, entrada: 'corte' };
  }

  // ================================================================ 3 · INFORMACIÓN ÚTIL
  function setTriada() {
    const g = new THREE.Group();
    g.add(ambiente(3, { radio: 10 }));
    const PT = [0, 0, -0.75], PA = [-0.9, 0, 0.55], PV = [0.9, 0, 0.55];
    const pedT = pedestal(0.5, 1.05), pedA = pedestal(0.44, 0.3), pedV = pedestal(0.44, 0.3);
    pedT.position.set(...PT); pedA.position.set(...PA); pedV.position.set(...PV);
    g.add(pedT, pedA, pedV);
    const lib = libroAbierto(0.72);
    g.add(lib);
    const plu = pluma(0.62);
    g.add(plu);
    const bar = barras(0.82);
    g.add(bar);
    const etiquetas = [['TEORÍA', PT, 2.32], ['AUTOR', PA, 1.55], ['VARIABLE', PV, 1.55]].map(([s, p, yy]) => {
      const e = pildora(s, { ancho: 0.9, alto: 0.24 });
      e.position.set(p[0], yy, p[2] + 0.25);
      g.add(e);
      return e;
    });
    const fichas = ['(Autor, 2019)', '(Autor, 2021)', '(Autor, 2017)'].map((s) => {
      const f = ficha(s, { ancho: 0.92, alto: 0.33 });
      g.add(f);
      return f;
    });
    const arco = arcoLuz([PT[0] + 0.25, 1.75, PT[2] + 0.2], [PV[0], 1.2, PV[2]], { altura: 0.55 });
    g.add(arco);
    const arco2 = arcoLuz([PA[0], 1.25, PA[2]], [PT[0] - 0.25, 1.75, PT[2] + 0.2], { altura: 0.5, radio: 0.016, color: '#9CC8FF' });
    g.add(arco2);
    const glowT = brillo(C.oroL, 1, 0.8);
    glowT.position.set(PT[0], 1.6, PT[2] - 0.2);
    g.add(glowT);
    const glowV = brillo(C.oroL, 1, 0.7);
    glowV.position.set(PV[0], 0.9, PV[2] - 0.2);
    g.add(glowV);
    const tNo = mk('s3_info', 'no'), tAu = mk('s3_info', 'autores'), tDe = mk('s3_info', 'debes');
    const tEx = mk('s3_info', 'explicar'), tT = mk('s3_info', 'teoria'), tRe = mk('s3_info', 'respalda');
    const tVa = mk('s3_info', 'variables');
    const FAN = [[-0.6, 1.45, 1.25, 0.16], [0, 1.62, 1.4, 0], [0.6, 1.45, 1.25, -0.16]];
    const DESDE = [[-3.2, 2.8, 0.6], [0, 4.2, 0.6], [3.2, 2.8, 0.6]];

    function actualizar(t) {
      // citas: llegan en abanico, tiemblan con «autores» y se apilan en el pedestal del AUTOR
      const kc = eio(prog(t, tAu + 0.4, 0.6));
      fichas.forEach((f, i) => {
        const k = resorte(t - (tNo - 0.05 + i * 0.16), 2.3, 0.55);
        f.visible = k > 0.003;
        const fan = FAN[i];
        const p = mezclar(DESDE[i], fan, Math.min(1.2, k));
        const pila = [PA[0] + 0.05, 0.36 + i * 0.07, PA[2] + 0.05];
        f.position.set(...mezclar(p, pila, kc));
        f.rotation.set(lerp(0, -Math.PI / 2, kc), lerp(-0.1, i * 0.25, kc), lerp(fan[3], 0, kc) + sacudir(t, tAu - 0.02 + i * 0.05, 0.5, 0.09) * (1 - kc));
        f.scale.setScalar(lerp(1, 0.6, kc));
      });
      // pedestales y piezas
      const kA = resorte(t - (tAu + 0.25), 2.3, 0.6), kT = resorte(t - (tDe - 0.05), 2.3, 0.6), kV = resorte(t - (tDe + 0.1), 2.3, 0.6);
      escala(pedA, kA); escala(pedT, kT); escala(pedV, kV);
      escala(plu, kA);
      plu.position.set(PA[0] - 0.22, 0.95 + Math.sin(t * 2) * 0.04, PA[2] - 0.05);
      plu.rotation.set(0.15, t * 0.6, 0.5);
      escala(lib, kT);
      lib.position.set(PT[0], 1.25 + Math.sin(t * 1.8) * 0.04 + golpe(t, tT - 0.05, 0.5, 0.12), PT[2]);
      lib.rotation.set(0.62, Math.sin(t * 0.7) * 0.1, 0);
      escala(bar, kV);
      bar.position.set(PV[0], 0.32, PV[2]);
      bar.rotation.y = -0.3 + Math.sin(t * 0.6) * 0.1;
      bar.userData.crecer(0.35 + 0.65 * eo(prog(t, tVa - 0.12, 0.7)));
      etiquetas.forEach((e, i) => {
        const k = vida(t, [tDe + 0.15, tAu + 0.45, tEx + 0.1][i] + (i === 0 ? 0.1 : 0), Infinity, { f: 2.6, z: 0.5 });
        escala(e, k);
      });
      // la teoría se ilumina, respalda a la variable (arco) y el autor la sostiene
      const kTg = eo(prog(t, tT - 0.05, 0.35));
      glowT.scale.setScalar(lerp(0.1, 2.6, kTg) * (1 + golpe(t, tT, 0.6, 0.3)));
      glowT.material.opacity = 0.65 * kTg; glowT.visible = kTg > 0.01;
      arco2.userData.dibujar(eo(prog(t, tT, 0.5)), t);
      arco.userData.dibujar(eo(prog(t, tRe - 0.05, 0.6)), t);
      const kVg = eo(prog(t, tVa, 0.4));
      glowV.scale.setScalar(lerp(0.1, 2.2, kVg));
      glowV.material.opacity = 0.6 * kVg; glowV.visible = kVg > 0.01;
    }

    function camara(t) {
      const kA = eio(prog(t, tAu + 0.3, 0.9));                       // de las citas a la tríada
      const k = eio(prog(t, tAu + 0.3, sw[3] - tAu));
      const cerca = { pos: [0.05, 1.85, 7.7 - prog(t, sw[2], 1.2) * 0.4], mira: [0, 1.4, 1.1] };
      const lejos = { pos: mezclar([-0.8, 2.6, 9.6], [0.7, 2.25, 8.9], k), mira: mezclar([-0.12, 1.15, 0], [0.12, 1.1, 0], k) };
      return { pos: mezclar(cerca.pos, lejos.pos, kA), mira: mezclar(cerca.mira, lejos.mira, kA), fov: 37, dy: -40 };
    }
    return { grupo: g, desde: 2, hasta: 2, actualizar, camara, entrada: 'barrido' };
  }

  // ================================================================ 4 · PREGUNTA 1
  function setPregunta() {
    const g = new THREE.Group();
    g.add(ambiente(4));
    const ped = pedestal(1.05, 0.3);
    g.add(ped);
    const lb = libro({ L: 1.55, T: 0.3, D: 1.12, color: C.navy, lomo: 'TEORÍA' });
    lb.position.y = ped.userData.alto;
    lb.rotation.y = 0.42;
    g.add(lb);
    const tapa = placa('TEORÍA', { w: 1024, h: 300, tam: 170, peso: 900, oro: true, ls: 14, ancho: 1.1 });
    tapa.rotation.x = -Math.PI / 2;
    tapa.position.set(0, 0.3 + 0.004, -0.06);
    lb.add(tapa);
    const q = interrogacion(0.95);
    g.add(q);
    const glowQ = brillo(C.oroL, 2.6, 0.5);
    g.add(glowQ);
    const minis = [0, 1, 2].map(() => { const m = interrogacion(0.3); g.add(m); return m; });
    const cono = foco();
    cono.position.y = ped.userData.alto + 2.1;
    g.add(cono);
    const pulso = anillo(C.oroL);
    g.add(pulso);
    const tP = mk('s4_pregunta', 'pero'), tQ = mk('s4_pregunta', 'que'), tPr = mk('s4_pregunta', 'preguntan');
    const tEl = mk('s4_pregunta', 'elegiste');

    function actualizar(t) {
      cono.material.opacity = 0.5 * eo(prog(t, sw[3] - 0.2, 0.6));
      const kq = resorte(t - (tQ - 0.12), 1.7, 0.36);
      q.visible = kq > 0.001;
      q.position.set(0, lerp(5.2, 0.98, Math.min(1.25, kq)), 0.05);
      q.rotation.y = Math.sin((t - tQ) * 1.3) * 0.45;
      q.scale.setScalar(1 + golpe(t, tEl - 0.05, 0.55, 0.14));
      glowQ.position.set(0, 1.75, -0.2);
      glowQ.material.opacity = 0.45 * clamp(kq) + golpe(t, tEl - 0.05, 0.6, 0.25);
      glowQ.visible = kq > 0.01;
      pulso.userData.pulso(t, tQ + 0.3, { d: 0.9, r0: 0.6, r1: 3.4, y: ped.userData.alto + 0.31 });
      minis.forEach((m, i) => {
        const k = vida(t, tPr - 0.05 + i * 0.13, Infinity, { f: 2.6, z: 0.45 });
        escala(m, k);
        const a = t * 0.9 + i * 2.09;
        m.position.set(Math.cos(a) * 1.45, 1.15 + i * 0.32 + Math.sin(t * 1.7 + i) * 0.08, Math.sin(a) * 0.95);
        m.rotation.y = Math.sin(t * 1.4 + i) * 0.4;
      });
      const mat = lb.userData.matTapa;
      mat.emissive.copy(AZUL_EMI);
      mat.emissiveIntensity = golpe(t, tEl - 0.05, 0.6, 0.55) + 0.12 * eo(prog(t, tEl, 0.4));
      lb.rotation.y = 0.42 + Math.sin(t * 0.5) * 0.04;
    }

    function camara(t) {
      const k = prog(t, sw[3] - 0.3, sw[4] - sw[3] + 0.3);
      const a = lerp(-0.62, 0.38, eio(k)), R = lerp(6.7, 5.9, k), h = lerp(3.0, 2.35, k);
      return { pos: [Math.sin(a) * R, h, Math.cos(a) * R], mira: [0, 1.28, 0], fov: 32, dy: -60 };
    }
    return { grupo: g, desde: 3, hasta: 3, actualizar, camara, entrada: 'subida' };
  }

  // ================================================================ 5 · RESPUESTA 1
  function setRespuesta() {
    const g = new THREE.Group();
    g.add(ambiente(5));
    const PT = [-0.78, 0, -0.35], PV = [0.78, 0, 0.25];
    const pedT = pedestal(0.5, 0.3), pedV = pedestal(0.52, 0.3);
    pedT.position.set(...PT); pedV.position.set(...PV);
    g.add(pedT, pedV);
    const lib = libroAbierto(0.68);
    g.add(lib);
    const eT = pildora('TEORÍA', { ancho: 0.92, alto: 0.24 });
    eT.position.set(PT[0], 1.5, PT[2] + 0.3);
    g.add(eT);
    const vari = bloque('VARIABLE', { w: 1.02, h: 0.56, d: 0.66, color: C.navyM, tinta: '#FFFFFF', brillante: true, tam: 125 });
    g.add(vari);
    const base = bloque('FUNDAMENTOS', { w: 1.18, h: 0.22, d: 0.84, color: C.crema, tinta: C.navy, tam: 96 });
    g.add(base);
    const arco = arcoLuz([PT[0] + 0.1, 1.0, PT[2] + 0.05], [PV[0] - 0.05, 1.15, PV[2] + 0.05], { altura: 0.62 });
    g.add(arco);
    const esc = escudo(0.55);
    g.add(esc);
    const glowE = brillo(C.oroL, 1.6, 0.0);
    esc.add(glowE);
    const lp = lupa(0.62);
    g.add(lp);
    const prob = pildora('PROBLEMÁTICA', { ancho: 1.3, alto: 0.27, fondo: '#A9352A', borde: '#F2C96A' });
    prob.position.set(0.0, 0.62, 0.95);
    g.add(prob);
    const glowT = brillo(C.oroL, 1, 0.7);
    glowT.position.set(PT[0], 0.95, PT[2] - 0.3);
    g.add(glowT);
    const glowV = brillo('#7FB2FF', 1, 0.6);
    glowV.position.set(PV[0], 0.9, PV[2] - 0.3);
    g.add(glowV);
    const id = 's5_respuesta';
    const tEl = mk(id, 'elegi'), tPe = mk(id, 'permite'), tFu = mk(id, 'fundamentos'), tVa = mk(id, 'variable');
    const tRe = mk(id, 'respaldo'), tCo = mk(id, 'conceptual'), tAn = mk(id, 'analizar'), tPr = mk(id, 'problematica');
    const t0 = sw[4];

    function actualizar(t) {
      const kIn = resorte(t - (t0 + 0.05), 2.2, 0.6);
      escala(pedT, kIn); escala(pedV, resorte(t - (t0 + 0.15), 2.2, 0.6));
      escala(lib, kIn);
      lib.position.set(PT[0], 0.72 + Math.sin(t * 1.8) * 0.035, PT[2]);
      lib.rotation.set(0.6, 0.18 + Math.sin(t * 0.7) * 0.08, 0);
      escala(eT, vida(t, tEl, Infinity, { f: 2.6 }));
      const kTg = eo(prog(t, tEl, 0.4));
      glowT.scale.setScalar(lerp(0.1, 2.1, kTg)); glowT.material.opacity = 0.6 * kTg; glowT.visible = kTg > 0.01;
      // fundamentos: la base entra por la derecha y la variable sube sobre ella
      const kF = eo(prog(t, tFu - 0.12, 0.5));
      base.visible = kF > 0.001;
      base.position.set(lerp(PV[0] + 3.2, PV[0], kF), 0.3, PV[2]);
      const kVi = resorte(t - (t0 + 0.2), 2.2, 0.6);
      escala(vari, kVi * (1 + golpe(t, tVa - 0.05, 0.5, 0.12)));
      vari.position.set(PV[0], 0.3 + 0.22 * kF + Math.sin(t * 1.6) * 0.02, PV[2]);
      vari.rotation.y = -0.25 + Math.sin(t * 0.6) * 0.06;
      const kVg = eo(prog(t, tVa - 0.05, 0.4));
      glowV.scale.setScalar(lerp(0.1, 2.0, kVg)); glowV.material.opacity = 0.55 * kVg; glowV.visible = kVg > 0.01;
      arco.userData.dibujar(eo(prog(t, tPe - 0.05, 0.65)), t);
      // respaldo conceptual: el escudo viaja por el arco hasta la cima
      const kE = eio(prog(t, tRe - 0.15, 0.6));
      esc.visible = kE > 0.001;
      const pt = arco.userData.curva.getPoint(lerp(0.02, 0.5, kE));
      esc.position.set(pt.x, pt.y + 0.22 * kE, pt.z + 0.15);
      esc.scale.setScalar(Math.max(0.003, lerp(0.25, 1, kE) * (1 + golpe(t, tCo, 0.5, 0.1))));
      esc.rotation.set(0, Math.sin(t * 1.2) * 0.35, 0);
      glowE.material.opacity = 0.5 * kE + golpe(t, tCo, 0.6, 0.3);
      // la lupa analiza la problemática
      const kL = eo(prog(t, tAn - 0.15, 0.5));
      lp.visible = kL > 0.001;
      lp.position.set(lerp(-3.4, -0.35, kL) + Math.sin((t - tAn) * 2.6) * 0.3 * kL, 0.86 + Math.sin(t * 3) * 0.04, 0.55);
      lp.rotation.set(0, 0.25, -0.35);
      escala(prob, vida(t, tPr - 0.08, Infinity, { f: 2.6 }));
    }

    function camara(t) {
      const k = eio(prog(t, sw[4] - 0.3, sw[5] - sw[4] + 0.3));
      return { pos: mezclar([0.35, 2.05, 8.1], [-0.25, 1.95, 7.6], k), mira: mezclar([0.02, 0.98, 0.1], [0.06, 1.0, 0.1], k), fov: 38, dy: 320 };
    }
    return { grupo: g, desde: 4, hasta: 4, actualizar, camara, entrada: 'barrido' };
  }

  // ================================================================ 6 · PREGUNTA 2 + RESPUESTA 2
  function setAutores() {
    const g = new THREE.Group();
    g.add(ambiente(6));
    const PA = [-0.72, 0, 0], PB = [0.72, 0, 0];
    const pedA = pedestal(0.48, 0.26), pedB = pedestal(0.48, 0.26);
    pedA.position.set(...PA); pedB.position.set(...PB);
    g.add(pedA, pedB);
    const cA = tarjetaAutor('AUTOR A', '2018', { ancho: 0.98, alto: 1.24 });
    const cB = tarjetaAutor('AUTOR B', '2021', { ancho: 0.98, alto: 1.24, acento: '#8DC2FF' });
    g.add(cA, cB);
    const gA = brillo(C.oroL, 2.2, 0.0), gB = brillo('#8DC2FF', 2.2, 0.0);
    g.add(gA, gB);
    const q = interrogacion(0.72);
    g.add(q);
    const glowQ = brillo(C.oroL, 2.0, 0.0);
    g.add(glowQ);
    const ret = reticula(1.2, 1.46, 0.035, 0.2);
    g.add(ret);
    const hojas = [0, 1, 2].map(() => { const h = hoja(0.62); g.add(h); return h; });
    const pP = pildora('PERTINENCIA', { ancho: 1.22, alto: 0.28, visto: true });
    const pR = pildora('RELEVANCIA', { ancho: 1.22, alto: 0.28, visto: true });
    g.add(pP, pR);
    const POS_P = [0.66, 1.6, 0.55], POS_R = [0.66, 1.12, 0.55];
    const arcoP = arcoLuz([-0.08, 1.45, 0.35], [POS_P[0] - 0.62, POS_P[1], POS_P[2]], { altura: 0.2, radio: 0.016 });
    const arcoR = arcoLuz([-0.08, 1.0, 0.35], [POS_R[0] - 0.62, POS_R[1], POS_R[2]], { altura: 0.16, radio: 0.016 });
    g.add(arcoP, arcoR);
    const pulso = anillo(C.oroL);
    g.add(pulso);
    const i6 = 's6_pregunta2', i7 = 's7_respuesta2';
    const tY = mk(i6, 'y'), tPg = mk(i6, 'pregunta'), tUt = mk(i6, 'utilizaste'), tAut = mk(i6, 'autor');
    const tRs = mk(i7, 'responde'), tPq = mk(i7, 'porque'), tPl = mk(i7, 'planteamientos'), tPe = mk(i7, 'pertinentes');
    const tVa = mk(i7, 'variable'), tRel = mk(i7, 'relacionan'), tEn = mk(i7, 'enfoque'), tIn = mk(i7, 'investigacion');
    const ping = [tUt, tUt + 0.34, mk(i6, 'ese'), tAut];

    function actualizar(t) {
      const kA = resorte(t - (tY - 0.12), 2.3, 0.5), kB = resorte(t - (tY + 0.06), 2.3, 0.5);
      escala(pedA, Math.min(1, kA * 1.3)); escala(pedB, Math.min(1, kB * 1.3));
      // respuesta: B se aparta y se apaga; A pasa al centro y sube
      const kD = eio(prog(t, tPq - 0.1, 0.6));
      const kS = eio(prog(t, tPl - 0.15, 0.6));
      escala(cA, kA);
      cA.position.set(lerp(PA[0], -0.6, kD), 0.26 + 0.72 + 0.16 * kS + Math.sin(t * 1.7) * 0.025, lerp(0, 0.3, kS));
      cA.rotation.set(0, lerp(0.16, 0.12, kD) + Math.sin(t * 0.8) * 0.04, 0);
      escala(cB, kB);
      cB.position.set(lerp(PB[0], 1.45, kD), 0.26 + 0.72 + Math.sin(t * 1.5 + 1) * 0.025, lerp(0, -1.5, kD));
      cB.rotation.set(0, -0.16 - kD * 0.3, 0);
      opacidad(cB, 1 - kD);
      pedB.position.set(lerp(PB[0], 1.45, kD), 0, lerp(0, -1.5, kD));
      opacidad(pedB, 1 - kD);
      pedA.position.set(lerp(PA[0], -0.6, kD), 0, lerp(0, 0.3, kS));
      // ping-pong de la duda (¿cuál autor?)
      let a = 0, b = 0;
      ping.forEach((tp, i) => { const v = golpe(t, tp - 0.05, 0.42, 1); if (i % 2) b += v; else a += v; });
      gA.position.copy(cA.position).add(new THREE.Vector3(0, 0, -0.3));
      gB.position.copy(cB.position).add(new THREE.Vector3(0, 0, -0.3));
      gA.material.opacity = 0.75 * clamp(a + kS * 0.8 + golpe(t, tIn, 0.7, 0.6));
      gB.material.opacity = 0.7 * clamp(b) * (1 - kD);
      gA.visible = gA.material.opacity > 0.01; gB.visible = gB.material.opacity > 0.01;
      gA.scale.setScalar(2.2 + kS * 0.6);
      // «?» entre los dos autores; se va con «Responde»
      const kq = vida(t, tPg - 0.15, tRs - 0.05, { f: 1.8, z: 0.38, dOut: 0.4 });
      escala(q, kq);
      q.position.set(0, 1.05 + (1 - Math.min(1, kq)) * 1.6 + prog(t, tRs - 0.05, 0.4) * 1.2, 0.45);
      q.rotation.y = t * 1.2;
      glowQ.position.set(0, 1.6, 0.1);
      glowQ.material.opacity = 0.45 * clamp(kq); glowQ.visible = kq > 0.01;
      // planteamientos: retícula sobre A y tres hojas en abanico detrás
      const kR = vida(t, tPl - 0.1, Infinity, { f: 2.0, z: 0.55 });
      ret.visible = kR > 0.01;
      ret.position.set(cA.position.x, cA.position.y, cA.position.z + 0.1);
      ret.userData.ajustar(lerp(1.9, 1, Math.min(1.15, kR)));
      hojas.forEach((h, i) => {
        const k = eo(prog(t, tPl + i * 0.1, 0.55));
        h.visible = k > 0.001;
        const off = [[-0.62, 0.42, -0.45, 0.35], [0.0, 0.62, -0.55, 0.0], [0.6, 0.4, -0.45, -0.35]][i];
        h.position.set(cA.position.x + off[0] * k, cA.position.y + off[1] * k, cA.position.z + off[2]);
        h.rotation.set(0, 0, off[3] * k + Math.sin(t * 1.3 + i) * 0.04);
        h.scale.setScalar(Math.max(0.003, k));
      });
      // criterios
      escala(pP, vida(t, tPe - 0.05, Infinity, { f: 2.4 }) * (1 + golpe(t, tVa, 0.5, 0.08)));
      pP.position.set(...POS_P);
      escala(pR, vida(t, tRel - 0.05, Infinity, { f: 2.4 }) * (1 + golpe(t, tEn, 0.5, 0.08)));
      pR.position.set(...POS_R);
      arcoP.userData.dibujar(eo(prog(t, tVa - 0.1, 0.45)), t);
      arcoR.userData.dibujar(eo(prog(t, tEn - 0.1, 0.45)), t);
      pulso.userData.pulso(t, tIn - 0.05, { d: 1.0, r0: 0.5, r1: 3.0, y: 0.03 });
    }

    function camara(t) {
      const k = eio(prog(t, sw[5] - 0.3, sw[6] - sw[5] + 0.3));
      const Q = { pos: mezclar([0.1, 2.3, 8.7], [0.3, 2.05, 8.2], k), mira: [0, 1.15, 0], fov: 34, dy: -50 };
      const kR = eio(prog(t, sw[6] - 0.1, 0.85));
      if (kR <= 0) return Q;
      const k2 = prog(t, sw[6], sw[7] - sw[6]);
      const R = { pos: mezclar([0.25, 2.0, 7.3], [-0.05, 1.9, 6.85], eio(k2)), mira: [0.04, 1.22, 0.3], fov: 38, dy: 330 };
      return { pos: mezclar(Q.pos, R.pos, kR), mira: mezclar(Q.mira, R.mira, kR), fov: lerp(Q.fov, R.fov, kR), dy: lerp(Q.dy, R.dy, kR) };
    }
    return { grupo: g, desde: 5, hasta: 6, actualizar, camara, entrada: 'barrido' };
  }

  // ================================================================ 7 · CIERRE
  // «Guarda este video»: el marcador cae sobre el pedestal y se marca; con «y prepárate…» entra la tarjeta de cierre
  // (2D) y la cámara sube despacio detrás del velo.
  function setCierre() {
    const g = new THREE.Group();
    g.add(ambiente(7));
    const ped = pedestal(0.62, 0.3);
    g.add(ped);
    const mar = marcador(0.62);
    g.add(mar);
    const glowM = brillo(C.oroL, 2.2, 0.0);
    g.add(glowM);
    const pulso = anillo(C.oroL);
    g.add(pulso);
    const minis = [0, 1, 2, 3, 4].map((i) => { const b = libro({ L: 0.62, T: 0.12, D: 0.44, color: [C.navy, C.crema, C.azul, '#B98A2E', C.navyM][i], franjas: false }); g.add(b); return b; });
    const id = 's8_cta';
    const tG = mk(id, 'guarda'), tV = mk(id, 'video');

    function actualizar(t) {
      const km = resorte(t - (tG - 0.12), 1.9, 0.42);
      mar.visible = km > 0.001;
      mar.position.set(0, lerp(3.6, 1.02, Math.min(1.2, km)) + Math.sin(t * 1.6) * 0.035, 0.05);
      mar.rotation.set(0, Math.sin(t * 0.9) * 0.3, 0);
      const v = mar.userData.visto;
      escala(v, vida(t, tV - 0.05, Infinity, { f: 2.8, z: 0.45 }));
      glowM.position.set(0, 1.05, -0.3);
      glowM.material.opacity = 0.45 * clamp(km) + golpe(t, tV, 0.6, 0.35);
      glowM.visible = km > 0.01;
      pulso.userData.pulso(t, tV, { d: 0.9, r0: 0.5, r1: 3.0, y: 0.33 });
      // libritos que orbitan (fondo del cierre)
      minis.forEach((b, i) => {
        const k = eo(prog(t, tV + 0.1 + i * 0.08, 0.6));
        b.visible = k > 0.001;
        const a = t * 0.45 + (i / minis.length) * Math.PI * 2;
        b.position.set(Math.cos(a) * 1.75, 0.55 + i * 0.22 + Math.sin(t * 1.3 + i) * 0.08, Math.sin(a) * 1.05 - 0.2);
        b.rotation.set(0.3, -a, 0.15);
        b.scale.setScalar(Math.max(0.003, k));
      });
    }

    function camara(t) {
      const k = eio(prog(t, sw[7] - 0.3, 1.6));
      const kf = eio(prog(t, sw[7] + 1.0, 4.5));
      const pos = mezclar(mezclar([0.35, 1.8, 5.9], [-0.1, 1.65, 5.2], k), [0.2, 3.1, 7.4], kf);
      const mira = mezclar(mezclar([0.05, 1.0, 0], [0.0, 0.95, 0], k), [0.0, 1.35, 0], kf);
      return { pos, mira, fov: 34, dy: -60 };
    }
    return { grupo: g, desde: 7, hasta: 7, actualizar, camara, entrada: 'subida' };
  }

  return [setPila(), setTesis(), setTriada(), setPregunta(), setRespuesta(), setAutores(), setCierre()];
}
