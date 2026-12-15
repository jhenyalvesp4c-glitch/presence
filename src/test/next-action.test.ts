import { describe, expect, it } from "vitest";

import { clientFlags, inVisao, nextAction } from "@/lib/next-action";

const NOW = Date.parse("2026-12-15T12:00:00Z"), HOJE = "2026-12-15";
const t = (id: string, over: Record<string, unknown> = {}) => ({ id, title: `Tarefa ${id}`, done: false, ...over });
const su = (over: Record<string, unknown> = {}) => ({ total: 10, finished: 2, next: "Criar o plano", chase: { requested: false, due: false, kind: "cliente" as const }, ...over });

describe("nextAction", () => {
  it("atrasada vence tudo", () => {
    const a = nextAction([t("a", { due_date: "2026-12-10" }), t("b", { due_date: HOJE })], su(), HOJE, NOW);
    expect(a.kind).toBe("atrasada"); expect(a.label).toBe("Tarefa a"); expect(a.detail).toContain("10/12");
  });
  it("cobrar quando passou o prazo de cobrança (tarefa ou implantação)", () => {
    const w = t("w", { waiting_since: "2026-12-10T10:00:00Z", waiting_days: 2, waiting_kind: "equipe" });
    expect(nextAction([w], undefined, HOJE, NOW)).toMatchObject({ kind: "cobrar", label: "Tarefa w" });
    expect(nextAction([], su({ chase: { requested: true, due: true, kind: "equipe" } }), HOJE, NOW)).toMatchObject({ kind: "cobrar", label: "Criar o plano" });
  });
  it("hoje, implantar, aguardando, tarefa e em dia, nesta ordem", () => {
    expect(nextAction([t("h", { due_date: HOJE })], su(), HOJE, NOW).kind).toBe("hoje");
    expect(nextAction([t("x")], su(), HOJE, NOW)).toMatchObject({ kind: "implantar", detail: "etapa 3 de 10" });
    expect(nextAction([], su({ chase: { requested: true, due: false, kind: "cliente" } }), HOJE, NOW).kind).toBe("aguardando");
    expect(nextAction([t("w", { waiting_since: "2026-12-15T09:00:00Z", waiting_kind: "cliente" })], undefined, HOJE, NOW)).toMatchObject({ kind: "aguardando", detail: expect.stringContaining("cliente") });
    expect(nextAction([t("a"), t("b")], undefined, HOJE, NOW)).toMatchObject({ kind: "tarefa", detail: "+1 tarefa" });
    expect(nextAction([t("d", { done: true })], su({ finished: 10 }), HOJE, NOW).kind).toBe("emdia");
  });
});

describe("clientFlags / visões", () => {
  it("marca cada visão em que o cliente entra", () => {
    const f = clientFlags([t("a", { due_date: "2026-12-14" }), t("w", { waiting_since: "2026-12-15T09:00:00Z" })], su(), HOJE, NOW);
    expect(f).toMatchObject({ hoje: true, implantando: true, suporte: true, aguardando: true, emdia: false });
    expect(inVisao(f, "todos")).toBe(true); expect(inVisao(f, "emdia")).toBe(false);
    const e = clientFlags([], su({ finished: 10 }), HOJE, NOW);
    expect(e.emdia).toBe(true); expect(inVisao(e, "hoje")).toBe(false);
  });
});
