import { Link, NavLink, Route, Routes } from "react-router-dom";
import AdminResumen from "../components/admin/AdminResumen.jsx";
import AdminProductos from "../components/admin/AdminProductos.jsx";
import AdminUsuarios from "../components/admin/AdminUsuarios.jsx";
import AdminPedidos from "../components/admin/AdminPedidos.jsx";
import AdminMensajes from "../components/admin/AdminMensajes.jsx";
import AdminCategorias from "../components/admin/AdminCategorias.jsx";
import AdminReportes from "../components/admin/AdminReportes.jsx";
import StockVendedor from "../components/vendedor/StockVendedor.jsx";
import Cuenta from "./Cuenta.jsx";
import ResumenPedido from "../components/ResumenPedido.jsx";
import { useParams } from "react-router-dom";

// Busca el pedido por el identificador de la URL para mostrar su comprobante en
// administración.
function DetallePedidoAdmin({ pedidos }) {
  const { id } = useParams();
  const pedido = pedidos.find((pedido) => pedido.id === id);
  return (
    <section>
      {pedido ? (
        <ResumenPedido pedido={pedido} />
      ) : (
        <h2>No encontramos este pedido.</h2>
      )}
      <Link to="/admin/pedidos">Volver a pedidos</Link>
    </section>
  );
}

const secciones = [
  ["", "Resumen"],
  ["productos", "Productos"],
  ["inventario", "Inventario"],
  ["pedidos", "Pedidos"],
  ["usuarios", "Usuarios"],
  ["mensajes", "Mensajes"],
  ["categorias", "Categorías"],
  ["reportes", "Reportes"],
  ["perfil", "Mi perfil"],
];

// Organiza las secciones del panel y conecta cada una con los datos y las
// acciones de la tienda.
export default function Administracion({ tienda }) {
  return (
    <section className="administracion-app">
      <h1>Administración de Grano</h1>
      <nav className="menu-admin" aria-label="Administración">
        {secciones.map(([ruta, nombre]) => (
          <NavLink key={ruta} to={`/admin${ruta ? "/" + ruta : ""}`} end>
            {nombre}
          </NavLink>
        ))}
        <Link to="/vendedor/venta">Nueva venta presencial</Link>
      </nav>
      <Routes>
        <Route index element={<AdminResumen {...tienda} />} />
        <Route
          path="inventario"
          element={
            <StockVendedor
              productos={tienda.productos}
              onActualizarStock={tienda.actualizarStock}
            />
          }
        />
        <Route
          path="productos"
          element={
            <AdminProductos
              productos={tienda.productos}
              categorias={tienda.categorias}
              onGuardar={tienda.guardarProducto}
              onEliminar={tienda.quitarProducto}
            />
          }
        />
        <Route
          path="pedidos"
          element={
            <AdminPedidos
              pedidos={tienda.pedidos}
              onCambiarEstado={tienda.cambiarEstadoPedido}
            />
          }
        />
        <Route
          path="usuarios"
          element={
            <AdminUsuarios
              usuarios={tienda.usuarios}
              pedidos={tienda.pedidos}
              sesion={tienda.sesion}
              onCrear={tienda.registrar}
              onGuardar={tienda.guardarUsuario}
            />
          }
        />
        <Route
          path="mensajes"
          element={
            <AdminMensajes
              mensajes={tienda.mensajes}
              onMarcar={tienda.marcarMensaje}
            />
          }
        />
        <Route
          path="pedidos/:id"
          element={<DetallePedidoAdmin pedidos={tienda.pedidos} />}
        />
        <Route
          path="categorias"
          element={
            <AdminCategorias
              categorias={tienda.categorias}
              productos={tienda.productos}
              onGuardar={tienda.guardarCategoria}
              onEliminar={tienda.quitarCategoria}
            />
          }
        />
        <Route
          path="reportes"
          element={
            <AdminReportes
              pedidos={tienda.pedidos}
              productos={tienda.productos}
            />
          }
        />
        <Route
          path="perfil"
          element={
            <Cuenta
              usuario={tienda.usuarios.find(
                (usuario) => usuario.correo === tienda.sesion.correo,
              )}
              onGuardar={tienda.guardarPerfil}
              mostrarHistorial={false}
            />
          }
        />
        <Route
          path="*"
          element={
            <section>
              <h2>No encontramos esta sección.</h2>
              <Link to="/admin">Volver al resumen</Link>
            </section>
          }
        />
      </Routes>
    </section>
  );
}
