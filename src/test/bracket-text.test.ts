import { describe, expect, it } from "vitest";

import { parseLeadingTags } from "@/components/BracketText";

describe("tags entre colchetes", () => {
  it("lê a lista de tags do começo e separa o resto do texto", () => {
    expect(parseLeadingTags("[Pedagogia] [Administração] [Enfermagem]. Com a tag, o filtro mostra todos.")).toEqual({ tags: ["Pedagogia", "Administração", "Enfermagem"], rest: "Com a tag, o filtro mostra todos." });
  });
  it("campos soltos numa frase não viram tags", () => {
    expect(parseLeadingTags("Oi! Aqui é a [seu nome] do polo [cidade]")).toBeNull();
    expect(parseLeadingTags("[só uma] tag")).toBeNull();
  });
});
