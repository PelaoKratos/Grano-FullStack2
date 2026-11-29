import { Link } from "react-router-dom";
// Recetas iniciales para que cada persona ajuste el café a su gusto.
export default function Guias() {
  return (
    <section>
      <h1>Tu ritual, paso a paso</h1>
      <p>
        Estas proporciones son un punto de partida. Ajusta el molido, el tiempo
        y la cantidad de agua según tu café y tu gusto.
      </p>
      {/* Bootstrap reparte las recetas en columnas y las apila en el celular. */}
      <div className="row g-4 my-3">
        {[
          [
            "Prensa francesa",
            "Usa 15 g de café de molienda gruesa por 250 ml de agua caliente. Mezcla, espera unos 4 minutos y baja el émbolo lentamente. Sirve para detener la extracción.",
          ],
          [
            "Filtro o dripper",
            "Comienza con 15 g de café de molienda media por 250 ml de agua. Humedece el filtro, agrega el café y vierte el agua poco a poco; busca una extracción de unos 3 minutos.",
          ],
          [
            "Cafetera italiana",
            "Llena la base con agua hasta debajo de la válvula. Coloca café de molienda media fina en el filtro sin prensar. Calienta a fuego suave y retira al terminar la salida de café.",
          ],
        ].map(([nombre, texto]) => (
          <article className="col-md-4" key={nombre}>
            <div className="panel h-100">
              <h2 className="h4">{nombre}</h2>
              <p>{texto}</p>
            </div>
          </article>
        ))}
      </div>
      <h2>Preguntas frecuentes</h2>
      <details>
        <summary>¿Qué hago si el café queda muy fuerte?</summary>
        <p>
          Prueba un poco menos de café o agrega agua después de preparar. Cambia
          una variable a la vez.
        </p>
      </details>
      <details>
        <summary>¿Los packs descuentan unidades de otros productos?</summary>
        <p>
          Los packs se venden como sets ya preparados y tienen stock propio. Su
          contenido aparece en el detalle.
        </p>
      </details>
      <details>
        <summary>¿Cómo reviso mi compra?</summary>
        <p>
          Entra en tu cuenta y abre el historial de pedidos para consultar el
          estado y el comprobante.
        </p>
      </details>
      <Link className="btn btn-outline-success mt-4" to="/productos">
        Explorar productos
      </Link>
    </section>
  );
}
