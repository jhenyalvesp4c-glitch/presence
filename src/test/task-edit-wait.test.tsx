import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const acts = { start: { mutate: vi.fn(), isPending: false }, ok: { mutate: vi.fn(), isPending: false }, doubt: { mutate: vi.fn(), isPending: false }, cancel: { mutate: vi.fn(), isPending: false } };
vi.mock("@/lib/data/tasks", () => ({ useWaitingActions: () => acts }));
vi.mock("@/components/TaskFiles", () => ({ TaskFilePicker: () => null, useTaskFiles: () => ({ busy: false, files: [], add: vi.fn(), remove: vi.fn(), upload: vi.fn(), pending: [], uploaded: [] }) }));

import { TaskEditDialog } from "@/components/TaskEditDialog";

const task = { id: "t1", title: "Criar os fluxos", done: false, priority: "media", category_id: null, description: "" } as never;
const props = { categories: [], saving: false, onClose: vi.fn(), onSave: vi.fn(), onDelete: vi.fn() };

describe("editar tarefa: cobrança", () => {
  it("mostra o bloco de aguardar retorno e deixa escolher cliente ou equipe", () => {
    render(<TaskEditDialog task={task} {...props} />);
    expect(screen.getByTestId("editar-aguardar")).toBeTruthy();
    fireEvent.click(screen.getByTestId("aguardando-iniciar"));
    fireEvent.click(screen.getByTestId("aguardando-tipo-equipe"));
    fireEvent.click(screen.getByTestId("aguardando-confirmar"));
    expect(acts.start.mutate).toHaveBeenCalledWith({ id: "t1", note: "", days: 2, kind: "equipe" }, expect.anything());
  });
  it("não mostra o bloco em tarefa concluída", () => {
    render(<TaskEditDialog task={{ ...(task as object), done: true } as never} {...props} />);
    expect(screen.queryByTestId("editar-aguardar")).toBeNull();
  });
});
