import { crearFormularioWebpay } from "../src/lib/webpay.js";

describe("formulario de Webpay", () => {
  it("se envía por POST a la URL del banco con el token en token_ws", () => {
    const f = crearFormularioWebpay(
      "https://webpay3gint.transbank.cl/x",
      "abc123",
    );
    expect(f.method.toUpperCase()).toBe("POST");
    expect(f.action).toBe("https://webpay3gint.transbank.cl/x");
    const campo = f.querySelector('input[name="token_ws"]');
    expect(campo).not.toBeNull();
    expect(campo.value).toBe("abc123");
  });
});
