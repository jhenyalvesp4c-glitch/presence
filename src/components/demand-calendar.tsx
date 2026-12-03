import { HeroPanel, LiveDot, OrbitArt } from "@/components/finance/fx";
import { relDay } from "@/lib/rel-day";
import { Linkified } from "@/components/Linkified";
import { motion } from "motion/react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { backdropProps } from "@/lib/backdrop";
import {
  CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Eye, EyeOff, ListChecks, MapPin, Pencil, Plus, Sparkles, Trash2, X,
} from "lucide-react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  APPT_COLORS, appointmentsOn, isoDay, monthGrid, type AppointmentDraft, type CalItem,
} from "@/lib/appointments";
import type { Dossier, DossierLabel } from "@/lib/dossiers";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const fromIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y!, m! - 1, d!); };
const longDay = (s: string) => fromIso(s).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const dayCountLabel = (l: CalItem[]) => {
  const c = l.filter((a) => a.kind === "compromisso").length, t = l.length - c;
  return [c && `${c} compromisso${c === 1 ? "" : "s"}`, t && `${t} tarefa${t === 1 ? "" : "s"}`].filter(Boolean).join(" · ");
};
const timeLabel = (a: CalItem) => (a.time ? (a.end ? `${a.time} – ${a.end}` : a.time) : "Dia todo");

export type CalProject = { id: string; name: string; color: string };
type Props = {
  items: CalItem[];
  /** Projetos para o filtro (os itens sem projeto aparecem como "Pessoal"). */
  projects?: CalProject[];
  dossiers: Dossier[];
  label: DossierLabel;
  onSave: (d: AppointmentDraft, id?: string) => void;
  onDelete: (a: CalItem) => void;
  /** Tarefas comuns: marcar/desmarcar como feita. */
  onToggle: (a: CalItem) => void;
  saving?: boolean;
};

export function DemandCalendar({ items, projects = [], dossiers, label, onSave, onDelete, onToggle, saving }: Props) {
  // Começa vazio no servidor e assume "hoje" depois de abrir no navegador (evita diferença de fuso).
  const [todayIso, setTodayIso] = useState("");
  const [cursor, setCursor] = useState({ y: 2026, m: 0 });
  const [sel, setSel] = useState("");
  const [dir, setDir] = useState<1 | -1>(1);
  const [f, setF] = useState("todos");
  const [hideDone, setHideDone] = useState(false);
  const [pf, setPf] = useState("todos"); // filtro por projeto: todos | id do projeto | pessoal
  const [edit, setEdit] = useState<CalItem | { date: string } | null>(null);
  useEffect(() => {
    const now = new Date();
    setTodayIso(isoDay(now));
    setSel(isoDay(now));
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
  }, []);

  const knownIds = new Set(projects.map((p) => p.id));
  const countOf = (id: string) => items.filter((a) => (id === "todos" ? true : id === "pessoal" ? !a.projectId || !knownIds.has(a.projectId) : a.projectId === id)).length;
  const projChips = [{ id: "todos", name: "Todos", color: "cyan" }, ...projects, { id: "pessoal", name: "Pessoal", color: "pink" }];
  const projName = (id?: string) => (id ? projects.find((p) => p.id === id)?.name : undefined) ?? "Pessoal";
  const where = (a: CalItem) => [pf === "todos" && projects.length > 1 ? projName(a.projectId) : null, dossierName(a.dossierId)].filter(Boolean).join(" · ") || null;
  const dossierName = (id?: string) => (id && dossiers.find((d) => d.id === id)?.name) || null;
  const shown = useMemo(() => items.filter((a) => {
    if (pf === "pessoal" ? !!a.projectId : pf !== "todos" && a.projectId !== pf) return false;
    if (hideDone && a.done) return false; // por padrão o concluído continua visível (riscado); o botão "Ocultar concluídos" esconde
    const linked = dossierName(a.dossierId) ? a.dossierId : undefined;
    if (f === "comp") return a.kind === "compromisso";
    if (f === "tarefas") return a.kind === "tarefa";
    return f === "todos" || (f === "geral" ? !linked : linked === f);
  }), [items, f, hideDone, dossiers, pf]); // eslint-disable-line react-hooks/exhaustive-deps

  const grid = monthGrid(cursor.y, cursor.m);
  const go = (delta: number) => {
    setDir(delta > 0 ? 1 : -1);
    setCursor(({ y, m }) => { const d = new Date(y, m + delta, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  };
  const goToday = () => {
    const now = new Date();
    setDir(1);
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
    setSel(isoDay(now));
  };
  const inMonthList = shown.filter((a) => a.date.startsWith(`${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}`));
  const monthCount = inMonthList.length, monthDone = inMonthList.filter((a) => a.done).length;
  const dayList = sel ? appointmentsOn(shown, sel) : [];
  const upcoming = todayIso
    ? [...shown].filter((a) => !a.done && a.date >= todayIso && a.date !== sel).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? "")).slice(0, 4)
    : [];

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      {/* mês */}
      <section className="glass relative overflow-hidden rounded-3xl p-4 animate-rise sm:p-6">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 animate-float rounded-full bg-violet/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 animate-float rounded-full bg-cyan/12 blur-3xl [animation-delay:-3s]" />
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan/70 to-transparent" />

        <div className="relative mb-6 flex flex-wrap items-center gap-3">
          <div className="mr-auto flex items-center gap-4">
            <span className="icon-tile h-12 w-12 !rounded-2xl shadow-[0_0_30px_-8px_var(--glow)]" style={tint("cyan")}><CalendarDays size={20} /></span>
            <div key={`t-${cursor.y}-${cursor.m}`} className={`animate-in fade-in duration-500 ${dir > 0 ? "slide-in-from-right-3" : "slide-in-from-left-3"}`}>
              <div className="flex items-baseline gap-2">
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-gradient sm:text-4xl" data-testid="cal-mes">{MONTHS[cursor.m]}</h2>
                <span className="font-mono text-sm glow-text" style={tint("cyan")}>{cursor.y}</span>
              </div>
              <p className="text-xs text-muted-foreground">{monthCount ? `${monthCount} item${monthCount === 1 ? "" : "s"} neste mês${monthDone ? ` · ${monthDone} concluído${monthDone === 1 ? "" : "s"}` : ""}` : "Nada neste mês"}</p>
            </div>
          </div>
          <button type="button" onClick={() => setHideDone((v) => !v)} aria-pressed={hideDone} data-testid="cal-ocultar-concluidos"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition ${hideDone ? "border-emerald/60 bg-emerald/15 text-emerald" : "border-border bg-secondary/40 text-muted-foreground hover:border-emerald/40 hover:text-foreground"}`}>
            {hideDone ? <EyeOff size={13} /> : <Eye size={13} />} {hideDone ? "Concluídos ocultos" : "Ocultar concluídos"}
          </button>
          <select value={f} onChange={(e) => setF(e.target.value)} aria-label="Filtrar compromissos"
            className="rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs outline-none transition hover:border-cyan/40 focus:border-cyan/60 [&>option]:bg-popover">
            <option value="todos">Compromissos e tarefas</option>
            <option value="comp">Só compromissos</option>
            <option value="tarefas">Só tarefas</option>
            <option value="geral">Gerais (sem {label.singular.toLowerCase()})</option>
            {dossiers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/30 p-1">
            <button onClick={() => go(-1)} aria-label="Mês anterior" className="rounded-lg p-1.5 text-muted-foreground transition hover:-translate-x-0.5 hover:bg-secondary hover:text-foreground"><ChevronLeft size={16} /></button>
            <button onClick={goToday} className="rounded-lg px-2.5 py-1 text-xs font-medium text-cyan transition hover:bg-cyan/10">Hoje</button>
            <button onClick={() => go(1)} aria-label="Próximo mês" className="rounded-lg p-1.5 text-muted-foreground transition hover:translate-x-0.5 hover:bg-secondary hover:text-foreground"><ChevronRight size={16} /></button>
          </div>
          <button onClick={() => setEdit({ date: sel || todayIso })} data-testid="novo-compromisso"
            className="shine flex items-center gap-2 rounded-xl border border-cyan/60 bg-cyan/10 px-3.5 py-2 text-xs font-medium text-cyan shadow-[0_0_24px_-8px_var(--cyan)] transition hover:-translate-y-0.5 hover:bg-cyan/20 hover:shadow-[0_0_32px_-6px_var(--cyan)]">
            <CalendarPlus size={14} /> Novo compromisso
          </button>
        </div>

        {projects.length > 0 && (
          <div className="ds-segmented cal-proj" role="radiogroup" aria-label="Filtrar por projeto" data-testid="cal-projetos">
            {projChips.map((c) => {
              const on = pf === c.id;
              return (
                <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => setPf(c.id)} className={on ? "ds-active" : ""} data-testid={`cal-proj-${c.id}`} style={tint(c.color)}>
                  {on && <motion.span layoutId="cal-proj-pill" className="cal-proj-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative flex items-center gap-1.5"><i className="cal-proj-dot" />{c.name}<b className="cal-proj-n">{countOf(c.id)}</b></span>
                </button>
              );
            })}
          </div>
        )}

        <div className="relative grid grid-cols-7 gap-1.5 sm:gap-1.5">
          {WEEK.map((w, i) => (
            <p key={w} className={`pb-1 text-center font-mono text-[0.6rem] uppercase tracking-[0.25em] ${i === 0 || i === 6 ? "text-violet" : "text-muted-foreground"}`}>{w}</p>
          ))}
        </div>
        {/* luz que segue o mouse por cima da grade */}
        <div className="group/grid relative"
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}>
          <div className="pointer-events-none absolute -inset-2 z-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover/grid:opacity-100"
            style={{ background: "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--cyan) 14%, transparent), transparent 70%)" }} />
          <div key={`${cursor.y}-${cursor.m}`} className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-1.5">
            {grid.map((d, i) => {
              const iso = isoDay(d);
              const inMonth = d.getMonth() === cursor.m;
              const isToday = iso === todayIso;
              const isSel = iso === sel;
              const weekend = d.getDay() === 0 || d.getDay() === 6;
              const list = appointmentsOn(shown, iso);
              return (
                <div key={iso} role="button" tabIndex={0} onClick={() => setSel(iso)} onDoubleClick={() => setEdit({ date: iso })}
                  onKeyDown={(e) => { if (e.key === "Enter") setSel(iso); }} data-testid={`dia-${iso}`} aria-label={longDay(iso)}
                  style={{ animationDelay: `${(i % 7) * 25 + Math.floor(i / 7) * 35}ms` }}
                  className={`group/day relative flex min-h-[68px] cursor-pointer flex-col rounded-2xl border p-1.5 text-left outline-none transition duration-300 animate-in fade-in zoom-in-95 fill-mode-both focus-visible:ring-2 focus-visible:ring-cyan/50 sm:min-h-[128px] sm:p-2
                    ${isSel ? "border-cyan/70 bg-cyan/[0.08] shadow-[0_0_34px_-10px_var(--cyan),inset_0_0_24px_-14px_var(--cyan)]" : `border-border/70 ${weekend ? "bg-violet/[0.07]" : "bg-secondary/30"} hover:-translate-y-1 hover:border-cyan/35 hover:bg-secondary/40 hover:shadow-[0_14px_30px_-18px_var(--cyan)]`}
                    ${inMonth ? "" : "opacity-40"}`}>
                  <span className="flex items-center justify-between">
                    <span className="relative grid h-7 w-7 place-items-center">
                      {isToday && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-cyan/30" />}
                      <span className={`relative grid h-6 w-6 place-items-center rounded-full text-xs tabular-nums transition sm:h-7 sm:w-7 sm:text-sm
                        ${isToday ? "bg-cyan font-bold text-background shadow-[0_0_16px_var(--cyan)]" : isSel ? "font-semibold text-cyan" : "text-foreground/85 group-hover/day:text-foreground"}`}>
                        {d.getDate()}
                      </span>
                    </span>
                    {isToday && <span className="hidden font-mono text-[0.55rem] uppercase tracking-widest text-cyan sm:inline">Hoje</span>}
                    <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); setEdit({ date: iso }); }} aria-label={`Novo compromisso em ${iso}`}
                      className="hidden rounded-md p-0.5 text-muted-foreground opacity-0 transition hover:rotate-90 hover:text-cyan group-hover/day:opacity-100 sm:block">
                      <Plus size={14} />
                    </button>
                  </span>
                  {/* celular: pontinhos */}
                  <span className="mt-auto flex flex-wrap gap-0.5 sm:hidden">
                    {list.slice(0, 4).map((a) => <span key={a.id} className="h-1.5 w-1.5 rounded-full" style={{ background: `var(--${a.color})`, boxShadow: `0 0 6px var(--${a.color})` }} />)}
                  </span>
                  {/* computador: cartõezinhos legíveis */}
                  <span className="mt-1 hidden min-w-0 flex-col gap-1 sm:flex">
                    {list.slice(0, 3).map((a, k) => (
                      <ApptChip key={a.id} a={a} dossier={dossierName(a.dossierId)} delay={k * 60} onToggle={() => onToggle(a)} onOpen={() => { setSel(iso); if (a.kind === "compromisso") setEdit(a); }} />
                    ))}
                    {list.length > 3 && (
                      <span className="px-1 text-[0.62rem] font-medium leading-none text-muted-foreground transition group-hover/day:text-cyan">+{list.length - 3} mais</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <p className="relative mt-4 flex items-center gap-1.5 text-[0.65rem] text-muted-foreground"><Sparkles size={11} className="text-violet" /> Toque duas vezes num dia para marcar um compromisso. Os compromissos entram sozinhos no “Organize meu dia” e no “Planeje meu dia”. Tarefas com data também aparecem aqui (clique nelas para marcar como feitas).</p>
      </section>

      {/* dia escolhido */}
      <aside className="grid content-start gap-4 lg:grid-cols-2 xl:grid-cols-1">
        <HeroPanel glow={sel === todayIso ? "var(--cyan)" : "var(--violet)"} className="!rounded-3xl !p-5" data-testid="cal-hoje">
          {(() => {
            const parts = (sel ? longDay(sel) : "").split(","), weekday = parts[0]?.trim() ?? "", rest = parts.slice(1).join(",").trim();
            const dayNum = sel ? fromIso(sel).getDate() : "";
            return (
              <>
                <div className="flex items-center justify-between gap-2"><p className="mono-caps">{sel === todayIso ? "Hoje" : "Dia escolhido"}</p>{sel === todayIso && <LiveDot label="agora" color="var(--cyan)" />}</div>
                <div key={sel} className="mt-2 flex items-end gap-4 animate-in fade-in slide-in-from-bottom-1" data-testid="cal-dia" aria-label={sel ? longDay(sel) : ""}>
                  <span className="font-display text-7xl font-extrabold leading-[0.85] tracking-tighter"><span className="text-gradient">{dayNum}</span></span>
                  <span className="min-w-0 pb-1 leading-tight"><span className="block font-display text-lg font-semibold first-letter:uppercase">{weekday}</span><span className="block text-xs text-muted-foreground">{rest}</span></span>
                </div>
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[0.7rem] text-muted-foreground">{dayList.length ? dayCountLabel(dayList) : "Nada marcado"}</p>
              </>
            );
          })()}

          <div key={`list-${sel}-${f}`} className="mt-4 space-y-2">
            {dayList.map((a, i) => (
              <AppointmentRow key={a.id} a={a} dossier={where(a)} delay={i * 50} onEdit={() => setEdit(a)} onDelete={() => onDelete(a)} onToggle={() => onToggle(a)} />
            ))}
            {!dayList.length && (
              <div className="grid place-items-center gap-1 py-2 text-center">
                <OrbitArt size={116}><Sparkles size={20} className="text-violet drop-shadow-[0_0_10px_var(--violet)]" /></OrbitArt>
                <p className="text-sm font-medium">Dia livre</p>
                <p className="text-[0.7rem] text-muted-foreground">Nenhum compromisso por aqui.</p>
              </div>
            )}
            <button onClick={() => setEdit({ date: sel || todayIso })} data-testid="novo-compromisso-dia"
              className="shine flex w-full items-center justify-center gap-1.5 rounded-2xl border border-cyan/50 bg-cyan/[0.07] py-2.5 text-xs font-medium text-cyan shadow-[0_0_24px_-10px_var(--cyan)] transition hover:bg-cyan/15 active:scale-[0.99]">
              <Plus size={13} /> Marcar neste dia
            </button>
          </div>
        </HeroPanel>

        {upcoming.length > 0 && (
          <section className="glass relative rounded-3xl p-5 animate-rise" style={{ animationDelay: ".1s" }} data-testid="cal-proximos">
            <div className="mb-4 flex items-center justify-between"><p className="mono-caps">Próximos</p><span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[0.6rem] tabular-nums text-muted-foreground">{upcoming.length}</span></div>
            <div className="relative pl-6">
              <span aria-hidden className="absolute bottom-3 left-[0.4rem] top-3 w-px bg-gradient-to-b from-cyan/70 via-violet/40 to-transparent" />
              <div className="space-y-2.5">
                {upcoming.map((a) => {
                  const d = fromIso(a.date), rel = relDay(a.date, todayIso), hot = rel.tone === "hoje" || rel.tone === "amanha";
                  const pill = { hoje: "bg-rose-400/20 text-rose-300 shadow-[0_0_14px_-4px_oklch(0.7_0.2_20)]", amanha: "bg-cyan/20 text-cyan shadow-[0_0_14px_-4px_var(--cyan)]", semana: "bg-violet/15 text-violet", depois: "text-muted-foreground" }[rel.tone];
                  return (
                    <div key={a.id} className="relative">
                      <span aria-hidden className={`absolute left-[-1.4rem] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full ${hot ? "h-3 w-3 border-2 border-[var(--glow)] bg-background shadow-[0_0_12px_var(--glow)]" : "h-2 w-2 border border-[var(--glow)]/60 bg-background"}`} style={tint(a.color)} />
                      <div className={hot ? "ai-border" : ""}>
                        <button onClick={() => { setSel(a.date); setCursor({ y: d.getFullYear(), m: d.getMonth() }); }} style={{ ...tint(a.color), "--rail": `var(--${a.color})` } as CSSProperties}
                          className="ex-card ex-glass card-sheen group flex w-full items-center gap-3 px-3 py-2.5 text-left transition active:scale-[0.99]">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-[color-mix(in_oklab,var(--glow)_12%,transparent)] leading-none shadow-[0_0_16px_-6px_var(--glow)]">
                            <span className="font-display text-base font-bold text-[var(--glow)]">{d.getDate()}</span>
                            <span className="font-mono text-[0.5rem] uppercase tracking-wider text-muted-foreground">{MONTHS[d.getMonth()]!.slice(0, 3)}</span>
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{a.title}</span>
                            <span className="block truncate text-[0.68rem] text-muted-foreground">{timeLabel(a)}{where(a) ? ` · ${where(a)}` : ""}</span>
                          </span>
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-wider ${pill}`} data-testid="proximo-quando">{rel.label}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </aside>

      {edit && (
        <AppointmentDialog
          appt={"id" in edit ? edit : null} date={edit.date} dossiers={dossiers} label={label}
          onClose={() => setEdit(null)}
          saving={saving} onSave={(d) => { onSave(d, "id" in edit ? edit.id : undefined); setSel(d.date); const x = fromIso(d.date); setCursor({ y: x.getFullYear(), m: x.getMonth() }); setEdit(null); }}
        />
      )}
    </div>
  );
}

/** Item dentro do dia: horário + nome em até 3 linhas; ao passar o mouse mostra tudo. Tarefas têm caixinha. */
function ApptChip({ a, dossier, delay, onOpen, onToggle }: { a: CalItem; dossier: string | null; delay: number; onOpen: () => void; onToggle: () => void }) {
  const task = a.kind === "tarefa";
  return (
    <HoverCard openDelay={150} closeDelay={80}>
      <HoverCardTrigger asChild>
        <button type="button" onClick={(e) => { e.stopPropagation(); onOpen(); }} onDoubleClick={(e) => e.stopPropagation()}
          style={{ ...tint(a.color), animationDelay: `${delay + 120}ms` }} data-testid={task ? "chip-tarefa" : "chip-compromisso"}
          className={`group/chip relative flex w-full min-w-0 flex-col items-stretch gap-0.5 overflow-hidden rounded-md border py-1 pl-2.5 pr-1.5 text-left transition duration-200 animate-in fade-in slide-in-from-left-1 fill-mode-both hover:translate-x-0.5 hover:border-[color-mix(in_oklab,var(--glow)_65%,transparent)] hover:shadow-[0_0_18px_-6px_var(--glow)]
            ${task ? "border-dashed border-[color-mix(in_oklab,var(--glow)_35%,transparent)] bg-secondary/30 hover:bg-secondary/60" : "border-[color-mix(in_oklab,var(--glow)_30%,transparent)] bg-[color-mix(in_oklab,var(--glow)_13%,transparent)] hover:bg-[color-mix(in_oklab,var(--glow)_22%,transparent)]"}
            ${a.done ? "opacity-60" : ""}`}>
          {!task && <span className="absolute inset-y-1 left-0.5 w-[3px] rounded-full bg-[var(--glow)] shadow-[0_0_8px_var(--glow)]" />}
          <span className="flex shrink-0 items-center gap-1 font-mono text-[0.58rem] leading-none text-[var(--glow)]">
            <span role="checkbox" tabIndex={0} aria-checked={a.done} aria-label={a.done ? `Reabrir ${a.title}` : `Concluir ${a.title}`} data-testid="chip-concluir"
              onClick={(e) => { e.stopPropagation(); onToggle(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onToggle(); } }}
              className={`-ml-1 grid h-3.5 w-3.5 shrink-0 cursor-pointer place-items-center rounded-[5px] border transition hover:scale-125 ${a.done ? "border-[var(--glow)] bg-[var(--glow)] text-background shadow-[0_0_8px_var(--glow)]" : "border-[var(--glow)]/70 hover:bg-[color-mix(in_oklab,var(--glow)_30%,transparent)]"}`}>
              {a.done && <Check size={10} strokeWidth={3.5} />}
            </span>
            {a.time ?? (task ? "Tarefa" : "Dia todo")}
          </span>
          <span className={`min-w-0 flex-1 break-words text-[0.7rem] font-medium leading-snug text-foreground [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3] overflow-hidden ${a.done ? "line-through decoration-[var(--glow)]" : ""}`}>{a.title}</span>
        </button>
      </HoverCardTrigger>
      <HoverCardContent side="top" style={tint(a.color)}
        className="w-72 overflow-hidden rounded-2xl border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-popover p-0 text-popover-foreground opacity-100 shadow-[0_20px_50px_-20px_var(--glow)]">
        <div className="h-1 bg-[var(--glow)] shadow-[0_0_14px_var(--glow)]" />
        <div className="space-y-2 p-4">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-xs text-[var(--glow)]">{task ? <ListChecks size={12} /> : <Clock size={12} />} {task ? (a.time ? `Tarefa · ${a.time}` : "Tarefa") : timeLabel(a)}</p>
            <p className="mt-0.5 text-[0.65rem] text-muted-foreground first-letter:uppercase">{longDay(a.date)}</p>
          </div>
          <p className={`font-display text-base font-bold leading-snug ${a.done ? "line-through" : ""}`}>{a.title}</p>
          {a.place && <p className="flex items-start gap-1.5 text-xs text-muted-foreground"><MapPin size={12} className="mt-0.5 shrink-0" /> <Linkified text={a.place} className="min-w-0 break-words" /></p>}
          {a.notes && <p className="whitespace-pre-wrap text-xs text-muted-foreground"><Linkified text={a.notes} /></p>}
          <div className="flex items-center justify-between pt-1">
            <span className="tag !text-[0.6rem] !tracking-normal" style={tint(task ? "cyan" : dossier ? "violet" : "cyan")}>{a.done ? "Concluído" : task ? "Pendente" : (dossier ?? "Geral")}</span>
            <button type="button" onClick={onToggle} className="inline-flex items-center gap-1 rounded-full border border-[var(--glow)]/60 px-2.5 py-1 text-[0.62rem] font-semibold text-[var(--glow)] transition hover:bg-[color-mix(in_oklab,var(--glow)_18%,transparent)]"><Check size={11} /> {a.done ? "Reabrir" : "Concluir"}</button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

function AppointmentRow({ a, dossier, delay, onEdit, onDelete, onToggle }: { a: CalItem; dossier: string | null; delay: number; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  const task = a.kind === "tarefa";
  return (
    <div onClick={task ? onToggle : onEdit} style={{ ...tint(a.color), animationDelay: `${delay}ms` }} data-testid={task ? "tarefa" : "compromisso"} data-done={a.done ? "1" : "0"}
      className={`group/row relative flex cursor-pointer gap-3 overflow-hidden rounded-2xl border p-3 transition hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--glow)_50%,transparent)] hover:shadow-[0_10px_30px_-16px_var(--glow)] animate-in fade-in slide-in-from-right-2 fill-mode-both ${task ? "border-dashed border-border bg-secondary/10" : "border-border/60 bg-secondary/20"} ${a.done ? "opacity-60" : ""}`}>
      {!task && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[var(--glow)] shadow-[0_0_10px_var(--glow)]" />}
      {task ? (
        <span className="flex w-12 shrink-0 items-start pl-1">
          <span role="checkbox" aria-checked={a.done} aria-label={`Marcar ${a.title} como feita`}
            className={`grid h-5 w-5 place-items-center rounded-md border transition ${a.done ? "scale-105 border-[var(--glow)] bg-[var(--glow)] text-background shadow-[0_0_12px_var(--glow)]" : "border-muted-foreground/50 group-hover/row:border-[var(--glow)]"}`}>
            {a.done && <Check size={12} strokeWidth={3} className="animate-in zoom-in-50" />}
          </span>
        </span>
      ) : (
        <span className="w-12 shrink-0 pl-1 font-mono text-[0.65rem] leading-tight text-[var(--glow)]">
          {a.time ?? "Dia"}<br /><span className="text-muted-foreground">{a.time ? a.end ?? "" : "todo"}</span>
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={`block break-words text-sm font-medium ${a.done ? "line-through" : ""}`}>{a.title}</span>
        {a.place && <span className="mt-0.5 flex items-center gap-1 truncate text-[0.65rem] text-muted-foreground"><MapPin size={10} /> {a.place}</span>}
        {a.notes && <span className="mt-0.5 line-clamp-2 block text-[0.65rem] text-muted-foreground">{a.notes}</span>}
        <span className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="tag !text-[0.6rem] !tracking-normal" style={tint(task ? "cyan" : dossier ? "violet" : "cyan")}>{task ? `Tarefa${a.time ? ` · ${a.time}` : ""}` : (dossier ?? "Geral")}</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-pressed={a.done} data-testid="concluir-item"
            className={`group/done relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border px-3 py-1 text-[0.68rem] font-semibold transition duration-300 active:scale-95 ${a.done ? "border-emerald/60 bg-emerald/15 text-emerald shadow-[0_0_16px_-4px_var(--emerald)]" : "border-[var(--glow)]/60 text-[var(--glow)] hover:-translate-y-0.5 hover:bg-[color-mix(in_oklab,var(--glow)_16%,transparent)] hover:shadow-[0_0_18px_-6px_var(--glow)]"}`}>
            <span className={`grid h-4 w-4 place-items-center rounded-full border transition ${a.done ? "scale-110 border-emerald bg-emerald text-background" : "border-current"}`}>{a.done && <Check size={10} strokeWidth={3.5} className="animate-in zoom-in-50" />}</span>
            {a.done ? "Concluído · reabrir" : "Concluir"}
          </button>
        </span>
      </span>
      <span className="flex flex-col gap-0.5 opacity-100 transition md:translate-x-2 md:opacity-0 md:group-hover/row:translate-x-0 md:group-hover/row:opacity-100">
        {!task && <button onClick={(e) => { e.stopPropagation(); onEdit(); }} aria-label={`Editar ${a.title}`} className="rounded-md p-1 text-muted-foreground transition hover:bg-secondary hover:text-cyan"><Pencil size={12} /></button>}
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }} aria-label={`Excluir ${a.title}`} className="rounded-md p-1 text-muted-foreground transition hover:bg-secondary hover:text-destructive"><Trash2 size={12} /></button>
      </span>
    </div>
  );
}

function AppointmentDialog({ appt, date: startDate, dossiers, label, saving, onClose, onSave }: {
  appt: CalItem | null; date: string; dossiers: Dossier[]; label: DossierLabel; saving?: boolean | undefined; onClose: () => void; onSave: (d: AppointmentDraft) => void;
}) {
  const [title, setTitle] = useState(appt?.title ?? "");
  const [date, setDate] = useState(appt?.date ?? startDate);
  const [allDay, setAllDay] = useState(appt ? !appt.time : false);
  const [time, setTime] = useState(appt?.time ?? "09:00");
  const [end, setEnd] = useState(appt?.end ?? "");
  const [place, setPlace] = useState(appt?.place ?? "");
  const [notes, setNotes] = useState(appt?.notes ?? "");
  const [color, setColor] = useState<string>(appt?.color ?? APPT_COLORS[0]);
  const [dossierId, setDossierId] = useState(appt?.dossierId && dossiers.some((d) => d.id === appt.dossierId) ? appt.dossierId : "");
  const ok = title.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const field = "mt-1 w-full rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm outline-none transition focus:border-cyan/60 [color-scheme:dark]";
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-background/70 p-3 backdrop-blur-sm animate-in fade-in sm:p-4" {...backdropProps(onClose)}>
      <form onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); if (ok) onSave({ title, date, time: allDay ? undefined : time, end: allDay ? undefined : end, place, notes, color, dossierId }); }}
        className="glass relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl animate-in zoom-in-95" role="dialog" aria-label={appt ? "Editar compromisso" : "Novo compromisso"}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[var(--glow)] shadow-[0_0_16px_var(--glow)]" style={tint(color)} />
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-4">
          <span className="icon-tile h-10 w-10 transition" style={tint(color)}><CalendarDays size={18} /></span>
          <h2 className="flex-1 font-display text-xl font-bold">{appt ? "Editar compromisso" : "Novo compromisso"}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary" aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="scroll-neon min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <label className="block">
            <span className="mono-caps">O que é?</span>
            <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reunião, visita, ligação…" data-testid="compromisso-titulo" className={field} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2 block sm:col-span-1">
              <span className="mono-caps">Dia</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} data-testid="compromisso-data" className={field} />
            </label>
            <div className="col-span-2 flex items-end sm:col-span-1">
              <button type="button" onClick={() => setAllDay((v) => !v)} aria-pressed={allDay}
                className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${allDay ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-border text-muted-foreground hover:text-foreground"}`}>
                <span className={`relative h-4 w-7 rounded-full transition ${allDay ? "bg-cyan" : "bg-muted"}`}>
                  <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-background transition-all ${allDay ? "left-3.5" : "left-0.5"}`} />
                </span>
                Dia todo
              </button>
            </div>
            {!allDay && (
              <>
                <label className="block animate-in fade-in">
                  <span className="mono-caps">Início</span>
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} data-testid="compromisso-hora" className={field} />
                </label>
                <label className="block animate-in fade-in">
                  <span className="mono-caps">Fim (opcional)</span>
                  <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={field} />
                </label>
              </>
            )}
          </div>
          <label className="block">
            <span className="mono-caps">Vincular a {label.singular.toLowerCase()}</span>
            <select value={dossierId} onChange={(e) => setDossierId(e.target.value)} data-testid="compromisso-dossie" className={`${field} [&>option]:bg-popover`}>
              <option value="">Nenhum (compromisso geral)</option>
              {dossiers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mono-caps">Local (opcional)</span>
            <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Endereço, link da chamada…" className={field} />
          </label>
          <label className="block">
            <span className="mono-caps">Observações (opcional)</span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={`${field} resize-none`} />
          </label>
          <div>
            <span className="mono-caps">Cor</span>
            <div className="mt-2 flex gap-2">
              {APPT_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-label={`Cor ${c}`} aria-pressed={color === c}
                  className={`h-6 w-6 rounded-full transition hover:scale-110 ${color === c ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background" : "opacity-70 hover:opacity-100"}`}
                  style={{ background: `var(--${c})`, boxShadow: color === c ? `0 0 12px var(--${c})` : undefined }} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 gap-2 border-t border-border px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-2.5 text-sm transition hover:border-cyan/40">Cancelar</button>
          <button disabled={!ok || saving} data-testid="salvar-compromisso" className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan/60 bg-cyan/10 py-2.5 text-sm text-cyan shadow-[0_0_24px_-8px_var(--cyan)] transition hover:bg-cyan/20 disabled:opacity-40">
            <Check size={15} /> {appt ? "Salvar alterações" : "Marcar compromisso"}
          </button>
        </div>
      </form>
    </div>
  );
}
