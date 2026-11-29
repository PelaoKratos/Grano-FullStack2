// Las fechas del servidor llegan como día-mes-año y hora.
export function fechaPedido(fecha = "") {
  const partes = String(fecha).match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (!partes) return "";
  return `${partes[3]}-${partes[2].padStart(2, "0")}-${partes[1].padStart(2, "0")}`;
}
