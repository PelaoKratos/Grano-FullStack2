import { act } from "react";
import { crearVista } from "../ayudas/renderizar.jsx";
import Catalogo from "../../src/pages/Catalogo.jsx";
import DetalleProducto from "../../src/components/DetalleProducto.jsx";
import { Footer } from "../../src/components/Layout.jsx";
import VentaPresencial from "../../src/components/vendedor/VentaPresencial.jsx";
import { operar } from "../../src/datos/operaciones.js";
import { cargaPagina } from "../../src/datos/cargaPaginas.js";

const producto = {
  id: "brasil",
  nombre: "Brasil",
  categoria: "Café en grano",
  precio: 10000,
  stock: 4,
  admiteMolienda: true,
  imagen: "/catalogo/brasil.png",
  galeria: ["/catalogo/brasil-detalle.png"],
};
describe("Catálogo y funciones nuevas", () => {
  const vista = crearVista();
  it("combina precio, categoría y disponibilidad sin alterar el catálogo", async () => {
    const lista = [
      producto,
      { ...producto, id: "caro", nombre: "Caro", precio: 20000 },
      { ...producto, id: "agotado", nombre: "Agotado", stock: 0 },
    ];
    await vista.mostrar(<Catalogo productos={lista} onAgregar={() => {}} />);
    await vista.escribir("#precio-maximo", "12000");
    await vista.clic(vista.contenedor.querySelector('[type="checkbox"]'));
    expect(vista.contenedor.querySelectorAll("article").length).toBe(1);
    expect(lista).toHaveSize(3);
  });
  it("cambia la foto y agrega el café con el formato elegido", async () => {
    const agregar = jasmine.createSpy("agregar");
    await vista.mostrar(
      <DetalleProducto producto={producto} onAgregar={agregar} />,
    );
    await vista.clic(
      vista.contenedor.querySelectorAll(".galeria-miniaturas button")[1],
    );
    expect(
      vista.contenedor
        .querySelector(".producto-detalle img")
        .getAttribute("src"),
    ).toBe(producto.galeria[0]);
    await vista.escribir("#formato-producto", "Molido");
    await vista.clic(
      vista.contenedor.querySelector('[aria-label="Añadir Brasil al carrito"]'),
    );
    expect(agregar).toHaveBeenCalledWith(
      jasmine.objectContaining({ id: "brasil", formato: "Molido" }),
    );
  });
  it("conserva el formato y valida sus opciones al modificar el carrito", () => {
    const estado = {
      usuarios: [],
      productos: [producto],
      carrito: [{ ...producto, cantidad: 1, formato: "Grano" }],
    };
    const resultado = operar(estado, {
      tipo: "FORMATO",
      id: "brasil",
      formato: "Molido",
    });
    expect(resultado.estado.carrito[0].formato).toBe("Molido");
    expect(estado.carrito[0].formato).toBe("Grano");
    expect(
      operar(estado, { tipo: "FORMATO", id: "brasil", formato: "Otro" })
        .resultado,
    ).toBeFalse();
  });
  it("separa tienda, ayuda y contacto en el footer con enlaces válidos", async () => {
    await vista.mostrar(<Footer />);
    expect(
      vista.contenedor.querySelector('[aria-label="Tienda"]'),
    ).not.toBeNull();
    expect(vista.contenedor.querySelector('[href="/guias"]')).not.toBeNull();
    expect(
      vista.contenedor.querySelector('[href="mailto:contacto@grano.cl"]'),
    ).not.toBeNull();
    expect(
      vista.contenedor.querySelectorAll(".boton-red-social:disabled").length,
    ).toBe(2);
  });
  it("la venta empieza con cantidad vacía y envía el formato y la cantidad", async () => {
    const vender = jasmine
      .createSpy("vender")
      .and.resolveTo({ id: "GR-1", total: 10000 });
    await vista.mostrar(
      <VentaPresencial productos={[producto]} onRealizarVenta={vender} />,
    );
    expect(vista.contenedor.querySelector('[type="number"]').value).toBe("");
    await vista.escribir("#venta-nombre", "Cliente");
    await vista.escribir("#venta-correo", "cliente@example.test");
    await vista.escribir("#venta-telefono", "912345678");
    await vista.escribir("#venta-cantidad-brasil", "1");
    await vista.escribir("#venta-formato-brasil", "Molido");
    await act(async () =>
      vista.contenedor
        .querySelectorAll("form")[1]
        .dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        ),
    );
    expect(vender).toHaveBeenCalledWith(
      jasmine.objectContaining({
        productos: [{ id: "brasil", cantidad: 1, formato: "Molido" }],
      }),
    );
  });
  it("las subpáginas privadas esperan la comprobación de sesión", () => {
    const tienda = {
      usarApi: true,
      sesionVerificada: false,
      cargandoSesion: true,
    };
    expect(cargaPagina(tienda, "/vendedor/venta")).toBe("cargando");
    expect(cargaPagina(tienda, "/vendedor/pedidos")).toBe("cargando");
  });
});
