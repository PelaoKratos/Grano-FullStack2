import Boton from "../components/Boton.jsx";
import { useState } from "react";
import TarjetaProducto from "../components/TarjetaProducto.jsx";
import { Link, useSearchParams } from "react-router-dom";
import { categoriasBase, claveCategoria } from "../datos/categorias.js";
// Filtra el catálogo por nombre y por categoría. La categoría queda en la URL
// para compartir el filtro.
export default function Catalogo({
  productos,
  onAgregar,
  categorias = categoriasBase,
}) {
  const filtros = [
    ["todos", "Todo"],
    ...categorias.map((nombre) => [claveCategoria(nombre), nombre]),
  ];
  const [parametros, setParametros] = useSearchParams();
  const categoria = parametros.get("categoria") || "todos";
  const [busqueda, setBusqueda] = useState("");
  const [precioMinimo, setPrecioMinimo] = useState("");
  const [precioMaximo, setPrecioMaximo] = useState("");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [orden, setOrden] = useState("relevancia");
  const actual = filtros.some(([id]) => id === categoria) ? categoria : "todos";
  const visibles = productos
    .filter(
      (productoCatalogo) =>
        (actual === "todos" ||
          claveCategoria(productoCatalogo.categoria) === actual) &&
        productoCatalogo.nombre
          .toLocaleLowerCase("es")
          .includes(busqueda.trim().toLocaleLowerCase("es")) &&
        (!soloDisponibles || Number(productoCatalogo.stock) > 0) &&
        (precioMinimo === "" ||
          Number(productoCatalogo.precio) >= Number(precioMinimo)) &&
        (precioMaximo === "" ||
          Number(productoCatalogo.precio) <= Number(precioMaximo)),
    )
    .sort((a, b) => {
      if (orden === "precio-menor") return Number(a.precio) - Number(b.precio);
      if (orden === "precio-mayor") return Number(b.precio) - Number(a.precio);
      return 0;
    });
  return (
    <>
      <div className="encabezado mb-4">
        <h1>Encuentra tu próximo ritual.</h1>
        <p className="text-secondary">
          Cafés, métodos y accesorios. Precios en pesos chilenos.
        </p>
        <p className="mt-3">
          <Link to="/categorias">Explorar categorías</Link> ·{" "}
          <Link to="/ofertas">Ver ofertas</Link>
        </p>
      </div>
      <div className="busqueda-catalogo">
        <label htmlFor="buscar-producto">Buscar por nombre</label>
        <input
          id="buscar-producto"
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Colombia, taza, prensa…"
        />
      </div>
      {/* Con la grilla de Bootstrap los filtros se acomodan según el ancho de pantalla. */}
      <div className="row g-3 align-items-end mt-2 mb-3">
        <div className="col-6 col-md-3">
          <label htmlFor="precio-minimo">Precio desde</label>
          <input
            id="precio-minimo"
            type="number"
            min="0"
            step="1"
            value={precioMinimo}
            onChange={(evento) => setPrecioMinimo(evento.target.value)}
            placeholder="$ mínimo"
          />
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="precio-maximo">Precio hasta</label>
          <input
            id="precio-maximo"
            type="number"
            min="0"
            step="1"
            value={precioMaximo}
            onChange={(evento) => setPrecioMaximo(evento.target.value)}
            placeholder="$ máximo"
          />
        </div>
        <div className="col-12 col-md-3">
          <label htmlFor="orden-productos">Ordenar por</label>
          <select
            id="orden-productos"
            className="form-select"
            value={orden}
            onChange={(evento) => setOrden(evento.target.value)}
          >
            <option value="relevancia">Recomendados</option>
            <option value="precio-menor">Menor precio</option>
            <option value="precio-mayor">Mayor precio</option>
          </select>
        </div>
        <div className="col-12 col-md-3">
          <label className="d-flex gap-2 align-items-center">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(evento) => setSoloDisponibles(evento.target.checked)}
            />
            Solo productos disponibles
          </label>
        </div>
      </div>
      <div className="catalogo-herramientas">
        <div
          className="filtros-catalogo"
          role="group"
          aria-label="Filtrar colección"
        >
          {filtros.map(([id, label]) => (
            <Boton
              variante="control"
              type="button"
              key={id}
              aria-pressed={actual === id}
              onClick={() => {
                const siguientes = new URLSearchParams(parametros);
                if (id === "todos") {
                  siguientes.delete("categoria");
                } else {
                  siguientes.set("categoria", id);
                }
                setParametros(siguientes);
              }}
            >
              {label}
            </Boton>
          ))}
        </div>
        <p role="status" data-resultados>
          {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
        </p>
      </div>
      {!visibles.length && (
        <p className="panel">
          No encontramos productos con esos filtros. Prueba otro nombre o
          categoría.
        </p>
      )}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {visibles.map((productoCatalogo) => (
          <div className="col" key={productoCatalogo.id}>
            <TarjetaProducto
              producto={productoCatalogo}
              onAgregar={onAgregar}
            />
          </div>
        ))}
      </div>
    </>
  );
}
