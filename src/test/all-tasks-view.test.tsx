import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const tasks = [
  { id: "a", title: "Remarcar treinamento", description: null, category_id: null, priority: "alta", due_date: "2000-01-01", due_time: null, done: false, done_at: null, position: 0, created_at: "", client_id: "k1" },
  { id: "b", title: "Montar fluxo", description: null, category_id: null, priority: "media", due_date: null, due_time: null, done: false, done_at: null, position: 0, created_at: "", project_id: "p2" },
  { id: "c", title: "Feita antiga", description: null, category_id: null, priority: "baixa", due_date: "2000-01-01", due_time: null, done: true, done_at: null, position: 0, created_at: "", client_id: "k1" },
];
vi.mock("@/lib/data/tasks", () => ({
  useTasks: () => ({ data: tasks, isPending: false, isError: false }),
  useCategories: () => ({ data: [] }),
  useToggleTask: () => ({ mutate: vi.fn() }), useDeleteTask: () => ({ mutate: vi.fn() }), useUpdateTask: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/lib/data/all-tasks", () => ({
  useTaskScopes: () => ({ isPending: false, data: { projects: [{ id: "p1", name: "P4C", color: "violet" }, { id: "p2", name: "Aloha - CRM", color: "emerald" }], clients: [{ id: "k1", name: "Osasco", project_id: "p1" }] } }),
}));

import { AllTasksView } from "@/components/AllTasksView";

describe("página de tarefas de todos os projetos", () => {
  it("mostra as pendentes de todos os projetos, filtra por projeto e por situação", () => {
    render(<AllTasksView />);
    expect(screen.getByTestId("todas-pendentes").textContent).toBe("2");
    expect(screen.getAllByTestId("todas-tarefa")).toHaveLength(2);
    fireEvent.click(within(screen.getByTestId("todas-projetos")).getByText("Aloha - CRM"));
    expect(screen.getAllByTestId("todas-tarefa")).toHaveLength(1);
    fireEvent.click(screen.getByText("Limpar filtros"));
    fireEvent.click(within(screen.getByTestId("todas-situacao")).getByText("Concluídas"));
    expect(screen.getAllByTestId("todas-tarefa")).toHaveLength(1);
    expect(screen.getByText("Feita antiga")).toBeTruthy();
  });
});
