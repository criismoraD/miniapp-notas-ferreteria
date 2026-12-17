// «EL JURADO PREGUNTA – NIVEL 2» · Video 9: piezas 3D (además del «?» y la bombilla): OBJETIVO y CONCLUSIÓN desconectados, con la advertencia.
import { crearPiezasDe } from './comun.js';
export const crearPiezas = (E) => crearPiezasDe(E, { objetivo: { tipo: 'losa', lineas: ['OBJETIVO'] }, conclusion: { tipo: 'losa', lineas: ['CONCLUSIÓN'], oro: true }, alerta: { tipo: 'advertencia' } });
