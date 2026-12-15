/** Horários de reunião: onde organizar os pedidos de reunião dos clientes, as tentativas de horário e a agenda ocupada da equipe. */
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CalendarClock, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Copy, History, Hourglass, Pencil, Plus, StickyNote, Trash2, Users, X } from "lucide-react";
import { toast } from "sonner";

import { copyText } from "@/lib/clipboard";
import { useClients } from "@/lib/data/clients";
import { useMeetingActions, useMeetingBusy, useMeetingRequests } from "@/lib/data/meeting-requests";
import {
  addDays, ago, buildMessage, CHASE_OPTIONS, chaseInfo, conflictsFor, dayWord, freeSlots, isActive, isoOf, recordFailed, spoken, STATUS, summarize, toAppointment, toMin,
  type Busy, type MeetReq, type MsgKind, type MStatus,
} from "@/lib/meeting-board";

const glow = (tone: string) => ({ "--glow": `var(--${tone})` }) as CSSProperties;
const HOURS = Array.from({ length: 12 }, (_, i) => 8 + i); // 08h–19h
const WEEK = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const label = (iso: string, today: string) => { const d = new Date(`${iso}T12:00:00`); return `${iso === today ? "Hoje · " : ""}${WEEK[d.getDay()]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`; };
const FILTERS: { k: MStatus | "todos"; label: string }[] = [{ k: "todos", label: "Todos" }, { k: "confirmada", label: "Confirmadas" }, { k: "equipe", label: "Aguardando equipe" }, { k: "cliente", label: "Aguardando cliente" }, { k: "proposta", label: "Propostas" }, { k: "remarcar", label: "Remarcar" }, { k: "desistiu", label: "Desistiram" }];

export function MeetingBoard({ projectId, onCalendar }: { projectId: string; onCalendar?: ((d: { title: string; date: string; time: string; end: string; color: string; notes: string }) => void) | undefined }) {
  const reqQ = useMeetingRequests(projectId), busyQ = useMeetingBusy(projectId), acts = useMeetingActions(projectId), clients = useClients(projectId).data ?? [];
  const reqs = reqQ.data ?? [], busy = busyQ.data ?? [];
  const [nowMs, setNowMs] = useState(() => Date.now()), today = isoOf(new Date(nowMs));
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 30_000); return () => clearInterval(t); }, []);
  const [day, setDay] = useState(today), [filter, setFilter] = useState<MStatus | "todos">("todos"), [form, setForm] = useState<MeetReq | "novo" | null>(null);

  const sum = useMemo(() => summarize(reqs, day), [reqs, day]);
  const OPEN: MStatus[] = ["proposta", "equipe", "cliente", "remarcar"];
  const total = reqs.filter((x) => x.status !== "desistiu" && x.status !== "feita").length;
  /** Em aberto: ficam fixos aqui, em qualquer dia. O horário discutido não os move de lugar. */
  const toResolve = reqs.filter((r) => filter === "todos" ? OPEN.includes(r.status) : filter === "confirmada" ? false : r.status === filter);
  /** Confirmadas: todas, de todos os dias, em ordem. */
  const confirmed = (filter === "todos" || filter === "confirmada" ? reqs.filter((r) => r.status === "confirmada") : [])
    .sort((a, b) => `${a.date ?? "9999"}${a.time ?? "99:99"}`.localeCompare(`${b.date ?? "9999"}${b.time ?? "99:99"}`));
  const confirmedByDay = confirmed.reduce<{ date: string | null; items: MeetReq[] }[]>((acc, r) => { const g = acc.find((x) => x.date === r.date); if (g) g.items.push(r); else acc.push({ date: r.date, items: [r] }); return acc; }, []);
  const dayList = reqs.filter((r) => r.status === "confirmada" && r.date === day && r.time);
  const dayBusy = busy.filter((b) => b.date === day), free = useMemo(() => freeSlots(day, busy, reqs, { nowMin: day === today ? new Date(nowMs).getHours() * 60 + new Date(nowMs).getMinutes() : undefined }), [day, busy, reqs, today, nowMs]);
  const wait = reqs.filter((r) => chaseInfo(r, nowMs).due).length;

  const update = (r: MeetReq, patch: Partial<MeetReq>) => acts.save.mutate({ ...r, ...patch }, { onError: (e) => toast.error(`Não consegui salvar: ${(e as Error).message}`) });
  const copy = async (kind: MsgKind, r: MeetReq) => { if (await copyText(buildMessage(kind, r, today))) toast.success("Mensagem copiada"); else toast.error("Não consegui copiar"); };

  const card = (r: MeetReq) => <ReqCard key={r.id} r={r} all={reqs} busy={busy} today={today} nowMs={nowMs} onEdit={() => setForm(r)} onPatch={(p) => update(r, p)} onFail={(note, next) => update(r, recordFailed(r, note, new Date().toISOString(), next))} onCopy={(k) => void copy(k, r)}
    onDelete={() => acts.remove.mutate(r.id, { onSuccess: () => toast.success("Pedido apagado") })} onCalendar={onCalendar ? () => { const a = toAppointment(r); if (a) onCalendar(a); else toast.error("Falta a data e o horário."); } : undefined} />;

  return (
    <div className="space-y-4" data-testid="quadro-reunioes">
      <section className="ex-card ex-glass relative overflow-hidden rounded-3xl border border-white/[0.08] p-5" style={glow("violet")}>
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--glow)] opacity-[0.14] blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--glow)_18%,transparent)] text-[var(--glow)]"><CalendarClock size={20} /></span>
          <div className="min-w-0 flex-1"><h2 className="font-display text-xl font-semibold">Horários de reunião</h2><p className="text-xs text-muted-foreground">Pedidos dos clientes, tentativas de horário e a agenda da equipe, num lugar só.</p></div>
          <button type="button" onClick={() => setForm("novo")} data-testid="novo-pedido" className="flex items-center gap-1.5 rounded-full bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:scale-105 active:scale-95"><Plus size={15} /> Novo pedido</button>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação" data-testid="resumo-reunioes">
          {FILTERS.map((f) => { const tone = f.k === "todos" ? "violet" : STATUS[f.k].tone, n = f.k === "todos" ? total : sum[f.k], on = filter === f.k; return (
            <button key={f.k} type="button" onClick={() => setFilter(f.k)} aria-pressed={on} data-testid={`filtro-${f.k}`} style={glow(tone)}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition duration-300 hover:-translate-y-0.5 ${on ? "border-[color-mix(in_oklab,var(--glow)_60%,transparent)] bg-[color-mix(in_oklab,var(--glow)_20%,transparent)] text-foreground" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>
              {f.label}<b className="font-display tabular-nums" style={{ color: n ? "var(--glow)" : undefined }}>{n}</b></button>); })}
        </div>
        {wait > 0 && <p className="relative mt-3 flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive" data-testid="aviso-cobrar"><AlertTriangle size={14} /> {wait} {wait === 1 ? "pedido sem resposta" : "pedidos sem resposta"} no prazo de cobrança.</p>}
      </section>

      <div className="flex items-center gap-2" data-testid="navegar-dia">
        <button type="button" onClick={() => setDay(addDays(day, -1))} aria-label="Dia anterior" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:text-foreground"><ChevronLeft size={16} /></button>
        <p className="min-w-[9.5rem] text-center font-display text-sm font-semibold" data-testid="dia-atual">{label(day, today)}</p>
        <button type="button" onClick={() => setDay(addDays(day, 1))} aria-label="Próximo dia" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:text-foreground"><ChevronRight size={16} /></button>
        {day !== today && <button type="button" onClick={() => setDay(today)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground">Hoje</button>}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-4">
        <section className="ex-card ex-glass rounded-3xl border border-white/[0.08] p-4" data-testid="confirmadas" style={glow("emerald")}>
          <h3 className="mono-caps mb-3 flex items-center gap-2 !text-[0.62rem] text-[var(--glow)]"><Check size={12} /> Confirmadas<b className="font-display text-sm tabular-nums">{confirmed.length}</b></h3>
          {confirmed.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs text-muted-foreground">Nenhuma reunião confirmada ainda.</p> : (
            <div className="space-y-3">{confirmedByDay.map((g) => (
              <div key={g.date ?? "sem"} data-testid="grupo-dia">
                <p className="mono-caps mb-1.5 !text-[0.6rem] text-muted-foreground">{g.date ? label(g.date, today) : "Sem data"}</p>
                <div className="space-y-2">{g.items.map(card)}</div>
              </div>))}</div>)}
        </section>
        <section className="ex-card ex-glass overflow-hidden rounded-3xl border border-white/[0.08] p-4" data-testid="grade-dia" style={glow("cyan")}>
          <h3 className="mono-caps mb-3 !text-[0.62rem] text-[var(--glow)]">Grade do dia</h3>
          <ol className="divide-y divide-white/[0.06]">
            {HOURS.map((h) => {
              const items = dayList.filter((r) => Math.floor(toMin(r.time!) / 60) === h), bs = dayBusy.filter((b) => toMin(b.start) < (h + 1) * 60 && toMin(b.end) > h * 60);
              return (
                <li key={h} className="grid grid-cols-[3rem_1fr] gap-3 py-2" data-testid={`hora-${h}`}>
                  <span className="pt-1 font-mono text-xs tabular-nums text-muted-foreground">{String(h).padStart(2, "0")}h</span>
                  <div className="min-w-0 space-y-2">
                    {bs.map((b) => <p key={b.id} className="flex items-center gap-2 rounded-lg border border-dashed border-white/15 bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,rgba(255,255,255,0.04)_6px,rgba(255,255,255,0.04)_12px)] px-3 py-1 text-[0.7rem] text-muted-foreground"><Users size={12} /> Equipe ocupada {spoken(b.start)}–{spoken(b.end)}{b.label ? ` · ${b.label}` : ""}</p>)}
                    {items.map((r) => { const cf = conflictsFor(r, reqs, busy); return (
                      <p key={r.id} data-testid={`na-grade-${r.id}`} style={glow(STATUS[r.status].tone)} className="flex items-center gap-2 rounded-lg border border-[color-mix(in_oklab,var(--glow)_40%,transparent)] bg-[color-mix(in_oklab,var(--glow)_10%,transparent)] px-3 py-1.5 text-xs">
                        <span className="font-mono font-semibold tabular-nums text-[var(--glow)]">{spoken(r.time!)}</span><span className="truncate font-medium">{r.clientName || "Cliente"}</span>
                        {r.topic && <span className="hidden truncate text-muted-foreground sm:inline">· {r.topic}</span>}
                        {(cf.busy || cf.other) && <AlertTriangle size={12} className="ml-auto shrink-0 text-amber" aria-label="Conflito" />}
                      </p>); })}
                    {!bs.length && !items.length && <span aria-hidden className="block h-4" />}
                  </div>
                </li>);
            })}
          </ol>
        </section>
        </div>

        <div className="space-y-4">
          <section className="ex-card ex-glass rounded-3xl border border-white/[0.08] p-4" data-testid="a-resolver" style={glow("pink")}>
            <h3 className="mono-caps mb-3 flex items-center gap-2 !text-[0.62rem] text-[var(--glow)]"><Hourglass size={12} /> Em aberto<b className="font-display text-sm tabular-nums">{toResolve.length}</b></h3>
            {toResolve.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs text-muted-foreground">Nada em aberto. Tudo está confirmado.</p> : <div className="space-y-2">{toResolve.map(card)}</div>}
          </section>
          <TeamBusy day={day} busy={dayBusy} free={free} onAdd={(b) => acts.addBusy.mutate({ date: day, ...b }, { onError: (e) => toast.error((e as Error).message) })} onRemove={(id) => acts.removeBusy.mutate(id)} />
        </div>
      </div>

      {form && <ReqForm key={form === "novo" ? "novo" : form.id} initial={form === "novo" ? null : form} day={day} clients={clients} busy={acts.save.isPending}
        onClose={() => setForm(null)} onSave={(r) => acts.save.mutate({ ...r, projectId }, { onSuccess: () => { setForm(null); toast.success("Pedido salvo"); }, onError: (e) => toast.error((e as Error).message) })} />}
    </div>);
}

function ReqCard({ r, all, busy, today, nowMs, onEdit, onPatch, onFail, onCopy, onDelete, onCalendar }: {
  r: MeetReq; all: MeetReq[]; busy: Busy[]; today: string; nowMs: number; onEdit: () => void; onPatch: (p: Partial<MeetReq>) => void; onFail: (note: string, next: { date: string | null; time: string | null }) => void;
  onCopy: (k: MsgKind) => void; onDelete: () => void; onCalendar?: (() => void) | undefined;
}) {
  const st = STATUS[r.status], cf = conflictsFor(r, all, busy), ci = chaseInfo(r, nowMs), [failing, setFailing] = useState(false), [note, setNote] = useState(""), [nd, setNd] = useState(r.date ?? ""), [nt, setNt] = useState(""), [hist, setHist] = useState(false);
  const [ask, setAsk] = useState<null | "equipe" | "cliente" | "confirmada">(null), [at, setAt] = useState(r.time ?? ""), [ad, setAd] = useState(r.date ?? today);
  const openAsk = (k: "equipe" | "cliente" | "confirmada") => { setAt(r.time ?? ""); setAd(r.date ?? today); setAsk(k); };
  const saveAsk = (e: FormEvent) => {
    e.preventDefault(); if (!ask) return;
    const time = at || null, date = ad || null;
    if (ask === "confirmada") onPatch({ status: "confirmada", askedAt: null, chaseMin: null, time, date });
    else onPatch({ status: ask, askedAt: new Date().toISOString(), chaseMin: r.chaseMin ?? 30, time: time ?? r.time, date: date ?? r.date });
    setAsk(null);
  };
  const act = "rounded-full border border-white/12 px-2.5 py-1 text-[0.68rem] font-medium text-muted-foreground transition hover:border-[var(--glow)] hover:text-foreground active:scale-95";
  return (
    <article data-testid={`pedido-${r.id}`} data-status={r.status} style={glow(st.tone)} className={`relative overflow-hidden rounded-2xl border bg-white/[0.03] p-3 ${isActive(r.status) && !r.date ? "border-dashed" : ""} ${ci.due ? "border-destructive/60" : "border-white/10"} ${r.status === "desistiu" ? "opacity-60" : ""}`}>
      <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 10px var(--glow)" }} />
      <div className="flex items-start gap-2 pl-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{r.time ? <span className="mr-1.5 font-mono tabular-nums text-[var(--glow)]">{spoken(r.time)}</span> : null}{r.clientName || "Cliente"}</p>
          <p className="truncate text-[0.7rem] text-muted-foreground">{[r.topic, r.date && !r.time ? dayWord(r.date, today) : r.date && r.date !== today ? dayWord(r.date, today) : ""].filter(Boolean).join(" · ") || "sem assunto"}</p>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)", color: "var(--glow)" }}>{st.short}</span>
        <button type="button" onClick={onEdit} aria-label="Editar pedido" className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground"><Pencil size={12} /></button>
      </div>
      {(cf.busy || cf.other) && <p className="mt-2 flex items-center gap-1.5 pl-1 text-[0.68rem] text-amber" data-testid="conflito"><AlertTriangle size={12} /> {cf.busy ? `Choca com a equipe (${spoken(cf.busy.start)}–${spoken(cf.busy.end)})` : `Choca com ${cf.other!.clientName || "outro pedido"} (${spoken(cf.other!.time!)})`}</p>}
      {r.notes && <p className="mt-2 flex items-start gap-1.5 pl-1 text-[0.7rem] leading-snug text-muted-foreground" data-testid="observacao"><StickyNote size={12} className="mt-0.5 shrink-0" /><span className="min-w-0">{r.notes}</span></p>}
      {(r.status === "equipe" || r.status === "cliente") && (
        <button type="button" onClick={() => openAsk(r.status as "equipe" | "cliente")} data-testid="horario-discutido" className="mt-2 flex w-[calc(100%-0.25rem)] items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-2.5 py-1.5 text-left text-[0.72rem] transition hover:border-[var(--glow)] active:scale-[0.99]">
          <Clock size={12} className="shrink-0 text-[var(--glow)]" />
          <span className="text-muted-foreground">Horário discutido</span>
          {r.time ? <span className="font-mono font-semibold tabular-nums text-[var(--glow)]">{spoken(r.time)}{r.date ? ` · ${dayWord(r.date, today)}` : ""}</span> : <span className="text-amber">ainda sem horário</span>}
          <span className="ml-auto truncate text-muted-foreground">{r.status === "equipe" ? "perguntei à equipe" : "perguntei ao cliente"}</span>
        </button>)}
      {ask && (
        <form onSubmit={saveAsk} data-testid="form-horario" className="mt-2 space-y-2 rounded-xl border border-white/10 bg-black/20 p-2.5">
          <p className="text-[0.7rem] text-muted-foreground">{ask === "confirmada" ? "Qual horário ficou confirmado?" : ask === "equipe" ? "Que horário você propôs à equipe?" : "Que horário você propôs ao cliente?"}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input type="date" value={ad} onChange={(e) => setAd(e.target.value)} aria-label="Dia" className="rounded-lg border border-white/10 bg-transparent px-2 py-1" />
            <input type="time" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Horário" required={ask === "confirmada"} autoFocus className="rounded-lg border border-white/10 bg-transparent px-2 py-1" />
            <button type="button" onClick={() => setAsk(null)} className="ml-auto rounded-full px-2.5 py-1 text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="submit" data-testid="salvar-horario" className="rounded-full bg-gradient-brand px-3 py-1 font-semibold text-primary-foreground">{ask === "confirmada" ? "Confirmar" : "Salvar"}</button>
          </div>
        </form>)}
      {ci.waiting && <p className={`mt-2 flex flex-wrap items-center gap-2 pl-1 text-[0.68rem] ${ci.due ? "text-destructive" : "text-muted-foreground"}`} data-testid="cobranca"><span className={`h-1.5 w-1.5 rounded-full bg-current ${ci.due ? "animate-pulse" : ""}`} />{ci.label}{ci.due ? " · hora de cobrar" : ""}
        <label className="ml-auto flex items-center gap-1">cobrar em<select value={r.chaseMin ?? ""} onChange={(e) => onPatch({ chaseMin: e.target.value ? Number(e.target.value) : null })} aria-label="Cobrar em quantos minutos" className="rounded-md border border-white/10 bg-transparent px-1 py-0.5 text-[0.68rem]"><option value="">não</option>{CHASE_OPTIONS.map((m) => <option key={m} value={m}>{m} min</option>)}</select></label></p>}
      {r.attempts.length > 0 && <button type="button" onClick={() => setHist((v) => !v)} className="mt-2 flex items-center gap-1.5 pl-1 text-[0.68rem] text-muted-foreground hover:text-foreground"><History size={12} /> {r.attempts.length} {r.attempts.length === 1 ? "tentativa" : "tentativas"} anteriores</button>}
      {hist && <ul className="mt-1 space-y-0.5 pl-1 text-[0.68rem] text-muted-foreground" data-testid="tentativas">{r.attempts.map((a, i) => <li key={i}>· {a.time ? spoken(a.time) : "sem hora"}{a.date ? ` (${a.date.slice(8, 10)}/${a.date.slice(5, 7)})` : ""}: {a.note || "não deu"} <span className="opacity-60">{a.at ? ago(Math.max(0, Math.floor((nowMs - new Date(a.at).getTime()) / 60000))) : ""}</span></li>)}</ul>}
      {isActive(r.status) || r.status === "remarcar" ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5 pl-1">
          {r.status !== "equipe" && r.status !== "confirmada" && <button type="button" className={act} onClick={() => openAsk("equipe")} data-testid="perguntei-equipe">Perguntei à equipe</button>}
          {r.status !== "cliente" && r.status !== "confirmada" && <button type="button" className={act} onClick={() => openAsk("cliente")} data-testid="perguntei-cliente">Perguntei ao cliente</button>}
          {r.status !== "confirmada" && <button type="button" className={`${act} !border-emerald/50 !text-emerald`} onClick={() => (r.time && r.date ? onPatch({ status: "confirmada", askedAt: null, chaseMin: null }) : openAsk("confirmada"))} data-testid="confirmar"><Check size={11} className="mr-1 inline" />Confirmada</button>}
          {r.status !== "remarcar" && <button type="button" className={act} onClick={() => setFailing((v) => !v)} data-testid="nao-deu">Não deu</button>}
          <button type="button" className={act} onClick={() => onPatch({ status: "desistiu", askedAt: null, chaseMin: null })}>Desistiu</button>
          {r.status === "confirmada" && <button type="button" className={act} onClick={() => onPatch({ status: "feita" })}>Feita</button>}
          {r.status === "confirmada" && onCalendar && <button type="button" className={act} onClick={onCalendar} data-testid="no-calendario"><CalendarPlus size={11} className="mr-1 inline" />Pôr no calendário</button>}
        </div>) : <div className="mt-2.5 pl-1"><button type="button" className={act} onClick={() => onPatch({ status: "proposta" })}>Reabrir</button></div>}
      {failing && (
        <form className="mt-2 space-y-2 rounded-xl border border-white/10 bg-black/20 p-2.5" data-testid="form-nao-deu" onSubmit={(e: FormEvent) => { e.preventDefault(); onFail(note || "não deu", { date: nd || r.date, time: nt || null }); setFailing(false); setNote(""); setNt(""); }}>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="O que aconteceu? Ex.: sai de outra reunião 12h30" aria-label="O que aconteceu" className="w-full rounded-lg border border-white/10 bg-transparent px-2.5 py-1.5 text-xs" />
          <div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-muted-foreground">Tentar</span><input type="date" value={nd} onChange={(e) => setNd(e.target.value)} aria-label="Nova data" className="rounded-lg border border-white/10 bg-transparent px-2 py-1" /><input type="time" value={nt} onChange={(e) => setNt(e.target.value)} aria-label="Novo horário" className="rounded-lg border border-white/10 bg-transparent px-2 py-1" />
            <button type="submit" className="ml-auto rounded-full bg-gradient-brand px-3 py-1 font-semibold text-primary-foreground">Salvar</button></div>
        </form>)}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-1 text-[0.66rem]">
        {(["equipe", "cliente", "outro"] as const).map((k) => <button key={k} type="button" onClick={() => onCopy(k)} data-testid={`copiar-${k}`} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-muted-foreground transition hover:text-foreground"><Copy size={10} />{k === "equipe" ? "Msg equipe" : k === "cliente" ? "Msg cliente" : "Sugerir outro"}</button>)}
        <button type="button" onClick={() => { if (window.confirm("Apagar este pedido?")) onDelete(); }} aria-label="Apagar pedido" className="ml-auto grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition hover:text-destructive"><Trash2 size={12} /></button>
      </div>
    </article>);
}

function TeamBusy({ day, busy, free, onAdd, onRemove }: { day: string; busy: Busy[]; free: string[]; onAdd: (b: { start: string; end: string; label: string }) => void; onRemove: (id: string) => void }) {
  const [s, setS] = useState("12:00"), [e, setE] = useState("13:00"), [l, setL] = useState("");
  return (
    <section className="ex-card ex-glass rounded-3xl border border-white/[0.08] p-4" data-testid="equipe-ocupada" style={glow("violet")}>
      <h3 className="mono-caps mb-3 flex items-center gap-2 !text-[0.62rem] text-[var(--glow)]"><Users size={12} /> Equipe ocupada neste dia</h3>
      {busy.length === 0 ? <p className="mb-3 text-xs text-muted-foreground">Nenhum horário ocupado marcado.</p> : <ul className="mb-3 space-y-1.5">{busy.map((b) => <li key={b.id} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs"><span className="font-mono tabular-nums">{spoken(b.start)}–{spoken(b.end)}</span><span className="min-w-0 flex-1 truncate text-muted-foreground">{b.label}</span><button type="button" onClick={() => onRemove(b.id)} aria-label="Tirar horário ocupado" className="text-muted-foreground hover:text-destructive"><X size={12} /></button></li>)}</ul>}
      <form className="flex flex-wrap items-center gap-1.5 text-xs" onSubmit={(ev: FormEvent) => { ev.preventDefault(); onAdd({ start: s, end: e, label: l }); setL(""); }} data-testid="form-ocupado">
        <input type="time" value={s} onChange={(ev) => setS(ev.target.value)} aria-label="Início" className="rounded-lg border border-white/10 bg-transparent px-2 py-1" />
        <span className="text-muted-foreground">até</span>
        <input type="time" value={e} onChange={(ev) => setE(ev.target.value)} aria-label="Fim" className="rounded-lg border border-white/10 bg-transparent px-2 py-1" />
        <input value={l} onChange={(ev) => setL(ev.target.value)} placeholder="Motivo (opcional)" aria-label="Motivo" className="min-w-[7rem] flex-1 rounded-lg border border-white/10 bg-transparent px-2.5 py-1" />
        <button type="submit" className="rounded-full border border-white/12 px-3 py-1 font-semibold transition hover:border-[var(--glow)]" data-testid="add-ocupado">Marcar</button>
      </form>
      <div className="mt-4" data-testid="horarios-livres"><p className="mono-caps mb-2 !text-[0.58rem] text-muted-foreground">Horários livres ({day.slice(8, 10)}/{day.slice(5, 7)})</p>
        {free.length === 0 ? <p className="text-xs text-muted-foreground">Sem horário livre neste dia.</p> : <div className="flex flex-wrap gap-1.5">{free.map((h) => <span key={h} className="rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-0.5 font-mono text-[0.68rem] tabular-nums text-emerald">{spoken(h)}</span>)}</div>}</div>
    </section>);
}

function ReqForm({ initial, day, clients, busy, onClose, onSave }: { initial: MeetReq | null; day: string; clients: { id: string; name: string }[]; busy: boolean; onClose: () => void; onSave: (r: MeetReq) => void }) {
  const [f, setF] = useState<MeetReq>(() => initial ?? { id: "", projectId: "", clientId: null, clientName: "", topic: "", status: "proposta", date: day, time: null, duration: 60, attempts: [], askedAt: null, chaseMin: null, notes: "" });
  const set = <K extends keyof MeetReq>(k: K, v: MeetReq[K]) => setF((p) => ({ ...p, [k]: v }));
  const inp = "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-violet/60";
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-label={initial ? "Editar pedido" : "Novo pedido"} data-testid="form-pedido">
      <form className="w-full max-w-md space-y-3 rounded-3xl border border-white/10 bg-[oklch(0.13_0.03_265)] p-5 shadow-2xl" onSubmit={(e: FormEvent) => { e.preventDefault(); onSave({ ...f, id: initial?.id ?? "" }); }}>
        <div className="flex items-center"><h3 className="flex-1 font-display text-lg font-semibold">{initial ? "Editar pedido" : "Novo pedido de reunião"}</h3><button type="button" onClick={onClose} aria-label="Fechar" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:text-foreground"><X size={16} /></button></div>
        <label className="block text-xs text-muted-foreground">Cliente
          <input list="clientes-reuniao" value={f.clientName} onChange={(e) => { const v = e.target.value, c = clients.find((x) => x.name === v); setF((p) => ({ ...p, clientName: v, clientId: c?.id ?? null })); }} placeholder="Nome do cliente" className={`${inp} mt-1`} autoFocus />
          <datalist id="clientes-reuniao">{clients.map((c) => <option key={c.id} value={c.name} />)}</datalist></label>
        <label className="block text-xs text-muted-foreground">Assunto<input value={f.topic} onChange={(e) => set("topic", e.target.value)} placeholder="Ex.: Treinamento 1, criar funil" className={`${inp} mt-1`} /></label>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-1 block text-xs text-muted-foreground">Dia<input type="date" value={f.date ?? ""} onChange={(e) => set("date", e.target.value || null)} className={`${inp} mt-1`} /></label>
          <label className="block text-xs text-muted-foreground">Hora<input type="time" value={f.time ?? ""} onChange={(e) => set("time", e.target.value || null)} className={`${inp} mt-1`} /></label>
          <label className="block text-xs text-muted-foreground">Minutos<input type="number" min={5} max={480} step={5} value={f.duration} onChange={(e) => set("duration", Number(e.target.value) || 60)} className={`${inp} mt-1`} /></label>
        </div>
        <label className="block text-xs text-muted-foreground">Situação<select value={f.status} onChange={(e) => set("status", e.target.value as MStatus)} className={`${inp} mt-1`}>{(Object.keys(STATUS) as MStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}</select></label>
        <label className="block text-xs text-muted-foreground">Observações<textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} rows={2} className={`${inp} mt-1`} /></label>
        <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={onClose} className="rounded-full border border-white/12 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button><button type="submit" disabled={busy} data-testid="salvar-pedido" className="rounded-full bg-gradient-brand px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">Salvar</button></div>
      </form>
    </div>, document.body);
}
