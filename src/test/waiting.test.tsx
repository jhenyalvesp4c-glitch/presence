import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientTaskStats, matchesAttention } from "@/lib/client-progress";
import { countWaiting, waitingInfo } from "@/lib/waiting";

const m = () => ({ mutate: vi.fn(), isPending: false });
const acts = { chase: { mutate: vi.fn(), isPending: false }, start: m(), ok: m(), doubt: m(), cancel: m() };
vi.mock("@/lib/data/tasks", () => ({ useWaitingActions: () => acts }));
import { WaitingPanel } from "@/components/WaitingPanel";

const NOW = new Date(2026, 11, 9, 12, 0, 0).getTime();
const ago = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

describe("waitingInfo", () => {
  it("sem espera", () => { expect(waitingInfo({ waiting_since: null }, NOW).waiting).toBe(false); });
  it("conta os dias e avisa quando passa do prazo", () => {
    expect(waitingInfo({ waiting_since: ago(0) }, NOW).label).toBe("desde hoje");
    expect(waitingInfo({ waiting_since: ago(1) }, NOW).label).toBe("há 1 dia");
    const i = waitingInfo({ waiting_since: ago(3), waiting_days: 2 }, NOW);
    expect(i.label).toBe("há 3 dias");
    expect(i.due).toBe(true);
    expect(waitingInfo({ waiting_since: ago(1), waiting_days: 2 }, NOW).due).toBe(false);
    expect(waitingInfo({ waiting_since: ago(9) }, NOW).due).toBe(false);
  });
});

describe("filtro aguardando", () => {
  const tasks = [{ client_id: "a", done: false, waiting_since: ago(1) }, { client_id: "a", done: true, waiting_since: null }, { client_id: "b", done: false }];
  it("só entra quem tem tarefa aberta esperando", () => {
    expect(countWaiting(tasks, "a")).toBe(1);
    expect(matchesAttention(clientTaskStats(tasks, "a", "2026-12-09"), "aguardando")).toBe(true);
    expect(matchesAttention(clientTaskStats(tasks, "b", "2026-12-09"), "aguardando")).toBe(false);
  });
});

describe("WaitingPanel", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(NOW); });
  afterEach(() => { vi.useRealTimers(); });
  it("marca que respondi, com o prazo para lembrar", () => {
    render(<WaitingPanel task={{ id: "t1", done: false }} />);
    fireEvent.click(screen.getByTestId("aguardando-iniciar"));
    fireEvent.change(screen.getByTestId("aguardando-texto"), { target: { value: "Não dá para importar" } });
    fireEvent.change(screen.getByTestId("aguardando-dias"), { target: { value: "3" } });
    fireEvent.click(screen.getByTestId("aguardando-confirmar"));
    expect(acts.start.mutate).toHaveBeenCalledWith({ id: "t1", note: "Não dá para importar", days: 3, kind: "cliente" }, expect.anything());
  });
  it("mostra a espera e os dois desfechos", () => {
    render(<WaitingPanel task={{ id: "t1", done: false, waiting_since: ago(3), waiting_days: 2, waiting_note: "Não dá" }} />);
    expect(screen.getByTestId("aguardando-tempo").textContent).toContain("há 3 dias");
    expect(screen.getByTestId("cobranca-selo").textContent).toContain("Cobrar hoje");
    expect(screen.getByTestId("cobranca-etapas")).toBeTruthy();
    fireEvent.click(screen.getByTestId("aguardando-ok"));
    expect(acts.ok.mutate).toHaveBeenCalledWith("t1", expect.anything());
    fireEvent.click(screen.getByTestId("aguardando-duvida"));
    fireEvent.change(screen.getByTestId("aguardando-duvida-texto"), { target: { value: "E o WhatsApp antigo?" } });
    fireEvent.click(screen.getByTestId("aguardando-duvida-ok"));
    expect(acts.doubt.mutate).toHaveBeenCalledWith({ id: "t1", text: "E o WhatsApp antigo?" }, expect.anything());
  });
  it("não aparece em tarefa concluída", () => {
    const { container } = render(<WaitingPanel task={{ id: "t1", done: true }} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("WaitingPanel: aguardando a equipe", () => {
  it("escolhe a equipe antes de aguardar e envia o tipo", () => {
    render(<WaitingPanel task={{ id: "t2", done: false }} />);
    fireEvent.click(screen.getByTestId("aguardando-iniciar"));
    fireEvent.click(screen.getByTestId("aguardando-tipo-equipe"));
    fireEvent.change(screen.getByTestId("aguardando-texto"), { target: { value: "Preciso da liberação" } });
    fireEvent.click(screen.getByTestId("aguardando-confirmar"));
    expect(acts.start.mutate).toHaveBeenCalledWith({ id: "t2", note: "Preciso da liberação", days: 2, kind: "equipe" }, expect.anything());
  });
  it("mostra o selo da equipe e o botão 'Equipe respondeu'", () => {
    render(<WaitingPanel task={{ id: "t3", done: false, waiting_since: new Date().toISOString(), waiting_kind: "equipe" }} />);
    expect(screen.getByTestId("aguardando-tipo").textContent).toBe("Aguardando equipe");
    expect(screen.getByTestId("aguardando-ok").textContent).toContain("Equipe respondeu");
  });
});

describe("WaitingPanel: cobrança da tarefa", () => {
  it("'Cobrei' registra a cobrança e a linha de etapas mostra quantas vezes", () => {
    const sinceIso = ago(4), cobrouIso = ago(1);
    render(<WaitingPanel task={{ id: "t9", done: false, waiting_since: sinceIso, waiting_days: 2, waiting_log: [{ at: cobrouIso, kind: "cobrou", text: "" }] }} />);
    expect(screen.getByTestId("cobranca-etapas").textContent).toContain("1×");
    fireEvent.click(screen.getByTestId("aguardando-cobrei"));
    expect(acts.chase.mutate).toHaveBeenCalledWith("t9", expect.anything());
  });
});
