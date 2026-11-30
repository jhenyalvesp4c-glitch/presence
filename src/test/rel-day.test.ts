import { describe, expect, it } from "vitest";

import { relDay } from "@/lib/rel-day";

describe("dia relativo", () => {
  const T = "2026-11-30";
  it("hoje, amanhã e esta semana", () => {
    expect(relDay("2026-11-30", T)).toMatchObject({ label: "Hoje", tone: "hoje" });
    expect(relDay("2026-12-01", T)).toMatchObject({ label: "Amanhã", tone: "amanha" });
    expect(relDay("2026-12-04", T)).toMatchObject({ label: "Em 4 dias", tone: "semana" });
  });
  it("mais para frente", () => {
    expect(relDay("2026-12-22", T)).toMatchObject({ label: "Em 22 dias", tone: "depois" });
    expect(relDay("2027-01-04", T).label).toBe("1 mês");
    expect(relDay("2027-01-27", T).label).toBe("2 meses");
  });
});
