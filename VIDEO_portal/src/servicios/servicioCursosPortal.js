import clientePortal from "./servicioAutenticacionPortal";

const extraerMensajeDeError = (error) => {
  if (error?.response?.data?.detail) return error.response.data.detail;
  if (error?.message) return error.message;
  return "No se pudo completar la operación.";
};

export async function verificarAccesoCursos() {
  try {
    const { data } = await clientePortal.get("/api/portal/cursos/acceso");
    return { tiene_acceso: Boolean(data?.tiene_acceso) };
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