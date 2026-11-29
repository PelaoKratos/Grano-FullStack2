// Formatea el importe con separadores chilenos y el indicador de moneda CLP.
export function precioCLP(valor) {
  return `$${Number(valor).toLocaleString("es-CL")} CLP`;
}

// Muestra un código corto sin cambiar la ID completa que usan las rutas.
export function codigoPedido(id) {
  const original = String(id || "");
  const compacto = original.replace(/^GR-/i, "").replace(/-/g, "");
  return /^[0-9a-f]{14,}$/i.test(compacto)
    ? `GR-${compacto.slice(0, 14).toUpperCase()}`
    : original;
}
