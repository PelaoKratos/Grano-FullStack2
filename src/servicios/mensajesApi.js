import { crearClienteApi } from "./clienteApi.js";

// Enviamos mensajes y consultamos la bandeja con el mismo cliente HTTP.
export function crearMensajesApi(direccion) {
  const pedir = crearClienteApi(direccion);
  return {
    listar: (signal) => pedir("/v1/mensajes", { signal }),
    enviar: ({ nombre, correo, texto }) =>
      pedir("/v1/mensajes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, correo, texto }),
      }),
    marcar: (id) =>
      pedir(`/v1/mensajes/${encodeURIComponent(id)}/leido`, { method: "PUT" }),
  };
}
