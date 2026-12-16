// jsdom no incluye MessageChannel, necesario para act asíncrono de React.
if (!globalThis.MessageChannel)
  globalThis.MessageChannel = class {
    constructor() {
      this.port1 = {};
      this.port2 = {
        postMessage: (data) =>
          setTimeout(() => this.port1.onmessage({ data }), 0),
      };
    }
  };
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "../src/App.jsx";
import { solicitar, crearPago } from "../src/lib/api.js";
describe("Flujos de la tienda", () => {
  let div, root, original, peticiones;
  const producto = {
    id: 1,
    codigo: "TEST",
    nombre: "Madero",
    descripcion: "Madera de prueba",
    precio: 2000,
    stock: 4,
  };
  const buscar = (s) => div.querySelector(s);
  const boton = (t) =>
    [...div.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
  const click = async (b) =>
    act(async () => {
      b.click();
    });
  const campo = async (el, v) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  const ver = async (rol = "CLIENTE") => {
    if (rol)
      sessionStorage.setItem(
        "prospin_sesion",
        JSON.stringify({
          token: "prueba",
          rol,
          email: "test@example.org",
          vence: Date.now() + 3600000,
        }),
      );
    await act(async () => {
      root.render(createElement(App));
    });
  };
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    div = document.createElement("div");
    document.body.appendChild(div);
    root = createRoot(div);
    original = window.fetch;
    peticiones = [];
    window.fetch = async (url, opts) => {
      peticiones.push([url, opts]);
      const datos = url.endsWith("/login")
        ? { token: "prueba", rol: "CLIENTE", expiraEnSegundos: 3600 }
        : url.endsWith("/boletas")
          ? [
              {
                id: 5,
                estado: "PAGADA",
                fecha: "2026-12-16",
                total: 2000,
                detalles: [{ id: 1, producto, cantidad: 1, subtotal: 2000 }],
              },
            ]
          : [producto];
      return {
        ok: true,
        status: opts.method === "DELETE" ? 204 : 200,
        json: async () => datos,
      };
    };
  });
  afterEach(() => {
    act(() => root.unmount());
    div.remove();
    window.fetch = original;
    sessionStorage.clear();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });
  it("inicia sesión y la elimina al salir", async () => {
    await ver(null);
    await click(boton("Iniciar sesión"));
    await campo(buscar("#email"), "test@example.org");
    await campo(buscar("#password"), "ClaveDemo1");
    await click(boton("Entrar"));
    expect(buscar("article")).toBeTruthy();
    await click(boton("Salir"));
    expect(sessionStorage.getItem("prospin_sesion")).toBeNull();
  });
  it("crea cuenta y después solicita token", async () => {
    await ver(null);
    await click(boton("Iniciar sesión"));
    await click(boton("Crear cuenta"));
    await campo(buscar("[autocomplete=name]"), "Prueba");
    await campo(buscar("#email"), "test@example.org");
    await campo(buscar("#password"), "ClaveDemo1");
    await click(boton("Registrarme"));
    expect(peticiones[0][0]).toContain("registro");
    expect(peticiones[1][0]).toContain("login");
  });
  it("el vendedor consulta sin comprar ni administrar", async () => {
    await ver("VENDEDOR");
    expect(buscar("article")).toBeTruthy();
    expect(buscar(".btn-add-cart")).toBeNull();
    expect(boton("Administración")).toBeUndefined();
  });
  it("busca y muestra el detalle", async () => {
    await ver();
    await campo(buscar("main input"), "zzzz");
    expect(buscar("article")).toBeNull();
    await campo(buscar("main input"), "TEST");
    await click(buscar(".btn-view-detail"));
    expect(buscar("dialog").textContent).toContain("Madera de prueba");
    await click(boton("Cerrar"));
    expect(buscar("dialog")).toBeNull();
  });
  it("marca y desmarca un favorito", async () => {
    await ver();
    const btn = buscar(".btn-fav");
    await click(btn);
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    await click(btn);
    expect(btn.getAttribute("aria-pressed")).toBe("false");
  });
  it("modifica el total y quita el producto", async () => {
    await ver();
    await click(buscar(".btn-add-cart"));
    await click(buscar("[aria-label=Carrito]"));
    await campo(buscar("[type=number]"), "2");
    expect(div.textContent).toContain("$4.000");
    await click(boton("Quitar"));
    await click(boton("Volver a la tienda"));
    expect(buscar("article")).toBeTruthy();
  });
  it("despliega líneas de pedido y estado", async () => {
    await ver();
    await click(boton("Pedidos"));
    expect(div.textContent).toContain("Pagada");
    expect(div.textContent).toContain("Madero");
  });
  it("permite editar y eliminar productos al administrador", async () => {
    spyOn(window, "scrollTo");
    spyOn(window, "confirm").and.returnValue(true);
    await ver("ADMIN");
    await click(boton("Administración"));
    await click(boton("Editar"));
    await campo(buscar("form input"), "NUEVO");
    await click(boton("Guardar"));
    expect(
      peticiones.some(
        ([, o]) => o.method === "PUT" && JSON.parse(o.body).codigo === "NUEVO",
      ),
    ).toBeTrue();
    await click(boton("Eliminar"));
    expect(peticiones.some(([, o]) => o.method === "DELETE")).toBeTrue();
  });
  it("crea una categoría y cambia al formulario de usuarios", async () => {
    await ver("ADMIN");
    await click(boton("Administración"));
    await click(boton("categorias"));
    await campo(buscar("form input"), "Nueva");
    await click(boton("Crear"));
    expect(
      peticiones.some(
        ([u, o]) => u.endsWith("/categorias") && o.method === "POST",
      ),
    ).toBeTrue();
    await click(boton("usuarios"));
    expect(buscar("[type=password]")).toBeTruthy();
  });
  it("envía los datos de despacho junto con las líneas", async () => {
    await crearPago("abc", [{ cantidad: 2, productoId: 1 }], {
      comuna: "Santiago",
    });
    expect(JSON.parse(peticiones[0][1].body).despacho.comuna).toBe("Santiago");
    expect(peticiones[0][1].headers.Authorization).toBe("Bearer abc");
  });
  it("abre la portada con la mesa y dos acciones", async () => {
    await ver(null);
    expect(buscar("#welcomeTable")).toBeTruthy();
    expect(div.querySelectorAll("button").length).toBe(2);
    expect(buscar("#email")).toBeNull();
    await click(boton("Nosotros"));
    expect(buscar("dialog").textContent).toContain("Santiago");
    await click(buscar(".btn-close"));
    expect(buscar("dialog")).toBeNull();
  });
  it("despliega solo una categoría y permite cerrarla", async () => {
    await ver();
    expect(boton("Tienda")).toBeUndefined();
    expect(boton("Butterfly")).toBeUndefined();
    await click(buscar(".category-header"));
    expect(boton("Butterfly")).toBeTruthy();
    await click(boton("Gomas"));
    expect(boton("Butterfly")).toBeUndefined();
    expect(boton("Tibhar")).toBeTruthy();
    await click(boton("Gomas"));
    expect(boton("Tibhar")).toBeUndefined();
  });
  it("una sesión inválida vuelve a la portada", async () => {
    await ver();
    window.fetch = async () => ({ ok: false, status: 401 });
    await act(async () => {
      await expectAsync(solicitar("boletas", "invalido")).toBeRejected();
    });
    expect(buscar("#welcomeTable")).toBeTruthy();
  });
});
