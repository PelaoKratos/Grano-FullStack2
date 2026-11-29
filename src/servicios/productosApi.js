import { crearClienteApi } from "./clienteApi.js";

// Dejamos las peticiones aquí para que los componentes no tengan código de fetch.
export function crearProductosApi(direccion) {
  const cliente = crearClienteApi(direccion);
  const pedir = (ruta, opciones) => cliente(`/v1/productos${ruta}`, opciones);

  return {
    listar: (signal) => pedir("", { signal }),
    guardar: (producto) => {
      const { id, ...datos } = producto;
      return pedir(id ? `/${encodeURIComponent(id)}` : "", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
    },
    actualizarStock: (id, stock) =>
      pedir(`/${encodeURIComponent(id)}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      }),
    eliminar: (id) => pedir(`/${encodeURIComponent(id)}`, { method: "DELETE" }),
  };
}
