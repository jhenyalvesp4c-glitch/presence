import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FocusMenu } from "@/components/voice/FocusMenu";
import { FOREVER, isQuiet, quietUntil, setQuiet } from "@/lib/voice/quiet";

afterEach(() => { setQuiet(0); vi.useRealTimers(); });

describe("modo foco (Orion sem falar os avisos)", () => {
  it("silencia por um tempo e volta sozinho", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-08T10:00:00"));
    expect(isQuiet()).toBe(false);
    setQuiet(30);
    expect(isQuiet()).toBe(true);
    vi.setSystemTime(new Date("2026-12-08T10:31:00"));
    expect(isQuiet()).toBe(false); expect(quietUntil()).toBe(0);
  });
  it("fica em silêncio até desligar", () => { setQuiet("sempre"); expect(quietUntil()).toBe(FOREVER); setQuiet(0); expect(isQuiet()).toBe(false); });
  it("o botão liga e desliga", () => {
    render(<FocusMenu />);
    fireEvent.click(screen.getByTestId("modo-foco-botao"));
    fireEvent.click(screen.getByText("Até eu desligar"));
    expect(isQuiet()).toBe(true);
    fireEvent.click(screen.getByTestId("modo-foco-botao"));
    fireEvent.click(screen.getByTestId("modo-foco-desligar"));
    expect(isQuiet()).toBe(false);
  });
});
