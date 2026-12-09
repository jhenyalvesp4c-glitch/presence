import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FollowStrip } from "@/components/FollowStrip";
import { followMsg } from "@/lib/data/client-setup";
import { followInfo } from "@/lib/setup";

const at = (d: number, h = 10) => new Date(2026, 11, d, h, 0, 0).getTime();
const base = { followDays: 7, followStartedAt: new Date(2026, 11, 1, 9, 0, 0).toISOString(), followLog: [] as string[] };

describe("followInfo", () => {
  it("sem acompanhamento ou sem início", () => {
    expect(followInfo({ followDays: null, followStartedAt: null, followLog: [] }, at(1)).enabled).toBe(false);
    const i = followInfo({ ...base, followStartedAt: null }, at(1));
    expect(i.enabled && !i.started).toBe(true);
  });
  it("conta o dia, marca e acusa dia sem mensagem", () => {
    const i = followInfo({ ...base, followLog: ["2026-12-01", "2026-12-03"] }, at(4));
    expect(i.day).toBe(4);
    expect(i.marked).toEqual([1, 3]);
    expect(i.missed).toEqual([2]);
    expect(i.todayMarked).toBe(false);
    expect(followInfo({ ...base, followLog: ["2026-12-04"] }, at(4)).todayMarked).toBe(true);
  });
  it("depois do último dia fica encerrado", () => {
    const i = followInfo(base, at(20));
    expect(i.over).toBe(true);
    expect(i.day).toBe(7);
    expect(followInfo({ ...base, followLog: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"] }, at(7)).allDone).toBe(true);
  });
});

describe("followMsg", () => {
  const hint = "O que fazer: acompanhar.\n\n```Dia 1\nOi! Conseguiu ler o QR Code?\n```\n```Dia 2\nComo está o uso?\n```";
  it("acha a mensagem do dia", () => {
    expect(followMsg(hint, 1)).toBe("Oi! Conseguiu ler o QR Code?");
    expect(followMsg(hint, 2)).toBe("Como está o uso?");
    expect(followMsg(hint, 3)).toBe("");
    expect(followMsg(hint, 0)).toBe("");
  });
});

describe("FollowStrip", () => {
  it("não aparece sem acompanhamento", () => {
    const { container } = render(<FollowStrip info={followInfo({ followDays: null }, at(1))} msg="" onStart={vi.fn()} onMark={vi.fn()} />);
    expect(container.innerHTML).toBe("");
  });
  it("inicia e marca o dia", () => {
    const onStart = vi.fn(), onMark = vi.fn();
    const { rerender } = render(<FollowStrip info={followInfo({ ...base, followStartedAt: null }, at(1))} msg="" onStart={onStart} onMark={onMark} />);
    fireEvent.click(screen.getByText("Iniciar acompanhamento"));
    expect(onStart).toHaveBeenCalled();
    rerender(<FollowStrip info={followInfo(base, at(3))} msg="Oi" onStart={onStart} onMark={onMark} />);
    expect(screen.getByTestId("acompanhamento-dia").textContent).toBe("Dia 3 de 7");
    fireEvent.click(screen.getByTestId("acompanhamento-marcar"));
    expect(onMark).toHaveBeenCalled();
    expect(screen.getByTestId("acompanhamento-copiar")).toBeTruthy();
  });
});
