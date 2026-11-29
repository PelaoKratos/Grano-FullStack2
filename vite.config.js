import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { rutasAnteriores } from "./src/datos/rutas.js";

// Cada archivo HTML antiguo envía al usuario a su ruta equivalente en React.
function crearRedireccionHtml(rutaDestino) {
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="refresh" content="0;url=${rutaDestino}">
    <title>Grano</title>
    <script>
      const destino = new URL(${JSON.stringify(rutaDestino)}, location.href);

      // Conserva filtros y destinos recibidos en la dirección antigua.
      if (location.search) {
        const separador = destino.hash.includes("?") ? "&" : "?";
        destino.hash += separador + location.search.slice(1);
      }

      location.replace(destino.href);
    </script>
  </head>
  <body>
    <a href="${rutaDestino}">Continuar en Grano</a>
  </body>
</html>`;
}

// Vite ejecuta este complemento al generar la carpeta dist para publicar.
function enlacesAnteriores() {
  return {
    name: "grano-enlaces-anteriores",
    // Emite los archivos de redirección para los enlaces anteriores dentro de
    // la compilación.
    generateBundle() {
      for (const [archivo, ruta] of Object.entries(rutasAnteriores)) {
        const destino = `./#${ruta}`;
        this.emitFile({
          type: "asset",
          fileName: archivo,
          source: crearRedireccionHtml(destino),
        });
      }
      this.emitFile({
        type: "asset",
        fileName: "react/index.html",
        source: `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="refresh" content="0;url=../#/">
    <title>Grano</title>
  </head>
  <body>
    <a href="../#/">Abrir Grano</a>
  </body>
</html>`,
      });
    },
  };
}

// Las rutas siguen iguales en React; Vite dirige cada recurso a su API.
const proxy = {
  "/api/v1/productos": "http://127.0.0.1:8081",
  "/api/v1/usuarios": "http://127.0.0.1:8082",
  "/api/v1/pedidos": "http://127.0.0.1:8083",
  "/api/v1": "http://127.0.0.1:8080",
  "/api/productos": "http://127.0.0.1:8081",
  "/api/usuarios": "http://127.0.0.1:8082",
  "/api/pedidos": "http://127.0.0.1:8083",
  "/api": "http://127.0.0.1:8080",
};

export default defineConfig({
  base: "./",
  server: { proxy },
  preview: { proxy },
  plugins: [react(), enlacesAnteriores()],
});
