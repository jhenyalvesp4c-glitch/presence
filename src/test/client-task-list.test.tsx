import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "@/lib/types";

vi.mock("@/components/ClientCardParts", () => ({
  CardNotes: ({ task }: { task: { id: string } }) => <div data-testid={`notas-${task.id}`} />,
  StepDoneButton: ({ taskId }: { taskId: string }) => <button data-testid={`concluir-${taskId}`} />,
}));
vi.mock("@/components/StageChip", () => ({ StageChip: ({ task }: { task: { id: string } }) => <span data-testid={`situacao-${task.id}`} /> }));
vi.mock("@/components/TaskSubs", () => ({ TaskSubs: ({ task }: { task: { id: string } }) => <span data-testid={`subs-${task.id}`} /> }));
vi.mock("@/components/TaskTimeline", () => ({ LastUpdate: () => null, TaskTimeline: ({ taskId }: { taskId: string }) => <span data-testid={`linha-${taskId}`} /> }));
import { ClientTaskList } from "@/components/ClientTaskList";

const mk = (id: string, extra: Partial<Task> = {}): Task => ({ id, title: `Tarefa ${id}`, description: null, category_id: null, priority: "media", due_date: null, due_time: null, done: false, done_at: null, position: 0, created_at: "2026-12-09T10:00:00Z", ...extra });
const props = { clientId: "c1", clientNote: "", todayIso: "2026-12-09", askWho: () => false, overdue: 0, today: 0 };

describe("ClientTaskList", () => {
  it("lista as tarefas uma debaixo da outra, com contador", () => {
    render(<ClientTaskList {...props} tasks={[mk("a"), mk("b")]} />);
    expect(screen.getAllByTestId("cliente-tarefa")).toHaveLength(2);
    expect(screen.getByText(/2 abertas/)).toBeTruthy();
    expect(screen.queryByTestId("cliente-tarefa-detalhe")).toBeNull();
  });
  it("clicar abre a tarefa e só uma fica aberta", () => {
    render(<ClientTaskList {...props} tasks={[mk("a"), mk("b")]} />);
    const [ta, tb] = screen.getAllByTestId("cliente-tarefa-abrir");
    fireEvent.click(ta!);
    expect(screen.getByTestId("notas-a")).toBeTruthy();
    expect(screen.queryByTestId("aguardando")).toBeNull();
    fireEvent.click(tb!);
    expect(screen.queryByTestId("notas-a")).toBeNull();
    expect(screen.getByTestId("notas-b")).toBeTruthy();
    fireEvent.click(tb!);
    expect(screen.queryByTestId("cliente-tarefa-detalhe")).toBeNull();
  });
  it("mostra situação e prazo na linha, e esconde o excedente", () => {
    const many = ["a", "b", "c", "d", "e", "f"].map((i) => mk(i));
    many[0] = mk("a", { waiting_since: new Date(Date.now() - 2 * 86_400_000).toISOString(), due_date: "2026-12-01" });
    render(<ClientTaskList {...props} tasks={many} />);
    // só o selo da situação e o prazo: sem painel de cobrança dentro do card
    expect(screen.getAllByTestId("situacao-a")).toHaveLength(1);
    expect(screen.queryByTestId("aguardando")).toBeNull();
    expect(screen.getByText(/Venceu 01\/12/)).toBeTruthy();
    expect(screen.getAllByTestId("cliente-tarefa")).toHaveLength(6);
  });
});

describe("seta de ver mais / ver menos", () => {
  it("a seta abre e fecha a tarefa sem deixar o clique chegar ao card", () => {
    const card = vi.fn();
    render(<div onClick={card}><ClientTaskList tasks={[{ id: "a", title: "A", done: false, created_at: "2026-12-15T10:00:00Z" } as never]} clientId="c" clientNote="" todayIso="2026-12-15" askWho={() => false} overdue={0} today={0} /></div>);
    const seta = screen.getByTestId("cliente-tarefa-seta");
    fireEvent.click(seta);
    expect(screen.getByTestId("cliente-tarefa").getAttribute("data-open")).toBe("true");
    fireEvent.click(seta);
    expect(screen.getByTestId("cliente-tarefa").getAttribute("data-open")).toBe("false");
    expect(card).not.toHaveBeenCalled();
  });
});
