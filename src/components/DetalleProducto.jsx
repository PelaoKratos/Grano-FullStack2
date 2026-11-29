import { useState } from "react";
import BotonAgregar from "./BotonAgregar.jsx";
import { Link } from "react-router-dom";
// Muestra la ficha del producto y permite agregarlo al carrito según su
// disponibilidad.
export default function DetalleProducto({ producto, onAgregar }) {
  const [foto, setFoto] = useState(0);
  const [formato, setFormato] = useState("Grano");
  const fotos = [
    ...new Set([producto.imagen, ...(producto.galeria || [])].filter(Boolean)),
  ];
  return (
    <>
      <nav aria-label="Ruta de navegación" className="mb-4">
        <Link to="/">Inicio</Link> / <Link to="/productos">Colección</Link> /{" "}
        <span aria-current="page">{producto.nombre}</span>
      </nav>
      <section className="producto-detalle">
        <div>
          <img
            className="img-fluid rounded-4"
            src={fotos[foto] || fotos[0]}
            alt={producto.nombre}
            width="1200"
            height="1200"
            decoding="async"
          />
          {/* Las miniaturas cambian la foto grande sin salir del detalle. */}
          {fotos.length > 1 && (
            <div
              className="galeria-miniaturas"
              aria-label="Fotografías del producto"
            >
              {fotos.map((imagen, indice) => (
                <button
                  key={imagen}
                  type="button"
                  aria-label={`Ver fotografía ${indice + 1} de ${producto.nombre}`}
                  aria-pressed={foto === indice}
                  onClick={() => setFoto(indice)}
                >
                  <img src={imagen} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1>{producto.nombre}</h1>
          <p className="lead mt-4">{producto.notas || producto.descripcion}</p>
          <p>{producto.detalle}</p>
          <p className="precio my-4">
            ${producto.precio.toLocaleString("es-CL")} CLP
          </p>
          <p className="stock-producto">
            {producto.stock
              ? `${producto.stock} ${producto.stock === 1 ? "unidad disponible" : "unidades disponibles"}`
              : "Producto agotado"}
          </p>
          {producto.admiteMolienda && (
            <div className="mb-3">
              <label htmlFor="formato-producto">¿Cómo prefieres tu café?</label>
              <select
                id="formato-producto"
                value={formato}
                onChange={(evento) => setFormato(evento.target.value)}
              >
                <option>Grano</option>
                <option>Molido</option>
              </select>
              <p className="ayuda-formulario">
                Grano para moler en casa; molido para filtro o prensa. Puedes
                cambiarlo en el carrito para todas las unidades de este
                producto.
              </p>
            </div>
          )}
          <div className="d-flex flex-wrap gap-2">
            <BotonAgregar
              producto={{
                ...producto,
                formato: producto.admiteMolienda ? formato : undefined,
              }}
              onAgregar={onAgregar}
              texto="Añadir al carrito"
            />
            <Link className="btn btn-outline-success" to="/productos">
              Volver a la colección
            </Link>
          </div>
        </div>
      </section>
      <section className="panel-formulario mt-4">
        <h2>Antes de preparar tu café</h2>
        <details>
          <summary>¿Grano o molido?</summary>
          <p>
            Elige grano si tienes molino. El molido es práctico para preparar
            directamente; ajusta la receta según tu cafetera.
          </p>
        </details>
        <details>
          <summary>¿Cómo conservarlo?</summary>
          <p>
            Mantén el envase bien cerrado en un lugar fresco y seco, lejos de la
            luz y de olores fuertes.
          </p>
        </details>
        <details>
          <summary>¿Qué incluye un pack?</summary>
          <p>
            Cada pack incluye únicamente los productos indicados en su
            descripción y tiene sus propias unidades disponibles.
          </p>
        </details>
        <Link to="/guias">Ver guías de preparación y preguntas frecuentes</Link>
      </section>
    </>
  );
}
