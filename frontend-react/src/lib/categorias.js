// Menú de categorías. Cada producto se asigna según el texto de su descripción:
// "Categoría: X | Subcategoría: Y | Marca: Z."
export const MARCAS_MADERA = [
  "butterfly",
  "stiga",
  "donic",
  "dhs",
  "xiom",
  "yasaka",
];
export const MARCAS_GOMA = ["yasaka", "tibhar", "joola", "dhs"];

function etiquetaMarca(m) {
  if (m === "dhs") return "DHS";
  return m[0].toUpperCase() + m.slice(1);
}

export const MENU = [
  { id: "todo", nombre: "Todo el catálogo", slug: null },
  {
    id: "maderas",
    nombre: "Maderos / Madera",
    hijos: MARCAS_MADERA.map((m) => ({
      nombre: etiquetaMarca(m),
      slug: "maderos-" + m,
    })),
  },
  {
    id: "gomas",
    nombre: "Gomas",
    hijos: [...MARCAS_GOMA, "otros"].map((m) => ({
      nombre: m === "otros" ? "Otras marcas" : etiquetaMarca(m),
      slug: "gomas-" + m,
    })),
  },
  {
    id: "mesas",
    nombre: "Mesas",
    hijos: [
      { nombre: "Competición ITTF", slug: "mesas-competicion" },
      { nombre: "Entrenamiento / Interior", slug: "mesas-entrenamiento" },
      { nombre: "Exterior", slug: "mesas-exterior" },
    ],
  },
  {
    id: "equipamiento",
    nombre: "Equipamiento general",
    hijos: [
      { nombre: "Pelotas", slug: "accesorios-pelotas" },
      { nombre: "Vestuario y redes", slug: "accesorios-cintas" },
      { nombre: "Fundas", slug: "accesorios-fundas" },
      { nombre: "Pegamentos", slug: "pegamentos-agua" },
      { nombre: "Limpiadores", slug: "limpiadores-spray" },
    ],
  },
];

function normalizar(texto) {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Devuelve el slug del menú para un producto, o null si no corresponde a ninguna categoría.
export function slugMenu(descripcion) {
  const m =
    /Categor[ií]a:\s*(.*?)\s*\|\s*Subcategor[ií]a:\s*(.*?)\s*\|\s*Marca:\s*(.*?)\.?$/.exec(
      descripcion || "",
    );
  if (!m) return null;
  const cat = normalizar(m[1]);
  const sub = normalizar(m[2]);
  const marca = normalizar(m[3]);
  switch (cat) {
    case "maderas":
      return MARCAS_MADERA.includes(marca) ? "maderos-" + marca : null;
    case "gomas":
      return "gomas-" + (MARCAS_GOMA.includes(marca) ? marca : "otros");
    case "mesas":
      if (sub.startsWith("competicion")) return "mesas-competicion";
      if (sub.startsWith("exterior")) return "mesas-exterior";
      if (sub.startsWith("interior")) return "mesas-entrenamiento";
      return null;
    case "pelotas":
      return "accesorios-pelotas";
    case "vestuario":
      return "accesorios-cintas";
    case "accesorios":
      if (sub === "fundas") return "accesorios-fundas";
      if (sub === "redes") return "accesorios-cintas";
      if (sub === "pegamentos") return "pegamentos-agua";
      if (sub === "limpiadores") return "limpiadores-spray";
      return null;
    default:
      return null;
  }
}
