// «EL JURADO PREGUNTA – NIVEL 2» · Video 8: piezas 3D (además del «?» y la bombilla): dos gráficos con resultados distintos, la lupa y el escudo.
import { crearPiezasDe } from './comun.js';
export const crearPiezas = (E) => crearPiezasDe(E, { barrasA: { tipo: 'barras', valores: [0.35, 0.62, 0.95] }, barrasB: { tipo: 'barras', valores: [0.92, 0.55, 0.28] }, lupa: { tipo: 'lupa' }, escudo: { tipo: 'escudo' } });
