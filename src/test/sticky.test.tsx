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

const save = vi.fn(), del = vi.fn();
const note = { noteId: "main", color: "amarelo", title: "Lembretes", items: [{ id: "a", text: "Mandar o horário", done: false }, { id: "b", text: "Feito antigo", done: true }] };
vi.mock("@/lib/data/sticky", () => ({ useStickyNotes: () => ({ data: [note, { noteId: "x", color: "rosa", title: "Ideias", items: [] }] }), useSaveStickyNote: () => ({ mutate: save }), useDeleteStickyNote: () => ({ mutate: del }) }));
import { PostIt } from "@/components/PostIt";

describe("post-its", () => {
  it("mostra várias notas de cores diferentes, adiciona lembrete, troca cor e cria nova", () => {
    render(<PostIt projectId="p" />);
    const notes = screen.getAllByTestId("postit");
    expect(notes.map((n) => n.getAttribute("data-cor"))).toEqual(["amarelo", "rosa"]);
    fireEvent.change(screen.getAllByTestId("postit-novo")[0]!, { target: { value: "Ligar para Osasco" } });
    fireEvent.submit(screen.getAllByTestId("postit-novo")[0]!.closest("form")!);
    expect((save.mock.calls[0]![0] as { items: { text: string }[] }).items[0]!.text).toBe("Ligar para Osasco");
    fireEvent.click(screen.getAllByTestId("postit-cor-azul")[0]!);
    expect((save.mock.calls[1]![0] as { color: string }).color).toBe("azul");
    fireEvent.click(screen.getByTestId("postit-nova"));
    const created = save.mock.calls[2]![0] as { color: string; items: unknown[] };
    expect(created.color).toBe("azul");
    expect(created.items).toEqual([]);
  });
});
