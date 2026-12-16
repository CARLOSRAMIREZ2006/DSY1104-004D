import { useEffect, useMemo, useState } from "react";
import { MENU, slugMenu } from "./lib/categorias.js";
import { filtrarProductos, prepararProductos } from "./lib/filtros.js";
import {
  iniciarSesion,
  listarProductos,
  crearPago,
  listarBoletas,
} from "./lib/api.js";
import {
  agregarAlCarrito,
  cambiarCantidad,
  quitarDelCarrito,
  totalCarrito,
  unidadesCarrito,
  aItemsPago,
} from "./lib/carrito.js";
import { validarDespacho } from "./lib/validacion.js";
import {
  ordenarPedidos,
  etiquetaEstado,
  formatearPesos,
} from "./lib/pedidos.js";
import { irAWebpay } from "./lib/webpay.js";
import Admin from "./Admin.jsx";
import { solicitar } from "./lib/api.js";

const CLAVE_CARRITO = "cartProSpin";

export default function App() {
  const [sesion, setSesion] = useState(() =>
    JSON.parse(sessionStorage.getItem("prospin_sesion") || "null"),
  );
  const [detalle, mostrar] = useState(null);
  const [revision, actualizar] = useState(0);
  useEffect(() => {
    if (!sesion) return;
    let activo = true;
    const salir = () => {
      if (activo) cerrarSesion();
    };
    window.addEventListener("sesionVencida", salir);
    const timer = setTimeout(
      async () => {
        if (Date.now() >= sesion.vence) return salir();
        try {
          const datos = await solicitar("auth/refresh", sesion.token, "POST");
          if (!activo) return;
          const nueva = {
            ...sesion,
            ...datos,
            vence: Date.now() + datos.expiraEnSegundos * 1000,
          };
          sessionStorage.setItem("prospin_sesion", JSON.stringify(nueva));
          setSesion(nueva);
        } catch {
          salir();
        }
      },
      Math.max(0, (sesion.vence || 0) - Date.now() - 30000),
    );
    return () => {
      activo = false;
      clearTimeout(timer);
      window.removeEventListener("sesionVencida", salir);
    };
  }, [sesion]);
  const [productos, setProductos] = useState([]);
  const [slug, setSlug] = useState(null);
  const [texto, setTexto] = useState("");
  const [vista, setVista] = useState("catalogo");
  const [carrito, setCarrito] = useState(() =>
    JSON.parse(sessionStorage.getItem(CLAVE_CARRITO) || "[]"),
  );
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState(() =>
    new URLSearchParams(window.location.search).get("pago"),
  );
  const [favoritos, setFavoritos] = useState(() =>
    JSON.parse(sessionStorage.getItem("favoritosProSpin") || "[]"),
  );

  useEffect(() => {
    sessionStorage.setItem("favoritosProSpin", JSON.stringify(favoritos));
  }, [favoritos]);
  function alternarFavorito(codigo) {
    setFavoritos((f) =>
      f.includes(codigo) ? f.filter((c) => c !== codigo) : [...f, codigo],
    );
  }

  const esVendedor = sesion?.rol === "VENDEDOR";
  const puedeComprar = !!sesion && !esVendedor;

  useEffect(() => {
    sessionStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  }, [carrito]);

  useEffect(() => {
    if (!sesion) return;
    listarProductos(sesion.token)
      .then((data) => setProductos(prepararProductos(data, slugMenu)))
      .catch((e) => setError(e.message));
  }, [sesion, revision]);

  useEffect(() => {
    if (vista === "pedidos" && sesion) {
      listarBoletas(sesion.token)
        .then((b) => setPedidos(ordenarPedidos(b)))
        .catch((e) => setError(e.message));
    }
  }, [vista, sesion]);

  useEffect(() => {
    if (!sesion || resultado !== "ok") return;
    const id = new URLSearchParams(location.search).get("boleta");
    if (!id || sessionStorage.getItem("pagoEnCurso") !== id) {
      setResultado("error");
      return;
    }
    solicitar("boletas/" + id, sesion.token)
      .then((b) => {
        if (b.estado === "PAGADA") {
          setCarrito([]);
          setResultado("confirmado");
          sessionStorage.removeItem("pagoEnCurso");
          window.history.replaceState({}, "", location.pathname);
        } else setResultado("error");
      })
      .catch(() => setResultado("error"));
  }, [resultado, sesion]);

  const visibles = useMemo(
    () => filtrarProductos(productos, slug, texto),
    [productos, slug, texto],
  );

  function cerrarSesion() {
    sessionStorage.removeItem("prospin_sesion");
    sessionStorage.removeItem("pagoEnCurso");
    window.history.replaceState({}, "", location.pathname);
    setSesion(null);
    setProductos([]);
    setPedidos([]);
    setCarrito([]);
    setFavoritos([]);
    setError("");
    mostrar(null);
    setResultado(null);
    setSlug(null);
    setTexto("");
    setVista("catalogo");
  }

  if (!sesion) {
    return (
      <Portada
        onEntrar={(datos) => {
          sessionStorage.setItem("prospin_sesion", JSON.stringify(datos));
          setSesion(datos);
        }}
      />
    );
  }

  return (
    <div className="container-fluid">
      <header className="navbar">
        <div className="logo-container">
          <span className="logo-icon">
            <i
              aria-hidden="true"
              className="fa-solid fa-table-tennis-paddle-ball"
            ></i>
          </span>
          <div className="logo-text">
            <h1>ProSpin</h1>
            <p>Equipamiento Profesional</p>
          </div>
        </div>
        <nav className="header-right">
          {sesion.rol === "ADMIN" && (
            <button
              className="btn btn-outline"
              onClick={() => setVista("admin")}
            >
              Administración
            </button>
          )}
          {puedeComprar && (
            <button
              aria-label="Carrito"
              className="btn btn-primary"
              onClick={() => setVista("carrito")}
            >
              <i aria-hidden="true" className="fa-solid fa-cart-shopping"></i> (
              {unidadesCarrito(carrito)})
            </button>
          )}
          <button
            className="btn btn-outline"
            onClick={() => setVista("pedidos")}
          >
            <i aria-hidden="true" className="fa-solid fa-receipt"></i> Pedidos
          </button>
          <button className="btn btn-outline" onClick={cerrarSesion}>
            <i
              aria-hidden="true"
              className="fa-solid fa-right-from-bracket"
            ></i>{" "}
            Salir
          </button>
        </nav>
      </header>
      {vista !== "catalogo" && (
        <button
          className="btn volver-catalogo"
          onClick={() => setVista("catalogo")}
        >
          ← Volver al catálogo
        </button>
      )}

      {resultado && (
        <ResultadoPago
          tipo={resultado}
          onCerrar={() => {
            setResultado(null);
            window.history.replaceState({}, "", window.location.pathname);
          }}
        />
      )}
      {error && <div className="alert alert-danger">{error}</div>}

      {vista === "admin" && sesion.rol === "ADMIN" && (
        <Admin
          token={sesion.token}
          email={sesion.email}
          onCambio={() => actualizar((n) => n + 1)}
        />
      )}
      {detalle && (
        <dialog open className="ficha">
          <h2>{detalle.nombre}</h2>
          <p>
            {detalle.codigo} · {detalle.stock} unidades
          </p>
          <p>{detalle.descripcion}</p>
          <button className="btn btn-primary" onClick={() => mostrar(null)}>
            Cerrar
          </button>
        </dialog>
      )}
      {vista === "catalogo" && (
        <div className="d-flex align-items-start vitrina">
          <Menu slug={slug} setSlug={setSlug} />
          <main className="flex-grow-1 p-3">
            <input
              className="form-control mb-3"
              placeholder="Busca un madero, goma, marca..."
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              aria-label="Buscar productos"
            />
            <p className="text-muted">Mostrando {visibles.length} productos</p>
            <div className="products-grid">
              {visibles.map((p) => {
                const esFav = favoritos.includes(p.codigo);
                return (
                  <article key={p.codigo} className="card">
                    <div className="card-image">
                      <img src={"/" + p.img} alt={p.nombre} loading="lazy" />
                      <button
                        type="button"
                        className={"btn-fav" + (esFav ? " is-fav" : "")}
                        aria-pressed={esFav}
                        aria-label={
                          esFav ? "Quitar de favoritos" : "Agregar a favoritos"
                        }
                        onClick={() => alternarFavorito(p.codigo)}
                      >
                        <i
                          aria-hidden="true"
                          className={
                            (esFav ? "fa-solid" : "fa-regular") + " fa-heart"
                          }
                        ></i>
                      </button>
                    </div>
                    <div className="card-body">
                      <h3>{p.nombre}</h3>
                      <div className="card-footer">
                        <span className="price">
                          {formatearPesos(p.precio)}
                        </span>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button
                            className="btn btn-outline-sm btn-view-detail"
                            aria-label="Ver detalle"
                            onClick={() => mostrar(p)}
                            style={{ padding: 8 }}
                          >
                            <i
                              aria-hidden="true"
                              className="fa-solid fa-eye"
                            ></i>
                          </button>
                          {puedeComprar && (
                            <button
                              className="btn btn-primary btn-add-cart"
                              disabled={p.stock === 0}
                              onClick={() =>
                                setCarrito((c) => agregarAlCarrito(c, p))
                              }
                            >
                              <i
                                aria-hidden="true"
                                className="fa-solid fa-cart-shopping"
                              ></i>{" "}
                              {p.stock === 0 ? "Sin stock" : "Añadir"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </main>
        </div>
      )}

      {vista === "carrito" && puedeComprar && (
        <Carrito
          carrito={carrito}
          setCarrito={setCarrito}
          token={sesion.token}
          onVolver={() => setVista("catalogo")}
          setError={setError}
        />
      )}

      {vista === "pedidos" && (
        <section>
          <h2 className="h4 mb-3">
            {sesion.rol === "CLIENTE" ? "Mis pedidos" : "Pedidos de la tienda"}
          </h2>
          {pedidos.length === 0 && (
            <p className="text-muted">Todavía no tienes pedidos.</p>
          )}
          {pedidos.map((b) => (
            <div key={b.id} className="card mb-3 p-3">
              <div className="d-flex justify-content-between">
                <strong>Boleta N° {b.id}</strong>
                <span
                  className={
                    "badge " +
                    (b.estado === "PAGADA"
                      ? "bg-success"
                      : b.estado === "RECHAZADA"
                        ? "bg-secondary"
                        : "bg-warning text-dark")
                  }
                >
                  {etiquetaEstado(b.estado)}
                </span>
              </div>
              <small className="text-muted">
                {String(b.fecha).slice(0, 16).replace("T", " ")}
              </small>
              {b.direccion && (
                <p>
                  Despacho a {b.destinatario} · {b.direccion}, {b.comuna}
                </p>
              )}
              <ul className="mt-2 mb-1">
                {b.detalles.map((d) => (
                  <li key={d.id}>
                    {d.producto.nombre} × {d.cantidad} ={" "}
                    {formatearPesos(d.subtotal)}
                  </li>
                ))}
              </ul>
              <strong>Total: {formatearPesos(b.total)}</strong>
            </div>
          ))}
        </section>
      )}
      <footer className="py-4 text-center border-top mt-4">
        ProSpin · Tenis de mesa · Chile
        <details>
          <summary>Ayuda y preguntas frecuentes</summary>
          <p>
            Busca por nombre o código. Abre el carrito para indicar el despacho.
            Revisa el estado de la compra en Pedidos.
          </p>
          <a href="/guia.mp4">Abrir guía de compra</a>
          <br />
          <video
            controls
            muted
            preload="none"
            width="600"
            style={{ maxWidth: "100%" }}
            aria-label="Guía visual de compra"
            src="/guia.mp4"
          />
        </details>
      </footer>
    </div>
  );
}

function Portada({ onEntrar }) {
  const [panel, abrir] = useState(null);
  useEffect(() => {
    if (!panel) return;
    const modal = document.getElementById("panel-inicio");
    if (modal.showModal) modal.showModal();
    else modal.setAttribute("open", "");
    return () => modal.close?.();
  }, [panel]);
  return (
    <div className="welcome-screen">
      <header className="navbar">
        <div className="logo-container">
          <span className="logo-icon">
            <i
              aria-hidden="true"
              className="fa-solid fa-table-tennis-paddle-ball"
            />
          </span>
          <div className="logo-text">
            <h1>ProSpin</h1>
            <p>Equipamiento Profesional</p>
          </div>
        </div>
        <nav className="header-right">
          <button className="btn btn-outline" onClick={() => abrir("nosotros")}>
            <i className="fa-solid fa-circle-info" aria-hidden="true" />{" "}
            Nosotros
          </button>
          <button className="btn btn-primary" onClick={() => abrir("login")}>
            <i className="fa-solid fa-user" aria-hidden="true" /> Iniciar sesión
          </button>
        </nav>
      </header>
      <main className="welcome-hero">
        <div className="welcome-hero-inner">
          <div className="welcome-text">
            <h2 className="welcome-title">
              Todo para tu juego de tenis de mesa
            </h2>
            <p className="welcome-lead">
              Maderos, gomas, mesas y accesorios de las mejores marcas, con
              asesoría directa de un negocio familiar de Santiago.
            </p>
          </div>
          <div className="welcome-table-wrap" aria-hidden="true">
            <svg
              className="welcome-table"
              id="welcomeTable"
              viewBox="0 0 540 300"
              xmlns="http://www.w3.org/2000/svg"
              focusable="false"
            >
              <rect
                x="6"
                y="6"
                width="528"
                height="288"
                rx="6"
                fill="#0b2f55"
                stroke="#e8f1fa"
                strokeWidth="5"
              />
              <line
                x1="6"
                y1="150"
                x2="534"
                y2="150"
                stroke="#e8f1fa"
                strokeWidth="2"
                opacity=".85"
              />
              <rect
                x="266"
                y="-4"
                width="8"
                height="308"
                fill="#e8f1fa"
                opacity=".16"
              />
              <line
                x1="270"
                y1="-4"
                x2="270"
                y2="304"
                stroke="#e8f1fa"
                strokeWidth="3"
                strokeDasharray="6 5"
              />
              <circle cx="270" cy="-2" r="6" fill="#dc2626" />
              <circle cx="270" cy="302" r="6" fill="#dc2626" />
              <path
                id="welcomePath"
                d="M70 232 Q125 118 200 206 Q335 56 450 164"
                fill="none"
                stroke="#fb923c"
                strokeWidth="2.5"
                strokeDasharray="3 8"
                strokeLinecap="round"
                opacity=".9"
              />
              <circle
                cx="200"
                cy="206"
                r="9"
                fill="none"
                stroke="#fb923c"
                strokeWidth="1.5"
                opacity=".7"
              />
              <circle
                cx="450"
                cy="164"
                r="9"
                fill="none"
                stroke="#fb923c"
                strokeWidth="1.5"
                opacity=".7"
              />
              <circle r="9" fill="#ffedd5" stroke="#fb923c" strokeWidth="2">
                <animateMotion
                  dur="2.4s"
                  begin="0.4s"
                  fill="freeze"
                  calcMode="spline"
                  keyTimes="0;1"
                  keySplines="0.35 0.1 0.45 1"
                >
                  <mpath href="#welcomePath" />
                </animateMotion>
              </circle>
            </svg>
          </div>
        </div>
      </main>
      {panel && (
        <dialog
          id="panel-inicio"
          aria-label={panel === "login" ? "Acceso a ProSpin" : "Nosotros"}
          onCancel={() => abrir(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) abrir(null);
          }}
        >
          <button
            type="button"
            aria-label="Cerrar"
            className="btn-close"
            onClick={() => abrir(null)}
          />
          {panel === "login" ? (
            <Login onEntrar={onEntrar} />
          ) : (
            <section className="acceso">
              <h2>Nosotros</h2>
              <p>
                Somos ProSpin, un negocio familiar de Santiago con 12 años de
                trayectoria en el tenis de mesa.
              </p>
              <p>
                Te ayudamos a elegir maderos, gomas y accesorios según tu estilo
                de juego. También ofrecemos pegado de gomas y gestionamos
                pedidos especiales para instituciones deportivas.
              </p>
            </section>
          )}
        </dialog>
      )}
    </div>
  );
}

export function Menu({ slug, setSlug }) {
  const [abierto, desplegar] = useState(
    () => MENU.find((g) => g.hijos?.some((h) => h.slug === slug))?.id ?? null,
  );
  return (
    <aside className="lateral-prospin">
    <div className="lateral-contenido">
    <nav className="sidebar" aria-label="Categorías">
      <div className="sidebar-title">
        <i aria-hidden="true" className="fa-solid fa-list"></i> Menú y Catálogo
      </div>
      <ul className="sidebar-menu">
        {MENU.map((grupo) => (
          <li key={grupo.id}>
            {grupo.id === "todo" ? (
              <button
                className={"sidebar-link" + (slug === null ? " active" : "")}
                onClick={() => {
                  desplegar(null);
                  setSlug(null);
                }}
              >
                {grupo.nombre}
              </button>
            ) : (
              <button
                type="button"
                className="category-header"
                aria-expanded={abierto === grupo.id}
                onClick={() =>
                  desplegar(abierto === grupo.id ? null : grupo.id)
                }
              >
                {grupo.nombre}
                <i
                  aria-hidden="true"
                  className={
                    "category-chevron fa-solid fa-chevron-" +
                    (abierto === grupo.id ? "up" : "down")
                  }
                />
              </button>
            )}
            {grupo.hijos && abierto === grupo.id && (
              <ul className="sidebar-menu ms-2">
                {grupo.hijos.map((h) => (
                  <li key={h.slug}>
                    <button
                      className={
                        "sidebar-link" + (slug === h.slug ? " active" : "")
                      }
                      onClick={() => setSlug(h.slug)}
                    >
                      {h.nombre}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
    <section className="datos-empresa" aria-label="Datos de la empresa">
      <h2>ProSpin Tenis de Mesa</h2>
      <p><i className="fa-solid fa-location-dot" aria-hidden="true" />Santiago, Chile</p>
      <a href="mailto:prospin.tenismesa@gmail.com"><i className="fa-solid fa-envelope" aria-hidden="true" />prospin.tenismesa@gmail.com</a>
      <p className="envios-prospin"><i className="fa-solid fa-truck-fast" aria-hidden="true" /><span>Enviamos a todo Chile por <strong>Blue Express</strong></span></p>
    </section>
    </div>
    </aside>
  );
}

export function Carrito({ carrito, setCarrito, token, onVolver, setError }) {
  const [datos, setDatos] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    comuna: "",
  });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  async function pagar(e) {
    e.preventDefault();
    const err = validarDespacho(datos);
    setErrores(err);
    if (Object.keys(err).length || carrito.length === 0) return;
    setEnviando(true);
    try {
      const pago = await crearPago(token, aItemsPago(carrito), {
        ...datos,
        telefono: datos.telefono.replace(/[ -]/g, ""),
      });
      sessionStorage.setItem("pagoEnCurso", String(pago.boletaId));
      irAWebpay(pago.url, pago.token);
    } catch (ex) {
      setError(ex.message);
      setEnviando(false);
    }
  }

  if (carrito.length === 0) {
    return (
      <div className="py-4">
        <p>Tu carrito está vacío.</p>
        <button className="btn btn-link p-0" onClick={onVolver}>
          Volver a la tienda
        </button>
      </div>
    );
  }

  return (
    <div className="row g-4 py-3">
      <div className="col-lg-7">
        <h2 className="h4">Carrito</h2>
        {carrito.map((i) => (
          <div
            key={i.codigo}
            className="d-flex flex-wrap align-items-center gap-3 border-bottom py-2"
          >
            <img
              src={"/" + i.img}
              alt=""
              width="56"
              height="56"
              style={{ objectFit: "cover" }}
            />
            <div className="flex-grow-1">
              <div className="fw-semibold">{i.nombre}</div>
              <small>{formatearPesos(i.precio)}</small>
            </div>
            <input
              type="number"
              className="form-control"
              style={{ width: 80 }}
              min="1"
              max={Math.min(99, i.stock)}
              value={i.cantidad}
              aria-label={"Cantidad de " + i.nombre}
              onChange={(e) =>
                setCarrito((c) =>
                  cambiarCantidad(c, i.codigo, Number(e.target.value)),
                )
              }
            />
            <div className="fw-bold" style={{ width: 110, textAlign: "right" }}>
              {formatearPesos(i.precio * i.cantidad)}
            </div>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => setCarrito((c) => quitarDelCarrito(c, i.codigo))}
            >
              Quitar
            </button>
          </div>
        ))}
        <p className="fs-5 fw-bold mt-3">
          Total: {formatearPesos(totalCarrito(carrito))}
        </p>
      </div>

      <form className="col-lg-5" onSubmit={pagar} noValidate>
        <h2 className="h5">Datos de despacho</h2>
        {[
          ["nombre", "Nombre"],
          ["email", "Correo"],
          ["telefono", "Teléfono"],
          ["direccion", "Dirección"],
          ["comuna", "Comuna"],
        ].map(([campo, etiqueta]) => (
          <div key={campo} className="mb-2">
            <label className="form-label" htmlFor={campo}>
              {etiqueta}
            </label>
            <input
              id={campo}
              className={"form-control" + (errores[campo] ? " is-invalid" : "")}
              value={datos[campo]}
              onChange={(e) => setDatos({ ...datos, [campo]: e.target.value })}
            />
            {errores[campo] && (
              <div className="invalid-feedback">{errores[campo]}</div>
            )}
          </div>
        ))}
        <button
          className="btn btn-primary w-100 mt-2"
          type="submit"
          disabled={enviando}
        >
          {enviando ? "Redirigiendo a Webpay..." : "Pagar con Webpay"}
        </button>
      </form>
    </div>
  );
}

function ResultadoPago({ tipo, onCerrar }) {
  const mensajes = {
    ok: ["info", "Verificando el pago…"],
    confirmado: ["success", "Pago aprobado. Tu compra quedó registrada."],
    rechazado: ["danger", "El pago fue rechazado por el banco."],
    cancelado: ["warning", "Cancelaste el pago. No se cobró nada."],
    error: ["danger", "Ocurrió un error con el pago. Intenta de nuevo."],
  };
  const [clase, texto] = mensajes[tipo] || [
    "secondary",
    "Resultado del pago desconocido.",
  ];
  return (
    <div
      className={`alert alert-${clase} d-flex justify-content-between`}
      role="status"
    >
      <span>{texto}</span>
      <button className="btn-close" aria-label="Cerrar" onClick={onCerrar} />
    </div>
  );
}

export function Login({ onEntrar }) {
  const [registro, cambiar] = useState(false);
  const [nombre, nombrar] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError("Ingresa un correo válido");
    if (password.length < 6)
      return setError("La contraseña debe tener al menos 6 caracteres");
    try {
      if (registro) {
        if (!nombre.trim() || password.length < 8)
          return setError(
            "Escribe tu nombre y una contraseña de al menos 8 caracteres.",
          );
        await solicitar("auth/registro", null, "POST", {
          nombre,
          email,
          password,
        });
      }
      const datos = await iniciarSesion(email, password);
      onEntrar({
        token: datos.token,
        rol: datos.rol,
        email: email.trim().toLowerCase(),
        vence: Date.now() + datos.expiraEnSegundos * 1000,
      });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container acceso" style={{ maxWidth: 420 }}>
      <div className="marca">ProSpin</div>
      <h1 className="h3 mb-3">
        {registro ? "Crear cuenta" : "Iniciar sesión"}
      </h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={enviar} noValidate>
        {registro && (
          <label className="w-100 mb-3">
            Nombre
            <input
              className="form-control"
              autoComplete="name"
              value={nombre}
              onChange={(e) => nombrar(e.target.value)}
            />
          </label>
        )}
        <label className="form-label" htmlFor="email">
          Correo
        </label>
        <input
          id="email"
          autoComplete="email"
          className="form-control mb-3"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="form-label" htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          autoComplete={registro ? "new-password" : "current-password"}
          className="form-control mb-3"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn btn-primary w-100" type="submit">
          {registro ? "Registrarme" : "Entrar"}
        </button>
        <button
          type="button"
          className="btn btn-link w-100 mt-2"
          onClick={() => {
            cambiar(!registro);
            setError("");
          }}
        >
          {registro ? "Volver al inicio" : "Crear cuenta"}
        </button>
      </form>
    </div>
  );
}
