import { resumirVentas } from "../../datos/compra.js";
import { precioCLP } from "../../datos/formato.js";
import { useState } from "react";

import { fechaPedido } from "../../datos/fechaPedido.js";

// Presenta los totales de venta, el recuento por estado y los productos con
// stock crítico.
export default function AdminReportes({ pedidos, productos }) {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const pedidosFiltrados = pedidos.filter((pedido) => {
    const fecha = fechaPedido(pedido.fecha);
    return (
      (!desde || (fecha && fecha >= desde)) &&
      (!hasta || (fecha && fecha <= hasta))
    );
  });
  const reporte = resumirVentas(pedidosFiltrados, productos);
  return (
    <section className="panel-formulario">
      <h2>Reportes de la tienda</h2>
      <p>Revisa las ventas y los pedidos dentro de un período.</p>
      <div className="row g-3 my-3">
        <div className="col-sm-6">
          <label htmlFor="reporte-desde">Desde</label>
          <input
            id="reporte-desde"
            type="date"
            value={desde}
            onChange={(evento) => setDesde(evento.target.value)}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="reporte-hasta">Hasta</label>
          <input
            id="reporte-hasta"
            type="date"
            value={hasta}
            min={desde || undefined}
            onChange={(evento) => setHasta(evento.target.value)}
          />
        </div>
      </div>
      <dl className="mt-4">
        <dt>Pedidos en el período</dt>
        <dd>{reporte.cantidad}</dd>
        <dt>Ventas en el período</dt>
        <dd>{precioCLP(reporte.total)}</dd>
        <dt>Unidades vendidas</dt>
        <dd>{reporte.unidades}</dd>
      </dl>
      <h3>Ventas por canal</h3>
      <ul className="lista-admin">
        {[
          ["web", "Página web"],
          ["presencial", "Presencial"],
          [null, "Pedidos anteriores sin canal"],
        ].map(([canal, nombre]) => {
          const ventas = pedidosFiltrados.filter(
            (pedido) => (pedido.canal || null) === canal,
          );
          return (
            <li key={nombre}>
              {nombre}: {ventas.length} pedidos ·{" "}
              {precioCLP(
                ventas.reduce(
                  (total, pedido) => total + Number(pedido.total),
                  0,
                ),
              )}
            </li>
          );
        })}
      </ul>
      <h3>Pedidos por estado</h3>
      <ul className="lista-admin">
        {reporte.estados.map(({ estado, cantidad }) => (
          <li key={estado}>
            {estado}: {cantidad}
          </li>
        ))}
      </ul>
      {!reporte.cantidad && (
        <p role="status">No hay pedidos registrados en esas fechas.</p>
      )}
      <h3>Stock crítico</h3>
      {reporte.stockCritico.length ? (
        <ul className="lista-admin">
          {reporte.stockCritico.map((producto) => (
            <li key={producto.id}>
              {producto.nombre}: {producto.stock} unidades
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay productos en stock crítico.</p>
      )}
    </section>
  );
}
