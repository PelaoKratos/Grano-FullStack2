import { crearClienteApi } from "./clienteApi.js";
const cliente = () => crearClienteApi(import.meta.env.VITE_API_URL || "/api");
// Recibimos solo los datos necesarios para completar la venta.
export const buscarClienteVenta = (consulta) =>
  cliente()(`/v1/usuarios/buscar?consulta=${encodeURIComponent(consulta)}`);
// Consultamos el historial guardado en la base de datos.
export const listarMovimientos = () => cliente()("/v1/productos/movimientos");
