import { Check, Copy, Play, RotateCcw } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { toast } from "sonner";
import { followInfo } from "@/lib/setup";

type Info = ReturnType<typeof followInfo>;
/** Acompanhamento por dias de um passo: "Dia 3 de 7", uma bolinha por dia e o botão de marcar a mensagem de hoje.
 *  Dia passado sem marcação fica âmbar; o dia de hoje pulsa em violeta. Só desenha se o passo tem acompanhamento. */
export function FollowStrip({ info, msg, busy, onStart, onMark, onReset, compact }: { info: Info; msg: string; busy?: boolean; onStart: () => void; onMark: () => void; onReset?: () => void; compact?: boolean }) {
  if (!info.enabled) return null;
  const copy = () => { void copyText(msg).then((ok) => (ok ? toast.success("Mensagem do dia copiada") : toast.error("Não consegui copiar"))); };
  const btn = "inline-flex items-center gap-1.5 rounded-full border border-violet/30 bg-violet/10 px-3 py-1 text-[0.7rem] font-medium text-violet transition hover:border-violet/60 hover:bg-violet/20 hover:shadow-[0_0_14px_-4px_var(--violet)] disabled:opacity-50";
  if (!info.started) return (
    <div data-testid="acompanhamento-iniciar" className="rounded-xl border border-dashed border-violet/25 bg-violet/[0.04] p-2.5" onClick={(e) => e.stopPropagation()}>
      <p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">Acompanhamento de {info.total} dias</p>
      <button type="button" disabled={busy} onClick={onStart} className={`${btn} mt-1.5`}><Play size={11} />Iniciar acompanhamento</button>
    </div>
  );
  const done = new Set(info.marked), missed = new Set(info.missed);
  return (
    <div data-testid="acompanhamento" className="rounded-xl border border-violet/20 bg-gradient-to-br from-violet/[0.07] to-pink/[0.04] p-2.5" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display text-sm font-semibold tabular-nums" data-testid="acompanhamento-dia">{info.over ? `Acompanhamento de ${info.total} dias` : `Dia ${Math.max(info.day, 1)} de ${info.total}`}</p>
        <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">{info.marked.length}/{info.total} enviados</p>
      </div>
      <ol className="mt-2 flex items-center gap-1.5" aria-label="Dias do acompanhamento">
        {Array.from({ length: info.total }, (_, i) => i + 1).map((d) => {
          const state = done.has(d) ? "feito" : missed.has(d) ? "sem mensagem" : d === info.day ? "hoje" : "pendente";
          const cls = state === "feito" ? "bg-gradient-to-br from-violet to-pink shadow-[0_0_8px_-1px_var(--violet)]" : state === "sem mensagem" ? "bg-amber/80" : state === "hoje" ? "animate-pulse border border-violet bg-violet/30 shadow-[0_0_10px_0_var(--violet)]" : "border border-white/15 bg-transparent";
          return <li key={d} title={`Dia ${d}: ${state}`} aria-label={`Dia ${d}: ${state}`} data-state={state} className={`h-2.5 flex-1 rounded-full transition-all duration-500 ${cls}`} />;
        })}
      </ol>
      {!compact && info.missed.length > 0 && <p className="mt-1.5 text-[0.65rem] text-amber">Sem mensagem no dia {info.missed.join(", ")}.</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {info.over
          ? <span className="text-[0.7rem] text-muted-foreground">Período encerrado.</span>
          : info.todayMarked
            ? <span className="inline-flex items-center gap-1.5 text-[0.7rem] text-emerald" data-testid="acompanhamento-hoje-ok"><Check size={12} />Mensagem de hoje enviada</span>
            : <button type="button" disabled={busy} onClick={onMark} data-testid="acompanhamento-marcar" className={btn}><Check size={12} />Mandei a mensagem de hoje</button>}
        {msg && !info.over && <button type="button" onClick={copy} data-testid="acompanhamento-copiar" className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.68rem] text-muted-foreground transition hover:text-foreground"><Copy size={11} />Copiar mensagem do dia</button>}
        {!compact && onReset && <button type="button" onClick={onReset} disabled={busy} className="ml-auto inline-flex items-center gap-1 text-[0.65rem] text-muted-foreground transition hover:text-foreground"><RotateCcw size={10} />Reiniciar</button>}
      </div>
    </div>
  );
}
