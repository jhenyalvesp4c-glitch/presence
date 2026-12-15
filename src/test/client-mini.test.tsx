import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ClientCompactList, ClientLanes, NextActionBar, type MiniItem } from "@/components/ClientMini";

const item = (id: string, kind: MiniItem["action"]["kind"], over: Partial<MiniItem> = {}): MiniItem => ({ id, name: `Cliente ${id}`, initials: "CL", color: "var(--violet)", action: { kind, label: `Fazer ${id}`, detail: "detalhe" }, pct: 40, selected: false, ...over });

describe("NextActionBar", () => {
  it("mostra o tipo, o que fazer e abre ao clicar sem propagar", () => {
    const onOpen = vi.fn(), parent = vi.fn();
    render(<div onClick={parent}><NextActionBar a={{ kind: "cobrar", label: "Nomes dos acessos", detail: "cobrar cliente · há 2 dias" }} onOpen={onOpen} /></div>);
    const b = screen.getByTestId("proxima-acao");
    expect(b.textContent).toContain("Cobrar"); expect(b.textContent).toContain("Nomes dos acessos"); expect(b.getAttribute("data-kind")).toBe("cobrar");
    fireEvent.click(b);
    expect(onOpen).toHaveBeenCalledTimes(1); expect(parent).not.toHaveBeenCalled();
  });
});

describe("lista compacta e quadro", () => {
  const items = [item("a", "atrasada"), item("b", "implantar"), item("c", "aguardando"), item("d", "tarefa"), item("e", "emdia"), item("f", "hoje")];
  it("compacto: uma linha por cliente e abre com o tipo da ação", () => {
    const onOpen = vi.fn();
    render(<ClientCompactList items={items} onOpen={onOpen} />);
    expect(screen.getAllByTestId(/^cliente-/)).toHaveLength(6);
    fireEvent.click(screen.getByTestId("cliente-b"));
    expect(onOpen).toHaveBeenCalledWith("b", "implantar");
  });
  it("quadro: cada cliente cai na coluna da sua próxima ação", () => {
    render(<ClientLanes items={items} onOpen={() => undefined} />);
    expect(screen.getByTestId("coluna-hoje").textContent).toContain("Cliente a");
    expect(screen.getByTestId("coluna-hoje").textContent).toContain("Cliente f");
    expect(screen.getByTestId("coluna-implantar").textContent).toContain("Cliente b");
    expect(screen.getByTestId("coluna-aguardando").textContent).toContain("Cliente c");
    expect(screen.getByTestId("coluna-tarefa").textContent).toContain("Cliente d");
    expect(screen.getByTestId("coluna-emdia").textContent).toContain("Cliente e");
  });
  it("coluna vazia diz que não há nada", () => {
    render(<ClientLanes items={[item("a", "tarefa")]} onOpen={() => undefined} />);
    expect(screen.getByTestId("coluna-implantar").textContent).toContain("Nada aqui");
  });
});
