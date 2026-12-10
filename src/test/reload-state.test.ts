import { afterEach, describe, expect, it, vi } from "vitest";

const isStr = (v: unknown): v is string => typeof v === "string";
const nav = (type: string) => vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type }] as unknown as PerformanceEntryList);

describe("reload-state", () => {
  afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); vi.resetModules(); });

  it("devolve a posição guardada só quando a página foi atualizada", async () => {
    nav("reload");
    const m = await import("@/lib/reload-state");
    m.keepPlace("aba", "docs");
    expect(m.restorePlace("aba", isStr)).toBe("docs");
  });
  it("não restaura ao entrar pela primeira vez (navegação normal)", async () => {
    nav("navigate");
    const m = await import("@/lib/reload-state");
    m.keepPlace("aba", "docs");
    expect(m.restorePlace("aba", isStr)).toBeNull();
  });
  it("ignora valor inválido e apaga com null", async () => {
    nav("reload");
    const m = await import("@/lib/reload-state");
    m.keepPlace("x", 42);
    expect(m.restorePlace("x", isStr)).toBeNull();
    m.keepPlace("y", "a"); m.keepPlace("y", null);
    expect(sessionStorage.getItem("orion.recarga.y")).toBeNull();
  });
});
