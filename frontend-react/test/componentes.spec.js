import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Login, Menu, Carrito } from "../src/App.jsx";
describe("Componentes React", () => {
  let root, div;
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    div = document.createElement("div");
    document.body.appendChild(div);
    root = createRoot(div);
  });
  afterEach(() => {
    act(() => root.unmount());
    div.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });
  const ver = (componente, props = {}) =>
    act(() => {
      root.render(createElement(componente, props));
    });
  const pulsar = (selector) =>
    act(() => {
      div.querySelector(selector).click();
    });
  it("muestra el acceso sin mensajes de error", () => {
    ver(Login);
    expect(div.querySelector(".alert")).toBeNull();
    expect(div.querySelector("h1").textContent).toBe("Iniciar sesión");
  });
  it("alternar registro cambia el estado y muestra el nombre", () => {
    ver(Login);
    pulsar(".btn-link");
    expect(div.querySelectorAll("input").length).toBe(3);
    pulsar(".btn-link");
    expect(div.querySelectorAll("input").length).toBe(2);
  });
  it("bloquea el formulario vacío y muestra el error junto al acceso", () => {
    ver(Login);
    pulsar("[type=submit]");
    expect(div.querySelector(".alert").textContent).toContain("correo");
  });
  it("aplica la selección recibida por props", () => {
    ver(Menu, { slug: "maderos-dhs" });
    expect(div.querySelector(".active").textContent).toBe("DHS");
  });
  it("al pulsar todo comunica el filtro al padre", () => {
    const fn = jasmine.createSpy();
    ver(Menu, { slug: "maderos-dhs", setSlug: fn });
    pulsar("button");
    expect(fn).toHaveBeenCalledWith(null);
  });
  it("un carrito vacío permite volver y oculta el pago", () => {
    const fn = jasmine.createSpy();
    ver(Carrito, { carrito: [], onVolver: fn });
    expect(div.querySelector("form")).toBeNull();
    pulsar("button");
    expect(fn).toHaveBeenCalled();
  });
  it("el despacho vacío muestra cinco errores y evita la red", () => {
    ver(Carrito, {
      carrito: [
        { codigo: "a", nombre: "Mesa", precio: 5000, cantidad: 1, stock: 2 },
      ],
    });
    pulsar("[type=submit]");
    expect(div.querySelectorAll(".invalid-feedback").length).toBe(5);
  });
});
