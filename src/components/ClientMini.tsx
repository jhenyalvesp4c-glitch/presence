/** Peças da lista de clientes que mostram só o essencial: a barra de "próxima ação", a linha compacta e o quadro por situação. */
import { useState, type CSSProperties } from "react";
import { AlertTriangle, BellRing, CalendarClock, CheckCircle2, ChevronDown, Hourglass, ListChecks, Rocket, type LucideIcon } from "lucide-react";

import { Ring } from "@/components/finance/charts";
import { ACTION_TITLE, ACTION_TONE, type ActionKind, type NextAction } from "@/lib/next-action";

const ICON: Record<ActionKind, LucideIcon> = { atrasada: AlertTriangle, cobrar: BellRing, hoje: CalendarClock, implantar: Rocket, aguardando: Hourglass, tarefa: ListChecks, emdia: CheckCircle2 };
const glow = (tone: string) => ({ "--glow": `var(--${tone})` }) as CSSProperties;
const URGENT: ActionKind[] = ["atrasada", "cobrar", "hoje"];

/** A faixa colorida do topo do card: o que fazer com este cliente agora. */
export function NextActionBar({ a, onOpen }: { a: NextAction; onOpen?: () => void }) {
  const Icon = ICON[a.kind], tone = ACTION_TONE[a.kind], urgent = URGENT.includes(a.kind);
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onOpen?.(); }} data-testid="proxima-acao" data-kind={a.kind} title={`${ACTION_TITLE[a.kind]}: ${a.label}`}
      className="group/pa relative mt-3 flex w-full items-center gap-2.5 overflow-hidden rounded-xl border px-3 py-2 text-left transition duration-300 hover:brightness-125 active:scale-[0.99]"
      style={{ ...glow(tone), borderColor: "color-mix(in oklab, var(--glow) 45%, transparent)", background: "linear-gradient(100deg, color-mix(in oklab, var(--glow) 16%, transparent), color-mix(in oklab, var(--glow) 4%, transparent))" }}>
      <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 12px var(--glow)" }} />
      <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: "color-mix(in oklab, var(--glow) 20%, transparent)", color: "var(--glow)" }}>
        {urgent && <span aria-hidden className="absolute inset-0 animate-ping rounded-full opacity-30" style={{ background: "var(--glow)" }} />}
        <Icon size={14} className="relative" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[0.56rem] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--glow)" }}>{ACTION_TITLE[a.kind]}</span>
        <span className="block truncate text-[0.82rem] font-semibold leading-tight">{a.label}</span>
      </span>
      <span className="max-w-[40%] shrink-0 truncate text-[0.66rem] text-muted-foreground">{a.detail}</span>
    </button>);
}

export type MiniItem = { id: string; name: string; initials: string; photo?: string | undefined; color: string; action: NextAction; pct: number; selected: boolean; impl?: NextAction | undefined };

/** Uma linha por cliente: quem é e o que fazer agora. */
export function ClientMini({ it, onOpen, i = 0 }: { it: MiniItem; onOpen: (id: string, kind: ActionKind) => void; i?: number }) {
  const tone = ACTION_TONE[it.action.kind], Icon = ICON[it.action.kind];
  return (
    <button type="button" onClick={() => onOpen(it.id, it.action.kind)} data-testid={`cliente-${it.id}`} data-kind={it.action.kind}
      className={`group/mini relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border bg-white/[0.03] px-3 py-2.5 text-left transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.06] ${it.selected ? "border-violet/60 shadow-[0_0_24px_-10px_var(--violet)]" : "border-white/10"}`}
      style={{ ...glow(tone), animation: `fin-rise .4s ${Math.min(i, 10) * 0.035}s both` }}>
      <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 10px var(--glow)" }} />
      <span className="icon-tile h-9 w-9 shrink-0 overflow-hidden !rounded-xl text-xs font-bold" style={{ "--glow": it.color } as CSSProperties}>{it.photo ? <img src={it.photo} alt="" className="h-full w-full object-cover" /> : it.initials}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-sm font-semibold leading-tight">{it.name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[0.7rem]"><Icon size={11} className="shrink-0" style={{ color: "var(--glow)" }} /><span className="truncate text-foreground/85" title={it.action.label}>{it.action.label}</span></span>
        <span className="block truncate text-[0.64rem] text-muted-foreground">{it.action.detail}</span>
      </span>
      <Ring pct={it.pct} size={30} thickness={3} color={`var(--${tone})`}><span className="text-[0.5rem] font-semibold tabular-nums">{it.pct}</span></Ring>
    </button>);
}

export function ClientCompactList({ items, onOpen }: { items: MiniItem[]; onOpen: (id: string, kind: ActionKind) => void }) {
  return <div className="grid gap-2 md:grid-cols-2" data-testid="clientes-compacto">{items.map((it, i) => <ClientMini key={it.id} it={it} onOpen={onOpen} i={i} />)}</div>;
}

const LANES: { id: string; title: string; kinds: ActionKind[]; tone: string; Icon: LucideIcon }[] = [
  { id: "hoje", title: "Fazer hoje", kinds: ["atrasada", "cobrar", "hoje"], tone: "amber", Icon: CalendarClock },
  { id: "implantar", title: "Implantando", kinds: ["implantar"], tone: "violet", Icon: Rocket },
  { id: "aguardando", title: "Aguardando", kinds: ["aguardando"], tone: "cyan", Icon: Hourglass },
  { id: "tarefa", title: "Suporte", kinds: ["tarefa"], tone: "pink", Icon: ListChecks },
  { id: "emdia", title: "Em dia", kinds: ["emdia"], tone: "emerald", Icon: CheckCircle2 },
];
/** Quadro: uma coluna por situação; o cliente fica na coluna da sua próxima ação. */
export function ClientLanes({ items, onOpen }: { items: MiniItem[]; onOpen: (id: string, kind: ActionKind) => void }) {
  return (
    <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 scroll-thin" data-testid="clientes-quadro">
      {LANES.map((ln) => { const list = items.filter((x) => ln.kinds.includes(x.action.kind)); return (
        <section key={ln.id} data-testid={`coluna-${ln.id}`} className="flex w-[17rem] shrink-0 flex-col gap-2 rounded-3xl border border-white/[0.08] bg-white/[0.025] p-2.5" style={glow(ln.tone)}>
          <header className="flex items-center gap-2 px-1.5 pt-0.5">
            <span className="grid h-6 w-6 place-items-center rounded-full" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)", color: "var(--glow)" }}><ln.Icon size={12} /></span>
            <h3 className="flex-1 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--glow)" }}>{ln.title}</h3>
            <span className="font-display text-sm font-semibold tabular-nums">{list.length}</span>
          </header>
          {list.length === 0 ? <p className="px-2 py-4 text-center text-[0.7rem] text-muted-foreground/70">Nada aqui</p> : list.map((it, i) => <ClientMini key={it.id} it={it} onOpen={onOpen} i={i} />)}
        </section>); })}
    </div>);
}

const BLOCKS: { id: string; title: string; hint: string; kinds: ActionKind[]; tone: string; Icon: LucideIcon; fold?: boolean }[] = [
  { id: "agora", title: "Agora", hint: "atrasado, vence hoje ou hora de cobrar", kinds: ["atrasada", "cobrar", "hoje"], tone: "amber", Icon: CalendarClock },
  { id: "esperando", title: "Esperando", hint: "cliente ou equipe ainda vai responder", kinds: ["aguardando"], tone: "cyan", Icon: Hourglass },
  { id: "implantando", title: "Implantando", hint: "etapa atual de cada implantação", kinds: ["implantar"], tone: "violet", Icon: Rocket },
  { id: "suporte", title: "Suporte e tarefas", hint: "pedidos abertos, sem prazo apertado", kinds: ["tarefa"], tone: "pink", Icon: ListChecks },
  { id: "emdia", title: "Em dia", hint: "sem nenhuma pendência", kinds: ["emdia"], tone: "emerald", Icon: CheckCircle2, fold: true },
];
/** Painel: uma seção por situação, em ordem de urgência. Responde "o que eu faço agora?" sem abrir cliente nenhum. */
export function ClientPanel({ items, onOpen }: { items: MiniItem[]; onOpen: (id: string, kind: ActionKind) => void }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="grid gap-4" data-testid="clientes-painel">
      {BLOCKS.map((b, bi) => {
        // Implantando lista todo cliente com implantação em andamento, mesmo que ele também esteja em "Agora" por uma tarefa atrasada.
        const list = b.id === "implantando" ? items.filter((x) => !!x.impl).map((x) => ({ ...x, action: x.impl! })) : items.filter((x) => b.kinds.includes(x.action.kind));
        if (list.length === 0 && b.id !== "agora") return null;
        const folded = !!b.fold && !open[b.id];
        return (
          <section key={b.id} data-testid={`bloco-${b.id}`} className="ex-card ex-glass relative overflow-hidden rounded-3xl border border-white/[0.08] p-4 backdrop-blur-sm" style={{ ...glow(b.tone), animation: `fin-rise .5s ${bi * 0.07}s both` }}>
            <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-[0.14] blur-3xl" style={{ background: "var(--glow)" }} />
            <header className="relative flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)", color: "var(--glow)", boxShadow: "0 0 18px -6px var(--glow)" }}><b.Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--glow)" }}>{b.title}</h3>
                <p className="truncate text-[0.7rem] text-muted-foreground">{b.hint}</p>
              </div>
              <span className="font-display text-2xl font-semibold tabular-nums" style={{ color: list.length ? "var(--glow)" : undefined }}>{list.length}</span>
              {b.fold && <button type="button" onClick={() => setOpen((o) => ({ ...o, [b.id]: !o[b.id] }))} aria-expanded={!folded} aria-label={folded ? "Mostrar" : "Esconder"} className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:text-foreground"><ChevronDown size={14} className={`transition-transform duration-300 ${folded ? "" : "rotate-180"}`} /></button>}
            </header>
            {!folded && (list.length === 0
              ? <p className="relative mt-3 rounded-2xl border border-dashed border-white/10 px-3 py-4 text-center text-[0.74rem] text-muted-foreground/80">Nada urgente agora. Bom sinal.</p>
              : <div className="relative mt-3 grid gap-2 md:grid-cols-2">{list.map((it, i) => <ClientMini key={it.id} it={it} onOpen={onOpen} i={i} />)}</div>)}
          </section>);
      })}
    </div>);
}
