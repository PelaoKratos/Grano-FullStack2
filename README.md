# Grano Frontend

Tienda de café de especialidad construida con React y Vite. La aplicación tiene un único `index.html`; React dibuja las páginas dentro de su elemento `#root` y administra la navegación.

## Ejecutar en Windows

1. En la carpeta hermana `grano-backend`, inicia las APIs con `Iniciar Backend PostgreSQL.cmd`.
2. En esta carpeta, abre `Iniciar React con Backend.cmd`.

Vite conserva las rutas `/api` y las deriva a las APIs locales: general `8080`, productos `8081`, clientes `8082` y pedidos `8083`. Para desarrollo visual sin backend, usa `npm run dev`.

Necesitas Node.js 22.12 o superior. Instala las dependencias una sola vez con `npm install`.

El backend vive en el repositorio hermano [`grano-backend`](../grano-backend/README.md). Para iniciarlo, revisar su base de datos o sus pruebas, trabaja desde esa carpeta.

## Organización y comprobaciones

Las pantallas están en `src/pages`; los elementos reutilizables en `src/components`; el estado en `src/hooks`; las peticiones HTTP en `src/servicios`; las reglas y validaciones en `src/datos`; y la navegación en `src/routes`.

- `npm run test:cobertura`: Jasmine y Karma, con mínimo del 80% en instrucciones, ramas, funciones y líneas.
- `npm run test:rutas`: integración de las rutas y los permisos por rol.
- `npm run format:check`: formato de los archivos.
- `npm run build` y `npm run build:backend`: compilación de ambos modos.

Los reportes quedan en `coverage/` y los archivos compilados en `dist/`; ambas carpetas están excluidas de Git. El backend ejecuta `mvn test` con una base H2 temporal y una clave JWT exclusiva del perfil de prueba.
