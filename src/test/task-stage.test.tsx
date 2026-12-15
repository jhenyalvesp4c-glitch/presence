import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clientFlags } from "@/lib/next-action";
import { STAGES, isMyTurn, stageOf } from "@/lib/task-stage";
import { emptyWait, waitFields } from "@/components/WaitPicker";

const set = { mutate: vi.fn(), isPending: false };
vi.mock("@/lib/data/tasks", () => ({ useStageActions: () => set }));
import { QuickWait, StageChip } from "@/components/StageChip";

const NOW = new Date(2026, 11, 15, 12, 0, 0).getTime();
const base = { id: "t1", done: false, stage: null, waiting_since: null, waiting_days: null, waiting_note: "", waiting_kind: null, waiting_log: [] };

describe("stageOf", () => {
  it("a espera tem prioridade sobre a situação escolhida", () => {
    expect(stageOf({ ...base, stage: "verificar", waiting_since: new Date(NOW).toISOString(), waiting_kind: "equipe" }, NOW)).toBe("equipe");
    expect(stageOf({ ...base, waiting_since: new Date(NOW).toISOString(), waiting_kind: "cliente" }, NOW)).toBe("cliente");
  });
  it("sem espera usa a situação escolhida; concluída não tem situação", () => {
    expect(stageOf({ ...base, stage: "retornar" }, NOW)).toBe("retornar");
    expect(stageOf(base, NOW)).toBeNull();
    expect(stageOf({ ...base, done: true, stage: "verificar" }, NOW)).toBeNull();
  });
  it("só é a minha vez em verificar, enviar e retornar", () => {
    expect(STAGES.filter((s) => isMyTurn(s.key)).map((s) => s.key)).toEqual(["verificar", "enviar", "retornar"]);
    expect(isMyTurn(null)).toBe(false);
  });
});

describe("visão 'Minha vez'", () => {
  it("entra o cliente com tarefa em que a vez é minha, e só ele", () => {
    const today = "2026-12-15";
    expect(clientFlags([{ ...base, title: "x", stage: "enviar" }], undefined, today, NOW).minhavez).toBe(true);
    expect(clientFlags([{ ...base, title: "x" }], undefined, today, NOW).minhavez).toBe(false);
    expect(clientFlags([{ ...base, title: "x", stage: "verificar", done: true }], undefined, today, NOW).minhavez).toBe(false);
    expect(clientFlags([{ ...base, title: "x", stage: "verificar", waiting_since: new Date(NOW).toISOString(), waiting_kind: "equipe" }], undefined, today, NOW).minhavez).toBe(false);
  });
});

describe("criação da tarefa", () => {
  it("'Eu verifico' e 'Enviar à equipe' gravam a situação sem iniciar espera", () => {
    expect(waitFields({ ...emptyWait, stage: "verificar" })).toEqual({ stage: "verificar" });
    expect(waitFields({ ...emptyWait, stage: "enviar" })).toEqual({ stage: "enviar" });
    expect(waitFields(emptyWait)).toEqual({});
    expect(waitFields({ ...emptyWait, kind: "equipe", reason: "x" }).waiting_kind).toBe("equipe");
  });
});

describe("selo da situação", () => {
  beforeEach(() => set.mutate.mockClear());
  it("mostra a situação e abre o menu com as cinco opções", () => {
    render(<StageChip task={{ ...base, stage: "enviar" }} />);
    expect(screen.getByTestId("situacao").textContent).toContain("Enviar à equipe");
    fireEvent.click(screen.getByTestId("situacao"));
    expect(screen.getAllByRole("menuitem").length).toBe(6);
  });
  it("escolher uma opção muda a situação da tarefa", () => {
    render(<StageChip task={{ ...base }} />);
    fireEvent.click(screen.getByTestId("situacao"));
    fireEvent.click(screen.getByTestId("situacao-equipe"));
    expect(set.mutate.mock.calls[0]![0]).toEqual({ id: "t1", to: "equipe" });
  });
  it("avisa o card quando a situação muda, para o cliente sair de 'A resolver'", () => {
    const moved = vi.fn();
    render(<StageChip task={{ ...base }} onMoved={moved} />);
    fireEvent.click(screen.getByTestId("situacao"));
    fireEvent.click(screen.getByTestId("situacao-cliente"));
    expect(moved).toHaveBeenCalledTimes(1);
    expect(set.mutate.mock.calls[0]![0]).toEqual({ id: "t1", to: "cliente" });
  });
  it("sem situação mostra o convite; concluída não mostra nada", () => {
    const { unmount } = render(<StageChip task={base} />);
    expect(screen.getByTestId("situacao").textContent).toContain("Situação");
    unmount();
    render(<StageChip task={{ ...base, done: true }} />);
    expect(screen.queryByTestId("situacao")).toBeNull();
  });
});

describe("filtros A resolver / Aguardando cliente / Aguardando equipe", () => {
  const today = "2026-12-15", at = new Date(NOW).toISOString();
  it("cada cliente cai no filtro certo, pelo estado das tarefas abertas", () => {
    const pend = { ...base, title: "a" }, cli = { ...base, id: "t2", title: "b", waiting_since: at, waiting_kind: "cliente" }, eq = { ...base, id: "t3", title: "c", waiting_since: at, waiting_kind: "equipe" };
    expect(clientFlags([pend], undefined, today, NOW)).toMatchObject({ aresolver: true, aguardcliente: false, aguardequipe: false });
    expect(clientFlags([cli], undefined, today, NOW)).toMatchObject({ aresolver: false, aguardcliente: true, aguardequipe: false });
    expect(clientFlags([eq], undefined, today, NOW)).toMatchObject({ aresolver: false, aguardcliente: false, aguardequipe: true });
    expect(clientFlags([pend, eq], undefined, today, NOW)).toMatchObject({ aresolver: true, aguardequipe: true });
    expect(clientFlags([{ ...pend, done: true }], undefined, today, NOW).aresolver).toBe(false);
  });
});

describe("botões rápidos no card", () => {
  beforeEach(() => set.mutate.mockClear());
  const t = (o: object) => ({ ...base, title: "Liberar conexão", ...o }) as never;
  it("mandam a próxima tarefa não enviada para aguardando cliente ou equipe", () => {
    const moved = vi.fn();
    render(<QuickWait tasks={[t({ id: "a" }), t({ id: "b" })]} onMoved={moved} />);
    fireEvent.click(screen.getByTestId("rapida-equipe"));
    expect(set.mutate.mock.calls[0]![0]).toEqual({ id: "a", to: "equipe" });
    fireEvent.click(screen.getByTestId("rapida-cliente"));
    expect(set.mutate.mock.calls[1]![0]).toEqual({ id: "a", to: "cliente" });
    expect(moved).toHaveBeenCalledTimes(2);
  });
  it("pulam o que já está aguardando e somem quando nada falta enviar", () => {
    const w = new Date().toISOString();
    const { unmount } = render(<QuickWait tasks={[t({ id: "a", waiting_since: w, waiting_kind: "cliente" }), t({ id: "b" })]} />);
    fireEvent.click(screen.getByTestId("rapida-equipe"));
    expect(set.mutate.mock.calls[0]![0]).toEqual({ id: "b", to: "equipe" });
    unmount();
    render(<QuickWait tasks={[t({ id: "a", waiting_since: w, waiting_kind: "equipe" })]} />);
    expect(screen.queryByTestId("espera-rapida")).toBeNull();
  });
});
