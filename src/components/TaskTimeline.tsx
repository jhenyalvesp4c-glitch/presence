/** Linha do tempo da tarefa: cada retorno da equipe, cada envio ao cliente, cada reunião, do mais novo ao mais antigo.
 *  Trilho de luz (violeta → ciano), nós que brilham na cor de cada tipo, o mais recente respira, entrada em sequência. */
import { useMemo, useState, type CSSProperties } from "react";
import { CalendarClock, Clock, MessageSquareReply, Send, StickyNote, Trash2, UserCheck, Users, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ago } from "@/components/ClientFlow";
import { useTaskUpdateActions, useTaskUpdates } from "@/lib/data/task-updates";
import { useStageActions } from "@/lib/data/tasks";
import { STAGE_BY_KEY } from "@/lib/task-stage";
import { KIND_BY_KEY, UPDATE_KINDS, type TaskUpdate, type UpdateKind } from "@/lib/task-updates";

export const KIND_ICON: Record<UpdateKind, LucideIcon> = { enviei_equipe: Send, equipe_respondeu: MessageSquareReply, enviei_cliente: Clock, cliente_respondeu: UserCheck, reuniao: CalendarClock, obs: StickyNote };
const glow = (tone: string) => ({ "--glow": tone === "muted" ? "oklch(0.7 0.02 275)" : `var(--${tone})` }) as CSSProperties;
const when = (iso: string) => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

/** Última atualização em uma linha, para o card (sem abrir a tarefa). */
export function LastUpdate({ taskId }: { taskId: string }) {
  const u = useTaskUpdates().data?.get(taskId)?.[0];
  if (!u) return null;
  const k = KIND_BY_KEY[u.kind], I = KIND_ICON[u.kind];
  return (
    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[0.68rem] text-muted-foreground" style={glow(k.tone)} data-testid="ultima-atualizacao" title={u.text}>
      <I size={11} className="shrink-0 text-[var(--glow)]" /><span className="shrink-0 font-semibold text-[var(--glow)]">{k.label}</span>
      <span className="shrink-0 opacity-70">· {ago(u.created_at, Date.now())}</span>{u.text && <span className="min-w-0 truncate">· {u.text}</span>}
    </p>);
}

export function TaskTimeline({ taskId, onMoved }: { taskId: string; onMoved?: (() => void) | undefined }) {
  const list = useTaskUpdates().data?.get(taskId) ?? [], { add, remove } = useTaskUpdateActions(), stage = useStageActions();
  const [kind, setKind] = useState<UpdateKind>("equipe_respondeu"), [text, setText] = useState(""), [move, setMove] = useState(true), now = useMemo(() => Date.now(), [list.length]);
  const k = KIND_BY_KEY[kind], target = k.stage ? STAGE_BY_KEY[k.stage] : null;
  const save = () => {
    if (!text.trim() && kind !== "enviei_equipe" && kind !== "enviei_cliente") { toast.message("Escreva o que aconteceu."); return; }
    add.mutate({ taskId, kind, text }, { onSuccess: () => { setText(""); if (move && k.stage) { onMoved?.(); stage.mutate({ id: taskId, to: k.stage }, { onError: (e) => toast.error((e as Error).message) }); } toast.success("Atualização registrada"); }, onError: (e) => toast.error((e as Error).message) });
  };
  return (
    <section className="space-y-2.5" data-testid="linha-do-tempo" onClick={(e) => e.stopPropagation()}>
      <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground"><Users size={10} className="text-violet" />Linha do tempo · {list.length}</p>
      <div className="ex-glass space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-2" data-testid="atualizacao-form">
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Tipo de atualização">
          {UPDATE_KINDS.map((o) => { const I = KIND_ICON[o.key], on = kind === o.key; return (
            <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => setKind(o.key)} data-testid={`tipo-${o.key}`} style={glow(o.tone)}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.64rem] font-semibold transition active:scale-95 ${on ? "border-[color-mix(in_oklab,var(--glow)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow)_18%,transparent)] text-[var(--glow)] shadow-[0_0_14px_-4px_var(--glow)]" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>
              <I size={10} />{o.short}</button>); })}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={`${k.label}: o que foi dito ou combinado?`} aria-label="Texto da atualização" data-testid="atualizacao-texto"
          className="w-full resize-none rounded-lg border border-white/10 bg-transparent px-2.5 py-1.5 text-xs outline-none transition focus:border-[color-mix(in_oklab,var(--glow)_60%,transparent)]" style={glow(k.tone)} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          {target ? <label className="flex cursor-pointer items-center gap-1.5 text-[0.64rem] text-muted-foreground"><input type="checkbox" checked={move} onChange={(e) => setMove(e.target.checked)} data-testid="atualizacao-mover" className="accent-violet" />Mudar a situação para <b className="font-semibold text-foreground/80">{target.label}</b></label> : <span />}
          <button type="button" onClick={save} disabled={add.isPending} data-testid="atualizacao-salvar" style={glow(k.tone)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--glow)_50%,transparent)] bg-[color-mix(in_oklab,var(--glow)_16%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--glow)] transition hover:shadow-[0_0_16px_-4px_var(--glow)] active:scale-95 disabled:opacity-50">Registrar</button>
        </div>
      </div>
      {list.length === 0 ? <p className="px-1 text-[0.68rem] text-muted-foreground" data-testid="linha-vazia">Nada registrado ainda. O que a equipe ou o cliente responder fica aqui, em ordem.</p> : (
        <ol className="relative space-y-3 pl-5" data-testid="linha-lista">
          <i aria-hidden className="absolute bottom-1 left-[0.4rem] top-1 w-px bg-gradient-to-b from-violet via-cyan/60 to-transparent" />
          {list.map((u, i) => <Item key={u.id} u={u} i={i} now={now} onRemove={() => remove.mutate(u.id, { onError: (e) => toast.error((e as Error).message) })} />)}
        </ol>)}
    </section>);
}

function Item({ u, i, now, onRemove }: { u: TaskUpdate; i: number; now: number; onRemove: () => void }) {
  const k = KIND_BY_KEY[u.kind], I = KIND_ICON[u.kind];
  return (
    <li className="group relative" style={{ ...glow(k.tone), animation: `fin-rise .45s both ${Math.min(i, 8) * 60}ms` }} data-testid="atualizacao" data-kind={u.kind}>
      <span aria-hidden className="absolute -left-5 top-0.5 grid h-3.5 w-3.5 place-items-center rounded-full border border-[var(--glow)] bg-[oklch(0.16_0.04_275)] shadow-[0_0_10px_-1px_var(--glow)]">
        <i className="block h-1.5 w-1.5 rounded-full bg-[var(--glow)]" style={i === 0 ? { animation: "pulse-ring 2.4s ease-in-out infinite" } : undefined} /></span>
      <div className="flex items-start justify-between gap-2">
        <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[0.68rem]"><I size={11} className="shrink-0 text-[var(--glow)]" /><b className="font-semibold text-[var(--glow)]">{k.label}</b><span className="text-muted-foreground">{when(u.created_at)} · {ago(u.created_at, now)}</span></p>
        <button type="button" onClick={onRemove} aria-label="Apagar atualização" data-testid="atualizacao-apagar" className="shrink-0 rounded-md p-1 text-muted-foreground opacity-0 transition hover:text-rose-300 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 size={11} /></button>
      </div>
      {u.text && <p className="mt-0.5 whitespace-pre-wrap break-words text-[0.78rem] leading-snug text-foreground/90">{u.text}</p>}
    </li>);
}
