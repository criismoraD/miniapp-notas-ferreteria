import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Red de seguridad de la interfaz.
 *
 * React desmonta TODO el arbol cuando un componente lanza una excepcion durante
 * el render. Sin este limite, un solo fallo (por ejemplo una variable no
 * declarada en el chat) dejaba la pantalla completamente en blanco y sin pistas
 * para el usuario. Aqui el error se contiene en la seccion que fallo: el menu y
 * el pie siguen visibles y el usuario puede reintentar o volver.
 *
 * El detalle tecnico solo se muestra en desarrollo; en produccion el mensaje es
 * generico para no filtrar rutas internas ni nombres de archivo.
 */
export default class LimiteDeErrores extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, informacionDelComponente) {
    // Queda en la consola del navegador y en el reporte de errores de Sentry o
    // similar cuando se conecte; nunca se muestra crudo al cliente.
    console.error("Error de render contenido por LimiteDeErrores:", error, informacionDelComponente);
  }

  reiniciar = () => {
    if (this.state.error?.message?.includes("dynamically imported module")) {
      window.location.reload();
      return;
    }
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    const detalle = import.meta.env.DEV ? this.state.error?.message : null;

    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-6 shadow-md">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-slate-900">
                No pudimos cargar esta seccion
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ocurrio un problema inesperado al dibujar la pantalla. Tu informacion
                esta a salvo: puedes reintentar o volver al inicio del portal.
              </p>
              {detalle && (
                <p className="mt-2 break-words rounded-lg bg-slate-50 px-3 py-2 font-mono text-[11px] text-rose-700">
                  {detalle}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={this.reiniciar}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F265C] to-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:shadow-md hover:brightness-110 active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#D4AF37]" />
                  Reintentar
                </button>
                <a
                  href="/"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Volver al inicio
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
