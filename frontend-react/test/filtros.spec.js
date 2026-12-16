import { filtrarProductos, prepararProductos } from "../src/lib/filtros.js";
import { slugMenu } from "../src/lib/categorias.js";

const lista = [
  {
    codigo: "TT-001",
    nombre: "Camiseta Butterfly Negro",
    category: "accesorios-cintas",
  },
  {
    codigo: "TT-016",
    nombre: "Madera Yasaka Viscaria",
    category: "maderos-yasaka",
  },
  { codigo: "TT-042", nombre: "Goma Joola Rakza 7", category: "gomas-joola" },
];

describe("filtrarProductos", () => {
  it("sin categoría ni texto devuelve todo", () => {
    expect(filtrarProductos(lista, null, "").length).toBe(3);
  });
  it("filtra por categoría", () => {
    const r = filtrarProductos(lista, "maderos-yasaka", "");
    expect(r.map((p) => p.codigo)).toEqual(["TT-016"]);
  });
  it("busca por nombre sin distinguir mayúsculas", () => {
    expect(filtrarProductos(lista, null, "GOMA").map((p) => p.codigo)).toEqual([
      "TT-042",
    ]);
  });
  it("busca por código", () => {
    expect(
      filtrarProductos(lista, null, "tt-001").map((p) => p.codigo),
    ).toEqual(["TT-001"]);
  });
  it("categoría y texto se combinan", () => {
    expect(filtrarProductos(lista, "maderos-yasaka", "goma")).toEqual([]);
  });
});

describe("prepararProductos", () => {
  it("asigna la categoría y deja la foto pendiente si no hay imagen", () => {
    const api = [
      {
        id: 1,
        codigo: "TT-016",
        nombre: "Madera",
        precio: 89400,
        stock: 48,
        imagen: null,
        descripcion:
          "Categoría: Maderas | Subcategoría: Ofensiva | Marca: Yasaka.",
      },
    ];
    const [p] = prepararProductos(api, slugMenu);
    expect(p.category).toBe("maderos-yasaka");
    expect(p.img).toBe("img/productos/sin-foto.svg");
  });
});
