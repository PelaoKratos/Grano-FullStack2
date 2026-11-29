import { useEffect, useState } from "react";
import { crearClienteApi } from "../servicios/clienteApi.js";
import TarjetaProducto from "./TarjetaProducto.jsx";
// El servidor calcula el orden con las unidades de pedidos reales.
export default function MasVendidos({ productos, onAgregar }) {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    if (!import.meta.env.VITE_API_URL) return;
    const controlador = new AbortController();
    crearClienteApi(import.meta.env.VITE_API_URL)(
      "/v1/productos/mas-vendidos",
      { signal: controlador.signal },
    )
      .then((lista) => {
        if (!controlador.signal.aborted)
          setIds(lista.map((producto) => producto.id));
      })
      .catch(() => {});
    return () => controlador.abort();
  }, [productos]);
  const visibles = ids
    .map((id) => productos.find((producto) => producto.id === id))
    .filter(Boolean);
  if (!visibles.length) return null;
  return (
    <section className="container my-5">
      <h2>Los más vendidos</h2>
      <p>Los favoritos según las unidades compradas en Grano.</p>
      <div className="row row-cols-1 row-cols-md-3 g-4">
        {visibles.map((producto) => (
          <div className="col" key={producto.id}>
            <TarjetaProducto producto={producto} onAgregar={onAgregar} />
          </div>
        ))}
      </div>
    </section>
  );
}
