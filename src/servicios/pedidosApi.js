import { crearClienteApi } from "./clienteApi.js";

// Consultamos pedidos, registramos ventas y cambiamos sus estados.
export function crearPedidosApi(direccion) {
  const pedir = crearClienteApi(direccion);
  return {
    listar: (signal) => pedir("/v1/pedidos", { signal }),
    comprar: (datos) =>
      pedir("/v1/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      }),
    venderMostrador: (datos) =>
      pedir("/v1/pedidos/venta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      }),
    estado: (id, estado) =>
      pedir(`/v1/pedidos/${encodeURIComponent(id)}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      }),
  };
}
