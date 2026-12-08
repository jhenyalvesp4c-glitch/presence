import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HintView } from "@/components/HintView";

describe("HintView", () => {
  it("separa Onde, Ligar e Deixar de fora em blocos e listas", () => {
    render(<HintView hint={"Onde: Administração > Configurações.\nLigar: Tag obrigatória; Assinatura.\nDeixar de fora (desligado): Avaliações; Mensagens [não verificado]."} />);
    expect(screen.getByText("Onde")).toBeTruthy(); expect(screen.getByText("Configurações")).toBeTruthy();
    expect(screen.getByText("Ligar")).toBeTruthy(); expect(screen.getByText("Tag obrigatória")).toBeTruthy();
    expect(screen.getByText("Deixar de fora")).toBeTruthy(); expect(screen.getByText("a confirmar")).toBeTruthy();
  });
  it("texto sem rótulos continua como parágrafo", () => {
    render(<HintView hint="Só um texto solto" />);
    expect(screen.getByText("Só um texto solto")).toBeTruthy();
  });
});
