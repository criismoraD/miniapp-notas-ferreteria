import clientePortal from "./servicioAutenticacionPortal";

const extraerMensajeDeError = (error) => {
  if (error?.response?.data?.detail) return error.response.data.detail;
  if (error?.message) return error.message;
  return "No se pudo completar la operación.";
};

export async function verificarAccesoCursos() {
  try {
    const { data } = await clientePortal.get("/api/portal/cursos/acceso");
    return {
      tiene_acceso: Boolean(data?.tiene_acceso),
      servicio_activo: Boolean(data?.servicio_activo),
      motivo: data?.motivo || null,
      mensaje: data?.mensaje || null,
      fecha_vencimiento: data?.fecha_vencimiento || null,
    };
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function listarMisCursos() {
  try {
    const { data } = await clientePortal.get("/api/portal/cursos");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function obtenerCatalogoCursos(consulta) {
  try {
    const { data } = await clientePortal.get("/api/portal/cursos/catalogo", {
      params: consulta ? { q: consulta } : {},
    });
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}

export async function obtenerEstructuraCurso(cursoId) {
  try {
    const { data } = await clientePortal.get(`/api/portal/cursos/${cursoId}/estructura`);
    return data;
  } catch (error) {
    throw new Error(extraerMensajeDeError(error));
  }
}
