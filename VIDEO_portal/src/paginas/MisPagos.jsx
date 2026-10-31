/**
 * "Mis Pagos" del Portal del Cliente (RF-09).
 *
 * Transparencia pura: el cliente ve SU cronograma de cuotas, la mora si la
 * tiene, descarga su Estado de Cuenta en PDF y adjunta el voucher de pago de
 * la cuota que quiera respaldar. No puede modificar montos ni estados: eso es
 * trabajo de cobranzas en el backoffice.
 */

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  Paperclip,
  RefreshCcw,
  Wallet,
  XCircle,
} from "lucide-react";
import { Tarjeta } from "@/componentes/comunes/Tarjeta";
import { Boton } from "@/componentes/comunes/Boton";
import {
  descargarEstadoDeCuenta,
  formatearFecha,
  formatearSoles,
  obtenerMisPagos,
  subirVoucherDePago,
} from "@/servicios/servicioPagosPortal";

/** Etiqueta y color del badge de estado de cuota (mismos criterios de cobranza). */
function EtiquetaEstadoCuota({ estado }) {
  const mapa = {
    PAGADO: { texto: "PAGADA", clases: "bg-emerald-100 text-emerald-800", Icono: CheckCircle2 },
    VENCIDO: { texto: "VENCIDA", clases: "bg-rose-100 text-rose-800", Icono: XCircle },
    PROXIMO: { texto: "POR VENCER", clases: "bg-amber-100 text-amber-800", Icono: Clock },
    AL_DIA: { texto: "PENDIENTE", clases: "bg-slate-100 text-slate-700", Icono: Clock },
  };
  const definicion = mapa[estado] || { texto: estado || "—", clases: "bg-slate-100 text-slate-700" };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${definicion.clases}`}>
      {definicion.Icono ? <definicion.Icono className="h-3 w-3" /> : null}
      {definicion.texto}
    </span>
  );
}

export default function MisPagos() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensajeOk, setMensajeOk] = useState(null);
  const [cuotaSubiendo, setCuotaSubiendo] = useState(null);
  const [contratoDescargando, setContratoDescargando] = useState(null);
  const [archivoElegido, setArchivoElegido] = useState({ cuotaId: null, archivo: null });
  const entradaDeArchivo = useRef(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setDatos(await obtenerMisPagos());
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  async function manejarDescarga(contratoId) {
    setContratoDescargando(contratoId);
    setError(null);
    try {
      const url = await descargarEstadoDeCuenta(contratoId);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = "estado_cuenta_cea.pdf";
      enlace.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setContratoDescargando(null);
    }
  }

  function abrirSelectorDeVoucher(cuotaId) {
    setArchivoElegido({ cuotaId, archivo: null });
    setError(null);
    setMensajeOk(null);
    if (entradaDeArchivo.current) {
      entradaDeArchivo.current.click();
    }
  }

  async function confirmarVoucher(evento) {
    const archivo = evento.target.files?.[0];
    const cuotaId = archivoElegido.cuotaId;
    evento.target.value = "";
    if (!archivo || !cuotaId) return;
    if (!/\.(png|jpe?g|webp)$/i.test(archivo.name)) {
      setError("Solo se admiten imágenes PNG, JPG o WEBP.");
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      setError("La imagen supera los 5 MB.");
      return;
    }
    setCuotaSubiendo(cuotaId);
    setError(null);
    setMensajeOk(null);
    try {
      await subirVoucherDePago(cuotaId, archivo);
      setMensajeOk("Voucher adjuntado. Cobranzas revisará tu cuota en breve.");
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setCuotaSubiendo(null);
      setArchivoElegido({ cuotaId: null, archivo: null });
    }
  }

  if (cargando) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" /> Cargando tus pagos...
      </div>
    );
  }

  const sinCronograma = !datos || datos.expedientes.length === 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="animate-aparicion-suave">
        <h1 className="font-display text-3xl font-bold text-foreground">Mis Pagos</h1>
        <p className="mt-2 text-muted-foreground">
          Tu cronograma de cuotas al día. Si pagaste algo reciente, ten a la mano el voucher.
        </p>
      </header>

      {/* Banner global de mora: da contexto antes de mirar la lista. */}
      {datos?.tiene_mora_global && (
        <div className="animate-aparicion-suave flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-display font-bold">Cuota(s) vencida(s)</p>
            <p className="mt-0.5 leading-relaxed">{datos.mensaje_mora_global}</p>
          </div>
        </div>
      )}
      {mensajeOk && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="leading-relaxed">{mensajeOk}</p>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {sinCronograma ? (
        <Tarjeta className="p-8 text-center">
          <Wallet className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-semibold text-foreground">Todavía no tienes pagos pendientes</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Cuando tu servicio tenga un contrato con cuotas, aparecerán aquí.
          </p>
        </Tarjeta>
      ) : (
        datos.expedientes.map((bloque) => (
          <section key={bloque.contrato_id} className="animate-aparicion-suave space-y-4">
            {bloque.resumen.tiene_mora && bloque.resumen.mensaje_mora && (
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <p className="leading-relaxed">{bloque.resumen.mensaje_mora}</p>
              </div>
            )}

            <Tarjeta className="divide-y divide-border">
              {/* Cabecera del expediente + resumen */}
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-display text-[15px] font-bold text-foreground">
                    <FileText className="h-4 w-4 text-primary" />
                    {bloque.codigo_expediente}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {bloque.tipo_servicio || "Servicio"} · {bloque.contrato_codigo}
                  </p>
                  <p className="mt-2 text-sm">
                    <span className="text-muted-foreground">Saldo del contrato:</span>{" "}
                    <strong className="text-foreground">{formatearSoles(bloque.resumen.saldo_pendiente)}</strong>{" "}
                    <span className="text-xs text-muted-foreground">de {formatearSoles(bloque.precio_total)}</span>
                  </p>
                </div>
                <div className="flex flex-col items-stretch gap-2 sm:items-end">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-3">
                    <div className="rounded-lg bg-emerald-50 px-2 py-1.5">
                      <strong className="block text-emerald-700">{bloque.resumen.pagadas}</strong>
                      <span className="text-emerald-600">pagada(s)</span>
                    </div>
                    <div className="rounded-lg bg-slate-100 px-2 py-1.5">
                      <strong className="block text-slate-700">{bloque.resumen.pendientes}</strong>
                      <span className="text-slate-500">pendiente(s)</span>
                    </div>
                    <div className="rounded-lg bg-rose-50 px-2 py-1.5">
                      <strong className="block text-rose-700">{bloque.resumen.vencidas}</strong>
                      <span className="text-rose-600">vencida(s)</span>
                    </div>
                  </div>
                  {bloque.resumen.proxima_fecha_de_pago && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Próximo pago:{" "}
                      <strong className="text-slate-700">{formatearFecha(bloque.resumen.proxima_fecha_de_pago)}</strong>
                    </p>
                  )}
                  <Boton
                    variante="contorno"
                    onClick={() => manejarDescarga(bloque.contrato_id)}
                    deshabilitado={contratoDescargando === bloque.contrato_id}
                    className="self-stretch gap-1.5 px-3 py-2 text-xs sm:self-auto"
                  >
                    {contratoDescargando === bloque.contrato_id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Estado de cuenta (PDF)
                  </Boton>
                </div>
              </div>

              {/* Cronograma de cuotas */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Cuota</th>
                      <th className="px-6 py-3">Monto</th>
                      <th className="px-6 py-3">Vencimiento</th>
                      <th className="px-6 py-3">Estado</th>
                      <th className="px-6 py-3 text-right">Voucher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bloque.cuotas.map((cuota) => (
                      <tr key={cuota.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3 font-semibold text-foreground">Cuota {cuota.cuota}</td>
                        <td className="px-6 py-3">
                          {formatearSoles(cuota.saldo)}
                          <span className="block text-xs text-slate-400">de {formatearSoles(cuota.monto_total)}</span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3 text-slate-600">
                          {formatearFecha(cuota.fecha_vencimiento)}
                          {cuota.fecha_pago_real && (
                            <span className="block text-xs text-emerald-600">
                              Pagado el {formatearFecha(cuota.fecha_pago_real)}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3"><EtiquetaEstadoCuota estado={cuota.estado} /></td>
                        <td className="px-6 py-3 text-right">
                          <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-2">
                            {cuota.comprobante_url ? (
                              <div className="flex items-center gap-1.5">
                                {cuota.estado === "PAGADO" ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                    <CheckCircle2 className="h-3 w-3" /> Validado
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    <Clock className="h-3 w-3 text-amber-600" /> En revisión
                                  </span>
                                )}
                                <a
                                  href={cuota.comprobante_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs font-semibold text-[#003b7a] transition-colors hover:bg-[#003b7a]/5"
                                  title="Ver comprobante adjunto"
                                >
                                  <Paperclip className="h-3.5 w-3.5" /> Ver
                                </a>
                              </div>
                            ) : cuota.estado === "PAGADO" ? (
                              <span className="text-xs text-slate-400 italic">Registrado en caja</span>
                            ) : null}
                            {cuota.estado !== "PAGADO" && (
                              <button
                                type="button"
                                onClick={() => abrirSelectorDeVoucher(cuota.id)}
                                disabled={cuotaSubiendo !== null}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 ${
                                  cuota.comprobante_url
                                    ? "border-slate-200 text-slate-600 hover:bg-slate-100"
                                    : "border-[#D4AF37] bg-gradient-to-r from-amber-50 to-white text-slate-800 shadow-2xs hover:shadow-xs hover:border-[#EAB308]"
                                }`}
                              >
                                {cuotaSubiendo === cuota.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Paperclip className="h-3.5 w-3.5 text-[#0F265C]" />
                                )}
                                {cuota.comprobante_url ? "Cambiar voucher" : "Adjuntar voucher"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Tarjeta>
          </section>
        ))
      )}

      {/* Selector de voucher unico: vive fuera del mapa de filas para que el
          ref no dependa de que la fila montada sea la "actual" al hacer clic. */}
      <input
        ref={entradaDeArchivo}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={confirmarVoucher}
      />

      <div className="flex justify-end">
        <Boton variante="contorno" onClick={cargando ? undefined : cargar} className="gap-1.5 px-3 py-2 text-xs">
          <RefreshCcw className="h-3.5 w-3.5" />
          Actualizar
        </Boton>
      </div>
    </div>
  );
}
