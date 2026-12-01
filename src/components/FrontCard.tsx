/** Frentes na ficha e no card do cliente: tarefas-mãe com subtarefas que andam ao mesmo tempo. */
import { avisoWhen } from "@/lib/aviso-time";
import { AlarmClock, Check, ChevronDown, Layers, MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { toast } from "sonner";

import { addSub, byUrgency, canToggle, frontTone, nextSub, removeSub, subProgress, subsOf, toggleSub } from "@/lib/fronts";
import { CardNotes } from "@/components/ClientCardParts";
import { useSetSubMode, useSetSubtasks, useToggleTask } from "@/lib/data/tasks";
import type { Task } from "@/lib/types";

const COLOR = { late: "var(--destructive)", soon: "var(--amber)", later: "var(--cyan)", open: "var(--violet)", done: "var(--emerald)" } as const;
const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const when = (t: Task) => (t.due_date ? `${dm(t.due_date)}${t.due_time ? ` ${t.due_time.slice(0, 5)}` : ""}${t.end_time ? ` · até ${t.end_time.slice(0, 5)}` : ""}` : "");

/** Cartão de uma frente, na aba Tarefas da ficha. */
export function FrontCard({ task: t, now, open, onFlip, onEdit, onDelete }: { task: Task; now: number; open: boolean; onFlip: () => void; onEdit: () => void; onDelete: () => void }) {
  const setSubs = useSetSubtasks(), setMode = useSetSubMode(), toggleTask = useToggleTask();
  const tone = frontTone(t, now), c = COLOR[tone.kind], subs = subsOf(t), p = subProgress(t), next = nextSub(t);
  const [txt, setTxt] = useState(""), [menu, setMenu] = useState(false);
  const err = (e: unknown) => toast.error((e as Error).message);
  const run = (patch: ReturnType<typeof toggleSub>) => { if (patch) setSubs.mutate({ id: t.id, ...patch }, { onError: err }); };
  const urgent = tone.kind === "late" || tone.kind === "soon";
  return (
    <div className={urgent ? "ai-border" : ""} data-testid="frente">
      <div className={`ex-card ex-glass card-sheen ${tone.kind === "done" ? "opacity-60" : ""}`} style={{ "--rail": c } as CSSProperties}>
        <div className="flex items-center gap-1 pr-2">
          <button onClick={onFlip} aria-expanded={open} data-testid="frente-abrir" className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-3 text-left">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className={`break-words text-sm font-medium ${tone.kind === "done" ? "text-muted-foreground line-through" : ""}`}>{t.title}</span>{tone.chip && <span className="flex items-center gap-1 text-[0.68rem] font-semibold" style={{ color: c }}><AlarmClock size={11} />{tone.chip}</span>}</p>
              <p className="mt-0.5 break-words text-[0.7rem] text-muted-foreground">{next ? `Próxima: ${next.title}` : subs.length ? "Tudo feito" : "Sem subtarefas ainda"}{subs.length > 0 && ` · ${p.done}/${p.total}`}{t.due_date && ` · ${when(t)}`}</p>
              {t.description?.trim() && !t.done && <p className="mt-1.5 whitespace-pre-wrap break-words border-l-2 border-amber/60 pl-2 text-[0.7rem] leading-snug text-amber/90" data-testid="frente-aviso">{t.description_at && <span className="mb-0.5 block text-[0.6rem] opacity-75" data-testid="aviso-quando">{avisoWhen(t.description_at)}</span>}{t.description.trim()}</p>}
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(p.pct, 3)}%`, background: `linear-gradient(90deg, var(--cyan), ${c})` }} /></span>
            </div>
            <ChevronDown size={16} className={`shrink-0 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
          </button>
          <button type="button" onClick={onEdit} aria-label={`Editar ${t.title}`} data-testid="frente-editar" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground"><Pencil size={14} /></button>
          <button type="button" onClick={() => setMenu((v) => !v)} aria-label={`Mais opções de ${t.title}`} aria-expanded={menu} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground"><MoreHorizontal size={15} /></button>
        </div>
        {menu && <div className="flex justify-end border-t border-white/10 px-3.5 py-2"><button type="button" onClick={() => { setMenu(false); onDelete(); }} data-testid="frente-excluir" className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-destructive transition hover:bg-destructive/10"><Trash2 size={12} /> Excluir frente</button></div>}
        {open && (
          <div className="space-y-2 border-t border-white/10 px-3.5 pb-3 pt-2.5">
            <div className="flex items-center justify-between gap-2"><p className="mono-caps">Subtarefas</p>
              <div className="flex rounded-full border border-white/10 p-0.5 text-[0.62rem]" role="radiogroup" aria-label="Ordem das subtarefas">
                <button role="radio" aria-checked={t.sub_mode === "par"} onClick={() => setMode.mutate({ id: t.id, mode: "par" }, { onError: err })} data-testid="frente-modo-par" className={`rounded-full px-2.5 py-0.5 ${t.sub_mode === "par" ? "bg-cyan/15 text-cyan" : "text-muted-foreground"}`}>Ao mesmo tempo</button>
                <button role="radio" aria-checked={t.sub_mode === "seq"} onClick={() => setMode.mutate({ id: t.id, mode: "seq" }, { onError: err })} data-testid="frente-modo-seq" className={`rounded-full px-2.5 py-0.5 ${t.sub_mode === "seq" ? "bg-violet/20 text-violet" : "text-muted-foreground"}`}>Em ordem</button>
              </div>
            </div>
            <ul className="space-y-0.5">
              {subs.map((s) => { const locked = !canToggle(t, s.id); return (
                <li key={s.id} className="group flex items-center gap-1" data-testid="subtarefa">
                  <button onClick={() => run(toggleSub(t, s.id))} disabled={locked} className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition ${locked ? "opacity-40" : "hover:bg-white/[0.05]"}`}>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${s.done ? "border-emerald bg-emerald/20 text-emerald" : t.sub_mode === "seq" && next?.id === s.id ? "border-violet shadow-[0_0_10px_var(--violet)]" : "border-white/30"}`}>{s.done && <Check size={11} style={{ animation: "ex-tick .45s both" }} />}</span>
                    <span className={`break-words ${s.done ? "text-muted-foreground line-through" : ""}`}>{s.title}</span>
                  </button>
                  <button type="button" onClick={() => setSubs.mutate({ id: t.id, ...removeSub(t, s.id) }, { onError: err })} aria-label={`Remover ${s.title}`} className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground/40 transition hover:bg-white/10 hover:text-destructive"><X size={12} /></button>
                </li>); })}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); const patch = addSub(t, txt); if (!patch) return; setSubs.mutate({ id: t.id, ...patch }, { onSuccess: () => setTxt(""), onError: err }); }} className="flex gap-2"><input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="+ subtarefa" aria-label={`Nova subtarefa de ${t.title}`} data-testid="subtarefa-nova" maxLength={200} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-base outline-none focus:border-cyan/60 md:text-xs" /></form>
            {subs.length === 0 && !t.done && <button type="button" onClick={() => toggleTask.mutate({ id: t.id, done: true }, { onError: err })} className="text-[0.7rem] text-emerald hover:underline">Concluir a frente</button>}
            {t.done && subs.length === 0 && <button type="button" onClick={() => toggleTask.mutate({ id: t.id, done: false }, { onError: err })} className="text-[0.7rem] text-muted-foreground hover:underline">Reabrir</button>}
          </div>)}
      </div>
    </div>
  );
}

/** Linhas das frentes abertas no card do cliente (mais urgente primeiro), cada uma com o ✓ da próxima ação. */
export function FrontLines({ fronts, now, max = 3 }: { fronts: Task[]; now: number; max?: number }) {
  const setSubs = useSetSubtasks(), toggleTask = useToggleTask();
  const open = byUrgency(fronts.filter((f) => !f.done), now), shown = open.slice(0, max);
  if (!shown.length) return null;
  const stop = (e: MouseEvent) => e.stopPropagation();
  const err = (e: unknown) => toast.error((e as Error).message);
  return (
    <div className="mt-2.5 space-y-1.5" data-testid="cliente-frentes" onClick={stop}>
      <p className="mono-caps flex items-center gap-1.5 !text-[0.56rem] text-violet/90"><Layers size={10} /> {open.length === 1 ? "Outra tarefa em andamento" : `Outras ${open.length} tarefas em andamento`}</p>
      {shown.map((f) => {
        const tone = frontTone(f, now), c = COLOR[tone.kind], subs = subsOf(f), nx = nextSub(f), p = subProgress(f), urgent = tone.kind === "late" || tone.kind === "soon";
        const idx = nx ? subs.findIndex((x) => x.id === nx.id) + 1 : 0, after = nx ? subs.filter((x) => !x.done && x.id !== nx.id) : [];
        return (
          <div key={f.id} className={urgent ? "ai-border" : ""} data-testid="cliente-frente">
            <div className="ex-card ex-glass card-sheen flex items-center gap-2.5 px-3 py-2" style={{ "--rail": c } as CSSProperties}>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className="text-[0.52rem] font-semibold uppercase tracking-[0.16em]" style={{ color: c }}>Frente</span>{tone.chip && <span className="flex items-center gap-1 rounded-full px-1.5 py-px text-[0.58rem] font-semibold" style={{ color: c, background: `color-mix(in oklab, ${c} 16%, transparent)` }}><AlarmClock size={9} />{tone.chip}</span>}{p.total > 0 && <span className="ml-auto font-mono text-[0.58rem] tabular-nums text-muted-foreground">{p.done}/{p.total}</span>}</p>
                <p className="break-words text-[0.82rem] font-semibold leading-snug">{f.title}</p>
                {nx ? <p className="break-words text-[0.72rem] leading-snug text-muted-foreground"><span className="font-medium text-foreground/90">Etapa {idx}/{subs.length}:</span> {nx.title}</p> : <p className="text-[0.7rem] text-muted-foreground">{subs.length ? "Tudo feito nesta frente" : "Sem subtarefas ainda"}</p>}
                {subs.length > 0 && <p className="mt-1 flex items-center gap-0.5" aria-hidden>{subs.map((x) => <i key={x.id} className={`h-1 flex-1 rounded-full ${x.done ? "bg-emerald" : x.id === nx?.id ? "bg-cyan shadow-[0_0_6px_var(--cyan)]" : "bg-white/15"}`} />)}</p>}
                <CardNotes task={f} clientId={f.client_id ?? ""} clientNote="" only="task" taskLabel="Aviso da frente" />
                {after.length > 0 && <p className="mt-0.5 truncate text-[0.62rem] text-muted-foreground/80" title={after.map((x) => x.title).join(" · ")}>Depois: {after.slice(0, 2).map((x) => x.title).join(" · ")}{after.length > 2 ? ` · +${after.length - 2}` : ""}</p>}
              </div>
              <button type="button" onClick={(e) => { stop(e); if (nx) { const patch = toggleSub(f, nx.id); if (patch) setSubs.mutate({ id: f.id, ...patch }, { onError: err }); } else toggleTask.mutate({ id: f.id, done: true }, { onError: err }); }} aria-label={nx ? `Concluir: ${nx.title}` : `Concluir ${f.title}`} data-testid="cliente-frente-concluir" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-emerald/60 text-emerald transition hover:bg-emerald/15 active:scale-90"><Check size={15} /></button>
            </div>
          </div>);
      })}
      {open.length > max && <p className="text-center text-[0.62rem] text-muted-foreground">+{open.length - max} frente{open.length - max === 1 ? "" : "s"}</p>}
    </div>
  );
}
