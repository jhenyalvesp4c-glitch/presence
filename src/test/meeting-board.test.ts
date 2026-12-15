import { describe, expect, it } from "vitest";

import { addDays, ago, buildMessage, chaseInfo, conflictsFor, freeSlots, recordFailed, spoken, summarize, toAppointment, type Busy, type MeetReq } from "@/lib/meeting-board";

const base: MeetReq = { id: "a", projectId: "p", clientId: null, clientName: "Karling", topic: "Treinamento 1", status: "proposta", date: "2026-12-15", time: "15:00", duration: 60, attempts: [], askedAt: null, chaseMin: null, notes: "" };
const req = (o: Partial<MeetReq>): MeetReq => ({ ...base, ...o });
const busy: Busy[] = [{ id: "b1", date: "2026-12-15", start: "12:00", end: "13:00", label: "reunião" }, { id: "b2", date: "2026-12-15", start: "14:00", end: "15:00", label: "" }];

describe("horários e conflitos", () => {
  it("fala o horário do jeito que se diz", () => { expect(spoken("14:00")).toBe("14h"); expect(spoken("14:30")).toBe("14h30"); });
  it("avisa quando choca com a equipe ocupada e com outro pedido", () => {
    expect(conflictsFor(req({ time: "12:30" }), [], busy).busy?.id).toBe("b1");
    expect(conflictsFor(req({ time: "15:00" }), [], busy).busy).toBeNull();
    const other = req({ id: "o", clientName: "Realize", time: "15:30" });
    expect(conflictsFor(req({}), [req({}), other], busy).other?.clientName).toBe("Realize");
  });
  it("pedido desistido ou sem horário não conflita nem ocupa a agenda", () => {
    expect(conflictsFor(req({ status: "desistiu", time: "12:30" }), [], busy)).toEqual({ busy: null, other: null });
    expect(conflictsFor(req({ time: null }), [], busy)).toEqual({ busy: null, other: null });
  });
  it("lista os horários livres de 30 em 30, fora da equipe e dos pedidos vivos", () => {
    const f = freeSlots("2026-12-15", busy, [req({ time: "16:00" })], { from: 11 * 60, to: 18 * 60 });
    expect(f).not.toContain("12:00"); expect(f).not.toContain("12:30"); expect(f).not.toContain("14:00"); expect(f).not.toContain("16:00");
    expect(f).toContain("11:00"); expect(f).toContain("15:00"); expect(f).toContain("17:00");
  });
  it("de hoje, não sugere horário que já passou", () => { expect(freeSlots("2026-12-15", [], [], { from: 8 * 60, to: 12 * 60, nowMin: 10 * 60 + 10 })[0]).toBe("10:30"); });
});

describe("cobrança em minutos", () => {
  const t0 = new Date("2026-12-15T11:40:00Z").getTime();
  it("conta há quanto tempo foi perguntado e acusa o prazo", () => {
    const r = req({ status: "equipe", askedAt: "2026-12-15T11:40:00Z", chaseMin: 30 });
    expect(chaseInfo(r, t0 + 10 * 60000)).toMatchObject({ waiting: true, mins: 10, due: false, label: "perguntou há 10 min" });
    expect(chaseInfo(r, t0 + 32 * 60000).due).toBe(true);
  });
  it("sem prazo escolhido nunca acusa; sem esperar, nem conta", () => {
    expect(chaseInfo(req({ status: "cliente", askedAt: "2026-12-15T11:40:00Z", chaseMin: null }), t0 + 999 * 60000).due).toBe(false);
    expect(chaseInfo(req({ status: "confirmada" }), t0).waiting).toBe(false);
  });
  it("escreve o tempo", () => { expect(ago(5)).toBe("há 5 min"); expect(ago(70)).toBe("há 1 h 10"); expect(ago(60 * 24 * 2)).toBe("há 2 dias"); });
});

describe("mensagens prontas", () => {
  it("para a equipe: hoje, horário e o que já foi tentado", () => {
    const m = buildMessage("equipe", req({ attempts: [{ date: "2026-12-15", time: "12:00", note: "cliente sai de reunião 12h30", at: "" }] }), "2026-12-15");
    expect(m).toContain("Karling"); expect(m).toContain("hoje às 15h"); expect(m).toContain("Treinamento 1"); expect(m).toContain("12h (cliente sai de reunião 12h30)");
  });
  it("para o cliente e para sugerir outro horário", () => {
    expect(buildMessage("cliente", req({ date: "2026-12-16" }), "2026-12-15")).toContain("amanhã às 15h");
    expect(buildMessage("outro", req({ date: "2026-12-20" }), "2026-12-15")).toContain("dia 20/12 às 15h");
  });
});

describe("estados e resumo", () => {
  it("não deu: guarda a tentativa, tira o horário e deixa para remarcar", () => {
    const r = recordFailed(req({ status: "equipe", askedAt: "x", chaseMin: 30 }), "sai de reunião 12h30", "2026-12-15T12:00:00Z");
    expect(r.status).toBe("remarcar"); expect(r.time).toBeNull(); expect(r.askedAt).toBeNull(); expect(r.attempts).toHaveLength(1); expect(r.attempts[0]).toMatchObject({ time: "15:00", note: "sai de reunião 12h30" });
  });
  it("não deu com novo horário já deixa o novo dia e hora", () => { const r = recordFailed(req({}), "", "x", { date: "2026-12-16", time: "10:00" }); expect(r).toMatchObject({ date: "2026-12-16", time: "10:00", status: "remarcar" }); });
  it("resume o dia, os sem horário e os para remarcar", () => {
    const s = summarize([req({ status: "confirmada" }), req({ status: "equipe" }), req({ date: null, time: null }), req({ status: "remarcar", date: "2026-12-20" })], "2026-12-15");
    expect(s).toMatchObject({ confirmada: 1, equipe: 1, semHorario: 1, remarcar: 1 });
  });
  it("monta o compromisso do calendário com o fim certo", () => {
    expect(toAppointment(req({ time: "15:00", duration: 45 }))).toMatchObject({ title: "Reunião: Karling · Treinamento 1", date: "2026-12-15", time: "15:00", end: "15:45" });
    expect(toAppointment(req({ time: null }))).toBeNull();
  });
  it("soma dias", () => { expect(addDays("2026-12-31", 1)).toBe("2027-01-01"); });
});
