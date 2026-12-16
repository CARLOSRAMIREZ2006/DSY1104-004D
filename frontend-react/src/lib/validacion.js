// Valida los datos de despacho. Devuelve un objeto con un mensaje por campo; vacío = todo bien.
export function validarDespacho(datos) {
  const errores = {};
  if (!datos.nombre || !datos.nombre.trim())
    errores.nombre = "Ingresa tu nombre";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email || ""))
    errores.email = "Ingresa un correo válido";
  if (!/^\+?\d{8,12}$/.test((datos.telefono || "").replace(/[\s-]/g, "")))
    errores.telefono = "Ingresa un teléfono válido (8 a 12 dígitos)";
  if (!datos.direccion || !datos.direccion.trim())
    errores.direccion = "Ingresa la dirección de entrega";
  if (!datos.comuna || !datos.comuna.trim())
    errores.comuna = "Ingresa la comuna";
  return errores;
}
