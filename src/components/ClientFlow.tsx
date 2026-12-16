/** Fluxo de atendimento: as tarefas de todos os clientes em colunas pelo caminho que percorrem (para enviar → equipe → cliente → em andamento → retornar → concluídas), com os números no topo. */
import { useMemo, useState, type CSSProperties } from "react";
import { Check, Clock, Eye, Flag, Send, Undo2, Users, type LucideIcon } from "lucide-react";

import { StageChip } from "@/components/StageChip";
import { isFront } from "@/lib/fronts";
import { isMyTurn, stageOf, type Stage } from "@/lib/task-stage";
import type { Task } from "@/lib/types";

type Col = "enviar" | "equipe" | "cliente" | "andamento" | "retornar" | "feitas";
const COLS: { id: Col; title: string; hint: string; tone: string; Icon: LucideIcon }[] = [
  { id: "enviar", title: "Para enviar", hint: "Falta mandar no grupo da equipe", tone: "pink", Icon: Send },
  { id: "equipe", title: "Enviado à equipe", hint: "Já enviei e espero o retorno", tone: "violet", Icon: Users },
  { id: "cliente", title: "Aguardando cliente", hint: "Fiz uma pergunta e espero a resposta", tone: "amber", Icon: Clock },
  { id: "andamento", title: "Em andamento", hint: "Comigo: eu verifico e resolvo", tone: "cyan", Icon: Eye },
  { id: "retornar", title: "Retornar ao cliente", hint: "Já tenho a resposta: falta avisar", tone: "emerald", Icon: Undo2 },
  { id: "feitas", title: "Concluídas", hint: "Nos últimos 7 dias", tone: "emerald", Icon: Check },
];
const glow = (tone: string) => ({ "--glow": `var(--${tone})` }) as CSSProperties;
const PRIO: Record<string, { label: string; tone: string }> = { alta: { label: "Alta", tone: "pink" }, media: { label: "Média", tone: "amber" }, baixa: { label: "Baixa", tone: "cyan" } };
const WEEK = 7 * 86_400_000, SHOW_DONE = 6;

/** Quanto tempo faz: "agora", "há 3 h" ou "há 2 dias". */
export function ago(iso: string | null | undefined, now: number): string {
  const t = iso ? new Date(iso).getTime() : NaN;
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.floor((now - t) / 60_000));
  if (min < 2) return "agora";
  if (min < 60) return `há ${min} min`;
  if (min < 60 * 24) return `há ${Math.floor(min / 60)} h`;
  const d = Math.floor(min / 1440);
  return d === 1 ? "há 1 dia" : `há ${d} dias`;
}

/** Em qual coluna a tarefa está (ou null se concluída há mais de 7 dias). */
export function colOf(t: Task, now: number): Col | null {
  if (t.done) return t.done_at && now - new Date(t.done_at).getTime() <= WEEK ? "feitas" : null;
  const s: Stage | null = stageOf(t, now);
  return s === "enviar" ? "enviar" : s === "equipe" ? "equipe" : s === "cliente" ? "cliente" : s === "retornar" ? "retornar" : "andamento";
}

export function ClientFlow({ tasks, clients, onOpen, todayIso, now = Date.now() }: { tasks: Task[]; clients: { id: string; name: string }[]; onOpen: (clientId: string) => void; todayIso: string; now?: number }) {
  const [allDone, setAllDone] = useState(false);
  const nameOf = useMemo(() => new Map(clients.map((c) => [c.id, c.name] as const)), [clients]);
  const by = useMemo(() => {
    const m: Record<Col, Task[]> = { enviar: [], equipe: [], cliente: [], andamento: [], retornar: [], feitas: [] };
    for (const t of tasks) {
      if (!t.client_id || !nameOf.has(t.client_id) || isFront(t)) continue;
      const c = colOf(t, now);
      if (c) m[c].push(t);
    }
    m.feitas.sort((a, b) => (b.done_at ?? "").localeCompare(a.done_at ?? ""));
    for (const k of ["enviar", "equipe", "cliente", "andamento", "retornar"] as const) m[k].sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || a.created_at.localeCompare(b.created_at));
    return m;
  }, [tasks, nameOf, now]);
  const ativas = by.enviar.length + by.equipe.length + by.cliente.length + by.andamento.length + by.retornar.length;
  const comigo = tasks.filter((t) => !!t.client_id && nameOf.has(t.client_id) && !isFront(t) && !t.done && (isMyTurn(stageOf(t, now)) || stageOf(t, now) === null)).length;
  const tiles: { id: string; n: number; label: string; tone: string; Icon: LucideIcon }[] = [
    { id: "ativas", n: ativas, label: "Demandas ativas", tone: "violet", Icon: Flag },
    { id: "feitas", n: by.feitas.length, label: "Concluídas (7 dias)", tone: "emerald", Icon: Check },
    { id: "equipe", n: by.equipe.length, label: "Aguardando equipe", tone: "violet", Icon: Users },
    { id: "cliente", n: by.cliente.length, label: "Aguardando cliente", tone: "amber", Icon: Clock },
    { id: "comigo", n: comigo, label: "Pendente comigo", tone: "pink", Icon: Eye },
  ];
  return (
    <div className="space-y-3" data-testid="clientes-fluxo">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5" data-testid="fluxo-resumo">
        {tiles.map((x) => (
          <div key={x.id} data-testid={`fluxo-total-${x.id}`} style={glow(x.tone)} className="flex items-center gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--glow)_30%,transparent)] bg-[color-mix(in_oklab,var(--glow)_8%,transparent)] px-3 py-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[var(--glow)]" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)" }}><x.Icon size={16} /></span>
            <span className="min-w-0"><b className="block font-display text-xl font-semibold leading-none tabular-nums">{x.n}</b><span className="block truncate text-[0.68rem] text-muted-foreground">{x.label}</span></span>
          </div>))}
      </div>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 scroll-thin" data-testid="fluxo-colunas">
        {COLS.map((col) => {
          const list = by[col.id], shown = col.id === "feitas" && !allDone ? list.slice(0, SHOW_DONE) : list;
          return (
            <section key={col.id} data-testid={`fluxo-${col.id}`} style={glow(col.tone)} className="flex max-h-[calc(100vh-16rem)] min-h-[14rem] w-[17.5rem] shrink-0 flex-col gap-2 rounded-3xl border border-[color-mix(in_oklab,var(--glow)_22%,transparent)] bg-[color-mix(in_oklab,var(--glow)_5%,transparent)] p-2.5">
              <header className="px-1.5 pt-0.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full text-[var(--glow)]" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)" }}><col.Icon size={12} /></span>
                  <h3 className="flex-1 truncate text-sm font-semibold">{col.title}</h3>
                  <span className="font-display text-sm font-semibold tabular-nums text-[var(--glow)]">{list.length}</span>
                </div>
                <p className="mt-1 text-[0.64rem] leading-snug text-muted-foreground">{col.hint}</p>
              </header>
              <div className="-mr-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1 scroll-thin" data-testid={`fluxo-lista-${col.id}`}>
              {shown.length === 0 ? <p className="px-2 py-5 text-center text-[0.7rem] text-muted-foreground/70">Nada aqui</p> : shown.map((t, i) => {
                const late = !t.done && !!t.due_date && t.due_date < todayIso, p = PRIO[t.priority] ?? PRIO["media"]!;
                const when = t.done ? `concluída ${ago(t.done_at, now)}` : col.id === "equipe" || col.id === "cliente" ? ago(t.waiting_since, now) : `criada ${ago(t.created_at, now)}`;
                return (
                  <article key={t.id} data-testid="fluxo-card" role="button" tabIndex={0} onClick={() => onOpen(t.client_id!)} onKeyDown={(e) => { if (e.key === "Enter") onOpen(t.client_id!); }} style={{ animation: `fin-rise .35s both ${Math.min(i, 8) * 40}ms` }}
                    className="cursor-pointer rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--glow)_45%,transparent)]">
                    <div className="flex items-start gap-2">
                      <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--glow)]">{nameOf.get(t.client_id!)}</p>
                      {late && <Flag size={12} className="mt-0.5 shrink-0 text-rose-400" aria-label="Atrasada" />}
                    </div>
                    <p className="mt-1 line-clamp-3 break-words text-[0.82rem] font-medium leading-snug">{t.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5" style={glow(p.tone)}>
                      <span className="rounded-full border border-[color-mix(in_oklab,var(--glow)_40%,transparent)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] px-2 py-0.5 text-[0.6rem] font-semibold text-[var(--glow)]">{p.label}</span>
                      {t.due_date && !t.done && <span className={`text-[0.62rem] ${late ? "text-rose-300" : t.due_date === todayIso ? "text-amber" : "text-muted-foreground"}`}>{late ? "Venceu" : t.due_date === todayIso ? "Hoje" : "Até"} {t.due_date.slice(8, 10)}/{t.due_date.slice(5, 7)}</span>}
                      {when && <span className="ml-auto flex items-center gap-1 text-[0.62rem] text-muted-foreground"><Clock size={10} />{when}</span>}
                    </div>
                    {!t.done && <div className="mt-2"><StageChip task={t} /></div>}
                  </article>);
              })}
              {col.id === "feitas" && list.length > SHOW_DONE && <button type="button" onClick={() => setAllDone((v) => !v)} data-testid="fluxo-ver-mais" className="rounded-xl px-2 py-1.5 text-[0.7rem] text-muted-foreground transition hover:text-foreground">{allDone ? "Mostrar menos" : `Ver mais (${list.length - SHOW_DONE})`}</button>}
              </div>
            </section>);
        })}
      </div>
    </div>);
}
