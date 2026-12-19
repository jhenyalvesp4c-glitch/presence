import { describe, expect, it, vi } from "vitest";

const tables: string[] = [];
vi.mock("@/lib/data/db", () => {
  const chain = (table: string) => { tables.push(table); const c: Record<string, unknown> = { select: () => c, eq: () => c, then: (f: (v: unknown) => unknown) => Promise.resolve({ data: [{ id: "novo" }], error: null }).then(f) }; return c; };
  return { must: (r: { data: unknown }) => r.data, supabase: { from: (t: string) => ({ insert: () => chain(t), update: () => chain(t), select: () => chain(t) }) } };
});
const seed = vi.fn();
vi.mock("@/lib/data/client-setup", () => ({ seedSetup: seed }));
vi.mock("@/lib/data/client-default-tasks", () => ({ createDefaultTasks: seed }));

describe("criar cliente", () => {
  it("não cria implantação nem tarefas padrão sozinho", async () => {
    const src = await import("node:fs").then((f) => f.readFileSync("src/lib/data/clients.ts", "utf8"));
    const save = src.split("\n").find((l) => l.includes("save: m(async"))!;
    expect(save).not.toMatch(/seedSetup|createDefaultTasks/);
    expect(seed).not.toHaveBeenCalled();
    expect(tables).toEqual([]);
  });
});
