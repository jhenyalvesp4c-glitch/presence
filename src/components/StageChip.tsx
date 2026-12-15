/** Selo da situação da tarefa ("de quem é a vez"): mostra, em uma palavra, se eu verifico, se falta enviar à equipe, se espero alguém ou se falta retornar ao cliente. Clicar abre o menu para mudar. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Clock, Eye, Send, Undo2, Users } from "lucide-react";
import { toast } from "sonner";

import { useStageActions } from "@/lib/data/tasks";
import { STAGES, STAGE_BY_KEY, stageOf, type Stage } from "@/lib/task-stage";
import type { Task } from "@/lib/types";

const ICON: Record<Stage, typeof Eye> = { verificar: Eye, enviar: Send, equipe: Users, cliente: Clock, retornar: Undo2 };
const glow = (tone: string) => ({ "--glow": `var(--${tone})` }) as CSSProperties;

export function StageChip({ task, onMoved }: { task: Pick<Task, "id" | "done" | "stage" | "waiting_since" | "waiting_days" | "waiting_note" | "waiting_kind" | "waiting_log">; onMoved?: (() => void) | undefined }) {
  const set = useStageActions(), [open, setOpen] = useState(false), [pos, setPos] = useState<{ left: number; top: number } | null>(null), ref = useRef<HTMLSpanElement>(null), menuRef = useRef<HTMLDivElement>(null), cur = stageOf(task);
  // o menu sai do card (portal no body, posição fixa): os cards cortam o que passa da borda deles
  const abrir = () => { if (open) return setOpen(false); const r = ref.current?.getBoundingClientRect(); if (r) { const w = 240, h = 290, left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)), top = r.bottom + 4 + h > window.innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4; setPos({ left, top }); } setOpen(true); };
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { const n = e.target as Node; if (!ref.current?.contains(n) && !menuRef.current?.contains(n)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const s = () => setOpen(false);
    window.addEventListener("pointerdown", h); window.addEventListener("keydown", k); window.addEventListener("scroll", s, true);
    return () => { window.removeEventListener("pointerdown", h); window.removeEventListener("keydown", k); window.removeEventListener("scroll", s, true); };
  }, [open]);
  if (task.done) return null;
  const pick = (to: Stage | null) => { setOpen(false); onMoved?.(); set.mutate({ id: task.id, to }, { onError: (e) => toast.error((e as Error).message) }); };
  const s = cur ? STAGE_BY_KEY[cur] : null, Ic = cur ? ICON[cur] : null;
  return (
    <span ref={ref} className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button type="button" onClick={abrir} aria-expanded={open} aria-label={s ? `Situação: ${s.label}. Mudar` : "Definir a situação da tarefa"} data-testid="situacao" data-stage={cur ?? ""} style={s ? glow(s.tone) : undefined}
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold transition active:scale-95 ${s ? "border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] text-[var(--glow)]" : "border-dashed border-white/20 text-muted-foreground hover:text-foreground"}`}>
        {Ic ? <Ic size={10} /> : null}{s ? s.label : "Situação"}<ChevronDown size={10} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && pos && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} role="menu" data-testid="situacao-menu" className="fixed z-[80] w-60 overflow-hidden rounded-xl border border-white/15 bg-[oklch(0.16_0.04_275)] p-1 shadow-xl" style={{ left: pos.left, top: pos.top, animation: "fin-rise .2s both" }}>
          {STAGES.map((o) => { const I = ICON[o.key]; return (
            <button key={o.key} type="button" role="menuitem" data-testid={`situacao-${o.key}`} onClick={() => pick(o.key)} style={glow(o.tone)} className="flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left transition hover:bg-white/[0.06]">
              <I size={13} className="mt-0.5 shrink-0 text-[var(--glow)]" />
              <span className="min-w-0 flex-1"><span className="block text-xs font-medium">{o.label}</span><span className="block text-[0.62rem] text-muted-foreground">{o.hint}</span></span>
              {cur === o.key && <Check size={12} className="mt-0.5 shrink-0 text-[var(--glow)]" />}
            </button>); })}
          {cur && <button type="button" role="menuitem" data-testid="situacao-limpar" onClick={() => pick(null)} className="w-full rounded-lg px-2.5 py-1.5 text-left text-[0.68rem] text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground">Tirar a situação</button>}
        </div>, document.body)}
    </span>);
}

/** Dois botões no card do cliente: manda a próxima tarefa que ainda não foi enviada para "Aguardando cliente" ou "Aguardando equipe" (e o cliente sai de "A resolver"). */
export function QuickWait({ tasks, onMoved }: { tasks: Task[]; onMoved?: (() => void) | undefined }) {
  const set = useStageActions();
  const next = tasks.find((t) => { if (t.done) return false; const s = stageOf(t); return s !== "equipe" && s !== "cliente"; });
  if (!next) return null;
  const go = (to: "cliente" | "equipe") => { onMoved?.(); set.mutate({ id: next.id, to }, { onError: (e) => toast.error((e as Error).message) }); };
  const btn = "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold transition active:scale-95 border-[color-mix(in_oklab,var(--glow)_40%,transparent)] text-[var(--glow)] hover:bg-[color-mix(in_oklab,var(--glow)_14%,transparent)]";
  return (
    <div className="mt-1.5 flex gap-1.5" data-testid="espera-rapida" onClick={(e) => e.stopPropagation()}>
      <button type="button" onClick={() => go("cliente")} data-testid="rapida-cliente" title={`"${next.title}" fica aguardando o cliente`} style={glow("amber")} className={btn}><Clock size={11} />Aguardando cliente</button>
      <button type="button" onClick={() => go("equipe")} data-testid="rapida-equipe" title={`"${next.title}" fica aguardando a equipe`} style={glow("violet")} className={btn}><Users size={11} />Aguardando equipe</button>
    </div>);
}
