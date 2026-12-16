const ETIQUETAS = {
  PAGADA: "Pagada",
  PENDIENTE: "Pendiente",
  RECHAZADA: "Rechazada",
};

export function etiquetaEstado(estado) {
  return ETIQUETAS[estado] || estado;
}

// Pedidos más recientes primero
export function ordenarPedidos(boletas) {
  return [...boletas].sort((a, b) => b.id - a.id);
}

export function formatearPesos(monto) {
  return (
    "$" +
    Math.round(monto)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}
