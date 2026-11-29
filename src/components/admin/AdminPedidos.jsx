import { codigoPedido, precioCLP } from "../../datos/formato.js";
import { Link } from "react-router-dom";
import { useState } from "react";
import { fechaPedido } from "../../datos/fechaPedido.js";
import ResumenPedido from "../ResumenPedido.jsx";

// Lista los pedidos con un enlace al comprobante y un control para cambiar su
// estado.
function AdminPedidos({
  pedidos,
  onCambiarEstado,
  mostrarDetalle = true,
  titulo = "Pedidos de clientes",
}) {
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const visibles = pedidos.filter((pedido) => {
    const fecha = fechaPedido(pedido.fecha);
    const texto =
      `${pedido.id} ${codigoPedido(pedido.id)} ${pedido.comprador}`.toLowerCase();
    return (
      texto.includes(busqueda.trim().toLowerCase()) &&
      (!estado || pedido.estado === estado) &&
      (!desde || fecha >= desde) &&
      (!hasta || (fecha && fecha <= hasta))
    );
  });
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  // Guardamos el estado elegido y evitamos enviar dos cambios a la vez.
  async function cambiar(id, estado) {
    if (guardando) return;
    setGuardando(true);
    try {
      const guardado = await onCambiarEstado(id, estado);
      setMensaje(
        guardado
          ? "Estado del pedido actualizado."
          : "No pudimos actualizar el estado. Vuelve a intentar.",
      );
    } catch {
      setMensaje("No pudimos actualizar el estado. Vuelve a intentar.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <section className="panel-formulario">
      <h2>{titulo}</h2>
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label htmlFor="buscar-pedido">Código o correo del cliente</label>
          <input
            id="buscar-pedido"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="filtrar-estado">Estado</label>
          <select
            id="filtrar-estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="">Todos</option>
            {["Recibido", "En preparación", "Entregado"].map((valor) => (
              <option key={valor}>{valor}</option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <label htmlFor="pedidos-desde">Desde</label>
          <input
            id="pedidos-desde"
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="pedidos-hasta">Hasta</label>
          <input
            id="pedidos-hasta"
            type="date"
            min={desde || undefined}
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
        </div>
      </div>
      <p role="status">{visibles.length} pedidos encontrados</p>
      <p role="status">{guardando ? "Guardando estado…" : mensaje}</p>
      {pedidos.length === 0 ? (
        <p>Aún no hay pedidos realizados.</p>
      ) : (
        <ul className="lista-admin">
          {visibles.map((pedido) => (
            <li key={pedido.id}>
              <strong>{codigoPedido(pedido.id)}</strong> · {pedido.comprador} ·{" "}
              {pedido.fecha} · {precioCLP(pedido.total)}
              <p>
                {pedido.productos
                  .map(
                    (producto) =>
                      `${producto.nombre} × ${producto.cantidad || 1}`,
                  )
                  .join(", ")}
              </p>
              <label htmlFor={`estado-${pedido.id}`}>Estado</label>
              {mostrarDetalle ? (
                <p>
                  <Link to={`/admin/pedidos/${pedido.id}`}>
                    Ver detalle y comprobante
                  </Link>
                </p>
              ) : (
                <details>
                  <summary>Ver detalle y entrega</summary>
                  <ResumenPedido pedido={pedido} />
                </details>
              )}
              <select
                id={`estado-${pedido.id}`}
                value={pedido.estado}
                disabled={guardando}
                onChange={(evento) => cambiar(pedido.id, evento.target.value)}
              >
                <option>Recibido</option>
                <option>En preparación</option>
                <option>Entregado</option>
              </select>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AdminPedidos;
