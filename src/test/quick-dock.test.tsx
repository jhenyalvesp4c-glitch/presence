import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrainingPresenter } from "@/components/training-presenter";
import type { Example, Script } from "@/lib/training-library";

Element.prototype.scrollTo = () => {};

const ex = (id: string, cat: string, group?: string): Example => ({ id, cat, ...(group ? { group } : {}), title: `Exemplo ${id}`, situation: "", text: `texto ${id}`, color: "violet" } as unknown as Example);
const examples = [ex("e1", "Tags"), ex("e2", "Anotações"), ex("e3", "O que é o Kanban", "Kanban"), ex("e4", "Kanban x Tags", "Kanban")];
const script: Script = { id: "s", title: "Treino", audience: "x", goal: "y", color: "violet", blocks: [
  { id: "b1", title: "Abertura", minutes: 2, show: [], examples: [] },
  { id: "b2", title: "Exemplos", minutes: 5, show: [], examples: ["e1", "e2", "e3", "e4"], why: ["Tags: para organizar", "Anotações: para lembrar"] },
] };
const mount = () => render(<TrainingPresenter script={script} examples={examples} shown={{}} onToggle={() => {}} onClose={() => {}} />);

describe("acesso rápido no treinamento", () => {
  it("aparece em qualquer slide, mesmo fora do bloco dos cards, com todos os cartões", () => {
    mount();
    const dock = screen.getByTestId("acesso-rapido");
    expect(dock.textContent).toContain("Tags"); expect(dock.textContent).toContain("Anotações"); expect(dock.textContent).toContain("Kanban");
  });
  it("abrir um cartão pela barra mostra a janela dele e troca de cartão sem fechar antes", () => {
    mount();
    const chip = (name: string) => screen.getAllByTestId("acesso-rapido-item").find((b) => b.textContent === name)!;
    fireEvent.click(chip("Tags"));
    expect(screen.getByTestId("grupo-exemplo-aberto").textContent).toContain("Tags");
    fireEvent.click(chip("Kanban"));
    expect(screen.queryByTestId("grupo-exemplo-aberto")).toBeNull();
    expect(screen.getByTestId("grupo-pai-aberto").textContent).toContain("Kanban");
    fireEvent.click(chip("Anotações"));
    expect(screen.getByTestId("grupo-exemplo-aberto").textContent).toContain("Anotações");
  });
  it("sem cartões agrupados, a barra não aparece", () => {
    render(<TrainingPresenter script={{ ...script, blocks: [script.blocks[0]!] }} examples={[]} shown={{}} onToggle={() => {}} onClose={() => {}} />);
    expect(screen.queryByTestId("acesso-rapido")).toBeNull();
  });
});
