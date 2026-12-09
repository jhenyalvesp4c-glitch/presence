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
  it("blocos ``` viram caixa com Copiar e campos viram linhas", () => {
    render(<HintView hint={"Onde: Conexões\n- Nome: Central\n- Cor: azul\nMensagem:\n```Mensagem do menu\nOlá, seja bem-vindo!\n```"} />);
    expect(screen.getByText("Olá, seja bem-vindo!")).toBeTruthy(); expect(screen.getByLabelText("Copiar Mensagem do menu")).toBeTruthy();
    expect(screen.getByText("Nome")).toBeTruthy(); expect(screen.getByText("Central")).toBeTruthy();
  });
  it("mostra a chave ativado/desativado só quando pedido (Aloha)", () => {
    const hint = "Onde: CRM > Configurações\n- Desativar: campos obrigatórios\n- Padrão: ativado\n- Fechar ticket: sempre ativado\n- Cor: preto";
    const { unmount } = render(<HintView hint={hint} toggles />);
    expect(screen.getAllByTestId("chave-ativada")).toHaveLength(2); expect(screen.getAllByTestId("chave-desativada")).toHaveLength(1);
    unmount();
    render(<HintView hint={hint} />);
    expect(screen.queryByTestId("chave-ativada")).toBeNull();
  });
});
