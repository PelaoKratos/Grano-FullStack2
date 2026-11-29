import Boton from "./Boton.jsx";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Icono from "./Icono.jsx";
// Muestra la navegación según la sesión, el contador del carrito y el menú
// móvil.
export function Header({ path: rutaActual, sesion, cantidad, onCerrar }) {
  const navegar = useNavigate();
  const [abierto, setAbierto] = useState(false);
  useEffect(() => setAbierto(false), [rutaActual]);
  useEffect(() => {
    // Cierra el menú abierto al pulsar Escape y devuelve el foco al botón del
    // menú.
    function escape(evento) {
      if (
        evento.key === "Escape" &&
        document
          .querySelector(".menu-toggle")
          ?.getAttribute("aria-expanded") === "true"
      ) {
        setAbierto(false);
        document.querySelector(".menu-toggle")?.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <>
      <div className="franja text-center py-2">
        Café de especialidad, a tu ritmo.
      </div>
      <header className="cabecera-grano">
        <div className="container barra-grano">
          <Link className="marca" to="/" aria-label="Grano, inicio">
            grano<span className="marca-sub">CAFÉ &amp; RITUALES</span>
          </Link>
          <Boton
            variante="control"
            className="menu-toggle"
            type="button"
            aria-controls="menu-principal"
            aria-expanded={abierto}
            onClick={() => setAbierto(!abierto)}
          >
            <Icono tipo="menu" />
            <span>Menú</span>
          </Boton>
          <nav
            id="menu-principal"
            className={`nav-grano ${abierto ? "menu-abierto" : ""}`}
            aria-label="Navegación principal"
            onClick={(evento) => {
              if (evento.target.closest("a")) {
                setAbierto(false);
              }
            }}
          >
            {[
              ["/", "Inicio"],
              ["/productos", "Nuestro café"],
              ["/nosotros", "Nosotros"],
              ["/contacto", "Contacto"],
            ].map(([ruta, texto]) => (
              <Link
                key={ruta}
                className={`nav-link ${rutaActual === ruta || (ruta === "/productos" && rutaActual.startsWith("/producto/")) ? "active" : ""}`}
                to={ruta}
                aria-current={rutaActual === ruta ? "page" : undefined}
              >
                {texto}
              </Link>
            ))}
            {sesion && ["admin", "vendedor"].includes(sesion.rol) && (
              <Link
                className={`nav-link enlace-venta ${rutaActual.startsWith("/vendedor/venta") ? "active" : ""}`}
                to="/vendedor/venta"
              >
                Realizar venta
              </Link>
            )}
            {sesion ? (
              <div className="cuenta-activa">
                <Link
                  className="nombre-cuenta"
                  to={
                    sesion.rol === "admin"
                      ? "/admin"
                      : sesion.rol === "vendedor"
                        ? "/vendedor"
                        : "/cuenta"
                  }
                >
                  {sesion.rol === "admin"
                    ? "Administración"
                    : sesion.rol === "vendedor"
                      ? "Panel de vendedor"
                      : sesion.nombre}
                </Link>
                <Boton
                  variante="control"
                  className="cerrar-sesion"
                  onClick={() => {
                    if (onCerrar()) {
                      setAbierto(false);
                      navegar("/");
                    }
                  }}
                >
                  Cerrar sesión
                </Boton>
              </div>
            ) : (
              <Link className="nav-link enlace-login" to="/acceso">
                Iniciar sesión
              </Link>
            )}
          </nav>
          <Link
            className="enlace-carrito"
            to="/carrito"
            aria-label={`Ver carrito, ${cantidad} ${cantidad === 1 ? "producto" : "productos"}`}
          >
            <Icono tipo="bolsa" />
            <span>Carrito</span>
            <span className="contador-carrito">{cantidad}</span>
          </Link>
        </div>
      </header>
    </>
  );
}
// Muestra los enlaces de navegación y la información de marca del pie de
// página.
export function Footer() {
  const tienda = [
    ["/productos", "Nuestro café"],
    ["/productos?categoria=packs", "Packs de Grano"],
    ["/productos?categoria=metodos", "Métodos"],
    ["/productos?categoria=accesorios", "Accesorios"],
    ["/ofertas", "Ofertas"],
  ];
  const ayuda = [
    ["/nosotros", "Conoce Grano"],
    ["/guias", "Guías y preguntas frecuentes"],
    ["/blog", "Historias del café"],
    ["/acceso", "Tu cuenta"],
    ["/contacto", "Escríbenos"],
  ];
  return (
    <footer className="pie">
      <div className="container pie-principal">
        <div className="pie-marca">
          <Link className="marca" to="/">
            grano<span className="marca-sub">CAFÉ &amp; RITUALES</span>
          </Link>
          <p>Una buena taza empieza con una pausa.</p>
          <div className="redes-sociales" aria-label="Redes sociales">
            {["facebook", "instagram"].map((red) => (
              <button
                key={red}
                type="button"
                className="boton-red-social"
                disabled
                title={`${red === "facebook" ? "Facebook" : "Instagram"}: próximamente`}
                aria-label={`${red === "facebook" ? "Facebook" : "Instagram"}, próximamente`}
              >
                <Icono tipo={red} />
              </button>
            ))}
          </div>
        </div>
        <nav className="pie-enlaces" aria-label="Tienda">
          <h2>Tienda</h2>
          <ul>
            {tienda.map(([ruta, nombre]) => (
              <li key={ruta}>
                <Link to={ruta}>{nombre}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="pie-enlaces" aria-label="Ayuda e información">
          <h2>Conoce Grano</h2>
          <ul>
            {ayuda.map(([ruta, nombre]) => (
              <li key={ruta}>
                <Link to={ruta}>{nombre}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="pie-enlaces pie-contacto">
          <h2>Hablemos de café</h2>
          <address>
            <a href="mailto:contacto@grano.cl">contacto@grano.cl</a>
            <a href="tel:+56912345678">+56 9 1234 5678</a>
          </address>
          <p className="pie-horario">
            Lunes a viernes
            <br />
            9:00 a 18:00
          </p>
        </div>
      </div>
      <div className="container pie-final">
        <span>Grano · Café y rituales</span>
        <span>Hecho para disfrutar sin apuro.</span>
      </div>
    </footer>
  );
}
