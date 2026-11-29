# Guía rápida del código de Grano

Grano usa React en el frontend y cuatro APIs Spring Boot en el backend. Las APIs comparten PostgreSQL y validan tokens JWT. La guía completa de estudio está en [Guía de estudio Grano.docx](Guia%20de%20estudio%20Grano.docx).

## Frontend

- index.html ofrece el elemento donde React monta la aplicación.
- src/main.jsx carga estilos y crea el router.
- src/App.jsx coordina las partes comunes de la tienda.
- src/routes/ conecta direcciones con páginas y controles de acceso.
- src/pages/ contiene las pantallas completas.
- src/components/ contiene elementos reutilizables y las secciones de los paneles.
- src/hooks/ coordina estado y acciones entre páginas.
- src/servicios/ realiza las solicitudes al backend.
- src/datos/ reúne validaciones y reglas que usa la interfaz.
- tests/ contiene las pruebas de Jasmine, Karma y rutas.

## Backend

- general atiende sesión, categorías y mensajes en el puerto 8080.
- productos administra el catálogo en el puerto 8081.
- clientes administra cuentas en el puerto 8082.
- pedidos registra compras, comprobantes y estados en el puerto 8083.
- comun contiene código y configuración compartidos.
- pruebas reúne las pruebas automatizadas del backend.

## Flujo de un guardado

El formulario llama una función del componente. La acción pasa por un hook, el servicio construye la petición HTTP y el controlador Java la deriva al servicio de negocio. El servicio valida y usa el repositorio para guardar en PostgreSQL. La respuesta vuelve a React, que actualiza la página.

## Ejecutar y probar

Desde grano-backend, inicia Iniciar Backend PostgreSQL.cmd. Después inicia Iniciar React con Backend.cmd desde grano-frontend.

En el frontend, npm test ejecuta las pruebas y npm run test:cobertura genera el informe. En el backend, mvn verify ejecuta compilación y pruebas. No subas dependencias, carpetas compiladas, datos locales ni secretos.
