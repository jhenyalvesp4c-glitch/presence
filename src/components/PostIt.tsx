/** Post-it do projeto: um bilhetinho amarelo fixo na página, para anotar lembretes rápidos. Salva sozinho na nuvem. */
import { Check, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useSaveSticky, useSticky } from "@/lib/data/sticky";
import { addItem, clearDone, editItem, removeItem, toggleItem, type StickyItem } from "@/lib/sticky";

const HAND = "'Segoe Print','Bradley Hand','Comic Sans MS','Marker Felt',cursive";

export function PostIt({ projectId }: { projectId: string }) {
  const q = useSticky(projectId), save = useSaveSticky(projectId), items: StickyItem[] = q.data ?? [];
  const [text, setText] = useState(""), [editing, setEditing] = useState<string | null>(null), [draft, setDraft] = useState("");
  const commit = (next: StickyItem[]) => save.mutate(next, { onError: (e) => toast.error(`Não consegui salvar o post-it: ${(e as Error).message}`) });
  const add = () => { if (!text.trim()) return; commit(addItem(items, text)); setText(""); };
  const pending = items.filter((i) => !i.done).length, doneN = items.length - pending;

  return (
    <aside data-testid="postit" aria-label="Post-it de lembretes" className="relative mt-5 w-full max-w-[280px] -rotate-1 transition duration-300 hover:rotate-0 max-md:max-w-full" style={{ animation: "fin-rise .5s both" }}>
      <div className="relative overflow-hidden rounded-[3px] px-4 pb-4 pt-3 text-[#3d3208] shadow-[0_14px_22px_-12px_rgba(0,0,0,0.65),0_2px_4px_rgba(0,0,0,0.25)]" style={{ background: "linear-gradient(160deg,#fff3a3 0%,#ffe978 100%)", fontFamily: HAND }}>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/[0.07] to-transparent" />
        <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 bg-gradient-to-tl from-black/25 via-[#e9d25a] to-transparent" style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }} />
        <div className="relative flex items-baseline justify-between">
          <span className="text-base font-bold">Lembretes</span>
          <span className="text-xs opacity-60">{pending > 0 ? `${pending} pendente${pending === 1 ? "" : "s"}` : items.length ? "tudo feito" : ""}</span>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="relative mt-1.5 flex items-center gap-2 border-b border-[#3d3208]/25 pb-1 focus-within:border-[#3d3208]/60">
          <input value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} placeholder="Anotar para lembrar…" aria-label="Novo lembrete" data-testid="postit-novo" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#3d3208]/45" />
          <button type="submit" disabled={!text.trim()} aria-label="Adicionar lembrete" className="grid h-5 w-5 place-items-center rounded-full bg-[#3d3208] text-[#ffe978] transition disabled:opacity-25"><Plus size={12} /></button>
        </form>
        <ul className="relative mt-1.5 max-h-44 space-y-0.5 overflow-y-auto" data-testid="postit-lista">
          {q.isPending && <li className="py-2 text-xs opacity-60">Carregando…</li>}
          {q.isSuccess && items.length === 0 && <li className="py-2 text-xs opacity-55">Nada anotado ainda.</li>}
          {items.map((i) => (
            <li key={i.id} className="group flex items-start gap-2 py-0.5" data-testid="postit-item">
              <button type="button" onClick={() => commit(toggleItem(items, i.id))} aria-label={i.done ? "Desmarcar" : "Marcar como feito"} className={`mt-1 grid shrink-0 place-items-center rounded-full border border-[#3d3208]/60 transition ${i.done ? "bg-[#3d3208] text-[#ffe978]" : "hover:bg-[#3d3208]/15"}`} style={{ height: 15, width: 15 }}>{i.done && <Check size={10} strokeWidth={3} />}</button>
              {editing === i.id ? (
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 200))} onBlur={() => { commit(editItem(items, i.id, draft)); setEditing(null); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditing(null); }} aria-label="Editar lembrete" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              ) : (
                <button type="button" onClick={() => { setEditing(i.id); setDraft(i.text); }} className={`min-w-0 flex-1 break-words text-left text-sm leading-snug ${i.done ? "line-through opacity-50" : ""}`}>{i.text}</button>)}
              <button type="button" onClick={() => commit(removeItem(items, i.id))} aria-label="Apagar lembrete" className="mt-1 opacity-0 transition focus:opacity-70 group-hover:opacity-50 hover:!opacity-100"><X size={12} /></button>
            </li>))}
        </ul>
        {doneN > 0 && <button type="button" onClick={() => commit(clearDone(items))} data-testid="postit-limpar" className="relative mt-1 flex items-center gap-1 text-[0.7rem] opacity-60 transition hover:opacity-100"><Trash2 size={10} />Limpar {doneN} {doneN === 1 ? "feito" : "feitos"}</button>}
      </div>
    </aside>
  );
}
