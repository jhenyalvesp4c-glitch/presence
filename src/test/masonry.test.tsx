import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Masonry } from "@/components/Masonry";

describe("Masonry", () => {
  it("reparte da esquerda para a direita: o 1º, 2º e 3º ficam na primeira linha", () => {
    render(<Masonry cols={3} testId="m">{["a", "b", "c", "d", "e"].map((x) => <p key={x}>{x}</p>)}</Masonry>);
    const cols = Array.from(screen.getByTestId("m").children).map((c) => Array.from(c.children).map((p) => p.textContent));
    expect(cols).toEqual([["a", "d"], ["b", "e"], ["c"]]);
  });
  it("uma coluna só mantém a ordem", () => {
    render(<Masonry cols={1} testId="m">{["a", "b", "c"].map((x) => <p key={x}>{x}</p>)}</Masonry>);
    expect(Array.from(screen.getByTestId("m").children[0]!.children).map((p) => p.textContent)).toEqual(["a", "b", "c"]);
  });
  it("no modo linhas, os cards ficam lado a lado na mesma linha e na ordem", () => {
    render(<Masonry cols={3} linhas testId="m">{["a", "b", "c", "d", "e"].map((x) => <p key={x}>{x}</p>)}</Masonry>);
    const g = screen.getByTestId("m");
    expect(Array.from(g.children).map((p) => p.textContent)).toEqual(["a", "b", "c", "d", "e"]);
    expect((g as HTMLElement).style.gridTemplateColumns).toContain("repeat(3");
  });
});
