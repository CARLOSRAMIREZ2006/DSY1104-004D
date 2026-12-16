import { foto } from "./fotos.js";
// Filtra productos por categoría (slug del menú, null = todos) y por texto de búsqueda.
export function filtrarProductos(productos, slug, texto = "") {
  const t = texto.trim().toLowerCase();
  return productos.filter((p) => {
    const enCategoria =
      slug === null || slug === undefined || p.category === slug;
    const enTexto =
      !t ||
      p.nombre.toLowerCase().includes(t) ||
      p.codigo.toLowerCase().includes(t);
    return enCategoria && enTexto;
  });
}

// Lista de productos tal como la entrega la API, con la categoría ya asignada.
export function prepararProductos(apiProductos, slugMenu) {
  return apiProductos.map((a) => ({
    id: a.id,
    codigo: a.codigo,
    nombre: a.nombre,
    precio: a.precio,
    stock: a.stock,
    descripcion: a.descripcion,
    img: foto(a.imagen),
    category: slugMenu(a.descripcion),
  }));
}
