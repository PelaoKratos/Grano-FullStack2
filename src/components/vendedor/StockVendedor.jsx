import { listarMovimientos } from "../../servicios/vendedorApi.js";
import { useState } from "react";
import { Link } from "react-router-dom";
import { precioCLP } from "../../datos/formato.js";
import Boton from "../Boton.jsx";

// Muestra el inventario y permite guardar un nuevo stock por producto.
export default function StockVendedor({ productos, onActualizarStock }) {
  const [movimientos, setMovimientos] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [errorHistorial, setErrorHistorial] = useState("");
  // Consultamos los movimientos para ver quién cambió el stock.
  async function cargarHistorial() {
    setCargandoHistorial(true);
    setErrorHistorial("");
    try {
      setMovimientos(await listarMovimientos());
    } catch (error) {
      setErrorHistorial(error.message);
    } finally {
      setCargandoHistorial(false);
    }
  }
  const [stock, setStock] = useState({});
  const [guardando, setGuardando] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Guardamos el stock nuevo y actualizamos su historial.
  async function guardar(evento, producto) {
    evento.preventDefault();
    const nuevoStock = Number(stock[producto.id] ?? producto.stock);
    if (!Number.isInteger(nuevoStock) || nuevoStock < 0) {
      setMensaje("Ingresa un stock entero desde cero.");
      return;
    }
    setGuardando(producto.id);
    setMensaje("");
    try {
      const guardado = await onActualizarStock(producto.id, nuevoStock);
      setMensaje(
        guardado
          ? `Stock de ${producto.nombre} actualizado.`
          : "No se pudo actualizar el stock. Revisa la conexión.",
      );
      if (guardado) {
        cargarHistorial();
        setStock((actual) => {
          const siguiente = { ...actual };
          delete siguiente[producto.id];
          return siguiente;
        });
      }
    } catch {
      setMensaje("No se pudo actualizar el stock. Vuelve a intentarlo.");
    } finally {
      setGuardando("");
    }
  }

  return (
    <section className="panel-formulario">
      <h2>Stock de productos</h2>
      <p role="status">{mensaje}</p>
      <ul className="lista-admin">
        {productos.map((producto) => (
          <li key={producto.id}>
            <strong>{producto.nombre}</strong> · {producto.categoria} ·{" "}
            {precioCLP(producto.precio)}
            <p>
              Stock: {producto.stock}{" "}
              {producto.stock === 1 ? "unidad" : "unidades"}
              {producto.stock <= producto.critico && (
                <strong className="aviso-stock"> · Stock crítico</strong>
              )}
            </p>
            {onActualizarStock && (
              <form
                className="d-flex flex-wrap align-items-end gap-2"
                onSubmit={(evento) => guardar(evento, producto)}
              >
                <label htmlFor={`stock-${producto.id}`}>
                  Cambiar stock
                  <input
                    id={`stock-${producto.id}`}
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={stock[producto.id] ?? producto.stock}
                    onChange={(evento) =>
                      setStock((actual) => ({
                        ...actual,
                        [producto.id]: evento.target.value,
                      }))
                    }
                  />
                </label>
                <Boton type="submit" disabled={guardando === producto.id}>
                  {guardando === producto.id ? "Guardando…" : "Guardar stock"}
                </Boton>
              </form>
            )}
            <Link to={`/producto/${producto.id}`}>Ver producto</Link>
          </li>
        ))}
      </ul>
      <h3 className="mt-4">Historial de inventario</h3>
      <Boton onClick={cargarHistorial} disabled={cargandoHistorial}>
        {cargandoHistorial ? "Cargando…" : "Consultar historial"}
      </Boton>
      <p role="status">{errorHistorial}</p>
      {/* La tabla de Bootstrap se puede desplazar si no cabe en el celular. */}
      <div className="table-responsive">
        <table className="table">
          <caption>
            Movimientos registrados desde la incorporación del historial.
          </caption>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Antes</th>
              <th>Después</th>
              <th>Responsable</th>
              <th>Fecha</th>
              <th>Motivo</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((movimiento) => (
              <tr key={movimiento.id}>
                <td>{movimiento.producto}</td>
                <td>{movimiento.anterior}</td>
                <td>{movimiento.nuevo}</td>
                <td>{movimiento.responsable}</td>
                <td>
                  {new Date(movimiento.fecha).toLocaleString("es-CL", {
                    timeZone: "America/Santiago",
                  })}
                </td>
                <td>{movimiento.motivo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
