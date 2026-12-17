/** Subtarefas de uma tarefa comum, direto no card: dá para riscar uma por uma e acrescentar novas. Quando a última é riscada, a tarefa-mãe se conclui. */
import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { useSetSubtasks } from "@/lib/data/tasks";
import { addSub, removeSub, subProgress, subsOf, toggleSub } from "@/lib/fronts";
import type { Task } from "@/lib/types";

export function TaskSubs({ task }: { task: Pick<Task, "id" | "done" | "subtasks" | "sub_mode"> }) {
  const set = useSetSubtasks(), [adding, setAdding] = useState(false), [text, setText] = useState("");
  const subs = subsOf(task), p = subProgress(task);
  const save = (patch: { subtasks: { id: string; title: string; done: boolean }[]; done: boolean } | null) => { if (patch) set.mutate({ id: task.id, ...patch }, { onError: (e) => toast.error((e as Error).message) }); };
  const add = () => { const patch = addSub(task, text); if (!patch) return; save(patch); setText(""); };
  return (
    <div className="mt-1.5 space-y-1" data-testid="subtarefas" onClick={(e) => e.stopPropagation()}>
      {subs.length > 0 && (
        <div className="flex items-center gap-2" data-testid="subtarefas-progresso">
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/10"><i className="block h-full rounded-full bg-gradient-to-r from-violet to-emerald transition-[width] duration-500" style={{ width: `${p.pct}%` }} /></span>
          <span className="font-display text-[0.62rem] tabular-nums text-muted-foreground">{p.done}/{p.total}</span>
        </div>)}
      <ul className="space-y-0.5">
        {subs.map((s) => (
          <li key={s.id} data-testid="subtarefa" data-done={s.done} className="group/s flex items-start gap-2 rounded-lg px-1 py-0.5 transition hover:bg-white/[0.04]">
            <button type="button" onClick={() => save(toggleSub(task, s.id))} aria-pressed={s.done} aria-label={`${s.done ? "Desmarcar" : "Marcar"}: ${s.title}`} data-testid="subtarefa-marcar"
              className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border transition active:scale-90 ${s.done ? "border-emerald bg-emerald/25 text-emerald" : "border-white/25 text-transparent hover:border-violet"}`}><Check size={10} /></button>
            <span className={`min-w-0 flex-1 break-words text-[0.74rem] leading-snug transition ${s.done ? "text-muted-foreground line-through" : ""}`}>{s.title}</span>
            <button type="button" onClick={() => save(removeSub(task, s.id))} aria-label={`Remover: ${s.title}`} data-testid="subtarefa-remover" className="mt-0.5 shrink-0 text-muted-foreground/0 transition hover:text-rose-300 group-hover/s:text-muted-foreground/70 max-md:text-muted-foreground/60"><X size={11} /></button>
          </li>))}
      </ul>
      {adding ? (
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex items-center gap-1.5" data-testid="subtarefa-form">
          <input autoFocus value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} onKeyDown={(e) => { if (e.key === "Escape") { setAdding(false); setText(""); } }} onBlur={() => { if (!text.trim()) setAdding(false); }} placeholder="Nova subtarefa e Enter" aria-label="Nova subtarefa" data-testid="subtarefa-texto"
            className="min-w-0 flex-1 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[0.72rem] outline-none transition focus:border-violet" />
        </form>
      ) : (
        <button type="button" onClick={() => setAdding(true)} data-testid="subtarefa-nova" className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.66rem] text-muted-foreground transition hover:text-violet"><Plus size={10} />subtarefa</button>
      )}
    </div>);
}
