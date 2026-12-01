import { describe, expect, it } from "vitest";

import { addSub, byUrgency, canToggle, frontTone, nextSub, parseSubLines, removeSub, subProgress, toggleSub, type FrontLike } from "@/lib/fronts";

const NOW = new Date("2026-12-10T12:00:00").getTime();
const f = (o: Partial<FrontLike> & { subs?: [string, boolean][] }): FrontLike => ({ sub_mode: "par", done: false, subtasks: (o.subs ?? []).map(([t, d], i) => ({ id: `${i}`, title: t, done: d })), due_date: o.due_date ?? null, due_time: o.due_time ?? null, end_time: o.end_time ?? null, ...(o.sub_mode !== undefined ? { sub_mode: o.sub_mode } : {}) });

describe("frentes (tarefas ao mesmo tempo)", () => {
  it("prazo: atrasada, perto, depois e sem prazo", () => {
    expect(frontTone(f({ due_date: "2026-12-10", due_time: "14:00" }), NOW)).toEqual({ kind: "soon", chip: "em 2 h" });
    expect(frontTone(f({ due_date: "2026-12-09" }), NOW).kind).toBe("late");
    expect(frontTone(f({ due_date: "2026-12-10" }), NOW)).toEqual({ kind: "soon", chip: "hoje" });
    expect(frontTone(f({ due_date: "2026-12-20" }), NOW).kind).toBe("later");
    expect(frontTone(f({}), NOW).kind).toBe("open");
    expect(frontTone(f({ due_date: "2026-12-01", subs: [["a", true]] }), NOW).kind).toBe("done");
  });
  it("ordena pela urgência", () => {
    const l = [f({ due_date: "2026-12-30" }), f({}), f({ due_date: "2026-12-10", due_time: "13:00" }), f({ due_date: "2026-12-01" })];
    expect(byUrgency(l, NOW).map((x) => x.due_date)).toEqual(["2026-12-01", "2026-12-10", "2026-12-30", null]);
  });
  it("próxima ação e marcação: em ordem só a próxima; ao mesmo tempo qualquer uma", () => {
    const par = f({ subs: [["a", false], ["b", false]] }), seq = f({ sub_mode: "seq", subs: [["a", false], ["b", false]] });
    expect(nextSub(par)?.title).toBe("a"); expect(canToggle(par, "1")).toBe(true);
    expect(canToggle(seq, "1")).toBe(false); expect(canToggle(seq, "0")).toBe(true); expect(toggleSub(seq, "1")).toBeNull();
  });
  it("conclui sozinha com a última subtarefa e reabre se uma voltar", () => {
    const t = f({ subs: [["a", true], ["b", false]] });
    expect(toggleSub(t, "1")).toMatchObject({ done: true });
    expect(toggleSub({ ...t, subtasks: t.subtasks!.map((s) => ({ ...s, done: true })), done: true }, "0")).toMatchObject({ done: false });
  });
  it("adiciona, remove e conta", () => {
    const t = f({ subs: [["a", true]] });
    expect(addSub(t, "  nova ")?.subtasks.map((s) => s.title)).toEqual(["a", "nova"]); expect(addSub(t, "  ")).toBeNull();
    expect(removeSub(t, "0").subtasks).toHaveLength(0);
    expect(subProgress(f({ subs: [["a", true], ["b", false]] }))).toEqual({ done: 1, total: 2, pct: 50 });
  });
  it("lê subtarefas, uma por linha", () => { expect(parseSubLines("- Produto\n2) Estoque\n\n• Preço").map((s) => s.title)).toEqual(["Produto", "Estoque", "Preço"]); });
});

import { limitChip } from "@/lib/fronts";
describe("limite de entrega (até as 19h30)", () => {
  const at = (h: string) => new Date(`2026-12-10T${h}:00`).getTime();
  it("mostra quanto falta para o limite", () => {
    expect(frontTone(f({ due_date: "2026-12-10", due_time: "17:00", end_time: "19:30" }), at("18:30"))).toEqual({ kind: "soon", chip: "falta 1 h" });
  });
  it("singular e minutos", () => {
    expect(limitChip(f({ due_date: "2026-12-10", end_time: "19:30" }), at("18:30"))?.chip).toBe("falta 1 h");
    expect(limitChip(f({ due_date: "2026-12-10", end_time: "19:30" }), at("19:00"))?.chip).toBe("faltam 30 min");
  });
  it("passou do limite = atrasada; sem limite = nada", () => {
    expect(limitChip(f({ due_date: "2026-12-10", end_time: "19:30" }), at("20:00"))).toEqual({ kind: "late", chip: "passou do limite há 30 min" });
    expect(limitChip(f({ due_date: "2026-12-10", due_time: "10:00" }), at("12:00"))).toBeNull();
    expect(limitChip(f({ end_time: "19:30" }), at("12:00"))).toBeNull();
  });
});
