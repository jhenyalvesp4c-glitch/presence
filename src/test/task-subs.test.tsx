import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const set = { mutate: vi.fn(), isPending: false };
vi.mock("@/lib/data/tasks", () => ({ useSetSubtasks: () => set }));
import { TaskSubs } from "@/components/TaskSubs";

const subs = [{ id: "a", title: "Criar plano", done: true }, { id: "b", title: "Criar empresa", done: false }, { id: "c", title: "Criar usuário", done: false }];
const task = { id: "t1", done: false, sub_mode: null, subtasks: subs };

describe("TaskSubs", () => {
  beforeEach(() => set.mutate.mockClear());
  it("mostra as subtarefas, o progresso e risca as feitas", () => {
    render(<TaskSubs task={task} />);
    expect(screen.getAllByTestId("subtarefa")).toHaveLength(3);
    expect(screen.getByTestId("subtarefas-progresso").textContent).toContain("1/3");
    expect(screen.getAllByTestId("subtarefa")[0]!.getAttribute("data-done")).toBe("true");
  });
  it("marcar uma subtarefa grava só ela; a última conclui a tarefa-mãe", () => {
    const { rerender } = render(<TaskSubs task={task} />);
    fireEvent.click(screen.getAllByTestId("subtarefa-marcar")[1]!);
    const first = set.mutate.mock.calls[0]![0];
    expect(first.id).toBe("t1");
    expect(first.done).toBe(false);
    expect(first.subtasks.map((s: { done: boolean }) => s.done)).toEqual([true, true, false]);
    rerender(<TaskSubs task={{ ...task, subtasks: [subs[0]!, subs[1]!, { ...subs[2]!, done: false }].map((s, i) => (i < 2 ? { ...s, done: true } : s)) }} />);
    fireEvent.click(screen.getAllByTestId("subtarefa-marcar")[2]!);
    expect(set.mutate.mock.calls[1]![0].done).toBe(true);
  });
  it("acrescenta uma subtarefa com Enter e remove outra", () => {
    render(<TaskSubs task={task} />);
    fireEvent.click(screen.getByTestId("subtarefa-nova"));
    fireEvent.change(screen.getByTestId("subtarefa-texto"), { target: { value: "Enviar acessos" } });
    fireEvent.submit(screen.getByTestId("subtarefa-form"));
    const add = set.mutate.mock.calls[0]![0];
    expect(add.subtasks).toHaveLength(4);
    expect(add.subtasks[3].title).toBe("Enviar acessos");
    expect(add.done).toBe(false);
    fireEvent.click(screen.getAllByTestId("subtarefa-remover")[1]!);
    expect(set.mutate.mock.calls[1]![0].subtasks.map((s: { id: string }) => s.id)).toEqual(["a", "c"]);
  });
  it("sem subtarefas mostra só o convite", () => {
    render(<TaskSubs task={{ ...task, subtasks: [] }} />);
    expect(screen.queryByTestId("subtarefa")).toBeNull();
    expect(screen.queryByTestId("subtarefas-progresso")).toBeNull();
    expect(screen.getByTestId("subtarefa-nova")).toBeTruthy();
  });
});
