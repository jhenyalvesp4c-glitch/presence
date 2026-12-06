import { describe, expect, it } from "vitest";

import { NO_FILTERS, buildRows, dateChip, filterRows, groupRows } from "@/lib/all-tasks";
import type { Category, Task } from "@/lib/types";

const today = "2026-12-06";
const t = (o: Partial<Task> & { id: string }): Task => ({ title: o.id, description: null, category_id: null, priority: "media", due_date: null, due_time: null, done: false, done_at: null, position: 0, created_at: "", ...o });
const cats: Category[] = [{ id: "c1", slug: "x", name: "Rotina", icon: "check", color: "cyan", position: 0 }];
const rows = buildRows(
  [
    t({ id: "a", due_date: "2026-12-04", client_id: "k1", priority: "alta" }),
    t({ id: "b", due_date: today, due_time: "10:00:00", project_id: "p2" }),
    t({ id: "c", due_date: "2026-12-07" }),
    t({ id: "d" }),
    t({ id: "e", done: true, due_date: "2026-12-01", client_id: "k1", category_id: "c1" }),
  ],
  [{ id: "k1", name: "Osasco", project_id: "p1" }],
  [{ id: "p1", name: "P4C", color: "violet" }, { id: "p2", name: "Aloha - CRM", color: "emerald" }],
  cats,
);

describe("tarefas de todos os projetos", () => {
  it("cada tarefa vai para o projeto dela, o do cliente ou 'Pessoal'", () => {
    const by = Object.fromEntries(rows.map((r) => [r.id, r.project]));
    expect(by).toEqual({ a: "P4C", b: "Aloha - CRM", c: "Pessoal", d: "Pessoal", e: "P4C" });
    expect(rows.find((r) => r.id === "a")!.client).toBe("Osasco");
  });

  it("filtros de situação, projeto, prioridade e busca", () => {
    const ids = (f: Partial<typeof NO_FILTERS>) => filterRows(rows, { ...NO_FILTERS, ...f }, today).map((r) => r.id).sort();
    expect(ids({})).toEqual(["a", "b", "c", "d"]);
    expect(ids({ status: "atras" })).toEqual(["a"]);
    expect(ids({ status: "hoje" })).toEqual(["b"]);
    expect(ids({ status: "semdata" })).toEqual(["d"]);
    expect(ids({ status: "feitas" })).toEqual(["e"]);
    expect(ids({ status: "todas", project: "p1" })).toEqual(["a", "e"]);
    expect(ids({ status: "todas", prio: "alta" })).toEqual(["a"]);
    expect(ids({ status: "todas", q: "osasco" })).toEqual(["a", "e"]);
    expect(ids({ status: "todas", cat: "c1" })).toEqual(["e"]);
  });

  it("agrupa por prazo na ordem: atrasadas, hoje, amanhã, sem data, concluídas", () => {
    const g = groupRows(rows, "dia", today);
    expect(g.map((x) => x.label)).toEqual(["Atrasadas", "Hoje", "Amanhã", "Sem data", "Concluídas"]);
    expect(groupRows(rows, "projeto", today).map((x) => x.label)).toEqual(["Aloha - CRM", "P4C", "Pessoal"]);
  });

  it("rótulo da data", () => {
    const r = (id: string) => rows.find((x) => x.id === id)!;
    expect(dateChip(r("a"), today)).toEqual({ text: "04/12 · 2 dias de atraso", tone: "rose" });
    expect(dateChip(r("b"), today)).toEqual({ text: "Hoje · 10:00", tone: "amber" });
    expect(dateChip(r("c"), today)?.text).toBe("Amanhã");
    expect(dateChip(r("d"), today)).toBeNull();
  });
});
