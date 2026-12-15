import { useState } from "react";
import { ChevronDown, Clock, ListChecks } from "lucide-react";
import { CardNotes, StepDoneButton } from "@/components/ClientCardParts";
import { StageChip } from "@/components/StageChip";
import { WaitingPanel } from "@/components/WaitingPanel";
import { waitingInfo } from "@/lib/waiting";
import type { Task } from "@/lib/types";

const fmt = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const SHOW = 2;

/** Tarefas abertas do cliente, uma debaixo da outra. O círculo conclui; clicar no título abre a tarefa maior
 *  (aviso, espera pelo cliente, prazo). Só uma fica aberta por vez. */
export function ClientTaskList({ tasks, clientId, clientNote, clientNoteAt, todayIso, askWho, overdue, today, onMoved }: { onMoved?: (() => void) | undefined; tasks: Task[]; clientId: string; clientNote: string; clientNoteAt?: string | null | undefined; todayIso: string; askWho: (t: Task) => boolean; overdue: number; today: number }) {
  const [openId, setOpenId] = useState<string | null>(null), [all, setAll] = useState(false), now = Date.now();
  const shown = all ? tasks : tasks.slice(0, SHOW);
  return (
    <div data-testid="cliente-lista-tarefas">
      <p className="flex items-center justify-between gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span className="flex items-center gap-1.5"><ListChecks size={11} className="text-violet" />Tarefas · {tasks.length} {tasks.length === 1 ? "aberta" : "abertas"}</span>
        {overdue > 0 && <span className="rounded-full bg-rose-400/20 px-2 py-0.5 normal-case tracking-normal text-rose-300">{overdue} {overdue === 1 ? "atrasada" : "atrasadas"}</span>}
        {today > 0 && <span className="rounded-full bg-amber/20 px-2 py-0.5 normal-case tracking-normal text-amber">{today} para hoje</span>}
      </p>
      <ul className="mt-1 divide-y divide-white/[0.06]">
        {shown.map((t, i) => {
          const w = waitingInfo(t, now), open = openId === t.id, late = !!t.due_date && t.due_date < todayIso;
          const bar = late ? "bg-rose-400" : w.waiting ? (w.kind === "equipe" ? "bg-violet" : "bg-amber") : "bg-violet";
          return (
            <li key={t.id} data-testid="cliente-tarefa" data-open={open} onClick={(e) => e.stopPropagation()} style={{ animation: `fin-rise .35s both ${i * 40}ms` }}
              className={`group relative overflow-hidden rounded-lg transition-colors duration-300 ${open ? "bg-white/[0.04]" : "hover:bg-white/[0.03]"}`}>
              <i aria-hidden className={`absolute inset-y-2 left-0 w-0.5 rounded-full ${bar} ${open ? "opacity-100" : "opacity-60"} transition-opacity`} />
              <div className="flex items-start gap-2 py-1.5 pl-3 pr-1">
                <button type="button" onClick={(e) => { e.stopPropagation(); setOpenId(open ? null : t.id); }} aria-expanded={open} aria-label={`${open ? "Fechar" : "Abrir"}: ${t.title}`} data-testid="cliente-tarefa-abrir" className="min-w-0 flex-1 text-left">
                  <span className="block whitespace-pre-wrap break-words text-[0.82rem] font-medium leading-snug">{t.title}</span>
                  {t.due_date && <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.62rem]">
                    {t.due_date && <span className={late ? "text-rose-300" : t.due_date === todayIso ? "text-amber" : "text-muted-foreground"}>{late ? "Venceu" : t.due_date === todayIso ? "Hoje" : "Até"} {fmt(t.due_date)}</span>}
                  </span>}
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); setOpenId(open ? null : t.id); }} aria-expanded={open} aria-label={open ? "Ver menos" : "Ver mais"} data-testid="cliente-tarefa-seta" className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-foreground active:scale-90"><ChevronDown size={14} aria-hidden className={`transition-transform duration-300 ${open ? "rotate-180 text-violet" : ""}`} /></button>
                <StepDoneButton taskId={t.id} title={t.title} askWho={askWho(t)} />
              </div>
              <div className="px-3 pb-1.5"><StageChip task={t} onMoved={onMoved} /></div>
              {w.waiting && <div className="px-3 pb-2"><WaitingPanel task={t} compact /></div>}
              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="min-h-0 overflow-hidden">
                  {open && <div className="space-y-1 px-3 pb-3" data-testid="cliente-tarefa-detalhe" onClick={(e) => e.stopPropagation()}>
                    <CardNotes task={t} clientId={clientId} clientNote={clientNote} clientNoteAt={clientNoteAt} only="task" taskLabel="Aviso da tarefa" />
                    {!w.waiting && <WaitingPanel task={t} />}
                    <p className="pt-1 text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground/70">Criada em {fmt(t.created_at)}</p>
                  </div>}
                </div>
              </div>
            </li>);
        })}
      </ul>
      {tasks.length > SHOW && <button type="button" onClick={(e) => { e.stopPropagation(); setAll((v) => !v); }} data-testid="cliente-tarefas-mais" className="mt-1.5 text-[0.68rem] text-muted-foreground transition hover:text-violet">{all ? "Mostrar menos" : `Ver mais ${tasks.length - SHOW}`}</button>}
    </div>);
}
