/** Painel do topo de Clientes (suporte): "Prioridades" (o que está atrasado/hoje e quem precisa de você) e "Esta semana". */
import { AlarmClock, CalendarCheck2, Flag, Hourglass } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { Ring } from "@/components/finance/charts";
import { LiveDot, OrbitArt } from "@/components/finance/fx";
import { attention, type Panel, type WeekDay } from "@/lib/work-panel";

const COR = { late: "var(--destructive)", warn: "var(--amber)", ok: "var(--cyan)", idle: "var(--violet)" } as const;
const dm = (iso: string) => { const d = new Date(`${iso}T12:00:00`); return `${["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`; };

const REASON = { late: { c: "var(--destructive)", chip: "bg-rose-400/15 text-rose-300" }, warn: { c: "var(--amber)", chip: "bg-amber/15 text-amber" }, wait: { c: "var(--violet)", chip: "bg-violet/20 text-violet" } } as const;

/** Painel compacto: andamento, os três números, onde estou esperando resposta e os polos que precisam de atenção (clicar abre o polo). */
export function PriorityPanel({ p, onPick, toggle }: { p: Panel; onPick: (id: string) => void; toggle?: ReactNode }) {
  const tone = p.pct >= 70 ? "var(--emerald)" : p.pct >= 35 ? "var(--cyan)" : "var(--amber)";
  const kpis = [
    { l: "Atrasadas", v: p.overdue, c: "var(--destructive)", I: AlarmClock },
    { l: "Para hoje", v: p.today, c: "var(--amber)", I: CalendarCheck2 },
    { l: "Sem etapa", v: p.noNext, c: "var(--violet)", I: Flag },
  ];
  const attn = attention(p.rows);
  return (
    <div className="space-y-4" data-testid="clientes-prioridades">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5"><p className="mono-caps">Seu trabalho</p><LiveDot label={`${p.active} polos`} /></div>
        {toggle}
      </div>
      <div className="grid items-center gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3">
          <Ring pct={p.pct} color={tone} size={92} thickness={8}><span className="font-display text-xl font-semibold tabular-nums" data-testid="prioridades-pct">{p.pct}%</span></Ring>
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold leading-tight"><span className="text-gradient">tarefas concluídas</span></p>
            <p className="text-xs text-muted-foreground">{p.done} de {p.total} · {p.clientsDone} de {p.active} polos 100%</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {kpis.map((k, i) => (
                <div key={k.l} className="flex items-center gap-2 rounded-xl border bg-white/[0.03] py-1.5 pl-2.5 pr-3 backdrop-blur" style={{ borderColor: `color-mix(in oklab, ${k.c} 30%, transparent)`, animation: `fin-rise .6s ${0.1 + i * 0.07}s both` }}>
                  <k.I size={13} style={{ color: k.c }} aria-hidden />
                  <span className="font-display text-base font-semibold tabular-nums" data-testid={`prioridades-${i}`}>{k.v}</span>
                  <span className="text-[0.62rem] font-semibold uppercase tracking-[0.1em]" style={{ color: k.c }}>{k.l}</span>
                </div>))}
            </div>
          </div>
        </div>
        <div className="min-w-0" data-testid="prioridades-atencao">
          <div className="mb-2 flex items-center justify-between"><p className="mono-caps">Precisam de atenção</p><span className="text-[0.68rem] tabular-nums text-muted-foreground">{attn.length === 0 ? "" : `${attn.length} polo${attn.length === 1 ? "" : "s"}`}</span></div>
          {attn.length === 0 ? <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-emerald">✓ Nenhum polo precisa de você agora.</p> : (
            <ul className="scroll-thin max-h-[14.7rem] space-y-2 overflow-y-auto pr-1.5" data-testid="atencao-lista">
              {attn.map((a, i) => { const r = REASON[a.tone]; return (
                <li key={a.id} style={{ animation: `fin-rise .5s ${Math.min(i, 6) * 0.05}s both` }}>
                  <button onClick={() => onPick(a.id)} data-testid={`prioridade-${a.id}`} className="ex-card ex-glass card-sheen block w-full px-3.5 py-1.5 text-left transition active:scale-[0.99]" style={{ "--rail": r.c } as CSSProperties}>
                    <span className="flex items-center justify-between gap-2"><span className="truncate font-display text-[0.82rem] font-semibold">{a.name}</span><span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-semibold ${r.chip}`}>{a.tone === "wait" ? <Hourglass size={9} /> : <AlarmClock size={9} />}{a.reason}</span></span>
                    <span className="mt-0.5 block truncate text-[0.68rem] text-muted-foreground" title={a.next ?? ""}>{a.next ?? "Sem próxima etapa"}</span>
                  </button>
                </li>); })}
            </ul>)}
        </div>
      </div>
    </div>
  );
}

export function WeekPanel({ days, onPick, toggle }: { days: WeekDay[]; onPick: (id: string) => void; toggle?: ReactNode }) {
  const total = days.reduce((n, d) => n + d.items.length, 0);
  return (
    <div data-testid="clientes-semana">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2.5"><p className="mono-caps">Atrasadas e próximos 7 dias</p><LiveDot label={`${total} tarefa${total === 1 ? "" : "s"}`} /></div>{toggle}</div>
      {days.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Nada com data nesta semana. 🎉</p> : (
        <div className="mt-3 grid max-h-[18rem] gap-3 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-3">
          {days.map((d) => (
            <section key={d.date} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3" data-testid={`semana-${d.date}`}>
              <h3 className={`text-xs font-semibold uppercase tracking-[0.1em] ${d.overdue ? "text-rose-300" : "text-cyan"}`}>{d.overdue ? "Atrasadas" : dm(d.date)} <span className="font-normal text-muted-foreground">{d.items.length}</span></h3>
              <ul className="mt-1.5 space-y-1">
                {d.items.map((t) => (
                  <li key={t.id}><button onClick={() => onPick(t.clientId)} className="w-full text-left text-xs transition hover:text-cyan"><b className="font-medium">{t.clientName}</b> <span className="text-muted-foreground">· {t.time ? `${t.time} · ` : ""}{t.title}</span></button></li>))}
              </ul>
            </section>))}
        </div>)}
    </div>
  );
}
