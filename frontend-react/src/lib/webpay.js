// Webpay exige enviar el token por POST en el campo token_ws. Se crea un formulario y se envía.
export function crearFormularioWebpay(url, token, doc = document) {
  const f = doc.createElement("form");
  f.method = "POST";
  f.action = url;
  const campo = doc.createElement("input");
  campo.type = "hidden";
  campo.name = "token_ws";
  campo.value = token;
  f.appendChild(campo);
  return f;
}

export function irAWebpay(url, token) {
  const f = crearFormularioWebpay(url, token);
  document.body.appendChild(f);
  f.submit();
}
