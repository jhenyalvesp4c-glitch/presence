import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { table: string; op: string; arg?: unknown; opts?: unknown }[] = [];
vi.mock("@/lib/data/appointments", () => ({ saveAppointment: vi.fn(async () => "task-1") }));
vi.mock("@/lib/data/db", () => {
  const chain = (table: string, op: string, arg?: unknown, opts?: unknown) => {
    calls.push({ table, op, arg, opts });
    const r: Record<string, unknown> = { data: [], error: null };
    const c: Record<string, unknown> = { eq: () => c, select: () => c, then: (f: (v: unknown) => unknown) => Promise.resolve(r).then(f) };
    return c;
  };
  return { must: (r: { data: unknown }) => r.data, supabase: { from: (table: string) => ({ update: (a: unknown) => chain(table, "update", a), upsert: (a: unknown, o: unknown) => chain(table, "upsert", a, o), delete: () => chain(table, "delete"), insert: (a: unknown) => chain(table, "insert", a), select: () => chain(table, "select") }) } };
});

import { scheduleClientMeeting } from "@/lib/data/client-meetings";

const base = { clientId: "c1", clientName: "Dsiacdata", projectId: "p1", dossierId: null, compId: undefined, title: "Reunião: Terminar a API", date: "2026-12-21", place: "", remind: [] as number[] };

describe("reunião do card também vai para Horários", () => {
  beforeEach(() => { calls.length = 0; });
  it("reunião com hora vira pedido confirmado ligado à tarefa", async () => {
    await scheduleClientMeeting({ ...base, kind: "reuniao", time: "10:00" });
    const up = calls.find((c) => c.table === "meeting_requests" && c.op === "upsert");
    expect(up?.arg).toMatchObject({ task_id: "task-1", client_id: "c1", status: "confirmada", meet_date: "2026-12-21", meet_time: "10:00", topic: "Terminar a API" });
    expect(up?.opts).toEqual({ onConflict: "task_id" });
  });
  it("sem hora ou treinamento não fica em Horários", async () => {
    await scheduleClientMeeting({ ...base, kind: "reuniao", time: "" });
    await scheduleClientMeeting({ ...base, kind: "treinamento", time: "09:00" });
    expect(calls.filter((c) => c.table === "meeting_requests" && c.op === "upsert")).toHaveLength(0);
    expect(calls.filter((c) => c.table === "meeting_requests" && c.op === "delete")).toHaveLength(2);
  });
});
