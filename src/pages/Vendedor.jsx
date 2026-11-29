import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import VentaPresencial from "../components/vendedor/VentaPresencial.jsx";
import StockVendedor from "../components/vendedor/StockVendedor.jsx";
import PedidosVendedor from "../components/vendedor/PedidosVendedor.jsx";

// Separa las tareas del vendedor en pantallas sencillas.
export default function Vendedor({
  productos,
  pedidos,
  onCambiarEstado,
  onActualizarStock,
  onRealizarVenta,
}) {
  return (
    <section className="panel-vendedor">
      <h1>Panel de vendedor</h1>
      <nav className="menu-vendedor" aria-label="Funciones del vendedor">
        <NavLink to="/vendedor/venta">Nueva venta</NavLink>
        <NavLink to="/vendedor/stock">Stock</NavLink>
        <NavLink to="/vendedor/pedidos">Pedidos</NavLink>
      </nav>
      <Routes>
        <Route index element={<Navigate to="venta" replace />} />
        <Route
          path="venta"
          element={
            <VentaPresencial
              productos={productos}
              onRealizarVenta={onRealizarVenta}
            />
          }
        />
        <Route
          path="stock"
          element={
            <StockVendedor
              productos={productos}
              onActualizarStock={onActualizarStock}
            />
          }
        />
        <Route
          path="pedidos"
          element={
            <PedidosVendedor
              pedidos={pedidos}
              onCambiarEstado={onCambiarEstado}
            />
          }
        />
        <Route path="*" element={<Navigate to="/vendedor/venta" replace />} />
      </Routes>
    </section>
  );
}
