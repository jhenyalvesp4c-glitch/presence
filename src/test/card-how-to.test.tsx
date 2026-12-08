import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CardHowTo } from "@/components/ClientCardParts";

vi.mock("@/lib/data/client-setup", () => ({ receiveStep: vi.fn(), seedSetup: vi.fn() }));
vi.mock("@/lib/data/clients", () => ({ useSetClientNote: () => ({ mutate: vi.fn() }) }));
vi.mock("@/lib/data/client-default-tasks", () => ({ createDefaultTasks: vi.fn() }));
vi.mock("@/lib/data/tasks", () => ({ ensureClientCategory: vi.fn(), nextClientOrder: vi.fn(), useCreateTask: () => ({}), useToggleTask: () => ({}), useUpdateTask: () => ({}) }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));

describe("Como fazer no card do cliente", () => {
  it("abre o passo a passo com o texto pronto para copiar", () => {
    render(<CardHowTo hint={"Onde: CRM > Funis\nMensagem:\n```Mensagem\nOlá!\n```"} />);
    expect(screen.queryByText("Olá!")).toBeNull();
    fireEvent.click(screen.getByTestId("card-como-fazer-botao"));
    expect(screen.getByText("Olá!")).toBeTruthy(); expect(screen.getByLabelText("Copiar Mensagem")).toBeTruthy();
  });
  it("sem instruções, não mostra nada", () => { const { container } = render(<CardHowTo hint="  " />); expect(container.firstChild).toBeNull(); });
});
