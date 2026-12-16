import { slugMenu } from "../src/lib/categorias.js";

describe("slugMenu: categoría del menú según el catálogo", () => {
  it("asigna maderas por marca", () => {
    expect(
      slugMenu("Categoría: Maderas | Subcategoría: All-Round | Marca: Donic."),
    ).toBe("maderos-donic");
  });
  it("no pone en el menú una marca de madera sin productos", () => {
    expect(
      slugMenu(
        "Categoría: Maderas | Subcategoría: Defensiva | Marca: Nittaku.",
      ),
    ).toBeNull();
  });
  it('asigna gomas de marcas que no están en el menú a "otros"', () => {
    expect(
      slugMenu("Categoría: Gomas | Subcategoría: Negra | Marca: Nittaku."),
    ).toBe("gomas-otros");
  });
  it("separa las mesas por subcategoría", () => {
    expect(
      slugMenu("Categoría: Mesas | Subcategoría: Competición | Marca: Tibhar."),
    ).toBe("mesas-competicion");
    expect(
      slugMenu("Categoría: Mesas | Subcategoría: Interior | Marca: Joola."),
    ).toBe("mesas-entrenamiento");
    expect(
      slugMenu("Categoría: Mesas | Subcategoría: Exterior | Marca: Butterfly."),
    ).toBe("mesas-exterior");
  });
  it("asigna accesorios y pelotas", () => {
    expect(
      slugMenu(
        "Categoría: Pelotas | Subcategoría: Entrenamiento | Marca: Stiga.",
      ),
    ).toBe("accesorios-pelotas");
    expect(
      slugMenu(
        "Categoría: Accesorios | Subcategoría: Pegamentos | Marca: Xiom.",
      ),
    ).toBe("pegamentos-agua");
  });
  it("devuelve null si el texto no tiene el formato del catálogo", () => {
    expect(slugMenu("texto cualquiera")).toBeNull();
    expect(slugMenu(undefined)).toBeNull();
  });
});
