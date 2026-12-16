// Carrito puro: cada función devuelve un carrito nuevo, sin modificar el anterior.
export const MAX_CANTIDAD = 99;

export function agregarAlCarrito(carrito, producto, cantidad = 1) {
  const existente = carrito.find((i) => i.codigo === producto.codigo);
  const actual = existente ? existente.cantidad : 0;
  const tope = Math.min(MAX_CANTIDAD, producto.stock);
  const nueva = Math.min(actual + cantidad, tope);
  if (existente) {
    return carrito.map((i) =>
      i.codigo === producto.codigo ? { ...i, cantidad: nueva } : i,
    );
  }
  return [
    ...carrito,
    {
      id: producto.id,
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precio,
      img: producto.img,
      stock: producto.stock,
      cantidad: nueva,
    },
  ];
}

export function cambiarCantidad(carrito, codigo, cantidad) {
  if (cantidad <= 0) return quitarDelCarrito(carrito, codigo);
  return carrito.map((i) => {
    if (i.codigo !== codigo) return i;
    return { ...i, cantidad: Math.min(cantidad, MAX_CANTIDAD, i.stock) };
  });
}

export function quitarDelCarrito(carrito, codigo) {
  return carrito.filter((i) => i.codigo !== codigo);
}

export function totalCarrito(carrito) {
  return carrito.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
}

export function unidadesCarrito(carrito) {
  return carrito.reduce((suma, i) => suma + i.cantidad, 0);
}

// Formato que espera la API en POST /pagos/iniciar
export function aItemsPago(carrito) {
  return carrito.map((i) => ({ productoId: i.id, cantidad: i.cantidad }));
}
