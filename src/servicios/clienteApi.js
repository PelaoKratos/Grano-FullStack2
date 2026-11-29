// Comparte el token de acceso y los errores entre los servicios.
const tokenActual = () => globalThis.sessionStorage?.getItem("grano-token");

export function crearClienteApi(direccion, { tiempoEspera = 10000 } = {}) {
  const base = direccion.replace(/\/$/, "");
  // Envía la petición y convierte fallos de conexión o HTTP en mensajes claros.
  async function enviar(ruta, opciones = {}) {
    const controlador = new AbortController();
    const cancelar = () => controlador.abort();
    const externa = opciones.signal;
    if (externa?.aborted) cancelar();
    externa?.addEventListener("abort", cancelar, { once: true });
    let agotado = false;
    const temporizador = setTimeout(() => {
      agotado = true;
      cancelar();
    }, tiempoEspera);
    let respuesta;
    let datos = null;
    try {
      respuesta = await fetch(base + ruta, {
        ...opciones,
        credentials: "omit",
        headers: {
          ...opciones.headers,
          ...(tokenActual()
            ? { Authorization: `Bearer ${tokenActual()}` }
            : {}),
        },
        signal: controlador.signal,
      });
      if (respuesta.status !== 204) {
        try {
          datos = await respuesta.json();
        } catch (error) {
          if (controlador.signal.aborted) throw error;
        }
      }
    } catch (error) {
      if (agotado)
        throw new Error(
          "El servidor tardó demasiado en responder. Revisa la conexión y vuelve a intentar.",
        );
      if (error.name === "AbortError") throw error;
      throw new Error(
        "No pudimos conectar con el backend. Revisa que esté encendido y vuelve a intentar.",
      );
    } finally {
      clearTimeout(temporizador);
      externa?.removeEventListener("abort", cancelar);
    }
    if (respuesta.status === 204) return null;
    if (!respuesta.ok) {
      const campos = Object.values(datos?.campos || {}).join(" ");
      const error = new Error(
        [
          datos?.mensaje || `La API respondió con error ${respuesta.status}.`,
          campos,
        ]
          .filter(Boolean)
          .join(" "),
      );
      error.status = respuesta.status;
      if (error.status === 401 && tokenActual()) {
        globalThis.sessionStorage?.removeItem("grano-token");
        window.dispatchEvent(new Event("grano-sesion-vencida"));
      }
      throw error;
    }
    if (datos === null)
      throw new Error("El backend devolvió una respuesta que no pudimos leer.");
    return datos;
  }
  return enviar;
}
