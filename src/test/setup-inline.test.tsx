import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SetupStep } from "@/lib/setup";

const mk = (key: string, phase: string, phaseIndex: number, position: number, over: Partial<SetupStep> = {}): SetupStep => ({ id: key, key, title: `Passo ${key}`, hint: "Como fazer " + key, phase, phaseIndex, position, status: "todo", note: "", doneAt: null, chaseDays: null, chaseMsg: "", chaseLog: [], createdAt: "2026-12-01T10:00:00Z", ...over });
const steps = [mk("a", "Acessos e usuários", 0, 0, { chaseDays: 1, chaseMsg: "Oi!", status: "doing", chaseLog: ["2026-12-05T10:00:00Z", "2026-12-05T11:00:00Z"] }), mk("b", "Acessos e usuários", 0, 1), mk("c", "Horário de funcionamento", 1, 0)];
const mutate = vi.fn(), m = () => ({ mutate, isPending: false });
vi.mock("@/lib/data/client-setup", () => ({
  useClientSetup: () => ({ data: steps, isPending: false, isError: false, isSuccess: true }),
  useSetupActions: () => ({ clear: m(), seed: m(), syncMissing: m(), switchPlaybook: m(), setStatusMany: m(), setStatus: m(), setNote: m(), addStep: m(), rename: m(), setHint: m(), move: m(), renamePhase: m(), removePhase: m(), addPhase: m(), remove: m(), chase: m(), request: m(), receive: m(), unchase: m(), unrequest: m(), setChase: m() }),
}));
vi.mock("@/lib/data/setup-templates", () => ({ useSetupTemplate: () => ({ data: { phases: [], custom: false }, isPending: false }), useSetupTemplateActions: () => ({ save: m() }) }));
vi.mock("@/lib/data/setup-playbooks", () => ({ useSetupPlaybooks: () => ({ data: [] }) }));
vi.mock("@/lib/data/clients", () => ({ useClients: () => ({ data: [] }) }));

describe("Implantação direto na ficha", () => {
  it("mostra as etapas e abre o passo ali mesmo (sem modo guiado)", async () => {
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    expect(screen.queryByText(/modo guiado/i)).toBeNull();
    expect(screen.getAllByTestId("implantacao-fase")).toHaveLength(2);
    expect(screen.getByTestId("passo-a")).toBeTruthy(); // etapa atual já aberta
    fireEvent.click(screen.getByTestId("passo-a"));
    expect(screen.getByTestId("passo-detalhe-a")).toBeTruthy();
    expect(screen.getByText(/Aguardando/, { selector: "b" })).toBeTruthy(); // já solicitado
    fireEvent.click(screen.getByTestId("cobrei"));
    expect(mutate).toHaveBeenCalledWith("a", expect.anything());
    fireEvent.click(screen.getByTestId("desfazer-cobranca")); // desfaz a cobrança errada
    expect(mutate).toHaveBeenCalledWith({ id: "a", at: "2026-12-05T11:00:00Z" }, expect.anything());
    vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getAllByTestId("desfazer-solicitacao")[0]!); // e a solicitação
    expect(mutate).toHaveBeenCalledWith("a", expect.anything());
    fireEvent.click(screen.getByTestId("passo-check-b"));
    expect(mutate).toHaveBeenCalledWith({ id: "b", status: "done" }, expect.anything());
  });

  it("remove a implantação inteira só depois de confirmar", async () => {
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    mutate.mockClear();
    const ask = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(screen.getByTestId("remover-implantacao"));
    expect(mutate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("remover-implantacao"));
    expect(mutate).toHaveBeenCalledTimes(1);
    ask.mockRestore();
  });

  it("mostra o card Agora, a trilha de etapas e filtra os passos", async () => {
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    expect(screen.getByTestId("implantacao-agora").textContent).toContain("Passo a");
    expect(screen.getByTestId("agora-abrir")).toBeTruthy();
    expect(screen.getByTestId("agora-concluir")).toBeTruthy();
    expect(screen.getByTestId("implantacao-trilha").querySelectorAll("button")).toHaveLength(2);
    const filtro = screen.getByTestId("implantacao-filtro");
    expect(filtro.textContent).toContain("Tudo");
    fireEvent.click(screen.getByRole("radio", { name: /Concluídos/ }));
    expect(screen.queryAllByTestId("implantacao-fase").length).toBeLessThanOrEqual(2);
    fireEvent.click(screen.getByRole("radio", { name: /Tudo/ }));
    expect(screen.getAllByTestId("implantacao-fase")).toHaveLength(2);
  });

  it("Concluir e avançar marca o passo atual como feito", async () => {
    mutate.mockClear();
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    fireEvent.click(screen.getByTestId("agora-concluir"));
    expect(mutate).toHaveBeenCalledWith({ id: "a", status: "done" }, expect.anything());
  });
});
