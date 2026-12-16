import { useState, useEffect } from "react";
import { solicitar } from "./lib/api.js";
const tipos = {
  productos: ["codigo", "nombre", "descripcion", "precio", "stock"],
  categorias: ["nombre"],
  usuarios: ["nombre", "email", "password"],
};
const etiquetas = {
  codigo: "Código",
  nombre: "Nombre",
  descripcion: "Descripción",
  precio: "Precio",
  stock: "Stock",
  email: "Correo",
  password: "Nueva contraseña",
};
export default function Admin({ token, onCambio, email }) {
  const [tipo, elegir] = useState("productos");
  const [filas, listar] = useState([]);
  const [form, editar] = useState({});
  const [aviso, informar] = useState("");
  const [ocupado, bloquear] = useState(false);
  const campos = tipos[tipo];
  useEffect(() => {
    let activo = true;
    solicitar(tipo, token)
      .then((x) => {
        if (activo) listar(x);
      })
      .catch((e) => {
        if (activo) informar(e.message);
      });
    return () => {
      activo = false;
    };
  }, [tipo, token]);
  async function guardar(id, borrar = false) {
    if (borrar && !window.confirm("¿Eliminar el registro seleccionado?"))
      return;
    bloquear(true);
    try {
      const body = Object.fromEntries(
        campos.map((k) => [
          k,
          ["precio", "stock"].includes(k) ? Number(form[k]) : form[k],
        ]),
      );
      await solicitar(
        tipo + (id ? "/" + id : ""),
        token,
        borrar ? "DELETE" : id ? "PUT" : "POST",
        borrar ? undefined : body,
      );
      editar({});
      informar(
        borrar
          ? "Registro eliminado."
          : id
            ? "Cambios guardados."
            : "Registro creado.",
      );
      listar(await solicitar(tipo, token));
      if (tipo === "productos") onCambio();
    } catch (e) {
      informar(e.message);
    } finally {
      bloquear(false);
    }
  }
  return (
    <main className="container py-4">
      <h2>Administración</h2>
      <div className="d-flex gap-2 mb-3">
        {Object.keys(tipos).map((k) => (
          <button
            key={k}
            disabled={ocupado}
            className={
              "btn text-capitalize " +
              (tipo === k ? "btn-primary" : "btn-outline-secondary")
            }
            onClick={() => {
              if (k !== tipo) {
                elegir(k);
                editar({});
                listar([]);
                informar("");
              }
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <form
        className="row g-2 align-items-end bg-white p-3 rounded"
        onSubmit={(e) => {
          e.preventDefault();
          guardar(form.id);
        }}
      >
        {campos.map((k) => (
          <label key={k} className="col-md">
            {etiquetas[k]}
            <input
              className="form-control"
              required={k !== "descripcion"}
              type={
                ["precio", "stock"].includes(k)
                  ? "number"
                  : k === "email" || k === "password"
                    ? k
                    : "text"
              }
              min="0"
              minLength={k === "password" ? 8 : 1}
              maxLength={k === "password" ? 72 : k === "codigo" ? 20 : 150}
              value={form[k] ?? ""}
              onChange={(e) => editar({ ...form, [k]: e.target.value })}
            />
          </label>
        ))}
        <div className="col-auto">
          <button className="btn btn-primary" disabled={ocupado}>
            {form.id ? "Guardar" : "Crear"}
          </button>
          {form.id && (
            <button
              className="btn btn-link"
              type="button"
              onClick={() => editar({})}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      <p role="status" className="my-3">
        {aviso}
      </p>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Datos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.nombre}</td>
                <td>
                  {tipo === "productos"
                    ? r.codigo + " · $" + r.precio + " · Stock " + r.stock
                    : r.email || "Categoría"}
                </td>
                <td>
                  {(!r.email || r.email !== email) && (
                    <>
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        disabled={ocupado}
                        onClick={() => {
                          editar(r);
                          informar("");
                          window.scrollTo(0, 0);
                        }}
                      >
                        Editar
                      </button>{" "}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={ocupado}
                        onClick={() => guardar(r.id, true)}
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
