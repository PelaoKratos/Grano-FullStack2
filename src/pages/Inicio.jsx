import MasVendidos from "../components/MasVendidos.jsx";
import Boton from "../components/Boton.jsx";
import BotonAgregar from "../components/BotonAgregar.jsx";
import { Link } from "react-router-dom";
import { useState } from "react";
import Icono from "../components/Icono.jsx";
import TarjetaProducto from "../components/TarjetaProducto.jsx";
import fotografia from "../assets/ritual-grano.png";
import { claveCategoria } from "../datos/categorias.js";
// Muestra la portada y permite elegir un café del catálogo para añadirlo.
export default function Inicio({
  productos,
  sesion,
  onAgregar,
  categoriaCafe = "Café en grano",
  categoriaMetodos = "Métodos",
}) {
  const [sabor, setSabor] = useState("colombia");
  const cafes = productos.filter(
    (productoCatalogo) => productoCatalogo.categoria === categoriaCafe,
  );
  const cafe =
    cafes.find((productoCatalogo) => productoCatalogo.id === sabor) || cafes[0];
  return (
    <>
      <section className="container portada" aria-labelledby="titulo-portada">
        <div className="portada-intro">
          <h1 id="titulo-portada">
            Tu día empieza
            <br />
            con un <em>buen café.</em>
          </h1>
          <div className="portada-invitacion">
            <p>
              Cafés de origen y pequeños detalles para disfrutar sin apuro.
              Encuentra tu próxima taza favorita.
            </p>
            <Link className="enlace-flecha" to="/productos">
              Conoce nuestro café <Icono />
            </Link>
            {sesion && ["admin", "vendedor"].includes(sesion.rol) && (
              <Link className="btn btn-success mt-3" to="/vendedor/venta">
                Realizar venta presencial
              </Link>
            )}
          </div>
        </div>
        <div className="mesa-cafe">
          <img
            className="foto-ritual"
            src={fotografia}
            alt="Una taza de café humeante y una bolsa Grano sobre una mesa de madera, junto a un paño verde"
            width="1536"
            height="1024"
            fetchPriority="high"
          />
          <div className="mostrador">
            {cafe ? (
              <>
                <div
                  className="sabores"
                  role="group"
                  aria-label="Elige un perfil de sabor"
                >
                  {cafes.slice(0, 3).map((producto) => (
                    <Boton
                      variante="control"
                      key={producto.id}
                      type="button"
                      aria-pressed={cafe.id === producto.id}
                      onClick={() => setSabor(producto.id)}
                    >
                      {{
                        colombia: "Cacao",
                        etiopia: "Flores",
                        blend: "Chocolate",
                      }[producto.id] || producto.nombre}
                    </Boton>
                  ))}
                </div>
                <div
                  className="mostrador-producto"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <h2>{cafe.nombre}</h2>
                  <p>{cafe.notas}</p>
                  <div className="mostrador-compra">
                    <span className="precio">
                      ${cafe.precio.toLocaleString("es-CL")} <small>CLP</small>
                    </span>
                    <BotonAgregar
                      producto={cafe}
                      onAgregar={onAgregar}
                      conIcono
                    />
                  </div>
                </div>
                <Link className="mostrador-detalle" to={`/producto/${cafe.id}`}>
                  Conocer este café <Icono />
                </Link>
              </>
            ) : (
              <>
                <h2>Estamos preparando nuestra próxima selección.</h2>
                <Link to="/productos">Explorar la colección</Link>
              </>
            )}
          </div>
          <span className="nota-mesa">Un café. Un momento para ti.</span>
        </div>
        <div className="firma-portada">
          <span>Café en grano</span>
          <span>Tueste cuidado</span>
          <span>A tu ritmo</span>
        </div>
      </section>
      <section
        className="container seleccion-grano"
        aria-labelledby="titulo-seleccion"
      >
        <div className="titulo-seccion">
          <div>
            <h2 id="titulo-seleccion">
              Cada origen,
              <br />
              una forma de disfrutar.
            </h2>
            <p>De lo dulce a lo floral. ¿Por cuál empiezas?</p>
          </div>
          <Link className="enlace-flecha" to="/productos">
            Ver la colección <Icono />
          </Link>
        </div>
        <div className="seleccion-productos">
          {cafes.slice(0, 3).map((productoCatalogo) => (
            <TarjetaProducto
              key={productoCatalogo.id}
              producto={productoCatalogo}
              onAgregar={onAgregar}
              portada
            />
          ))}
        </div>
      </section>
      <section className="ritual-seccion" aria-labelledby="titulo-ritual">
        <div className="container ritual-contenido">
          <div className="ritual-texto">
            <h2 id="titulo-ritual">
              El mejor ritual
              <br />
              es el tuyo.
            </h2>
            <p>
              Una pausa, una taza. Encuentra los métodos y accesorios para
              preparar tu café como más te gusta.
            </p>
            <Link
              className="btn btn-crema"
              to={`/productos?categoria=${claveCategoria(categoriaMetodos)}`}
            >
              Encuentra tu método <Icono />
            </Link>
          </div>
          <div className="metodos-enlaces">
            {productos
              .filter(
                (productoCatalogo) =>
                  productoCatalogo.categoria === categoriaMetodos,
              )
              .slice(0, 2)
              .map((productoCatalogo) => (
                <Link
                  key={productoCatalogo.id}
                  to={`/producto/${productoCatalogo.id}`}
                >
                  <img
                    src={productoCatalogo.imagen}
                    alt=""
                    width="1200"
                    height="1200"
                    loading="lazy"
                    decoding="async"
                  />
                  <span>
                    {productoCatalogo.nombre} <Icono />
                  </span>
                </Link>
              ))}
          </div>
        </div>
      </section>
      <section className="container pausa-grano">
        <p>
          En Grano reunimos cafés de distintos orígenes y accesorios sencillos
          para quienes disfrutan preparar una taza en casa.
        </p>
        <Link className="enlace-flecha" to="/nosotros">
          Hay una historia detrás de cada taza <Icono />
        </Link>
      </section>
      {productos.some((producto) => producto.destacado) && (
        <section className="container my-4">
          <h2>Favoritos de Grano</h2>
          <p>
            Una selección de cafés y packs para descubrir tu próximo ritual.
          </p>
          <div className="row row-cols-1 row-cols-md-3 g-4">
            {productos
              .filter((producto) => producto.destacado)
              .slice(0, 3)
              .map((producto) => (
                <div className="col" key={producto.id}>
                  <TarjetaProducto producto={producto} onAgregar={onAgregar} />
                </div>
              ))}
          </div>
        </section>
      )}
      <MasVendidos productos={productos} onAgregar={onAgregar} />
    </>
  );
}
