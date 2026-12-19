import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const seed = vi.fn(), m = () => ({ mutate: seed, isPending: false });
vi.mock("@/lib/data/client-setup", () => ({
  useClientSetup: () => ({ data: [], isPending: false, isError: false, isSuccess: true }),
  useSetupActions: () => ({ seed: m(), clear: m() }),
}));
vi.mock("@/lib/data/setup-templates", () => ({ useSetupTemplate: () => ({ data: { phases: [{ id: "p", name: "Etapa", tone: "cyan", steps: [] }], custom: false }, isPending: false }), useSetupTemplateActions: () => ({ save: m() }) }));
vi.mock("@/lib/data/setup-playbooks", () => ({ useSetupPlaybooks: () => ({ data: [] }) }));
vi.mock("@/lib/data/clients", () => ({ useClients: () => ({ data: [] }) }));

describe("cliente sem implantação", () => {
  it("abrir a ficha não cria a implantação sozinha; só pelo botão", async () => {
    const { SetupSummary } = await import("@/components/SetupGuide");
    render(<SetupSummary clientId="c1" projectId="p" />);
    expect(screen.getByTestId("implantacao-vazia")).toBeTruthy();
    expect(seed).not.toHaveBeenCalled();
  });
});
