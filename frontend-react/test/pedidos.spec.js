import {
  etiquetaEstado,
  ordenarPedidos,
  formatearPesos,
} from "../src/lib/pedidos.js";

describe("pedidos", () => {
  it("traduce los estados de la boleta", () => {
    expect(etiquetaEstado("PAGADA")).toBe("Pagada");
    expect(etiquetaEstado("PENDIENTE")).toBe("Pendiente");
    expect(etiquetaEstado("RECHAZADA")).toBe("Rechazada");
  });
  it("muestra los pedidos más recientes primero", () => {
    const o = ordenarPedidos([{ id: 1 }, { id: 3 }, { id: 2 }]).map(
      (b) => b.id,
    );
    expect(o).toEqual([3, 2, 1]);
  });
  it("no cambia la lista original al ordenar", () => {
    const original = [{ id: 1 }, { id: 2 }];
    ordenarPedidos(original);
    expect(original[0].id).toBe(1);
  });
  it("da formato a los pesos con punto de miles", () => {
    expect(formatearPesos(31500)).toBe("$31.500");
    expect(formatearPesos(1143400)).toBe("$1.143.400");
  });
});
