import { describe, expect, it } from "vitest";

import { answerSchema, buildClientsSnapshot, SYSTEM } from "@/lib/clients-ai";

const t = (id: string, client_id: string, title: string, done = false, o: Record<string, unknown> = {}) => ({ id, client_id, title, done, ...o });

describe("perguntas sobre os clientes (IA)", () => {
  const clients = [{ id: "a", name: "Ampére", status: "ativo", notes: "Só atende de manhã" }, { id: "b", name: "Bela", status: "ativo", notes: "" }];
  const tasks = [t("1", "a", "Criar usuários", true), t("2", "a", "Aguardando horário de funcionamento", false, { description: "Pedi de novo hoje", due_date: "2026-11-20", client_order: 1 }), t("3", "b", "Enviar acessos")];
  const snap = buildClientsSnapshot(clients, tasks, [{ client_id: "a", name: "Jenny", role: "Gestora" }], "2026-11-30");
  it("resume cada polo: etapa atual, avisos, pessoas e progresso", () => {
    expect(snap[0]).toMatchObject({ id: "a", etapa: "Aguardando horário de funcionamento", aviso_da_etapa: "Pedi de novo hoje", aviso_geral: "Só atende de manhã", progresso: "1/2", atrasadas: 1, pessoas: ["Jenny (Gestora)"] });
    expect(snap[1]).toMatchObject({ id: "b", etapa: "Enviar acessos", progresso: "0/1" });
  });
  it("não leva dados pessoais nem senhas no resumo", () => {
    expect(JSON.stringify(snap)).not.toMatch(/senha|@|telefone|email/i);
  });
  it("a resposta da IA precisa vir no formato certo", () => {
    expect(answerSchema.safeParse({ resposta: "2 polos", clientes: ["a", "b"], tituloFiltro: "Aguardando horário" }).success).toBe(true);
    expect(answerSchema.safeParse({ resposta: "", clientes: [] }).success).toBe(false);
    expect(answerSchema.safeParse({ resposta: "ok", clientes: [], acoes: [{ tipo: "apagar_tudo", clienteId: "a", titulo: "x" }] }).success).toBe(false);
  });
  it("as instruções exigem não inventar, juntar jeitos de escrever e só agir se pedido", () => {
    expect(SYSTEM).toContain("MESMO CASO"); expect(SYSTEM).toContain("Nunca invente"); expect(SYSTEM).toContain("só se ela pediu");
  });
});

import { groupPending, normalizeGroups, titlesKey } from "@/lib/clients-ai";
describe("organizar tarefas pendentes por propósito", () => {
  const titles = ["Aguardando horário de funcionamento", "Solicitei horário de funcionamento", "Criar usuários"];
  it("confere a resposta: só títulos que existem, uma vez cada; o que sobra vira grupo", () => {
    const g = normalizeGroups(titles, [{ nome: "Horário de funcionamento", titulos: ["aguardando horário de funcionamento", "Solicitei horário de funcionamento", "Inventado", "Aguardando horário de funcionamento"] }]);
    expect(g).toEqual([{ nome: "Horário de funcionamento", titulos: ["Aguardando horário de funcionamento", "Solicitei horário de funcionamento"] }, { nome: "Criar usuários", titulos: ["Criar usuários"] }]);
  });
  it("conta os polos de cada grupo uma vez só", () => {
    const g = normalizeGroups(titles, [{ nome: "Horário", titulos: [titles[0]!, titles[1]!] }]);
    const r = groupPending(g, [{ clientId: "1", title: titles[0]! }, { clientId: "1", title: titles[1]! }, { clientId: "2", title: titles[1]! }, { clientId: "3", title: "Criar usuários" }]);
    expect(r[0]).toMatchObject({ label: "Horário", count: 2 }); expect(r[0]!.clientIds.sort()).toEqual(["1", "2"]); expect(r[1]).toMatchObject({ label: "Criar usuários", count: 1 });
  });
  it("a chave muda quando entra tarefa nova", () => { expect(titlesKey(["a", "b"])).toBe(titlesKey(["b", "a"])); expect(titlesKey(["a", "b"])).not.toBe(titlesKey(["a", "b", "c"])); });
});

import { readFileSync } from "node:fs";
describe("ata de entrevista", () => {
  const src = readFileSync("src/lib/meetings.functions.ts", "utf8");
  it("pede vaga, híbrido (quantos dias), salário e benefícios, perguntas e respostas e o que faltou saber", () => {
    for (const t of ["QUANTOS dias", "Remuneração e benefícios", "Perguntas e respostas", "Faltou saber", "escopo da vaga"]) expect(src).toContain(t);
  });
});
