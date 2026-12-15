import { describe, expect, it } from "vitest";

import { clientInArea } from "@/lib/client-area";

describe("áreas Suporte e Implantação", () => {
  it("implantação mostra só quem está implantando, mesmo com tarefas", () => {
    expect(clientInArea("implantacao", true, 0)).toBe(true);
    expect(clientInArea("implantacao", true, 3)).toBe(true);
    expect(clientInArea("implantacao", false, 5)).toBe(false);
  });
  it("suporte mostra só quem tem tarefa aberta", () => {
    expect(clientInArea("suporte", false, 2)).toBe(true);
    expect(clientInArea("suporte", true, 1)).toBe(true);
    expect(clientInArea("suporte", false, 0)).toBe(false);
    expect(clientInArea("suporte", true, 0)).toBe(false);
  });
  it("sem tarefa, o cliente de suporte só aparece ao buscar ou em 'Em dia', e nunca se está só implantando", () => {
    expect(clientInArea("suporte", false, 0, true)).toBe(true);
    expect(clientInArea("suporte", true, 0, true)).toBe(false);
  });
});
