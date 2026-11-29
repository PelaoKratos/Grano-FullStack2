import { crearClienteApi } from "./clienteApi.js";

// Dejamos aquí las consultas y los cambios de categorías.
export function crearCategoriasApi(direccion) {
  const pedir = crearClienteApi(direccion);
  return {
    listar: (signal) => pedir("/v1/categorias", { signal }),
    guardar: (id, nombre) =>
      pedir(
        id ? `/v1/categorias/${encodeURIComponent(id)}` : "/v1/categorias",
        {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre }),
        },
      ),
    eliminar: (id) =>
      pedir(`/v1/categorias/${encodeURIComponent(id)}`, { method: "DELETE" }),
  };
}
