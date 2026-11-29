import { esRutValido, formatearRut } from "./rut.js";
import { obtenerCategorias, claveCategoria } from "./categorias.js";
import { normalizarEntrega, validarEntrega } from "./compra.js";
import { esTelefonoValido, AYUDA_TELEFONO } from "./telefono.js";

const roles = ["comprador", "vendedor", "admin"];
export const estadosPedido = ["Recibido", "En preparación", "Entregado"];
// Valida que el valor represente un entero desde cero. Acepta números escritos
// en formularios.
const esEnteroNoNegativo = (valor) =>
  valor !== "" &&
  valor !== null &&
  Number.isInteger(Number(valor)) &&
  Number(valor) >= 0;
// Extrae de la cuenta solo los datos que identifican la sesión.
const crearSesionDeUsuario = (cuentaGuardada) => ({
  nombre: cuentaGuardada.nombre,
  correo: cuentaGuardada.correo,
  rol: cuentaGuardada.rol,
});
// Calcula el siguiente estado sin escribir en localStorage ni modificar el recibido.
// useTienda se encarga de guardarlo únicamente cuando la acción resulta válida.
export function operar(estado, accion) {
  const usuario = estado.usuarios.find(
    (cuentaGuardada) =>
      cuentaGuardada.correo === estado.sesion?.correo &&
      cuentaGuardada.activo !== false,
  );
  // Une los cambios con el estado existente y devuelve el resultado de la
  // acción.
  const respuestaCorrecta = (cambios, resultado = true) => ({
    estado: { ...estado, ...cambios },
    resultado,
  });
  // Devuelve el estado original junto con el motivo por el que se rechazó la
  // acción.
  const respuestaConError = (mensaje) => ({
    estado,
    resultado: false,
    mensaje,
  });
  // Estas acciones pertenecen exclusivamente a administración.
  if (
    [
      "PRODUCTO_GUARDAR",
      "PRODUCTO_ELIMINAR",
      "USUARIO_GUARDAR",
      "PEDIDO_ESTADO",
      "MENSAJE_LEIDO",
      "CATEGORIA_GUARDAR",
      "CATEGORIA_ELIMINAR",
    ].includes(accion.tipo) &&
    usuario?.rol !== "admin"
  ) {
    return respuestaConError(
      "Inicia sesión como administrador para realizar esta acción.",
    );
  }
  if (
    accion.tipo === "PRODUCTO_STOCK" &&
    !["admin", "vendedor"].includes(usuario?.rol)
  ) {
    return respuestaConError(
      "Solo administración o ventas pueden actualizar el stock.",
    );
  }
  switch (accion.tipo) {
    // Acceso, registro y mantenimiento de las cuentas.
    case "INICIAR": {
      const usuarioEncontrado = estado.usuarios.find(
        (cuentaGuardada) =>
          cuentaGuardada.correo === accion.correo.trim().toLowerCase() &&
          cuentaGuardada.contrasena === accion.contrasena &&
          cuentaGuardada.activo !== false,
      );
      return usuarioEncontrado
        ? respuestaCorrecta(
            { sesion: crearSesionDeUsuario(usuarioEncontrado) },
            usuarioEncontrado,
          )
        : respuestaConError(
            "Correo o contraseña incorrectos, o cuenta desactivada.",
          );
    }
    // Al cerrar la sesión, se vacía también el carrito.
    case "CERRAR":
      return respuestaCorrecta({ sesion: null, carrito: [] });
    // El registro público abre sesión como comprador. Un admin puede crear
    // cuentas con otros roles desde su panel.
    case "REGISTRAR": {
      if (!accion.entrar && usuario?.rol !== "admin") {
        return respuestaConError(
          "Esta acción requiere una cuenta de administrador.",
        );
      }
      const datos = accion.usuario;
      const correo = datos.correo.trim().toLowerCase();
      const nombre = datos.nombre.trim();
      if (
        !nombre ||
        !/^\S+@\S+\.\S+$/.test(correo) ||
        datos.contrasena.length < 6 ||
        !roles.includes(datos.rol)
      ) {
        return respuestaConError("Revisa el nombre, correo, rol y contraseña.");
      }
      if (accion.entrar && !esRutValido(datos.rut || "")) {
        return respuestaConError("Ingresa un RUT válido.");
      }
      const rut = datos.rut ? formatearRut(datos.rut) : "";
      if (
        estado.usuarios.some(
          (cuentaGuardada) =>
            cuentaGuardada.correo === correo ||
            (rut &&
              cuentaGuardada.rut &&
              formatearRut(cuentaGuardada.rut) === rut),
        )
      ) {
        return respuestaConError("Ya existe una cuenta con ese RUT o correo.");
      }
      const nuevo = {
        ...datos,
        nombre,
        correo,
        ...(rut ? { rut } : {}),
        rol: accion.entrar ? "comprador" : datos.rol,
        activo: true,
        cuentaDemostracion: false,
      };
      return respuestaCorrecta({
        usuarios: [...estado.usuarios, nuevo],
        sesion: accion.entrar ? crearSesionDeUsuario(nuevo) : estado.sesion,
      });
    }
    case "PERFIL": {
      if (!usuario || accion.usuario.correo !== usuario.correo) {
        return respuestaConError("Inicia sesión para guardar tu perfil.");
      }
      const nombre = accion.usuario.nombre.trim();
      if (!nombre) {
        return respuestaConError("Ingresa tu nombre.");
      }
      const actualizado = { ...usuario, nombre };
      if (
        String(accion.usuario.telefono || "").trim() &&
        !esTelefonoValido(accion.usuario.telefono)
      ) {
        return respuestaConError(AYUDA_TELEFONO);
      }
      for (const campo of ["telefono", "direccion", "comuna", "region"]) {
        actualizado[campo] = String(accion.usuario[campo] || "").trim();
      }
      return respuestaCorrecta({
        usuarios: estado.usuarios.map((cuentaGuardada) =>
          cuentaGuardada.correo === usuario.correo
            ? actualizado
            : cuentaGuardada,
        ),
        sesion: crearSesionDeUsuario(actualizado),
      });
    }
    case "CLAVE": {
      const usuarioEncontrado = estado.usuarios.find(
        (cuentaGuardada) =>
          cuentaGuardada.correo === accion.correo.trim().toLowerCase() &&
          cuentaGuardada.contrasena === accion.actual &&
          cuentaGuardada.activo !== false,
      );
      if (
        !usuarioEncontrado ||
        usuarioEncontrado.cuentaDemostracion ||
        accion.nueva.length < 6
      ) {
        return respuestaConError(
          usuarioEncontrado?.cuentaDemostracion
            ? "Las cuentas de prueba mantienen sus contraseñas de demostración."
            : "No pudimos validar los datos o la contraseña nueva.",
        );
      }
      return respuestaCorrecta({
        usuarios: estado.usuarios.map((cuentaGuardada) =>
          cuentaGuardada.correo === usuarioEncontrado.correo
            ? { ...cuentaGuardada, contrasena: accion.nueva }
            : cuentaGuardada,
        ),
      });
    }
    // El carrito usa el stock actual y nunca admite más unidades de las disponibles.
    case "FORMATO": {
      const producto = estado.productos.find((item) => item.id === accion.id);
      if (
        !producto?.admiteMolienda ||
        !["Grano", "Molido"].includes(accion.formato)
      ) {
        return respuestaConError("Selecciona un formato válido.");
      }
      return respuestaCorrecta({
        carrito: estado.carrito.map((item) =>
          item.id === accion.id ? { ...item, formato: accion.formato } : item,
        ),
      });
    }
    case "AGREGAR": {
      const productoCatalogo = estado.productos.find(
        (productoCatalogo) => productoCatalogo.id === accion.id,
      );
      const linea = estado.carrito.find(
        (productoCatalogo) => productoCatalogo.id === accion.id,
      );
      if (
        !productoCatalogo ||
        (linea?.cantidad || 0) >= productoCatalogo.stock
      ) {
        return respuestaConError(
          "No hay más stock disponible de este producto.",
        );
      }
      return respuestaCorrecta({
        carrito: linea
          ? estado.carrito.map((item) =>
              item.id === productoCatalogo.id
                ? {
                    ...item,
                    cantidad: item.cantidad + 1,
                    formato: accion.formato || item.formato,
                  }
                : item,
            )
          : [
              ...estado.carrito,
              {
                ...productoCatalogo,
                cantidad: 1,
                formato: productoCatalogo.admiteMolienda
                  ? accion.formato || "Grano"
                  : undefined,
              },
            ],
      });
    }
    // Ajusta la cantidad entre una unidad y el stock disponible.
    case "CANTIDAD": {
      const productoCatalogo = estado.productos.find(
        (productoCatalogo) => productoCatalogo.id === accion.id,
      );
      if (!productoCatalogo || !productoCatalogo.stock) {
        return respuestaConError(
          "Este producto está agotado. Puedes quitarlo del carrito.",
        );
      }
      if (![-1, 1].includes(accion.cambio)) {
        return respuestaConError("Cantidad no válida.");
      }
      return respuestaCorrecta({
        carrito: estado.carrito.map((item) =>
          item.id === productoCatalogo.id
            ? {
                ...item,
                cantidad: Math.max(
                  1,
                  Math.min(
                    productoCatalogo.stock,
                    item.cantidad + accion.cambio,
                  ),
                ),
              }
            : item,
        ),
      });
    }
    case "QUITAR":
      return respuestaCorrecta({
        carrito: estado.carrito.filter((item) => item.id !== accion.id),
      });
    case "COMPRAR": {
      if (usuario?.rol !== "comprador" || !estado.carrito.length) {
        return respuestaConError(
          "Inicia sesión como comprador y agrega productos al carrito.",
        );
      }
      // Los pedidos anteriores sin entrega siguen siendo compatibles.
      const entrega =
        accion.entrega === undefined ? null : normalizarEntrega(accion.entrega);
      if (entrega && validarEntrega(entrega)) {
        return respuestaConError(validarEntrega(entrega));
      }
      if (
        accion.resultadoPago &&
        !["aprobado", "rechazado"].includes(accion.resultadoPago)
      ) {
        return respuestaConError(
          "El resultado del pago de demostración no es válido.",
        );
      }
      if (accion.resultadoPago === "rechazado") {
        return respuestaConError(
          "El pago de demostración fue rechazado. Puedes volver a intentarlo; tu carrito se conserva.",
        );
      }
      // Se revisan todas las líneas antes de descontar una sola unidad.
      const lineas = estado.carrito.map((item) => ({
        item,
        producto: estado.productos.find(
          (productoCatalogo) => productoCatalogo.id === item.id,
        ),
      }));
      if (
        lineas.some(
          ({ item, producto }) =>
            !producto || item.cantidad > producto.stock || item.cantidad < 1,
        )
      ) {
        return respuestaConError(
          "Revisa las cantidades: el stock disponible cambió.",
        );
      }
      // El pedido conserva una copia del nombre y precio vigentes al comprar.
      const productosPedido = lineas.map(({ item, producto }) => ({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: item.cantidad,
        formato: item.formato,
      }));
      const pedido = {
        id: accion.idPedido,
        fecha: accion.fecha,
        comprador: usuario.correo,
        estado: "Recibido",
        ...(entrega ? { entrega } : {}),
        productos: productosPedido,
        total: productosPedido.reduce(
          (importeAcumulado, productoCatalogo) =>
            importeAcumulado +
            productoCatalogo.precio * productoCatalogo.cantidad,
          0,
        ),
      };
      // Inventario, pedido nuevo y vaciado del carrito forman el mismo cambio.
      return respuestaCorrecta(
        {
          productos: estado.productos.map((productoCatalogo) => ({
            ...productoCatalogo,
            stock:
              productoCatalogo.stock -
              (estado.carrito.find((item) => item.id === productoCatalogo.id)
                ?.cantidad || 0),
          })),
          pedidos: [pedido, ...estado.pedidos],
          carrito: [],
        },
        pedido,
      );
    }
    // Administración del catálogo, usuarios, mensajes y pedidos.
    // Al editar, se conservan el identificador y la imagen si no se reemplaza.
    case "PRODUCTO_GUARDAR": {
      const datos = accion.producto;
      const nombre = datos.nombre.trim();
      const precio = Number(datos.precio);
      const stock = datos.stock ?? 10;
      const critico = datos.critico ?? 3;
      const precioAnterior =
        datos.precioAnterior === undefined
          ? Number(
              estado.productos.find((producto) => producto.id === datos.id)
                ?.precioAnterior || 0,
            )
          : Number(datos.precioAnterior || 0);
      const anterior = estado.productos.find(
        (productoCatalogo) => productoCatalogo.id === datos.id,
      );
      if (!nombre) return respuestaConError("Escribe el nombre del producto.");
      if (!Number.isFinite(precio) || precio <= 0)
        return respuestaConError("Ingresa un precio mayor que cero.");
      if (!esEnteroNoNegativo(stock) || !esEnteroNoNegativo(critico))
        return respuestaConError(
          "El stock y el aviso de stock deben ser números enteros desde cero.",
        );
      if (!obtenerCategorias(estado).includes(datos.categoria))
        return respuestaConError(
          "Selecciona una categoría vigente y actualiza el catálogo.",
        );
      if (!Number.isFinite(precioAnterior) || precioAnterior < 0)
        return respuestaConError("Revisa el precio anterior.");
      if (precioAnterior > 0 && precioAnterior <= precio)
        return respuestaConError(
          "El precio anterior debe ser mayor al precio actual. Si no hay oferta, déjalo vacío.",
        );
      if (!datos.descripcion.trim() || !datos.detalle.trim())
        return respuestaConError(
          "Completa la descripción corta y el detalle del producto.",
        );
      if (
        estado.productos.some(
          (productoCatalogo) =>
            productoCatalogo.id !== anterior?.id &&
            productoCatalogo.nombre.toLowerCase() === nombre.toLowerCase(),
        )
      )
        return respuestaConError("Ya existe un producto con ese nombre.");
      if (
        datos.imagen &&
        !/^data:image\/(png|jpeg|webp);base64,/.test(datos.imagen)
      ) {
        return respuestaConError("Elige una imagen JPG, PNG o WebP.");
      }
      if (
        datos.imagen &&
        Math.floor((datos.imagen.split(",")[1].length * 3) / 4) > 500000
      ) {
        return respuestaConError("La imagen no puede superar 500 KB.");
      }
      const producto = {
        ...anterior,
        id: anterior?.id || accion.idNuevo,
        nombre,
        categoria: datos.categoria,
        descripcion: datos.descripcion.trim(),
        detalle: datos.detalle.trim(),
        precio,
        precioAnterior,
        galeria: Array.isArray(datos.galeria)
          ? datos.galeria.slice(0, 5)
          : anterior?.galeria || [],
        admiteMolienda:
          datos.admiteMolienda ?? anterior?.admiteMolienda ?? false,
        destacado: datos.destacado ?? anterior?.destacado ?? false,
        stock: Number(stock),
        critico: Number(critico),
        imagen: datos.imagen || anterior?.imagen || "",
        notas:
          anterior && anterior.descripcion === datos.descripcion.trim()
            ? anterior.notas
            : datos.descripcion.trim(),
      };
      return respuestaCorrecta({
        productos: anterior
          ? estado.productos.map((productoCatalogo) =>
              productoCatalogo.id === anterior.id ? producto : productoCatalogo,
            )
          : [...estado.productos, producto],
      });
    }
    case "PRODUCTO_STOCK": {
      if (!esEnteroNoNegativo(accion.stock))
        return respuestaConError(
          "El stock debe ser un número entero desde cero.",
        );
      if (!estado.productos.some((producto) => producto.id === accion.id))
        return respuestaConError("No encontramos ese producto en el catálogo.");
      return respuestaCorrecta({
        productos: estado.productos.map((producto) =>
          producto.id === accion.id
            ? { ...producto, stock: Number(accion.stock) }
            : producto,
        ),
      });
    }
    // Un cambio de nombre se aplica también a los productos de la categoría.
    case "CATEGORIA_GUARDAR": {
      const categorias = obtenerCategorias(estado);
      const nombre = String(accion.nombre || "").trim();
      const clave = claveCategoria(nombre);
      if (
        !nombre ||
        nombre.length > 60 ||
        !clave ||
        clave === "todos" ||
        (accion.anterior && !categorias.includes(accion.anterior)) ||
        categorias.some(
          (categoria) =>
            categoria !== accion.anterior &&
            claveCategoria(categoria) === clave,
        )
      ) {
        return respuestaConError(
          "Ingresa un nombre de categoría único de hasta 60 caracteres.",
        );
      }
      return respuestaCorrecta({
        categorias: accion.anterior
          ? categorias.map((categoria) =>
              categoria === accion.anterior ? nombre : categoria,
            )
          : [...categorias, nombre],
        productos: estado.productos.map((producto) =>
          producto.categoria === accion.anterior
            ? { ...producto, categoria: nombre }
            : producto,
        ),
      });
    }
    // Solo se pueden eliminar categorías que no tengan productos asignados.
    case "CATEGORIA_ELIMINAR": {
      if (
        estado.productos.some(
          (producto) => producto.categoria === accion.nombre,
        )
      ) {
        return respuestaConError(
          "Quita o cambia los productos de categoría antes de eliminarla.",
        );
      }
      return respuestaCorrecta({
        categorias: obtenerCategorias(estado).filter(
          (categoria) => categoria !== accion.nombre,
        ),
      });
    }
    case "PRODUCTO_ELIMINAR":
      return respuestaCorrecta({
        productos: estado.productos.filter(
          (productoCatalogo) => productoCatalogo.id !== accion.id,
        ),
        carrito: estado.carrito.filter(
          (productoCatalogo) => productoCatalogo.id !== accion.id,
        ),
      });
    // Protege las cuentas de prueba y el acceso del administrador actual.
    case "USUARIO_GUARDAR": {
      const anterior = estado.usuarios.find(
        (cuentaGuardada) => cuentaGuardada.correo === accion.usuario.correo,
      );
      const datos = accion.usuario;
      if (!anterior || anterior.cuentaDemostracion) {
        return respuestaConError(
          "Las cuentas de prueba no se pueden desactivar ni cambiar de rol.",
        );
      }
      if (!roles.includes(datos.rol) || typeof datos.activo !== "boolean") {
        return respuestaConError("Revisa el rol y estado de la cuenta.");
      }
      if (
        datos.telefono !== undefined &&
        String(datos.telefono).trim() &&
        !esTelefonoValido(datos.telefono)
      ) {
        return respuestaConError(AYUDA_TELEFONO);
      }
      if (datos.nombre !== undefined && !String(datos.nombre).trim()) {
        return respuestaConError("Ingresa el nombre del usuario.");
      }
      if (
        anterior.correo === usuario.correo &&
        (datos.rol !== "admin" || !datos.activo)
      ) {
        return respuestaConError(
          "No puedes desactivar tu cuenta de administrador ni quitarte ese rol.",
        );
      }
      return respuestaCorrecta({
        sesion:
          anterior.correo === usuario.correo
            ? {
                ...estado.sesion,
                nombre: String(datos.nombre || anterior.nombre).trim(),
              }
            : estado.sesion,
        usuarios: estado.usuarios.map((cuentaGuardada) =>
          cuentaGuardada.correo === anterior.correo
            ? {
                ...cuentaGuardada,
                rol: datos.rol,
                activo: datos.activo,
                nombre: String(datos.nombre || cuentaGuardada.nombre).trim(),
                telefono: String(
                  datos.telefono ?? cuentaGuardada.telefono ?? "",
                ).trim(),
                direccion: String(
                  datos.direccion ?? cuentaGuardada.direccion ?? "",
                ).trim(),
                comuna: String(
                  datos.comuna ?? cuentaGuardada.comuna ?? "",
                ).trim(),
                region: String(
                  datos.region ?? cuentaGuardada.region ?? "",
                ).trim(),
              }
            : cuentaGuardada,
        ),
      });
    }
    case "MENSAJE_ENVIAR": {
      if (!accion.mensaje.texto.trim()) {
        return respuestaConError("Escribe un mensaje antes de enviarlo.");
      }
      return respuestaCorrecta({
        mensajes: [{ ...accion.mensaje, estado: "Nuevo" }, ...estado.mensajes],
      });
    }
    case "MENSAJE_LEIDO":
      return respuestaCorrecta({
        mensajes: estado.mensajes.map((mensajeGuardado, indiceMensaje) =>
          indiceMensaje === accion.indice
            ? { ...mensajeGuardado, estado: "Leído" }
            : mensajeGuardado,
        ),
      });
    case "PEDIDO_ESTADO": {
      if (!estadosPedido.includes(accion.estado)) {
        return respuestaConError("El estado del pedido no es válido.");
      }
      return respuestaCorrecta({
        pedidos: estado.pedidos.map((pedidoGuardado) =>
          pedidoGuardado.id === accion.id
            ? { ...pedidoGuardado, estado: accion.estado }
            : pedidoGuardado,
        ),
      });
    }
    default:
      return respuestaConError("Acción no disponible.");
  }
}
