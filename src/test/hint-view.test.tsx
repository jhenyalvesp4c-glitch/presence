import { fireEvent, render, screen } from "@testing-library/react";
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

describe("hintFacts", () => {
  it("resume onde fica, textos, chaves e aviso sem abrir o passo", async () => {
    const { hintFacts } = await import("@/components/HintView");
    const f = hintFacts("O que fazer: abrir.\nOnde: Administração > Configurações > Setores.\nAntes: ter o nome.\nCampos:\n- Ativo: ativado\n- Cor: preto\n```Saudação\nOlá!\n```");
    expect(f.where).toBe("Configurações › Setores");
    expect(f.texts).toBe(1);
    expect(f.toggles).toBe(1);
    expect(f.warn).toBe(true);
    expect(hintFacts("Só um texto solto")).toEqual({ where: null, texts: 0, toggles: 0, warn: false, unverified: false });
  });
});

describe("HintView interativo", () => {
  const hint = "O que fazer: criar o plano.\nOnde: Configurações > Planos\nCampos:\n- Nome: razão social (não use o nome do responsável). Ex.: Alpha Polo - Plano Avançado\n- Público: desligado\n- Setores: 100\nAtenção: clique em Salvar.";
  it("separa o exemplo, mostra o progresso e deixa marcar cada campo", () => {
    sessionStorage.clear();
    render(<HintView hint={hint} toggles />);
    expect(screen.getByTestId("como-fazer-exemplo").textContent).toContain("Alpha Polo - Plano Avançado");
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByLabelText("0 de 3 feitos")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /Marcar Setores/ }));
    expect(screen.getByLabelText("1 de 3 feitos")).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: /Desmarcar Setores/ }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("clique em Salvar.")).toBeTruthy();
  });
  it("lembra o que foi marcado ao reabrir o mesmo passo", () => {
    sessionStorage.clear();
    const a = render(<HintView hint={hint} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Marcar Nome/ }));
    a.unmount();
    render(<HintView hint={hint} />);
    expect(screen.getByLabelText("1 de 3 feitos")).toBeTruthy();
  });
});

describe("HintView: exemplo entre parênteses", () => {
  it("não deixa parêntese sobrando no texto nem no exemplo", () => {
    sessionStorage.clear();
    render(<HintView hint={"Onde: Conexões\n- Nome (2 ou mais polos): nome da cidade/polo (Ex.: Floresta, Jundiaí)\n- IP: selecione o estado (Ex.: Paraná (PR), Dois Vizinhos) e a cidade"} />);
    const ex = screen.getAllByTestId("como-fazer-exemplo");
    expect(ex[0]!.textContent).toContain("Floresta, Jundiaí");
    expect(ex[0]!.textContent).not.toContain(")");
    expect(ex[1]!.textContent).toContain("Paraná (PR), Dois Vizinhos");
    expect(screen.getByText("nome da cidade/polo")).toBeTruthy();
    expect(screen.queryByText(/\($/)).toBeNull();
    expect(screen.getByText(/selecione o estado e a cidade/)).toBeTruthy();
  });
});
