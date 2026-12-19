import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChaseBadge, ChaseLine } from "@/components/ChasePanel";

const agoIso = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const base = { kind: "cliente" as const, reason: "", enabled: true, requested: true, requestedAt: agoIso(3), count: 1, last: agoIso(2), due: true, msg: "Oi!" };
const noop = () => undefined;
const props = (over: Partial<Parameters<typeof ChaseLine>[0]> = {}) => ({ chase: base, onRequest: noop, onChase: noop, onReceive: noop, onUndoChase: noop, onUndoRequest: noop, ...over });

describe("cobrança no card", () => {
  it("selo no topo: 'Cobrar hoje' quando venceu e 'Aguardando' quando não", () => {
    const { rerender } = render(<ChaseBadge chase={base} />);
    expect(screen.getByTestId("cobranca-selo").textContent).toMatch(/Cobrar hoje/);
    rerender(<ChaseBadge chase={{ ...base, due: false }} />);
    expect(screen.getByTestId("cobranca-selo").textContent).toMatch(/Aguardando/);
    rerender(<ChaseBadge chase={{ ...base, requested: false }} />);
    expect(screen.queryByTestId("cobranca-selo")).toBeNull();
  });
  it("mostra as 3 etapas e esconde os 'desfazer' no menu ⋯", () => {
    const onUndoChase = vi.fn(), onChase = vi.fn(), onReceive = vi.fn();
    render(<ChaseLine {...props({ onUndoChase, onChase, onReceive })} />);
    expect(screen.getByTestId("cobranca-etapas").textContent).toMatch(/Pedido.*Cobrança.*Recebido/);
    expect(screen.queryByTestId("desfazer-cobranca")).toBeNull();
    fireEvent.click(screen.getByTestId("cobrei"));
    expect(onChase).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("recebi"));
    expect(onReceive).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("cobranca-mais"));
    fireEvent.click(screen.getByTestId("desfazer-cobranca"));
    expect(onUndoChase).toHaveBeenCalled();
  });
  it("sem cobrança ainda, o menu só tem 'Desfazer solicitação'", () => {
    render(<ChaseLine {...props({ chase: { ...base, count: 0, last: null, due: false } })} />);
    fireEvent.click(screen.getByTestId("cobranca-mais"));
    expect(screen.queryByTestId("desfazer-cobranca")).toBeNull();
    expect(screen.getByTestId("desfazer-solicitacao")).toBeTruthy();
  });
  it("selo e etapas mudam quando a espera é da equipe, com o motivo", () => {
    const eq = { ...base, kind: "equipe" as const, reason: "Não estou no grupo", due: false };
    const { rerender } = render(<ChaseBadge chase={eq} />);
    expect(screen.getByTestId("cobranca-selo").textContent).toMatch(/Aguardando equipe/);
    rerender(<ChaseLine {...props({ chase: eq })} />);
    expect(screen.getByTestId("cobranca-motivo-texto").textContent).toMatch(/Não estou no grupo/);
    expect(screen.getByTestId("cobranca-etapas").textContent).toMatch(/Equipe respondeu/);
    expect(screen.queryByTestId("cobranca-copiar")).toBeNull();
    expect(screen.getByTestId("recebi").textContent).toMatch(/Equipe respondeu/);
  });
  it("antes de pedir: escolhe cliente ou equipe e escreve o motivo opcional", () => {
    const onRequest = vi.fn();
    render(<ChaseLine {...props({ chase: { ...base, requested: false, requestedAt: null, count: 0, last: null, due: false }, onRequest })} />);
    fireEvent.click(screen.getByTestId("solicitei-equipe"));
    fireEvent.change(screen.getByTestId("cobranca-motivo"), { target: { value: "Não estou no grupo" } });
    fireEvent.click(screen.getByTestId("solicitei-confirmar"));
    expect(onRequest).toHaveBeenCalledWith("equipe", "Não estou no grupo");
    fireEvent.click(screen.getByTestId("solicitei"));
    fireEvent.click(screen.getByTestId("solicitei-confirmar"));
    expect(onRequest).toHaveBeenLastCalledWith("cliente", "");
  });
  it("edita o motivo depois de começar a espera", () => {
    const onSaveReason = vi.fn();
    render(<ChaseLine {...props({ chase: { ...base, reason: "" }, onSaveReason })} />);
    fireEvent.click(screen.getByTestId("cobranca-add-motivo"));
    fireEvent.change(screen.getByLabelText("Motivo da espera"), { target: { value: "Aguardando os nomes" } });
    fireEvent.click(screen.getByLabelText("Salvar motivo"));
    expect(onSaveReason).toHaveBeenCalledWith("Aguardando os nomes");
  });
});

describe("cobrança em etapa sem cobrança configurada", () => {
  const off = { enabled: false, requested: false, requestedAt: null, count: 0, last: null, dueAt: null, due: false, msg: "" } as never;
  it("liga a espera com o prazo escolhido", () => {
    const onRequest = vi.fn();
    render(<ChaseLine chase={off} onRequest={onRequest} onChase={vi.fn()} onReceive={vi.fn()} onUndoChase={vi.fn()} onUndoRequest={vi.fn()} />);
    fireEvent.click(screen.getByTestId("cobranca-ligar"));
    fireEvent.click(screen.getByTestId("solicitei-equipe"));
    fireEvent.change(screen.getByTestId("cobranca-dias"), { target: { value: "3" } });
    fireEvent.click(screen.getByTestId("solicitei-confirmar"));
    expect(onRequest).toHaveBeenCalledWith("equipe", "", 3);
  });
  it("o Espaço digitado no motivo não vaza para o card (que usa Espaço para abrir a ficha)", () => {
    const parentKey = vi.fn((e: React.KeyboardEvent) => { if (e.key === " ") e.preventDefault(); });
    render(<div onKeyDown={parentKey}><ChaseLine {...props({ chase: { ...base, requested: false } })} /></div>);
    fireEvent.click(screen.getByTestId("solicitei"));
    const input = screen.getByTestId("cobranca-motivo");
    const notPrevented = fireEvent.keyDown(input, { key: " " });
    expect(notPrevented).toBe(true);
    expect(parentKey).not.toHaveBeenCalled();
  });
});
