import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/data/tasks", () => ({ useUpdateTask: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock("@/lib/data/clients", () => ({ useSetClientNote: () => ({ mutate: vi.fn(), isPending: false }) }));
import { CardNotes } from "@/components/ClientCardParts";

const longo = Array.from({ length: 10 }, (_, i) => `Linha ${i + 1} da mensagem`).join("\n");
const step = (note: string) => ({ note, noteAt: null, save: async () => undefined });

describe("avisos do card", () => {
  it("texto curto não tem 'ver mais'", () => {
    render(<CardNotes clientId="c" clientNote="" step={step("Pedi de novo hoje")} />);
    expect(screen.queryByTestId("aviso-ver-mais")).toBeNull();
  });
  it("texto longo fica recolhido, expande com 'ver mais' e copia o texto inteiro", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<CardNotes clientId="c" clientNote="" step={step(longo)} />);
    expect(screen.getByTestId("aviso-conteudo").className).toContain("line-clamp-4");
    fireEvent.click(screen.getByTestId("aviso-ver-mais"));
    expect(screen.getByTestId("aviso-conteudo").className).not.toContain("line-clamp-4");
    expect(screen.getByTestId("aviso-ver-mais").textContent).toBe("ver menos");
    fireEvent.click(screen.getByTestId("aviso-copiar"));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(longo));
  });
});
