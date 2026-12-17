// «EL JURADO PREGUNTA – NIVEL 2» · Video 7: piezas 3D (además del «?» y la bombilla): el valor p en grande y la advertencia.
import { crearPiezasDe } from './comun.js';
export const crearPiezas = (E) => crearPiezasDe(E, { valorp: { tipo: 'losa', lineas: ['p = 0.03'], oro: true }, alerta: { tipo: 'advertencia' } });
