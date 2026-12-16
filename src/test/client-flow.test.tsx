import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "@/lib/types";

vi.mock("@/components/StageChip", () => ({ StageChip: ({ task }: { task: { id: string } }) => <span data-testid={`chip-${task.id}`} /> }));
import { ClientFlow, ago, colOf } from "@/components/ClientFlow";

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();
const hAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const mk = (id: string, o: Partial<Task> = {}): Task => ({ id, title: `Tarefa ${id}`, done: false, priority: "media", client_id: "c1", created_at: hAgo(2), stage: null, waiting_since: null, waiting_kind: null, waiting_days: null, waiting_note: "", waiting_log: [], done_at: null, due_date: null, sub_mode: null, ...o }) as Task;
const clients = [{ id: "c1", name: "EduForm" }, { id: "c2", name: "Rede Marques" }];

describe("ago", () => {
  it("minutos, horas e dias", () => {
    expect(ago(hAgo(0), NOW)).toBe("agora");
    expect(ago(new Date(NOW - 20 * 60_000).toISOString(), NOW)).toBe("há 20 min");
    expect(ago(hAgo(3), NOW)).toBe("há 3 h");
    expect(ago(hAgo(24), NOW)).toBe("há 1 dia");
    expect(ago(hAgo(72), NOW)).toBe("há 3 dias");
    expect(ago(null, NOW)).toBe("");
  });
});

describe("colOf", () => {
  it("cada situação cai na sua coluna", () => {
    expect(colOf(mk("a", { stage: "enviar" }), NOW)).toBe("enviar");
    expect(colOf(mk("b", { waiting_since: hAgo(1), waiting_kind: "equipe" }), NOW)).toBe("equipe");
    expect(colOf(mk("c", { waiting_since: hAgo(1), waiting_kind: "cliente" }), NOW)).toBe("cliente");
    expect(colOf(mk("d", { stage: "retornar" }), NOW)).toBe("retornar");
    expect(colOf(mk("e", { stage: "verificar" }), NOW)).toBe("andamento");
    expect(colOf(mk("f"), NOW)).toBe("andamento");
  });
  it("concluída só aparece nos últimos 7 dias", () => {
    expect(colOf(mk("g", { done: true, done_at: hAgo(48) }), NOW)).toBe("feitas");
    expect(colOf(mk("h", { done: true, done_at: hAgo(24 * 9) }), NOW)).toBeNull();
  });
});

describe("ClientFlow", () => {
  const tasks = [mk("a", { stage: "enviar" }), mk("b", { client_id: "c2", waiting_since: hAgo(3), waiting_kind: "equipe" }), mk("c", { waiting_since: hAgo(5), waiting_kind: "cliente" }), mk("d", { stage: "verificar", due_date: "2026-12-10" }), mk("e", { done: true, done_at: hAgo(5) }), mk("x", { client_id: "outro" }), mk("y", { sub_mode: "par" })];
  const props = { tasks, clients, todayIso: "2026-12-16", now: NOW, onOpen: vi.fn() };
  it("mostra as colunas, os totais e só tarefas dos clientes do projeto (sem frentes)", () => {
    render(<ClientFlow {...props} />);
    expect(within(screen.getByTestId("fluxo-enviar")).getAllByTestId("fluxo-card")).toHaveLength(1);
    expect(within(screen.getByTestId("fluxo-equipe")).getByText("Rede Marques")).toBeTruthy();
    expect(within(screen.getByTestId("fluxo-cliente")).getAllByTestId("fluxo-card")).toHaveLength(1);
    expect(within(screen.getByTestId("fluxo-andamento")).getAllByTestId("fluxo-card")).toHaveLength(1);
    expect(within(screen.getByTestId("fluxo-feitas")).getAllByTestId("fluxo-card")).toHaveLength(1);
    expect(screen.getAllByTestId("fluxo-card")).toHaveLength(5);
    expect(screen.getByTestId("fluxo-total-ativas").textContent).toContain("4");
    expect(screen.getByTestId("fluxo-total-equipe").textContent).toContain("1");
    expect(screen.getByTestId("fluxo-total-comigo").textContent).toContain("2");
  });
  it("o card mostra quanto tempo faz, marca atrasada e abre o cliente ao clicar", () => {
    const onOpen = vi.fn();
    render(<ClientFlow {...props} onOpen={onOpen} />);
    expect(within(screen.getByTestId("fluxo-equipe")).getByText("há 3 h")).toBeTruthy();
    expect(within(screen.getByTestId("fluxo-andamento")).getByLabelText("Atrasada")).toBeTruthy();
    fireEvent.click(within(screen.getByTestId("fluxo-cliente")).getByTestId("fluxo-card"));
    expect(onOpen).toHaveBeenCalledWith("c1");
  });
  it("concluídas ficam limitadas a 6, com 'ver mais'", () => {
    const many = Array.from({ length: 8 }, (_, i) => mk(`f${i}`, { done: true, done_at: hAgo(i + 1) }));
    render(<ClientFlow {...props} tasks={many} />);
    expect(within(screen.getByTestId("fluxo-feitas")).getAllByTestId("fluxo-card")).toHaveLength(6);
    fireEvent.click(screen.getByTestId("fluxo-ver-mais"));
    expect(within(screen.getByTestId("fluxo-feitas")).getAllByTestId("fluxo-card")).toHaveLength(8);
  });
});
