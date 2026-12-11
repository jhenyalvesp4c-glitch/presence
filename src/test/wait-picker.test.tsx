import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { WaitPicker, emptyWait, waitFields, type WaitDraft } from "@/components/WaitPicker";

const NOW = new Date("2026-12-11T15:00:00Z");

describe("waitFields", () => {
  it("tarefa normal não leva campos de espera", () => { expect(waitFields(emptyWait, NOW)).toEqual({}); });
  it("aguardando equipe leva tipo, motivo, prazo e o primeiro registro do histórico", () => {
    const f = waitFields({ kind: "equipe", reason: " Preciso da liberação ", days: "3" }, NOW);
    expect(f).toMatchObject({ waiting_since: "2026-12-11T15:00:00.000Z", waiting_kind: "equipe", waiting_days: 3, waiting_note: "Preciso da liberação" });
    expect(f.waiting_log).toEqual([{ at: "2026-12-11T15:00:00.000Z", kind: "resposta", text: "Preciso da liberação" }]);
  });
  it("'não cobrar' deixa o prazo vazio", () => { expect(waitFields({ kind: "cliente", reason: "", days: "" }, NOW).waiting_days).toBeNull(); });
});

function Harness({ onChange }: { onChange: (v: WaitDraft) => void }) {
  const [v, setV] = useState<WaitDraft>(emptyWait);
  return <WaitPicker value={v} onChange={(n) => { setV(n); onChange(n); }} />;
}

describe("WaitPicker", () => {
  it("escolhe o tipo, mostra motivo e prazo, e volta para Normal", () => {
    let last: WaitDraft = emptyWait;
    render(<Harness onChange={(v) => { last = v; }} />);
    expect(screen.queryByTestId("espera-motivo")).toBeNull();
    fireEvent.click(screen.getByTestId("espera-equipe"));
    expect(last.kind).toBe("equipe");
    fireEvent.change(screen.getByTestId("espera-motivo"), { target: { value: "liberar" } });
    expect(last.reason).toBe("liberar");
    fireEvent.click(screen.getByTestId("espera-normal"));
    expect(last.kind).toBe("");
    expect(screen.queryByTestId("espera-motivo")).toBeNull();
  });
});
