/** Post-its do projeto: bilhetinhos coloridos lado a lado, cada um com sua lista de lembretes. Salvam sozinhos na nuvem. */
import { Check, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useDeleteStickyNote, useSaveStickyNote, useStickyNotes } from "@/lib/data/sticky";
import { COLOR_KEYS, MAX_NOTES, NOTE_COLORS, addItem, clearDone, editItem, newNoteId, nextColor, removeItem, toggleItem, type StickyNote } from "@/lib/sticky";

const HAND = "'Segoe Print','Bradley Hand','Comic Sans MS','Marker Felt',cursive";
const TILT = ["-rotate-1", "rotate-1", "-rotate-[0.5deg]", "rotate-[0.8deg]"];

function Note({ note, index, onSave, onDelete, canDelete }: { note: StickyNote; index: number; onSave: (n: StickyNote) => void; onDelete: () => void; canDelete: boolean }) {
  const [text, setText] = useState(""), [editing, setEditing] = useState<string | null>(null), [draft, setDraft] = useState(""), [title, setTitle] = useState(note.title);
  const c = NOTE_COLORS[note.color], items = note.items;
  const commit = (next: typeof items) => onSave({ ...note, items: next });
  const add = () => { if (!text.trim()) return; commit(addItem(items, text)); setText(""); };
  const pending = items.filter((i) => !i.done).length, doneN = items.length - pending;
  const saveTitle = () => { const t = title.trim() || "Lembretes"; setTitle(t); if (t !== note.title) onSave({ ...note, title: t }); };

  return (
    <aside data-testid="postit" data-cor={note.color} aria-label={`Post-it ${note.title}`} className={`group/note relative w-full max-w-[280px] transition duration-300 hover:rotate-0 max-md:max-w-full ${TILT[index % TILT.length]}`} style={{ animation: `fin-rise .5s ${index * 0.06}s both` }}>
      <div className="relative overflow-hidden rounded-[3px] px-4 pb-4 pt-3 shadow-[0_14px_22px_-12px_rgba(0,0,0,0.65),0_2px_4px_rgba(0,0,0,0.25)]" style={{ background: `linear-gradient(160deg,${c.from} 0%,${c.to} 100%)`, color: c.ink, fontFamily: HAND }}>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/[0.07] to-transparent" />
        <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 h-5 w-5" style={{ background: `linear-gradient(to top left, rgba(0,0,0,.25), ${c.fold} 55%, transparent)`, clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }} />
        <div className="relative flex items-baseline justify-between gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 40))} onBlur={saveTitle} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} aria-label="Título do post-it" data-testid="postit-titulo" className="min-w-0 flex-1 bg-transparent text-base font-bold outline-none" />
          <span className="shrink-0 text-xs opacity-60">{pending > 0 ? `${pending} pendente${pending === 1 ? "" : "s"}` : items.length ? "tudo feito" : ""}</span>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="relative mt-1.5 flex items-center gap-2 border-b pb-1" style={{ borderColor: `${c.ink}40` }}>
          <input value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} placeholder="Anotar para lembrar…" aria-label="Novo lembrete" data-testid="postit-novo" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:opacity-45" style={{ color: c.ink }} />
          <button type="submit" disabled={!text.trim()} aria-label="Adicionar lembrete" className="grid h-5 w-5 place-items-center rounded-full transition disabled:opacity-25" style={{ background: c.ink, color: c.to }}><Plus size={12} /></button>
        </form>
        <ul className="relative mt-1.5 max-h-44 space-y-0.5 overflow-y-auto" data-testid="postit-lista">
          {items.length === 0 && <li className="py-2 text-xs opacity-55">Nada anotado ainda.</li>}
          {items.map((i) => (
            <li key={i.id} className="group flex items-start gap-2 py-0.5" data-testid="postit-item">
              <button type="button" onClick={() => commit(toggleItem(items, i.id))} aria-label={i.done ? "Desmarcar" : "Marcar como feito"} className="mt-1 grid shrink-0 place-items-center rounded-full border transition hover:opacity-70" style={{ height: 15, width: 15, borderColor: `${c.ink}99`, background: i.done ? c.ink : "transparent", color: c.to }}>{i.done && <Check size={10} strokeWidth={3} />}</button>
              {editing === i.id ? (
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 200))} onBlur={() => { commit(editItem(items, i.id, draft)); setEditing(null); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditing(null); }} aria-label="Editar lembrete" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              ) : (
                <button type="button" onClick={() => { setEditing(i.id); setDraft(i.text); }} className={`min-w-0 flex-1 break-words text-left text-sm leading-snug ${i.done ? "line-through opacity-50" : ""}`}>{i.text}</button>)}
              <button type="button" onClick={() => commit(removeItem(items, i.id))} aria-label="Apagar lembrete" className="mt-1 opacity-0 transition focus:opacity-70 group-hover:opacity-50 hover:!opacity-100"><X size={12} /></button>
            </li>))}
        </ul>
        <div className="relative mt-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1" role="radiogroup" aria-label="Cor do post-it">
            {COLOR_KEYS.map((k) => <button key={k} type="button" role="radio" aria-checked={note.color === k} aria-label={`Cor ${NOTE_COLORS[k].label}`} data-testid={`postit-cor-${k}`} onClick={() => onSave({ ...note, color: k })} className="h-3.5 w-3.5 rounded-full border transition hover:scale-125" style={{ background: NOTE_COLORS[k].to, borderColor: note.color === k ? c.ink : `${c.ink}30`, boxShadow: note.color === k ? `0 0 0 1px ${c.ink}` : undefined }} />)}
          </span>
          <span className="flex items-center gap-2 text-[0.7rem]">
            {doneN > 0 && <button type="button" onClick={() => commit(clearDone(items))} data-testid="postit-limpar" className="flex items-center gap-1 opacity-60 transition hover:opacity-100"><Trash2 size={10} />Limpar {doneN}</button>}
            {canDelete && <button type="button" onClick={() => { if (!items.length || window.confirm(`Apagar o post-it "${note.title}" e os ${items.length} lembretes dele?`)) onDelete(); }} aria-label="Apagar post-it" data-testid="postit-apagar" className="opacity-40 transition hover:opacity-100"><X size={13} /></button>}
          </span>
        </div>
      </div>
    </aside>
  );
}

export function PostIt({ projectId }: { projectId: string }) {
  const q = useStickyNotes(projectId), save = useSaveStickyNote(projectId), del = useDeleteStickyNote(projectId), notes = q.data ?? [];
  const fail = (e: unknown) => toast.error(`Não consegui salvar o post-it: ${(e as Error).message}`);
  const create = () => save.mutate({ noteId: newNoteId(), color: nextColor(notes), title: "Nova nota", items: [] }, { onError: fail });
  if (!q.data) return null;
  return (
    <div className="mt-5 flex flex-wrap items-start gap-5" data-testid="postits">
      {notes.map((n, i) => <Note key={n.noteId} note={n} index={i} canDelete={notes.length > 1 || n.items.length > 0 || n.noteId !== "main"} onSave={(x) => save.mutate(x, { onError: fail })} onDelete={() => del.mutate(n.noteId, { onError: fail })} />)}
      {notes.length < MAX_NOTES && <button type="button" onClick={create} data-testid="postit-nova" aria-label="Novo post-it" title="Novo post-it" className="group grid h-12 w-12 place-items-center self-start rounded-full border border-dashed border-white/25 text-muted-foreground transition hover:rotate-90 hover:border-amber/60 hover:text-amber"><Plus size={18} /></button>}
    </div>
  );
}
