import { describe, expect, it } from "vitest";

import { clientInArea } from "@/lib/client-area";

describe("áreas Suporte e Implantação", () => {
  it("implantação mostra só quem está implantando, mesmo com tarefas", () => {
    expect(clientInArea("implantacao", true, 0)).toBe(true);
    expect(clientInArea("implantacao", true, 3)).toBe(true);
    expect(clientInArea("implantacao", false, 5)).toBe(false);
  });
  it("suporte mostra quem não está implantando", () => {
    expect(clientInArea("suporte", false, 0)).toBe(true);
    expect(clientInArea("suporte", false, 2)).toBe(true);
  });
  it("suporte inclui quem implanta só se tiver tarefa aberta", () => {
    expect(clientInArea("suporte", true, 0)).toBe(false);
    expect(clientInArea("suporte", true, 1)).toBe(true);
  });
});
