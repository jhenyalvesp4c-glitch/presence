/** Post-it flutuante: lembretes rápidos do projeto. Arrasta pelo topo, recolhe num selo e salva sozinho. (Efeitos: flutuação 029, vidro 010, luz viva 015) */
import { Check, GripHorizontal, Minus, Plus, StickyNote as Note, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { toast } from "sonner";

import { useSaveSticky, useSticky } from "@/lib/data/sticky";
import { addItem, clearDone, editItem, removeItem, toggleItem, type StickyItem } from "@/lib/sticky";

const POS_KEY = "orion.postit.pos", OPEN_KEY = "orion.postit.open";
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };
const W = 300;

export function PostIt({ projectId }: { projectId: string }) {
  const q = useSticky(projectId), save = useSaveSticky(projectId), items: StickyItem[] = q.data ?? [];
  const [open, setOpen] = useState(() => read(OPEN_KEY, false)), [text, setText] = useState(""), [editing, setEditing] = useState<string | null>(null), [draft, setDraft] = useState("");
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => read<{ x: number; y: number } | null>(POS_KEY, null));
  const drag = useRef<{ dx: number; dy: number } | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => write(OPEN_KEY, open), [open]);

  const commit = (next: StickyItem[]) => save.mutate(next, { onError: (e) => toast.error(`Não consegui salvar o post-it: ${(e as Error).message}`) });
  const add = () => { if (!text.trim()) return; commit(addItem(items, text)); setText(""); };
  const pending = items.filter((i) => !i.done).length, doneN = items.length - pending;

  // arrastar pelo topo (a posição fica guardada neste navegador)
  const clamp = (x: number, y: number) => ({ x: Math.min(Math.max(8, x), window.innerWidth - 60), y: Math.min(Math.max(8, y), window.innerHeight - 60) });
  const start = (e: RPointerEvent) => { const r = box.current?.getBoundingClientRect(); if (!r) return; drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const move = (e: RPointerEvent) => { if (drag.current) setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy)); };
  const end = () => { if (drag.current) { drag.current = null; setPos((p) => { if (p) write(POS_KEY, p); return p; }); } };
  const style = pos ? { left: Math.min(pos.x, Math.max(8, (typeof window === "undefined" ? 1200 : window.innerWidth) - 60)), top: pos.y } : { right: 20, top: 120 };

  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`Abrir post-it${pending ? `, ${pending} lembretes` : ""}`} data-testid="postit-abrir" style={style}
      className="fixed z-40 grid h-12 w-12 place-items-center rounded-2xl border border-amber/50 bg-amber/15 text-amber shadow-[0_0_30px_-6px_var(--amber)] backdrop-blur-xl transition hover:scale-110 hover:bg-amber/25 active:scale-95 holo-float">
      <Note size={20} />
      {pending > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1 text-[0.65rem] font-bold tabular-nums text-background">{pending}</span>}
    </button>);

  return (
    <div ref={box} data-testid="postit" style={{ ...style, width: W, animation: "fin-pop .45s both" }} className="fixed z-40 max-w-[calc(100vw-1rem)]">
      <div className="relative -rotate-1 overflow-hidden rounded-3xl border border-amber/40 bg-[color-mix(in_oklab,var(--amber)_9%,var(--background)_91%)] shadow-[0_24px_60px_-20px_var(--amber),inset_0_1px_0_oklch(1_0_0/10%)] backdrop-blur-2xl">
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-amber/25 blur-3xl" />
        <div onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="relative flex cursor-grab touch-none select-none items-center gap-2 px-4 pb-1.5 pt-3 active:cursor-grabbing">
          <Note size={14} className="text-amber" />
          <span className="mono-caps !text-[0.6rem] !tracking-[0.3em] text-amber">Lembretes</span>
          <GripHorizontal size={14} className="mx-auto text-amber/40" aria-hidden />
          <span className="text-[0.62rem] tabular-nums text-muted-foreground">{pending > 0 ? `${pending} pendente${pending === 1 ? "" : "s"}` : items.length ? "tudo feito" : ""}</span>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setOpen(false)} aria-label="Recolher post-it" data-testid="postit-recolher" className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-foreground"><Minus size={13} /></button>
        </div>

        <div className="relative px-3 pb-3">
          <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex items-center gap-2 rounded-2xl border border-amber/25 bg-black/20 px-3 py-1.5 transition focus-within:border-amber/60">
            <input value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} placeholder="Anotar para lembrar…" aria-label="Novo lembrete" data-testid="postit-novo" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
            <button type="submit" disabled={!text.trim()} aria-label="Adicionar lembrete" className="grid h-6 w-6 place-items-center rounded-full bg-amber/90 text-background transition disabled:opacity-30"><Plus size={14} /></button>
          </form>

          <ul className="mt-2 max-h-[46vh] space-y-0.5 overflow-y-auto pr-0.5" data-testid="postit-lista">
            {q.isPending && <li className="py-3 text-center text-xs text-muted-foreground">Carregando…</li>}
            {q.isSuccess && items.length === 0 && <li className="py-4 text-center text-xs text-muted-foreground/80">Nada anotado. Escreva acima e aperte Enter.</li>}
            {items.map((i) => (
              <li key={i.id} className="group flex items-start gap-2.5 rounded-xl px-1.5 py-1.5 transition hover:bg-white/[0.05]" data-testid="postit-item">
                <button type="button" onClick={() => commit(toggleItem(items, i.id))} aria-label={i.done ? "Desmarcar" : "Marcar como feito"} className={`mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full border transition ${i.done ? "border-emerald bg-emerald text-background" : "border-amber/60 hover:bg-amber/20"}`} style={{ height: 18, width: 18 }}>{i.done && <Check size={11} strokeWidth={3} />}</button>
                {editing === i.id ? (
                  <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 200))} onBlur={() => { commit(editItem(items, i.id, draft)); setEditing(null); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditing(null); }} aria-label="Editar lembrete" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
                ) : (
                  <button type="button" onClick={() => { setEditing(i.id); setDraft(i.text); }} className={`min-w-0 flex-1 break-words text-left text-sm leading-snug transition ${i.done ? "text-muted-foreground/60 line-through" : ""}`}>{i.text}</button>)}
                <button type="button" onClick={() => commit(removeItem(items, i.id))} aria-label="Apagar lembrete" className="mt-0.5 text-muted-foreground/0 transition group-hover:text-muted-foreground hover:!text-destructive focus:text-muted-foreground"><X size={13} /></button>
              </li>))}
          </ul>
          {doneN > 0 && <button type="button" onClick={() => commit(clearDone(items))} data-testid="postit-limpar" className="mt-1.5 flex items-center gap-1 px-1.5 text-[0.66rem] text-muted-foreground transition hover:text-foreground"><Trash2 size={11} />Limpar {doneN} {doneN === 1 ? "feito" : "feitos"}</button>}
        </div>
      </div>
    </div>
  );
}
