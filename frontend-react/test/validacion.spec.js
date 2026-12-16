import { validarDespacho } from "../src/lib/validacion.js";

const bueno = {
  nombre: "Carlos",
  email: "carl@duoc.cl",
  telefono: "+56 9 1234 5678",
  direccion: "Av. Siempre Viva 742",
  comuna: "Lampa",
};

describe("validarDespacho", () => {
  it("acepta datos completos y correctos", () => {
    expect(validarDespacho(bueno)).toEqual({});
  });
  it("pide nombre, dirección y comuna", () => {
    const e = validarDespacho({
      ...bueno,
      nombre: "  ",
      direccion: "",
      comuna: "",
    });
    expect(e.nombre).toBeDefined();
    expect(e.direccion).toBeDefined();
    expect(e.comuna).toBeDefined();
  });
  it("rechaza un correo sin formato", () => {
    expect(
      validarDespacho({ ...bueno, email: "carl@duoc" }).email,
    ).toBeDefined();
  });
  it("rechaza un teléfono muy corto", () => {
    expect(
      validarDespacho({ ...bueno, telefono: "123" }).telefono,
    ).toBeDefined();
  });
});
