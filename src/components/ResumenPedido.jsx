import Boton from "./Boton.jsx";
import { codigoPedido, precioCLP } from "../datos/formato.js";

// Presenta los productos, el total y los datos de entrega disponibles en el
// resumen.
export default function ResumenPedido({ pedido }) {
  const estados = ["Recibido", "En preparación", "Entregado"];
  const estadoActual = estados.indexOf(pedido.estado);
  return (
    <section className="panel-formulario comprobante-pedido">
      <Boton
        className="no-imprimir mb-3"
        onClick={(evento) => {
          const comprobante = evento.currentTarget.closest(
            ".comprobante-pedido",
          );
          comprobante.classList.add("imprimiendo");
          window.addEventListener(
            "afterprint",
            () => comprobante.classList.remove("imprimiendo"),
            { once: true },
          );
          window.print();
        }}
      >
        Imprimir comprobante
      </Boton>
      {pedido.canal && (
        <p>
          Canal de venta:{" "}
          {pedido.canal === "presencial" ? "Presencial" : "Página web"}
        </p>
      )}
      <h2>
        Resumen{" "}
        {pedido.id ? `del pedido ${codigoPedido(pedido.id)}` : "de la compra"}
      </h2>
      {pedido.fecha && (
        <div className="seguimiento-pedido">
          <p>
            <strong>Fecha de compra:</strong> {pedido.fecha}
          </p>
          <p>
            <strong>Estado actual:</strong> {pedido.estado}
          </p>
          {estadoActual >= 0 && (
            <ol aria-label="Seguimiento del pedido">
              {estados.map((estado, indice) => (
                <li
                  key={estado}
                  aria-current={indice === estadoActual ? "step" : undefined}
                  className={indice <= estadoActual ? "completado" : ""}
                >
                  {estado}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      <ul className="lista-pedidos">
        {pedido.productos.map((producto) => (
          <li key={producto.id}>
            {producto.nombre}
            {producto.formato ? ` (${producto.formato})` : ""} ×{" "}
            {producto.cantidad} ·{" "}
            {precioCLP(producto.precio * producto.cantidad)}
          </li>
        ))}
      </ul>
      <p className="precio mt-4">Total: {precioCLP(pedido.total)}</p>
      {pedido.entrega && (
        <div className="mt-4">
          <h3 className="h5">Datos de entrega</h3>
          <p className="text-break">
            {pedido.entrega.nombre} · {pedido.entrega.correo}
            <br />
            {pedido.entrega.telefono}
          </p>
          <p className="text-break">
            {pedido.entrega.metodo === "retiro"
              ? "Retiro en tienda"
              : [
                  pedido.entrega.direccion,
                  pedido.entrega.comuna,
                  pedido.entrega.region,
                ]
                  .filter(Boolean)
                  .join(", ") || "Completa la dirección de entrega."}
          </p>
          {pedido.entrega.indicaciones && (
            <p className="text-break">{pedido.entrega.indicaciones}</p>
          )}
        </div>
      )}
      {!pedido.entrega && (
        <p>Este pedido anterior no tiene datos de entrega registrados.</p>
      )}
      <p className="ayuda-formulario mt-4">
        {pedido.id ? "Comprobante" : "Operación"} de demostración, sin validez
        tributaria. No se realizó ningún cobro real.
      </p>
    </section>
  );
}
