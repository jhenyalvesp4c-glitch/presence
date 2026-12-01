import { describe, expect, it } from "vitest";

import { avisoWhen } from "@/lib/aviso-time";

describe("horário do aviso", () => {
  it("mostra dia/mês e hora no horário de Brasília", () => { expect(avisoWhen("2026-12-01T18:35:00Z")).toBe("01/12 · 15:35"); });
  it("fica vazio sem data ou com data inválida", () => { expect(avisoWhen(null)).toBe(""); expect(avisoWhen("x")).toBe(""); });
});
