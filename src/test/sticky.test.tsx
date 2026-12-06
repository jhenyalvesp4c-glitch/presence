import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { addItem, clearDone, editItem, removeItem, sanitizeItems, toggleItem } from "@/lib/sticky";

describe("lista do post-it", () => {
  it("adiciona no topo, marca, edita, apaga e limpa os feitos", () => {
    let l = addItem([], "  ligar para o cliente ");
    l = addItem(l, "enviar horário");
    expect(l.map((i) => i.text)).toEqual(["enviar horário", "ligar para o cliente"]);
    expect(addItem(l, "   ")).toBe(l);
    l = toggleItem(l, l[0]!.id);
    expect(l[0]!.done).toBe(true);
    expect(clearDone(l).map((i) => i.text)).toEqual(["ligar para o cliente"]);
    expect(editItem(l, l[1]!.id, "ligar amanhã")[1]!.text).toBe("ligar amanhã");
    expect(editItem(l, l[1]!.id, "  ")).toHaveLength(1);
    expect(removeItem(l, l[0]!.id)).toHaveLength(1);
  });
  it("ignora lixo vindo do banco", () => {
    expect(sanitizeItems([{ id: "a", text: " ok ", done: 1 }, { id: 2, text: "x" }, null, { id: "b", text: "  " }])).toEqual([{ id: "a", text: "ok", done: true }]);
    expect(sanitizeItems("nada")).toEqual([]);
  });
});

const save = vi.fn();
let data = [{ id: "a", text: "Mandar o horário", done: false }, { id: "b", text: "Feito antigo", done: true }];
vi.mock("@/lib/data/sticky", () => ({ useSticky: () => ({ data, isPending: false, isSuccess: true }), useSaveSticky: () => ({ mutate: save }) }));
import { PostIt } from "@/components/PostIt";

describe("post-it", () => {
  it("mostra os lembretes e adiciona, limpa os feitos", () => {
    render(<PostIt projectId="p" />);
    expect(screen.getAllByTestId("postit-item")).toHaveLength(2);
    fireEvent.change(screen.getByTestId("postit-novo"), { target: { value: "Ligar para Osasco" } });
    fireEvent.submit(screen.getByTestId("postit-novo").closest("form")!);
    expect((save.mock.calls[0]![0] as { text: string }[])[0]!.text).toBe("Ligar para Osasco");
    fireEvent.click(screen.getByTestId("postit-limpar"));
    expect((save.mock.calls[1]![0] as unknown[]).length).toBe(1);
  });
});
