import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ProjectSwitch } from "@/components/ClientsView";

const projs = [{ id: "aloha", name: "Aloha - CRM", color: "violet" }, { id: "p4c", name: "P4C", color: "cyan" }];

describe("troca de projeto na lista de clientes", () => {
  it("marca o projeto atual e troca ao clicar no outro", () => {
    const onSwitch = vi.fn();
    render(<ProjectSwitch projects={projs} current="aloha" onSwitch={onSwitch} />);
    expect(screen.getByTestId("projeto-aloha").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByTestId("projeto-p4c").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByTestId("projeto-p4c"));
    expect(onSwitch).toHaveBeenCalledWith("p4c");
  });
  it("clicar no projeto atual não faz nada", () => {
    const onSwitch = vi.fn();
    render(<ProjectSwitch projects={projs} current="aloha" onSwitch={onSwitch} />);
    fireEvent.click(screen.getByTestId("projeto-aloha"));
    expect(onSwitch).not.toHaveBeenCalled();
  });
  it("com um projeto só, a chave não aparece", () => {
    render(<ProjectSwitch projects={[projs[0]!]} current="aloha" onSwitch={() => undefined} />);
    expect(screen.queryByTestId("troca-projeto")).toBeNull();
  });
});
