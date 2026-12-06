/** Agendar treinamento pelo card do cliente: botão → campos de data/hora/local, ou "Aguardando confirmação" (perguntei os horários e espero a resposta). */
import { CalendarClock, Check, CheckCheck, Hourglass, Loader2, Undo2, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { WhoPicker, lastWho, rememberWho } from "@/components/ClientCardParts";
import { scheduleClientMeeting } from "@/lib/data/client-meetings";
import { useToggleTask } from "@/lib/data/tasks";
import { setTrainingWait, useRefreshTrainingWaits } from "@/lib/data/training-wait";
import { todayBR } from "@/lib/clients";
import { agoLabel } from "@/lib/setup";
import { trainingTitle } from "@/lib/trainings";

type C = { id: string; name: string; projectId: string; dossierId: string | null };
const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-base outline-none focus:border-cyan/60 [color-scheme:dark] md:text-sm";
const stop = (e: MouseEvent) => e.stopPropagation();

export function ClientTraining({ client, compId, waitingAt }: { client: C; compId: string | undefined; waitingAt: string | null }) {
  const qc = useQueryClient(), refreshWaits = useRefreshTrainingWaits();
  const toggle = useToggleTask(), [feito, setFeito] = useState(false), [quem, setQuem] = useState(lastWho());
  const [open, setOpen] = useState(false), [data, setData] = useState(todayBR()), [hora, setHora] = useState(""), [local, setLocal] = useState(""), [busy, setBusy] = useState(false);
  const fail = (e: unknown) => toast.error((e as Error).message);
  const wait = async (at: string | null) => { setBusy(true); try { await setTrainingWait(client.id, at); await refreshWaits(); setOpen(false); if (at) toast.success("Marcado: aguardando confirmação"); } catch (e) { fail(e); } finally { setBusy(false); } };
  const agendar = async () => {
    if (busy || !data) return; setBusy(true);
    try {
      await scheduleClientMeeting({ clientId: client.id, clientName: client.name, projectId: client.projectId, dossierId: client.dossierId, compId, kind: "treinamento", title: trainingTitle(client.name), date: data, time: hora, place: local, remind: [] });
      if (waitingAt) await setTrainingWait(client.id, null);
      void qc.invalidateQueries({ queryKey: ["tasks"] }); void qc.invalidateQueries({ queryKey: ["schedule"] }); void qc.invalidateQueries({ queryKey: ["trainings"] }); await refreshWaits();
      setOpen(false); setHora(""); setLocal(""); toast.success("Treinamento agendado", { description: "Aparece nas Tarefas, no Calendário e em Turmas." });
    } catch (e) { fail(e); } finally { setBusy(false); }
  };

  // treinamento que já aconteceu há tempo: só confirma que foi feito (e por quem); não cria turma
  const jaFeito = async () => {
    if (busy || !data) return; setBusy(true);
    try {
      const by = quem.trim() || lastWho(); rememberWho(by);
      const id = await scheduleClientMeeting({ clientId: client.id, clientName: client.name, projectId: client.projectId, dossierId: client.dossierId, compId, kind: "reuniao", title: trainingTitle(client.name), date: data, time: "", place: "", remind: [] });
      await toggle.mutateAsync({ id, done: true, by });
      if (waitingAt) await setTrainingWait(client.id, null);
      void qc.invalidateQueries({ queryKey: ["tasks"] }); void qc.invalidateQueries({ queryKey: ["schedule"] }); await refreshWaits();
      setOpen(false); setFeito(false); toast.success("Treinamento registrado como concluído");
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  const abrir = (f: boolean) => { setFeito(f); setQuem(lastWho()); setOpen(true); };

  return (
    <div className="mt-2.5 space-y-2" data-testid="cliente-treinamento" onClick={stop}>
      {waitingAt && !open && (
        <p className="flex flex-wrap items-center gap-1.5 text-[0.7rem]" data-testid="aguardando-confirmacao">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber/15 px-2.5 py-0.5 font-semibold text-amber"><Hourglass size={11} />Aguardando confirmação</span>
          <span className="text-muted-foreground">horários perguntados {agoLabel(waitingAt, Date.now())}</span>
          <button type="button" disabled={busy} onClick={(e) => { stop(e); void wait(null); }} aria-label="Desfazer aguardando confirmação" title="Desfazer" data-testid="aguardando-desfazer" className="ml-auto grid h-5 w-5 place-items-center rounded-full text-muted-foreground transition hover:text-foreground"><Undo2 size={11} /></button>
        </p>)}
      {!open && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={(e) => { stop(e); abrir(false); }} data-testid="agendar-treinamento" className="inline-flex items-center gap-1.5 rounded-full border border-cyan/50 px-3 py-1 text-xs text-cyan transition hover:bg-cyan/10 active:scale-95"><CalendarClock size={12} />{waitingAt ? "Confirmou? Agendar treinamento" : "Agendar treinamento"}</button>
          <button type="button" onClick={(e) => { stop(e); abrir(true); }} data-testid="treinamento-ja-realizei" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs text-muted-foreground transition hover:border-emerald/50 hover:text-emerald active:scale-95"><CheckCheck size={12} />Já realizei</button>
        </div>)}
      {open && feito && (
        <form onSubmit={(e) => { e.preventDefault(); void jaFeito(); }} onClick={stop} className="space-y-2 rounded-2xl border border-emerald/30 bg-black/25 p-3" style={{ animation: "fin-rise .25s both" }} data-testid="treinamento-feito-form">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald"><CheckCheck size={13} />Treinamento já realizado</p>
          <label className="block text-[0.7rem] text-muted-foreground">Quando foi (aproximado)<input type="date" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data em que o treinamento foi feito" required className={`${field} mt-1 w-full`} /></label>
          <p className="text-[0.7rem] text-muted-foreground">Quem realizou?</p>
          <WhoPicker value={quem} onChange={setQuem} onSubmit={() => void jaFeito()} />
          <div className="flex gap-2">
            <button type="submit" disabled={busy || !data} data-testid="treinamento-feito-ok" className="inline-flex items-center gap-1.5 rounded-full border border-emerald/60 px-4 py-1.5 text-xs text-emerald transition hover:bg-emerald/10 disabled:opacity-40">{busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}Confirmar que foi feito</button>
            <button type="button" onClick={() => { setOpen(false); setFeito(false); }} className="inline-flex items-center gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"><X size={11} />Cancelar</button>
          </div>
        </form>)}
      {open && !feito && (
        <form onSubmit={(e) => { e.preventDefault(); void agendar(); }} onClick={stop} className="space-y-2 rounded-2xl border border-cyan/30 bg-black/25 p-3" style={{ animation: "fin-rise .25s both" }} data-testid="treinamento-form">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan"><CalendarClock size={13} />Agendar treinamento</p>
          <div className="flex gap-2"><input type="date" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data do treinamento" required className={field} /><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} aria-label="Hora do treinamento" className={field} /></div>
          <input value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Local ou link da videochamada (opcional)" aria-label="Local ou link" maxLength={2000} className={`${field} w-full`} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy || !data} data-testid="treinamento-agendar" className="inline-flex items-center gap-1.5 rounded-full border border-cyan/60 px-4 py-1.5 text-xs text-cyan transition hover:bg-cyan/10 disabled:opacity-40">{busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}Agendar</button>
            {!waitingAt && <button type="button" disabled={busy} onClick={() => void wait(new Date().toISOString())} data-testid="treinamento-aguardando" className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 px-4 py-1.5 text-xs text-amber transition hover:bg-amber/10 disabled:opacity-40"><Hourglass size={12} />Aguardando confirmação</button>}
            <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"><X size={11} />Cancelar</button>
          </div>
          {!waitingAt && <p className="text-[0.64rem] text-muted-foreground">Ainda sem data? Pergunte os melhores horários ao cliente e toque em “Aguardando confirmação”.</p>}
        </form>)}
    </div>
  );
}
