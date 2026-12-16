export async function solicitar(ruta, token, method = "GET", datos) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (datos) headers["Content-Type"] = "application/json";
  const r = await fetch("/api/v1/" + ruta, {
    headers,
    method,
    body: JSON.stringify(datos),
  });
  if (!r.ok) {
    if (r.status === 401 && token)
      window.dispatchEvent(new Event("sesionVencida"));
    const mensajes = {
      400: "Revisa los datos ingresados.",
      401: "Correo o contraseña incorrectos.",
      403: "Tu rol no permite esta acción.",
      404: "Registro no encontrado.",
      409: "Dato duplicado, stock insuficiente o registro en uso.",
      502: "No fue posible conectar con Webpay.",
    };
    throw new Error(
      mensajes[r.status] || "El servidor no pudo completar la operación.",
    );
  }
  return r.status === 204 ? null : r.json();
}
export const iniciarSesion = (email, password) =>
  solicitar("auth/login", null, "POST", { email, password });
export const listarProductos = (token) => solicitar("productos", token);
export const listarBoletas = (token) => solicitar("boletas", token);
export const crearPago = (token, items, despacho) =>
  solicitar("pagos/iniciar", token, "POST", { items, despacho });
