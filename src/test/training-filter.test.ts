import { describe, expect, it } from "vitest";

import { isMe, matchesTraining, periodStart, trainingInfo } from "@/lib/training-filter";

const C = "comp";
const t = (o: Record<string, unknown>) => ({ id: String(o["id"]), title: "Treinamento · X", client_id: "k", category_id: C, done: false, ...o }) as Parameters<typeof trainingInfo>[1][number];

describe("filtro de treinamento", () => {
  it("situação do cliente", () => {
    const none = new Set<string>();
    expect(trainingInfo("k", [], none, C, false).state).toBe("falta");
    expect(trainingInfo("k", [], none, C, true).state).toBe("aguardando");
    expect(trainingInfo("k", [t({ id: "1", due_date: "2026-12-10" })], none, C, true).state).toBe("agendado");
    expect(trainingInfo("k", [t({ id: "1", done: true, due_date: "2026-12-03", done_by: "Jheny" })], none, C, false)).toEqual({ state: "feito", by: "Jheny", date: "2026-12-03" });
    expect(trainingInfo("k", [t({ id: "2", title: "Reunião", category_id: "outra" })], none, C, false).state).toBe("falta");
    expect(trainingInfo("k", [t({ id: "3", title: "Reunião com turma" })], new Set(["3"]), C, false).state).toBe("agendado");
  });

  it("quem sou eu", () => {
    expect(isMe("Jheny")).toBe(true); expect(isMe("eu")).toBe(true); expect(isMe("Equipe")).toBe(false);
  });

  it("filtros e períodos (hoje = domingo 06/12/2026)", () => {
    const today = "2026-12-06";
    expect(periodStart("semana", today)).toBe("2026-11-30"); expect(periodStart("mes", today)).toBe("2026-12-01"); expect(periodStart("30d", today)).toBe("2026-11-06"); expect(periodStart("tudo", today)).toBeNull();
    const feito = (by: string, date: string) => ({ state: "feito" as const, by, date });
    expect(matchesTraining(feito("Jheny", "2026-12-03"), "eu", "semana", today)).toBe(true);
    expect(matchesTraining(feito("Jheny", "2026-11-20"), "eu", "semana", today)).toBe(false);
    expect(matchesTraining(feito("Jheny", "2026-11-20"), "eu", "mes", today)).toBe(false);
    expect(matchesTraining(feito("Jheny", "2026-11-20"), "eu", "30d", today)).toBe(true);
    expect(matchesTraining(feito("Equipe", "2026-12-06"), "outros", "tudo", today)).toBe(true);
    expect(matchesTraining(feito("", "2026-12-06"), "semnome", "tudo", today)).toBe(true);
    expect(matchesTraining({ state: "aguardando", by: "", date: null }, "falta", "tudo", today)).toBe(true);
    expect(matchesTraining({ state: "agendado", by: "", date: "2026-12-09" }, "falta", "tudo", today)).toBe(false);
  });
});
