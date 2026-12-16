import {
  agregarAlCarrito,
  cambiarCantidad,
  quitarDelCarrito,
  totalCarrito,
  unidadesCarrito,
  aItemsPago,
} from "../src/lib/carrito.js";

const camiseta = {
  id: 1,
  codigo: "TT-001",
  nombre: "Camiseta",
  precio: 31500,
  stock: 5,
  img: "img/productos/TT-001.jpg",
};
const pelota = {
  id: 2,
  codigo: "TT-023",
  nombre: "Pelotas",
  precio: 8700,
  stock: 200,
  img: "img/productos/TT-023.jpg",
};

describe("carrito", () => {
  it("agrega un producto nuevo con cantidad 1", () => {
    const c = agregarAlCarrito([], camiseta);
    expect(c.length).toBe(1);
    expect(c[0].cantidad).toBe(1);
  });
  it("suma cantidad si el producto ya está", () => {
    let c = agregarAlCarrito([], camiseta);
    c = agregarAlCarrito(c, camiseta);
    expect(c[0].cantidad).toBe(2);
  });
  it("no supera el stock disponible", () => {
    const c = agregarAlCarrito([], { ...camiseta, stock: 2 }, 10);
    expect(c[0].cantidad).toBe(2);
  });
  it("no supera 99 unidades aunque haya más stock", () => {
    const c = agregarAlCarrito([], { ...pelota, stock: 500 }, 150);
    expect(c[0].cantidad).toBe(99);
  });
  it("no modifica el carrito anterior", () => {
    const antes = agregarAlCarrito([], camiseta);
    agregarAlCarrito(antes, pelota);
    expect(antes.length).toBe(1);
  });
  it("cambiar cantidad a 0 quita el producto", () => {
    const c = cambiarCantidad(agregarAlCarrito([], camiseta), "TT-001", 0);
    expect(c.length).toBe(0);
  });
  it("quitar elimina solo el producto indicado", () => {
    let c = agregarAlCarrito([], camiseta);
    c = agregarAlCarrito(c, pelota);
    expect(quitarDelCarrito(c, "TT-001").map((i) => i.codigo)).toEqual([
      "TT-023",
    ]);
  });
  it("calcula el total y las unidades", () => {
    let c = agregarAlCarrito([], camiseta, 2);
    c = agregarAlCarrito(c, pelota, 3);
    expect(totalCarrito(c)).toBe(31500 * 2 + 8700 * 3);
    expect(unidadesCarrito(c)).toBe(5);
  });
  it("arma los items para la API con productoId y cantidad", () => {
    const c = agregarAlCarrito([], camiseta, 2);
    expect(aItemsPago(c)).toEqual([{ productoId: 1, cantidad: 2 }]);
  });
});
