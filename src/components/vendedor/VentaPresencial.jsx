import { buscarClienteVenta } from "../../servicios/vendedorApi.js";
import { useState } from "react";
import { codigoPedido, precioCLP } from "../../datos/formato.js";
import Boton from "../Boton.jsx";

// Registra una venta presencial y valida las cantidades antes de enviarla.
export default function VentaPresencial({ productos, onRealizarVenta }) {
  const [consulta, setConsulta] = useState("");
  const [buscando, setBuscando] = useState(false);
  // Buscamos por correo o RUT para completar los datos del cliente.
  async function buscarCliente(evento) {
    evento.preventDefault();
    setBuscando(true);
    try {
      const encontrado = await buscarClienteVenta(consulta.trim());
      setCliente({
        nombreCliente: encontrado.nombre,
        correoCliente: encontrado.correo,
        telefonoCliente: encontrado.telefono || "",
      });
      setMensaje(
        "Cliente encontrado. Revisa sus datos antes de registrar la venta.",
      );
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setBuscando(false);
    }
  }
  const [cliente, setCliente] = useState({
    nombreCliente: "",
    correoCliente: "",
    telefonoCliente: "",
  });
  const [formatos, setFormatos] = useState({});
  const [cantidades, setCantidades] = useState({});
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [solicitudId, setSolicitudId] = useState(() => crypto.randomUUID());

  // Validamos las cantidades y limpiamos el formulario al confirmar la venta.
  async function registrarVenta(evento) {
    evento.preventDefault();
    if (!onRealizarVenta) {
      setMensaje("La venta presencial necesita conexión con el servidor.");
      return;
    }
    const lineas = productos
      .filter((producto) => Number(cantidades[producto.id] || 0) > 0)
      .map((producto) => ({
        id: producto.id,
        cantidad: Number(cantidades[producto.id]),
        formato: producto.admiteMolienda
          ? formatos[producto.id] || "Grano"
          : undefined,
      }));
    if (!lineas.length) {
      setMensaje("Selecciona al menos un producto para la venta.");
      return;
    }
    if (
      lineas.some((linea) => {
        const producto = productos.find((item) => item.id === linea.id);
        return (
          !Number.isInteger(linea.cantidad) ||
          linea.cantidad < 1 ||
          linea.cantidad > producto.stock
        );
      })
    ) {
      setMensaje("Revisa las cantidades y el stock disponible.");
      return;
    }

    setCargando(true);
    setMensaje("");
    try {
      const pedido = await onRealizarVenta({
        ...cliente,
        solicitudId,
        productos: lineas,
      });
      if (!pedido) {
        setMensaje("No se pudo registrar la venta. Revisa la conexión.");
        return;
      }
      setMensaje(
        `Venta ${codigoPedido(pedido.id)} registrada por ${precioCLP(pedido.total)}.`,
      );
      setCliente({ nombreCliente: "", correoCliente: "", telefonoCliente: "" });
      setCantidades({});
      setFormatos({});
      setSolicitudId(crypto.randomUUID());
    } catch {
      setMensaje("No se pudo registrar la venta. Vuelve a intentarlo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="panel-formulario">
      <h2>Nueva venta presencial</h2>
      <p>Ingresa los datos del cliente y selecciona los productos vendidos.</p>
      <form onSubmit={buscarCliente} className="mb-4">
        <label htmlFor="buscar-cliente-venta">
          Buscar cliente por correo o RUT completo
        </label>
        <input
          id="buscar-cliente-venta"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          required
        />
        <Boton type="submit" disabled={buscando}>
          {buscando ? "Buscando…" : "Buscar cliente"}
        </Boton>
      </form>
      <form onSubmit={registrarVenta}>
        {/* Bloqueamos los campos mientras se registra la venta para no repetirla. */}
        <fieldset disabled={cargando} className="border-0 p-0 m-0">
          <label htmlFor="venta-nombre">Nombre del cliente</label>
          <input
            id="venta-nombre"
            value={cliente.nombreCliente}
            maxLength="250"
            required
            onChange={(evento) =>
              setCliente((actual) => ({
                ...actual,
                nombreCliente: evento.target.value,
              }))
            }
          />
          <label htmlFor="venta-correo">Correo del cliente</label>
          <input
            id="venta-correo"
            type="email"
            value={cliente.correoCliente}
            maxLength="250"
            required
            onChange={(evento) =>
              setCliente((actual) => ({
                ...actual,
                correoCliente: evento.target.value,
              }))
            }
          />
          <label htmlFor="venta-telefono">Teléfono del cliente</label>
          <input
            id="venta-telefono"
            type="tel"
            value={cliente.telefonoCliente}
            maxLength="30"
            required
            onChange={(evento) =>
              setCliente((actual) => ({
                ...actual,
                telefonoCliente: evento.target.value,
              }))
            }
          />
          <h3 className="h5 mt-4">Productos</h3>
          <ul className="lista-admin">
            {productos.map((producto) => (
              <li key={producto.id}>
                <label htmlFor={`venta-cantidad-${producto.id}`}>
                  {producto.nombre} · {precioCLP(producto.precio)} · Stock:{" "}
                  {producto.stock}
                </label>
                <input
                  id={`venta-cantidad-${producto.id}`}
                  type="number"
                  min="0"
                  max={producto.stock}
                  step="1"
                  value={cantidades[producto.id] ?? ""}
                  disabled={producto.stock < 1}
                  onChange={(evento) =>
                    setCantidades((actual) => ({
                      ...actual,
                      [producto.id]: evento.target.value,
                    }))
                  }
                />
                {producto.admiteMolienda && (
                  <>
                    <label htmlFor={`venta-formato-${producto.id}`}>
                      Formato
                    </label>
                    <select
                      id={`venta-formato-${producto.id}`}
                      value={formatos[producto.id] || "Grano"}
                      onChange={(evento) =>
                        setFormatos((actual) => ({
                          ...actual,
                          [producto.id]: evento.target.value,
                        }))
                      }
                    >
                      <option>Grano</option>
                      <option>Molido</option>
                    </select>
                  </>
                )}
              </li>
            ))}
          </ul>
          <Boton type="submit">
            {cargando ? "Registrando venta…" : "Registrar venta"}
          </Boton>
        </fieldset>
      </form>
      <p role="status">{mensaje}</p>
    </section>
  );
}
