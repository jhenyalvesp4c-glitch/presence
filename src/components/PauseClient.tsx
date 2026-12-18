/** Botão do card: "Pausar até o retorno" (com data opcional) e "Retomar". O cliente pausado some do Suporte e vai para a visão Pausados. */
import { useState } from "react";
import { PauseCircle, PlayCircle } from "lucide-react";
import { toast } from "sonner";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { pauseClient, resumeClient, useRefreshPauses, type Pause } from "@/lib/data/client-pause";

const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const fmtPause = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function PauseClient({ clientId, pause, todayIso, onChanged }: { clientId: string; pause?: Pause | undefined; todayIso: string; onChanged?: (() => void) | undefined }) {
  const [open, setOpen] = useState(false), [date, setDate] = useState(""), refresh = useRefreshPauses();
  const done = (msg: string) => { refresh(); onChanged?.(); toast.success(msg); };
  const run = (p: Promise<void>, msg: string) => { setOpen(false); void p.then(() => done(msg)).catch((e: Error) => toast.error(e.message)); };
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  if (pause) return (
    <button type="button" onClick={(e) => { stop(e); run(resumeClient(clientId), "Cliente retomado: voltou para o Suporte"); }} data-testid="cliente-retomar"
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald/40 bg-emerald/10 px-3 py-1 text-xs font-medium text-emerald transition hover:bg-emerald/20 active:scale-95">
      <PlayCircle size={13} />Retomar</button>);
  const opts: [string, string | null][] = [["Até eu retomar", null], ["Amanhã", addDays(todayIso, 1)], ["Em 3 dias", addDays(todayIso, 3)], ["Em 1 semana", addDays(todayIso, 7)]];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" onClick={stop} data-testid="cliente-pausar" aria-label="Pausar até o retorno"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground transition hover:border-violet/50 hover:text-violet active:scale-95">
          <PauseCircle size={13} />Pausar até o retorno</button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 space-y-1 p-2" onClick={stop} data-testid="pausar-menu">
        <p className="px-2 pb-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Sumir do Suporte</p>
        {opts.map(([l, v]) => <button key={l} type="button" onClick={() => run(pauseClient(clientId, v), v ? `Pausado até ${fmtPause(v)}` : "Pausado até você retomar")} data-testid={`pausar-${v ?? "ate-retomar"}`}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-white/[0.06]"><span>{l}</span>{v && <span className="text-[0.68rem] text-muted-foreground">{fmtPause(v)}</span>}</button>)}
        <div className="flex items-center gap-1.5 border-t border-white/10 pt-2">
          <input type="date" value={date} min={addDays(todayIso, 1)} onChange={(e) => setDate(e.target.value)} aria-label="Pausar até a data" data-testid="pausar-data" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-transparent px-2 py-1 text-xs" />
          <button type="button" disabled={!date} onClick={() => run(pauseClient(clientId, date), `Pausado até ${fmtPause(date)}`)} data-testid="pausar-data-ok" className="rounded-lg bg-violet/20 px-2 py-1 text-xs font-medium text-violet disabled:opacity-40">OK</button>
        </div>
      </PopoverContent>
    </Popover>);
}
