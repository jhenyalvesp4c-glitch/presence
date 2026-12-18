import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { pauseActive } from "@/lib/data/client-pause";

const pause = vi.fn().mockResolvedValue(undefined), resume = vi.fn().mockResolvedValue(undefined);
vi.mock("@/lib/data/client-pause", async (orig) => ({ ...(await orig<typeof import("@/lib/data/client-pause")>()), pauseClient: (...a: unknown[]) => pause(...a), resumeClient: (...a: unknown[]) => resume(...a), useRefreshPauses: () => () => undefined }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), message: vi.fn() } }));

import { PauseClient } from "@/components/PauseClient";

describe("pausar até o retorno", () => {
  beforeEach(() => { pause.mockClear(); resume.mockClear(); });
  it("pausa sem data até eu retomar", async () => {
    render(<PauseClient clientId="c1" todayIso="2026-12-18" />);
    fireEvent.click(screen.getByTestId("cliente-pausar"));
    fireEvent.click(await screen.findByTestId("pausar-ate-retomar"));
    await waitFor(() => expect(pause).toHaveBeenCalledWith("c1", null));
  });
  it("pausa com data pronta (amanhã)", async () => {
    render(<PauseClient clientId="c1" todayIso="2026-12-18" />);
    fireEvent.click(screen.getByTestId("cliente-pausar"));
    fireEvent.click(await screen.findByTestId("pausar-2026-12-19"));
    await waitFor(() => expect(pause).toHaveBeenCalledWith("c1", "2026-12-19"));
  });
  it("cliente pausado mostra Retomar", async () => {
    render(<PauseClient clientId="c1" pause={{ at: "x", until: null }} todayIso="2026-12-18" />);
    fireEvent.click(screen.getByTestId("cliente-retomar"));
    await waitFor(() => expect(resume).toHaveBeenCalledWith("c1"));
  });
  it("a pausa com data termina sozinha; sem data só ao retomar", () => {
    expect(pauseActive(undefined, "2026-12-18")).toBe(false);
    expect(pauseActive({ at: "x", until: null }, "2026-12-18")).toBe(true);
    expect(pauseActive({ at: "x", until: "2026-12-19" }, "2026-12-18")).toBe(true);
    expect(pauseActive({ at: "x", until: "2026-12-18" }, "2026-12-18")).toBe(false);
  });
});
