# Grano Frontend

Tienda de café de especialidad construida con React y Vite. La aplicación tiene un único `index.html`; React dibuja las páginas dentro de su elemento `#root` y administra la navegación.

## Ejecutar en Windows

1. En la carpeta hermana `grano-backend`, inicia las APIs con `Iniciar Backend PostgreSQL.cmd`.
2. En esta carpeta, abre `Iniciar React con Backend.cmd`.

Vite conserva las rutas `/api` y las deriva a las APIs locales: general `8080`, productos `8081`, clientes `8082` y pedidos `8083`. Para desarrollo visual sin backend, usa `npm run dev`.

Necesitas Node.js 22.12 o superior. Instala las dependencias una sola vez con `npm install`.

El backend vive en el repositorio hermano [`grano-backend`](../grano-backend/README.md). Para iniciarlo, revisar su base de datos o sus pruebas, trabaja desde esa carpeta.
