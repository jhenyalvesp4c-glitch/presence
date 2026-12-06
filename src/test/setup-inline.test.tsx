import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SetupStep } from "@/lib/setup";

const mk = (key: string, phase: string, phaseIndex: number, position: number, over: Partial<SetupStep> = {}): SetupStep => ({ id: key, key, title: `Passo ${key}`, hint: "Como fazer " + key, phase, phaseIndex, position, status: "todo", note: "", doneAt: null, chaseDays: null, chaseMsg: "", chaseLog: [], createdAt: "2026-12-01T10:00:00Z", ...over });
const steps = [mk("a", "Acessos e usuários", 0, 0, { chaseDays: 1, chaseMsg: "Oi!" }), mk("b", "Acessos e usuários", 0, 1), mk("c", "Horário de funcionamento", 1, 0)];
const mutate = vi.fn(), m = () => ({ mutate, isPending: false });
vi.mock("@/lib/data/client-setup", () => ({
  useClientSetup: () => ({ data: steps, isPending: false, isError: false, isSuccess: true }),
  useSetupActions: () => ({ seed: m(), setStatus: m(), setNote: m(), addStep: m(), rename: m(), setHint: m(), move: m(), renamePhase: m(), removePhase: m(), addPhase: m(), remove: m(), chase: m(), request: m(), receive: m(), setChase: m() }),
}));
vi.mock("@/lib/data/setup-templates", () => ({ useSetupTemplate: () => ({ data: { phases: [], custom: false }, isPending: false }), useSetupTemplateActions: () => ({ save: m() }) }));

describe("Implantação direto na ficha", () => {
  it("mostra as etapas e abre o passo ali mesmo (sem modo guiado)", async () => {
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    expect(screen.queryByText(/modo guiado/i)).toBeNull();
    expect(screen.getAllByTestId("implantacao-fase")).toHaveLength(2);
    expect(screen.getByText("Passo a")).toBeTruthy(); // etapa atual já aberta
    fireEvent.click(screen.getByTestId("passo-a"));
    expect(screen.getByTestId("passo-detalhe-a")).toBeTruthy();
    expect(screen.getByTestId("solicitei")).toBeTruthy(); // passo com cobrança: Solicitei
    fireEvent.click(screen.getByTestId("solicitei"));
    expect(mutate).toHaveBeenCalledWith("a", expect.anything());
    fireEvent.click(screen.getByTestId("passo-check-b"));
    expect(mutate).toHaveBeenCalledWith({ id: "b", status: "done" }, expect.anything());
  });
});
