import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Busy, MeetReq } from "@/lib/meeting-board";

const save = vi.fn(), removeBusy = vi.fn(), addBusy = vi.fn();
let reqs: MeetReq[] = [], busy: Busy[] = [];
vi.mock("@/lib/data/meeting-requests", () => ({
  useMeetingRequests: () => ({ data: reqs }), useMeetingBusy: () => ({ data: busy }),
  useMeetingActions: () => ({ save: { mutate: save, isPending: false }, remove: { mutate: vi.fn() }, addBusy: { mutate: addBusy }, removeBusy: { mutate: removeBusy } }),
}));
vi.mock("@/lib/data/clients", () => ({ useClients: () => ({ data: [{ id: "c1", name: "Karling" }] }) }));
vi.mock("@/lib/clipboard", () => ({ copyText: vi.fn(async () => true) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { MeetingBoard } from "@/components/MeetingBoard";
import { addDays, isoOf } from "@/lib/meeting-board";

const today = isoOf(new Date());
const r = (o: Partial<MeetReq>): MeetReq => ({ id: "a", projectId: "p", clientId: "c1", clientName: "Karling", topic: "Treinamento 1", status: "proposta", date: today, time: "15:00", duration: 60, attempts: [], askedAt: null, chaseMin: null, notes: "", ...o });
const mount = () => render(<QueryClientProvider client={new QueryClient()}><MeetingBoard projectId="p" /></QueryClientProvider>);

describe("quadro de horários de reunião", () => {
  beforeEach(() => { save.mockClear(); removeBusy.mockClear(); addBusy.mockClear(); reqs = []; busy = []; });

  it("a grade só mostra as confirmadas; o horário discutido não move o pedido de lugar", () => {
    reqs = [r({ id: "a", time: "15:00", status: "equipe" }), r({ id: "b", clientName: "Realize", time: "14:00", status: "confirmada" })];
    mount();
    expect(screen.getByTestId("hora-14").textContent).toContain("Realize");
    expect(screen.getByTestId("hora-15").textContent).not.toContain("Karling");
    expect(screen.getByTestId("a-resolver").textContent).toContain("Karling");
    expect(screen.getByTestId("filtro-equipe").textContent).toContain("1");
    expect(screen.getByTestId("filtro-confirmada").textContent).toContain("1");
  });
  it("lista todas as confirmadas, de todos os dias, em ordem e por dia", () => {
    const amanha = addDays(today, 1);
    reqs = [r({ id: "b", clientName: "Depois", date: amanha, time: "09:00", status: "confirmada" }), r({ id: "a", clientName: "Hoje 16", time: "16:00", status: "confirmada" }), r({ id: "c", clientName: "Hoje 10", time: "10:00", status: "confirmada" })];
    mount();
    const txt = screen.getByTestId("confirmadas").textContent!;
    expect(txt.indexOf("Hoje 10")).toBeLessThan(txt.indexOf("Hoje 16")); expect(txt.indexOf("Hoje 16")).toBeLessThan(txt.indexOf("Depois"));
    expect(screen.getAllByTestId("grupo-dia")).toHaveLength(2);
  });
  it("pedidos em aberto ficam fixos mesmo em outro dia", () => {
    reqs = [r({ id: "x", clientName: "Amanhã aberto", date: addDays(today, 1), time: "11:00", status: "equipe" })];
    mount();
    expect(screen.getByTestId("a-resolver").textContent).toContain("Amanhã aberto");
    fireEvent.click(screen.getByLabelText("Próximo dia"));
    expect(screen.getByTestId("a-resolver").textContent).toContain("Amanhã aberto");
  });
  it("mostra a equipe ocupada e avisa o conflito", () => {
    busy = [{ id: "x", date: today, start: "15:00", end: "16:00", label: "reunião da equipe" }];
    reqs = [r({ time: "15:00" })];
    mount();
    expect(screen.getByTestId("hora-15").textContent).toContain("Equipe ocupada 15h–16h");
    expect(screen.getByTestId("conflito").textContent).toContain("Choca com a equipe");
  });
  it("pedido sem horário vai para 'A resolver'", () => {
    reqs = [r({ id: "z", clientName: "Sem hora", time: null, date: null })];
    mount();
    expect(screen.getByTestId("a-resolver").textContent).toContain("Sem hora");
  });
  it("perguntar à equipe grava o estado, o momento e o prazo de cobrança", () => {
    reqs = [r({})];
    mount();
    fireEvent.click(screen.getByText("Perguntei à equipe"));
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "16:30" } });
    fireEvent.submit(screen.getByTestId("form-horario"));
    expect(save).toHaveBeenCalledTimes(1);
    const arg = save.mock.calls[0]![0] as MeetReq;
    expect(arg.status).toBe("equipe"); expect(arg.chaseMin).toBe(30); expect(typeof arg.askedAt).toBe("string"); expect(arg.time).toBe("16:30");
  });
  it("mostra o horário discutido e a observação do pedido", () => {
    reqs = [r({ status: "cliente", time: "14:00", notes: "Deyvi propôs 14:00" })];
    mount();
    expect(screen.getByTestId("horario-discutido").textContent).toContain("14h");
    expect(screen.getByTestId("horario-discutido").textContent).toContain("perguntei ao cliente");
    expect(screen.getByTestId("observacao").textContent).toContain("Deyvi propôs 14:00");
  });
  it("sem horário discutido avisa que ainda não tem", () => {
    reqs = [r({ status: "equipe", time: null })];
    mount();
    expect(screen.getByTestId("horario-discutido").textContent).toContain("ainda sem horário");
  });
  it("confirmar com horário e dia já definidos marca na hora", () => {
    reqs = [r({ status: "equipe", time: "15:00" })];
    mount();
    fireEvent.click(screen.getByTestId("confirmar"));
    expect(screen.queryByTestId("form-horario")).toBeNull();
    expect((save.mock.calls[0]![0] as MeetReq).status).toBe("confirmada");
  });
  it("confirmar sem horário pergunta qual ficou combinado e grava", () => {
    reqs = [r({ status: "equipe", time: null })];
    mount();
    fireEvent.click(screen.getByTestId("confirmar"));
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:30" } });
    fireEvent.submit(screen.getByTestId("form-horario"));
    const arg = save.mock.calls[0]![0] as MeetReq;
    expect(arg.status).toBe("confirmada"); expect(arg.time).toBe("09:30"); expect(arg.askedAt).toBeNull();
  });
  it("não deu: registra a tentativa e deixa para remarcar", () => {
    reqs = [r({})];
    mount();
    fireEvent.click(screen.getByTestId("nao-deu"));
    fireEvent.change(screen.getByLabelText("O que aconteceu"), { target: { value: "sai de reunião 12h30" } });
    fireEvent.submit(screen.getByTestId("form-nao-deu"));
    const arg = save.mock.calls[0]![0] as MeetReq;
    expect(arg.status).toBe("remarcar"); expect(arg.attempts[0]).toMatchObject({ time: "15:00", note: "sai de reunião 12h30" }); expect(arg.time).toBeNull();
  });
  it("avisa quando passou do prazo de cobrança", () => {
    reqs = [r({ status: "cliente", askedAt: new Date(Date.now() - 45 * 60000).toISOString(), chaseMin: 30 })];
    mount();
    expect(screen.getByTestId("cobranca").textContent).toContain("hora de cobrar");
    expect(screen.getByTestId("aviso-cobrar")).toBeTruthy();
  });
  it("filtra por situação", () => {
    reqs = [r({ id: "a", clientName: "Um", status: "equipe" }), r({ id: "b", clientName: "Dois", time: "16:00", status: "confirmada" })];
    mount();
    fireEvent.click(screen.getByTestId("filtro-confirmada"));
    expect(screen.queryByText("Um")).toBeNull(); expect(screen.getByTestId("grade-dia").textContent).toContain("Dois");
  });
  it("marca um horário ocupado da equipe", () => {
    mount();
    fireEvent.change(screen.getByLabelText("Início"), { target: { value: "12:00" } });
    fireEvent.change(screen.getByLabelText("Fim"), { target: { value: "13:00" } });
    fireEvent.submit(screen.getByTestId("form-ocupado"));
    expect(addBusy).toHaveBeenCalledWith({ date: today, start: "12:00", end: "13:00", label: "" }, expect.anything());
  });
  it("lista horários livres e navega entre os dias", () => {
    mount();
    expect(screen.getByTestId("horarios-livres")).toBeTruthy();
    const label = screen.getByTestId("dia-atual").textContent;
    fireEvent.click(screen.getByLabelText("Próximo dia"));
    expect(screen.getByTestId("dia-atual").textContent).not.toBe(label);
  });
  it("novo pedido pede o cliente e salva", () => {
    mount();
    fireEvent.click(screen.getByTestId("novo-pedido"));
    fireEvent.change(screen.getByPlaceholderText("Nome do cliente"), { target: { value: "Karling" } });
    fireEvent.submit(screen.getByTestId("salvar-pedido").closest("form")!);
    const arg = save.mock.calls[0]![0] as MeetReq;
    expect(arg.clientName).toBe("Karling"); expect(arg.clientId).toBe("c1"); expect(arg.status).toBe("proposta");
  });
});
