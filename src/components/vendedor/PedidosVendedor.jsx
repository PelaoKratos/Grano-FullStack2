import { codigoPedido, precioCLP } from "../../datos/formato.js";
import AdminPedidos from "../admin/AdminPedidos.jsx";

// Reúne los pedidos y permite actualizar su estado cuando hay conexión.
export default function PedidosVendedor({ pedidos, onCambiarEstado }) {
  if (onCambiarEstado) {
    return (
      <AdminPedidos
        pedidos={pedidos}
        onCambiarEstado={onCambiarEstado}
        mostrarDetalle={false}
        titulo="Pedidos recibidos"
      />
    );
  }

  return (
    <section className="panel-formulario">
      <h2>Pedidos recibidos</h2>
      {pedidos.length === 0 ? (
        <p>Aún no hay pedidos.</p>
      ) : (
        <ul className="lista-admin">
          {pedidos.map((pedido) => (
            <li key={pedido.id}>
              <strong>{codigoPedido(pedido.id)}</strong> · {pedido.fecha} ·{" "}
              {pedido.estado} · {precioCLP(pedido.total)}
              <p>Cliente: {pedido.comprador}</p>
              <p>
                {pedido.productos
                  .map(
                    (producto) =>
                      `${producto.nombre} × ${producto.cantidad || 1}`,
                  )
                  .join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
