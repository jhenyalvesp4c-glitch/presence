import { describe, expect, it } from "vitest";

import { SYSTEM } from "@/lib/training-ai";

describe("instruções do Orion para criar roteiros", () => {
  it("mantêm a voz de quem fala, atendem pedidos feitos dentro do texto e exigem completude", () => {
    expect(SYSTEM).toContain("VOZ DELA");
    expect(SYSTEM).toContain("PEDIDOS A VOCÊ DENTRO DO TEXTO");
    expect(SYSTEM).toContain("ABERTURA e ENCERRAMENTO");
    expect(SYSTEM).toContain("NADA PODE FICAR DE FORA");
    expect(SYSTEM).toContain("Checklist da aula");
  });
  it("sabem montar o formato enxuto: abertura, checklist e exemplos", () => {
    expect(SYSTEM).toContain("FORMATO ENXUTO");
    expect(SYSTEM).toContain("Checklist da aula");
    expect(SYSTEM).toContain("Exemplos");
    expect(SYSTEM).toContain("UM CARTÃO GRANDE POR ASSUNTO");
  });
  it("mantêm a fidelidade ao texto da usuária", () => { expect(SYSTEM).toContain("FIDELIDADE"); });
});
