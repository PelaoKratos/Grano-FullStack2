import { crearClienteApi } from "./clienteApi.js";

// Reunimos las peticiones de cuentas y guardamos el JWT por pestaña.
export function crearCuentasApi(direccion) {
  const pedir = crearClienteApi(direccion);
  const v1 = (ruta, opciones) => pedir(`/v1${ruta}`, opciones);
  const guardarToken = (token) =>
    globalThis.sessionStorage?.setItem("grano-token", token);
  const json = (ruta, datos, method = "POST") =>
    pedir(ruta, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  return {
    actual: (signal) => v1("/auth/me", { signal }),
    iniciar: (correo, contrasena) =>
      v1("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correo.trim().toLowerCase(),
          contrasena,
        }),
      }).then((respuesta) => {
        guardarToken(respuesta.token);
        return respuesta.usuario;
      }),
    cerrar: () => {
      globalThis.sessionStorage?.removeItem("grano-token");
      return Promise.resolve(null);
    },
    registrar: (usuario) =>
      v1("/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuario),
      }).then((respuesta) => {
        guardarToken(respuesta.token);
        return respuesta.usuario;
      }),
    perfil: (usuario) => json("/v1/auth/perfil", usuario, "PUT"),
    clave: (correo, actual, nueva) =>
      json("/v1/auth/clave", { correo, actual, nueva }),
    listar: () => pedir("/v1/usuarios"),
    crear: (usuario) => json("/v1/usuarios", usuario),
    editar: (usuario) =>
      json(`/v1/usuarios/${encodeURIComponent(usuario.id)}`, usuario, "PUT"),
  };
}
