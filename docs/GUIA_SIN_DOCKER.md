# Trabajar solo en el frontend

El frontend puede ejecutarse sin Docker ni backend para revisar diseño y navegación. Desde `grano-fullstack`, abre una terminal y ejecuta:

```powershell
npm install
npm run dev
```

Para usar inicio de sesión, productos, clientes y pedidos, inicia primero `grano-backend\Iniciar Backend PostgreSQL.cmd` desde la carpeta hermana y luego ejecuta `Iniciar React con Backend.cmd` aquí. Las cuatro APIs escuchan en los puertos 8080 a 8083; Vite las conecta al navegador.

Las pruebas de React se ejecutan con `npm run check`. Las pruebas Java están en el repositorio [grano-backend](../../grano-backend/README.md).
