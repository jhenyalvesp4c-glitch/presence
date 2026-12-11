import { useState } from "react";
import { Check, Clock, HelpCircle, Send, Users, X } from "lucide-react";
import { toast } from "sonner";
import { useWaitingActions } from "@/lib/data/tasks";
import { parseWaitingLog, waitingInfo } from "@/lib/waiting";
import type { Task } from "@/lib/types";

const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
const pill = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.7rem] font-medium transition disabled:opacity-50";

/** "Aguardando o cliente" na tarefa atual do card: respondi e espero o ok dele ou mais dúvidas. */
export function WaitingPanel({ task }: { task: Pick<Task, "id" | "waiting_since" | "waiting_days" | "waiting_note" | "waiting_kind" | "waiting_log" | "done"> }) {
  const acts = useWaitingActions(), [mode, setMode] = useState<"" | "responder" | "duvida">(""), [text, setText] = useState(""), [days, setDays] = useState("2"), [kind, setKind] = useState<"cliente" | "equipe">("cliente");
  const info = waitingInfo(task, Date.now()), busy = acts.start.isPending || acts.ok.isPending || acts.doubt.isPending || acts.cancel.isPending;
  const err = (e: Error) => toast.error(e.message);
  if (task.done) return null;
  const close = () => { setMode(""); setText(""); setKind("cliente"); };
  const team = info.kind === "equipe";
  if (info.waiting) {
    const hist = parseWaitingLog(task.waiting_log).filter((x) => x.kind === "resposta").length;
    return (
      <div data-testid="aguardando" className={`mt-2 rounded-xl border p-2.5 ${info.due ? "border-rose-400/40 bg-rose-400/[0.06]" : team ? "border-violet/30 bg-violet/[0.06]" : "border-amber/30 bg-amber/[0.06]"}`} onClick={stop}>
        <p className={`flex flex-wrap items-center gap-x-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${info.due ? "text-rose-300" : team ? "text-violet" : "text-amber"}`}>{team ? <Users size={11} className="animate-pulse" /> : <Clock size={11} className="animate-pulse" />}<span data-testid="aguardando-tipo">{team ? "Aguardando equipe" : "Aguardando cliente"}</span> · <span data-testid="aguardando-tempo">{info.label}</span>{info.due && <span className="rounded-full bg-rose-400/20 px-2 py-0.5 normal-case tracking-normal" data-testid="aguardando-cobrar">hora de cobrar</span>}</p>
        {info.note && <p className="mt-1 whitespace-pre-wrap break-words text-xs text-muted-foreground" data-testid="aguardando-nota">{team ? "Motivo" : "Respondi"}: {info.note}</p>}
        {hist > 1 && <p className="mt-0.5 text-[0.62rem] text-muted-foreground/70">{hist} respostas no histórico</p>}
        {mode === "duvida" ? (
          <div className="mt-2 space-y-1.5">
            <textarea autoFocus value={text} onChange={(e) => setText(e.target.value.slice(0, 500))} rows={2} placeholder="Qual é a dúvida? (opcional)" aria-label={team ? "Dúvida da equipe" : "Dúvida do cliente"} data-testid="aguardando-duvida-texto" className="w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs outline-none focus:border-violet/50" />
            <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => acts.doubt.mutate({ id: task.id, text }, { onSuccess: () => { toast.success("Tarefa reaberta com a dúvida"); close(); }, onError: err })} data-testid="aguardando-duvida-ok" className={`${pill} border-violet/40 bg-violet/10 text-violet hover:bg-violet/20`}>Reabrir</button><button type="button" onClick={close} className="text-[0.7rem] text-muted-foreground hover:text-foreground">Cancelar</button></div>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy} onClick={() => acts.ok.mutate(task.id, { onSuccess: () => toast.success("Cliente deu ok: tarefa concluída"), onError: err })} data-testid="aguardando-ok" className={`${pill} border-emerald/40 bg-emerald/10 text-emerald hover:bg-emerald/20`}><Check size={12} />{team ? "Equipe respondeu" : "Cliente deu ok"}</button>
            <button type="button" disabled={busy} onClick={() => setMode("duvida")} data-testid="aguardando-duvida" className={`${pill} border-violet/40 bg-violet/10 text-violet hover:bg-violet/20`}><HelpCircle size={12} />Tem dúvida</button>
            <button type="button" disabled={busy} onClick={() => acts.cancel.mutate(task.id, { onError: err })} aria-label="Parar de aguardar" title="Parar de aguardar" className="ml-auto grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition hover:text-foreground"><X size={12} /></button>
          </div>)}
      </div>);
  }
  if (mode === "responder") return (
    <div data-testid="aguardando-form" className="mt-2 space-y-1.5 rounded-xl border border-dashed border-violet/30 bg-violet/[0.04] p-2.5" onClick={stop}>
      <div className="flex gap-1.5" role="group" aria-label="De quem você espera o retorno">
        <button type="button" onClick={() => setKind("cliente")} aria-pressed={kind === "cliente"} data-testid="aguardando-tipo-cliente" className={`${pill} ${kind === "cliente" ? "border-amber/60 bg-amber/15 text-amber" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><Clock size={11} />Cliente</button>
        <button type="button" onClick={() => setKind("equipe")} aria-pressed={kind === "equipe"} data-testid="aguardando-tipo-equipe" className={`${pill} ${kind === "equipe" ? "border-violet/60 bg-violet/15 text-violet" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><Users size={11} />Equipe</button>
      </div>
      <textarea autoFocus value={text} onChange={(e) => setText(e.target.value.slice(0, 500))} rows={2} placeholder={kind === "equipe" ? "Motivo (opcional). Ex.: preciso que a equipe libere" : "O que você respondeu? (opcional)"} aria-label={kind === "equipe" ? "Motivo da espera" : "O que você respondeu"} data-testid="aguardando-texto" className="w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs outline-none focus:border-violet/50" />
      <label className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">Cobrar em
        <select value={days} onChange={(e) => setDays(e.target.value)} aria-label="Lembrar em quantos dias" data-testid="aguardando-dias" className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 text-[0.7rem] text-foreground"><option value="">não lembrar</option>{[1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{d} dia{d === 1 ? "" : "s"}</option>)}</select></label>
      <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => acts.start.mutate({ id: task.id, note: text, days: days ? Number(days) : null, kind }, { onSuccess: () => { toast.success(kind === "equipe" ? "Marcado: aguardando a equipe" : "Marcado: aguardando o cliente"); close(); }, onError: err })} data-testid="aguardando-confirmar" className={`${pill} border-violet/40 bg-violet/10 text-violet hover:bg-violet/20`}><Send size={11} />Aguardar</button><button type="button" onClick={close} className="text-[0.7rem] text-muted-foreground hover:text-foreground">Cancelar</button></div>
    </div>);
  return <div className="mt-2" onClick={stop}><button type="button" onClick={() => setMode("responder")} data-testid="aguardando-iniciar" className={`${pill} border-white/10 text-muted-foreground hover:border-violet/40 hover:text-violet`}><Clock size={11} />Aguardar retorno</button></div>;
}
