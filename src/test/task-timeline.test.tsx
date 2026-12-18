import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { groupUpdates, type TaskUpdate } from "@/lib/task-updates";

const add = vi.fn(), remove = vi.fn(), stage = vi.fn();
let data: Map<string, TaskUpdate[]> = new Map();
vi.mock("@/lib/data/task-updates", () => ({
  useTaskUpdates: () => ({ data }),
  useTaskUpdateActions: () => ({ add: { mutate: (v: unknown, o?: { onSuccess?: () => void }) => { add(v); o?.onSuccess?.(); }, isPending: false }, remove: { mutate: (id: string) => remove(id) } }),
}));
vi.mock("@/lib/data/tasks", () => ({ useStageActions: () => ({ mutate: (v: unknown) => stage(v) }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), message: vi.fn() } }));

import { LastUpdate, TaskTimeline } from "@/components/TaskTimeline";

const u = (id: string, kind: TaskUpdate["kind"], text: string, at: string): TaskUpdate => ({ id, task_id: "t1", kind, text, created_at: at });

describe("linha do tempo da tarefa", () => {
  beforeEach(() => { add.mockClear(); remove.mockClear(); stage.mockClear(); data = new Map(); });
  it("agrupa por tarefa, do mais novo para o mais antigo", () => {
    const g = groupUpdates([u("a", "obs", "1", "2026-12-17T10:00:00Z"), u("b", "obs", "2", "2026-12-18T10:00:00Z")]);
    expect(g.get("t1")!.map((x) => x.id)).toEqual(["b", "a"]);
  });
  it("mostra as atualizações em ordem e a última no card", () => {
    data = groupUpdates([u("a", "enviei_equipe", "Enviei o backup", "2026-12-17T10:00:00Z"), u("b", "equipe_respondeu", "Ainda analisando", new Date().toISOString())]);
    render(<><LastUpdate taskId="t1" /><TaskTimeline taskId="t1" /></>);
    expect(screen.getAllByTestId("atualizacao").map((x) => x.getAttribute("data-kind"))).toEqual(["equipe_respondeu", "enviei_equipe"]);
    expect(screen.getByTestId("ultima-atualizacao").textContent).toMatch(/Equipe respondeu.*Ainda analisando/);
  });
  it("registra uma atualização e muda a situação junto", async () => {
    render(<TaskTimeline taskId="t1" />);
    fireEvent.click(screen.getByTestId("tipo-enviei_equipe"));
    fireEvent.change(screen.getByTestId("atualizacao-texto"), { target: { value: "Mandei no grupo" } });
    fireEvent.click(screen.getByTestId("atualizacao-salvar"));
    await waitFor(() => expect(add).toHaveBeenCalledWith({ taskId: "t1", kind: "enviei_equipe", text: "Mandei no grupo" }));
    expect(stage).toHaveBeenCalledWith({ id: "t1", to: "equipe" });
  });
  it("sem marcar 'mudar a situação', só registra", async () => {
    render(<TaskTimeline taskId="t1" />);
    fireEvent.click(screen.getByTestId("tipo-cliente_respondeu"));
    fireEvent.click(screen.getByTestId("atualizacao-mover"));
    fireEvent.change(screen.getByTestId("atualizacao-texto"), { target: { value: "Respondeu" } });
    fireEvent.click(screen.getByTestId("atualizacao-salvar"));
    await waitFor(() => expect(add).toHaveBeenCalled());
    expect(stage).not.toHaveBeenCalled();
  });
  it("não registra nota vazia e apaga uma atualização", () => {
    data = groupUpdates([u("a", "obs", "x", "2026-12-17T10:00:00Z")]);
    render(<TaskTimeline taskId="t1" />);
    fireEvent.click(screen.getByTestId("tipo-obs"));
    fireEvent.click(screen.getByTestId("atualizacao-salvar"));
    expect(add).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("atualizacao-apagar"));
    expect(remove).toHaveBeenCalledWith("a");
  });
});
