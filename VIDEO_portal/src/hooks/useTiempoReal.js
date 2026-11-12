/**
 * Suscripción a los canales privados de Supabase Realtime.
 *
 * El backend entrega un JWT de vida corta con los canales permitidos; aquí se
 * abre el WebSocket DIRECTO contra Supabase (no contra Cloud Run) y se renueva
 * el token antes de que caduque. El estado que devuelve el hook permite que la
 * pantalla caiga a su sondeo de respaldo cuando no hay conexión.
 */

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export const ESTADO_TIEMPO_REAL = {
  INACTIVO: "inactivo",
  CONECTANDO: "conectando",
  CONECTADO: "conectado",
  DESCONECTADO: "desconectado",
  DESHABILITADO: "deshabilitado",
};

const SEGUNDOS_ANTES_DE_RENOVAR = 5 * 60;
const MILISEGUNDOS_ENTRE_REVISIONES = 15 * 1000;

export function useTiempoReal({ obtenerCredenciales, alEvento, activo = true, clave = "" }) {
  const [estado, setEstado] = useState(ESTADO_TIEMPO_REAL.INACTIVO);
  const alEventoRef = useRef(alEvento);
  const obtenerCredencialesRef = useRef(obtenerCredenciales);

  alEventoRef.current = alEvento;
  obtenerCredencialesRef.current = obtenerCredenciales;

  useEffect(() => {
    if (!activo) {
      setEstado(ESTADO_TIEMPO_REAL.INACTIVO);
      return undefined;
    }

    let cancelado = false;
    let cliente = null;
    let canal = null;
    let nombreCanal = "";
    let suscripcionActiva = false;
    let estadoPrevio = ESTADO_TIEMPO_REAL.CONECTANDO;
    let revision = null;
    let expiraEn = 0;

    function abrirCanal() {
      if (cancelado || !cliente || !nombreCanal) return;

      const canalNuevo = cliente.channel(nombreCanal, {
        config: { private: true, broadcast: { self: false } },
      });
      canal = canalNuevo;

      canalNuevo.on("broadcast", { event: "*" }, (mensaje) => {
        if (cancelado || canal !== canalNuevo) return;
        alEventoRef.current?.({
          canal: nombreCanal,
          evento: mensaje?.event,
          datos: mensaje?.payload,
        });
      });

      canalNuevo.subscribe((estadoSuscripcion) => {
        if (cancelado || canal !== canalNuevo) return;
        if (estadoSuscripcion === "SUBSCRIBED") {
          suscripcionActiva = true;
          estadoPrevio = ESTADO_TIEMPO_REAL.CONECTADO;
          setEstado(ESTADO_TIEMPO_REAL.CONECTADO);
        } else if (
          estadoSuscripcion === "CHANNEL_ERROR" ||
          estadoSuscripcion === "TIMED_OUT" ||
          estadoSuscripcion === "CLOSED"
        ) {
          suscripcionActiva = false;
          // Aviso unico por caida: sin esto el hilo sigue con el sondeo de
          // respaldo y el usuario solo nota que "tarda unos segundos".
          if (estadoPrevio !== ESTADO_TIEMPO_REAL.DESCONECTADO) {
            console.warn(
              `[tiempo real] El canal ${nombreCanal} se cerro o fallo (${estadoSuscripcion}); ` +
                "el chat usara el sondeo de respaldo hasta reconectar.",
            );
          }
          estadoPrevio = ESTADO_TIEMPO_REAL.DESCONECTADO;
          setEstado(ESTADO_TIEMPO_REAL.DESCONECTADO);
        }
      });
    }

    async function reabrirCanal() {
      if (cancelado || !cliente || !nombreCanal) return;
      const anterior = canal;
      canal = null;
      suscripcionActiva = false;
      if (anterior) await cliente.removeChannel(anterior);
      abrirCanal();
    }

    async function renovarToken() {
      if (cancelado || !cliente) return;
      try {
        const nuevas = await obtenerCredencialesRef.current();
        if (cancelado || !cliente || !nuevas?.habilitado || !nuevas.token) {
          return;
        }
        expiraEn = Date.now() + Number(nuevas.expira_en_segundos || 0) * 1000;
        await cliente.realtime.setAuth(nuevas.token);
        if (!suscripcionActiva) await reabrirCanal();
      } catch {
        // Se reintenta en la siguiente revisión; mientras tanto el sondeo
        // de respaldo mantiene el hilo al día.
      }
    }

    async function conectar() {
      setEstado(ESTADO_TIEMPO_REAL.CONECTANDO);
      try {
        const credenciales = await obtenerCredencialesRef.current();
        if (cancelado) return;
        if (
          !credenciales?.habilitado ||
          !credenciales.url ||
          !credenciales.anon_key ||
          !credenciales.token ||
          !credenciales.canales?.length
        ) {
          // Distingue "sin Realtime configurado" de "canal caido" al depurar;
          // el chat sigue funcionando, pero con el sondeo de respaldo.
          console.warn(
            "[tiempo real] El backend no entrego credenciales de Supabase; " +
              "se usara el sondeo de respaldo.",
          );
          setEstado(ESTADO_TIEMPO_REAL.DESHABILITADO);
          return;
        }

        expiraEn =
          Date.now() + Number(credenciales.expira_en_segundos || 0) * 1000;

        cliente = createClient(credenciales.url, credenciales.anon_key, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        });
        await cliente.realtime.setAuth(credenciales.token);
        if (cancelado) {
          cliente.removeAllChannels();
          return;
        }

        nombreCanal = credenciales.canales[0];
        abrirCanal();

        revision = setInterval(() => {
          if (Date.now() >= expiraEn - SEGUNDOS_ANTES_DE_RENOVAR * 1000) {
            renovarToken();
          } else if (!suscripcionActiva) {
            // El canal se cayó (red, suspensión del navegador) y el token
            // todavía sirve: se vuelve a abrir con el mismo permiso.
            reabrirCanal();
          }
        }, MILISEGUNDOS_ENTRE_REVISIONES);
      } catch {
        if (!cancelado) setEstado(ESTADO_TIEMPO_REAL.DESCONECTADO);
      }
    }

    conectar();

    return () => {
      cancelado = true;
      if (revision) clearInterval(revision);
      if (cliente) cliente.removeAllChannels();
      canal = null;
    };
  }, [activo, clave]);

  return estado;
}
