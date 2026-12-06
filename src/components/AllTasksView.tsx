/** Tarefas de todos os projetos numa página só: minimalista, com filtros por situação, projeto, cliente, prioridade e categoria. */
import { Check, ChevronRight, Flag, Layers, ListChecks, Paperclip, Search, X } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { TaskEditDialog } from "@/components/TaskEditDialog";
import { Ring } from "@/components/finance/charts";
import { NO_FILTERS, buildRows, dateChip, filterRows, groupRows, isOverdue, isToday, type Filters, type GroupBy, type StatusF, type TaskRowAll } from "@/lib/all-tasks";
import { useTaskScopes } from "@/lib/data/all-tasks";
import { useCategories, useDeleteTask, useTasks, useToggleTask, useUpdateTask } from "@/lib/data/tasks";
import { isoDate } from "@/lib/dates";

const glow = (c: string) => ({ "--glow": `var(--${c})` }) as CSSProperties;
const TONE: Record<string, string> = { rose: "text-rose-300 bg-rose-400/15", amber: "text-amber bg-amber/15", cyan: "text-cyan bg-cyan/10", violet: "text-violet bg-violet/15", muted: "text-muted-foreground bg-white/5" };
const PRIO: Record<string, string> = { alta: "var(--rose)", media: "var(--amber)", baixa: "var(--emerald)" };
const STATUS: { k: StatusF; label: string }[] = [{ k: "pend", label: "Pendentes" }, { k: "atras", label: "Atrasadas" }, { k: "hoje", label: "Hoje" }, { k: "semdata", label: "Sem data" }, { k: "feitas", label: "Concluídas" }, { k: "todas", label: "Todas" }];

function Sel({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
        className={`appearance-none rounded-full border bg-white/[0.04] py-1.5 pl-3 pr-7 text-xs outline-none transition hover:border-white/25 focus:border-cyan/60 ${value ? "border-cyan/50 text-cyan" : "border-white/10 text-muted-foreground"}`}>
        {options.map(([v, l]) => <option key={v} value={v} className="bg-popover text-foreground">{l}</option>)}
      </select>
      <ChevronRight size={11} className="pointer-events-none absolute right-2.5 rotate-90 text-muted-foreground" />
    </label>
  );
}

export function AllTasksView() {
  const tasksQ = useTasks(), catsQ = useCategories(), scopeQ = useTaskScopes();
  const toggle = useToggleTask(), del = useDeleteTask(), update = useUpdateTask();
  const [f, setF] = useState<Filters>(NO_FILTERS), [by, setBy] = useState<GroupBy>("dia"), [editId, setEditId] = useState<string | null>(null);
  const today = isoDate(new Date());
  const cats = catsQ.data ?? [], scopes = scopeQ.data ?? { projects: [], clients: [] };
  const rows = useMemo(() => buildRows(tasksQ.data ?? [], scopes.clients, scopes.projects, cats), [tasksQ.data, scopes, cats]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v, ...(k === "project" ? { client: "" } : {}) }));
  const shown = useMemo(() => filterRows(rows, f, today), [rows, f, today]);
  const groups = useMemo(() => groupRows(shown, by, today), [shown, by, today]);
  // contagens: cada situação já respeitando os outros filtros
  const base = useMemo(() => filterRows(rows, f, today, true), [rows, f, today]);
  const count = (k: StatusF) => filterRows(base, { ...NO_FILTERS, status: k }, today).length;
  const nOver = rows.filter((r) => isOverdue(r, today)).length, nToday = rows.filter((r) => isToday(r, today)).length, nOpen = rows.filter((r) => !r.done).length;
  const pct = rows.length ? Math.round(((rows.length - nOpen) / rows.length) * 100) : 0;
  const projects = useMemo(() => {
    // todos os projetos aparecem (mesmo sem tarefa pendente), menos os internos do sistema; os que têm tarefa entram de qualquer jeito
    const internal = (id: string) => id === "p4c" || id.startsWith("p4c-") || id === "visual-test";
    const m = new Map<string, { id: string; name: string; color: string; n: number }>();
    for (const p of scopes.projects) if (!internal(p.id)) m.set(p.id, { id: p.id, name: p.name, color: p.color, n: 0 });
    for (const r of rows) { const x = m.get(r.projectId) ?? m.set(r.projectId, { id: r.projectId, name: r.project, color: r.projectColor, n: 0 }).get(r.projectId)!; if (!r.done) x.n++; }
    return [...m.values()].sort((a, b) => Number(b.n > 0) - Number(a.n > 0) || b.n - a.n || a.name.localeCompare(b.name, "pt-BR"));
  }, [rows, scopes.projects]);
  const clientOpts = useMemo(() => { const m = new Map<string, string>(); for (const r of rows) if (r.clientId && (!f.project || r.projectId === f.project)) m.set(r.clientId, r.client); return [...m].sort((a, b) => a[1].localeCompare(b[1], "pt-BR")); }, [rows, f.project]);
  const editing = (tasksQ.data ?? []).find((t) => t.id === editId);
  const dirty = f.project || f.client || f.prio || f.cat || f.q || f.status !== "pend";

  const check = (r: TaskRowAll) => toggle.mutate({ id: r.id, done: !r.done }, {
    onSuccess: () => { if (!r.done) toast.success("Tarefa concluída", { action: { label: "Desfazer", onClick: () => toggle.mutate({ id: r.id, done: false }) } }); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-4" data-testid="todas-tarefas">
      {/* topo: número grande, resumo e progresso */}
      <section className="fin-frame glass relative overflow-hidden rounded-3xl p-5 md:p-6 animate-rise">
        <span aria-hidden className="pointer-events-none absolute -left-24 -top-28 h-64 w-64 rounded-full bg-[var(--violet)] opacity-20 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-28 right-0 h-64 w-64 rounded-full bg-[var(--cyan)] opacity-[0.14] blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mono-caps">Todas as tarefas</p>
            <p className="mt-1 flex items-baseline gap-3"><b className="text-gradient font-display text-6xl font-extrabold leading-none tabular-nums" data-testid="todas-pendentes">{nOpen}</b><span className="text-sm text-muted-foreground">pendentes em {projects.filter((p) => p.n > 0).length} {projects.filter((p) => p.n > 0).length === 1 ? "projeto" : "projetos"}</span></p>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => setF({ ...NO_FILTERS, status: "atras" })} className="text-left transition hover:opacity-80" aria-label="Ver atrasadas">
              <b className={`block font-display text-3xl tabular-nums ${nOver ? "text-rose-300" : "text-muted-foreground"}`}>{nOver}</b><span className="mono-caps !text-[0.58rem]">atrasadas</span>
            </button>
            <button type="button" onClick={() => setF({ ...NO_FILTERS, status: "hoje" })} className="text-left transition hover:opacity-80" aria-label="Ver as de hoje">
              <b className={`block font-display text-3xl tabular-nums ${nToday ? "text-amber" : "text-muted-foreground"}`}>{nToday}</b><span className="mono-caps !text-[0.58rem]">para hoje</span>
            </button>
            <Ring pct={pct} color="var(--emerald)" size={64} thickness={6}><span className="text-xs font-semibold tabular-nums">{pct}%</span></Ring>
          </div>
        </div>
      </section>

      {/* filtros */}
      <section className="glass relative space-y-3 rounded-3xl p-3 md:p-4 animate-rise" style={{ animationDelay: ".05s" }} data-testid="todas-filtros">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 transition focus-within:border-cyan/60 sm:max-w-sm">
            <Search size={14} className="text-muted-foreground" />
            <input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Buscar tarefa, cliente ou projeto…" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            {f.q && <button type="button" onClick={() => set("q", "")} aria-label="Limpar busca"><X size={13} /></button>}
          </label>
          <div className="flex gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1 [scrollbar-width:none]" role="tablist" data-testid="todas-situacao">
            {STATUS.map(({ k, label }) => {
              const on = f.status === k, n = count(k);
              return (
                <button key={k} role="tab" aria-selected={on} onClick={() => set("status", k)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition ${on ? "bg-cyan/15 text-cyan shadow-[0_0_18px_-6px_var(--cyan)]" : "text-muted-foreground hover:text-foreground"}`}>
                  {label}<span className={`tabular-nums ${on ? "text-cyan" : "text-muted-foreground/70"} ${k === "atras" && n > 0 && !on ? "!text-rose-300" : ""}`}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" data-testid="todas-projetos">
          <button type="button" onClick={() => set("project", "")} aria-pressed={!f.project} className={`rounded-full border px-3 py-1 text-xs transition ${!f.project ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>Todos os projetos</button>
          {projects.map((p) => (
            <button key={p.id} type="button" onClick={() => set("project", f.project === p.id ? "" : p.id)} aria-pressed={f.project === p.id} style={glow(p.color)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${f.project === p.id ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] text-foreground shadow-[0_0_18px_-8px_var(--glow)]" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>
              <i className="h-1.5 w-1.5 rounded-full bg-[var(--glow)] shadow-[0_0_8px_var(--glow)]" />{p.name}<span className="tabular-nums text-muted-foreground/80">{p.n}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Sel label="Cliente" value={f.client} onChange={(v) => set("client", v)} options={[["", "Todos os clientes"], ...clientOpts]} />
          <Sel label="Prioridade" value={f.prio} onChange={(v) => set("prio", v as Filters["prio"])} options={[["", "Qualquer prioridade"], ["alta", "Alta"], ["media", "Normal"], ["baixa", "Baixa"]]} />
          <Sel label="Categoria" value={f.cat} onChange={(v) => set("cat", v)} options={[["", "Todas as categorias"], ...cats.map((c): [string, string] => [c.id, c.name])]} />
          {dirty && <button type="button" onClick={() => setF(NO_FILTERS)} className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"><X size={11} />Limpar filtros</button>}
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground"><Layers size={12} />Agrupar por
            <span className="flex rounded-full border border-white/10 bg-white/[0.03] p-0.5" data-testid="todas-agrupar">
              {([["dia", "Prazo"], ["projeto", "Projeto"], ["cliente", "Cliente"]] as const).map(([k, l]) => <button key={k} type="button" onClick={() => setBy(k)} aria-pressed={by === k} className={`rounded-full px-2.5 py-1 transition ${by === k ? "bg-violet/20 text-violet" : "hover:text-foreground"}`}>{l}</button>)}
            </span>
          </span>
        </div>
      </section>

      {/* lista */}
      <div className="space-y-5" data-testid="todas-lista">
        {tasksQ.isPending || scopeQ.isPending ? <p className="glass rounded-3xl p-10 text-center text-sm text-muted-foreground">Carregando tarefas…</p>
          : tasksQ.isError ? <p className="glass rounded-3xl p-10 text-center text-sm text-destructive">Não consegui carregar as tarefas: {tasksQ.error.message}</p>
          : groups.length === 0 ? (
            <div className="glass grid place-items-center gap-2 rounded-3xl p-12 text-center animate-rise" data-testid="todas-vazio">
              <span className="icon-tile h-12 w-12 !rounded-full" style={glow("emerald")}><ListChecks size={20} /></span>
              <p className="text-sm font-medium">{rows.length === 0 ? "Nenhuma tarefa ainda." : f.status === "pend" && !dirty ? "Tudo em dia. Nada pendente." : "Nenhuma tarefa com esses filtros."}</p>
            </div>
          ) : groups.map((g, gi) => (
            <section key={g.key} className="animate-rise" style={{ animationDelay: `${Math.min(gi, 6) * 0.05}s` }} data-testid="todas-grupo">
              <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-[0.14em]" style={g.color ? glow(g.color) : undefined}>
                {g.color ? <i className="h-2 w-2 rounded-full bg-[var(--glow)] shadow-[0_0_10px_var(--glow)]" /> : g.tone === "rose" ? <i className="h-2 w-2 animate-pulse-ring rounded-full bg-rose-400 shadow-[0_0_10px_var(--rose)]" /> : null}
                <span className={g.tone === "rose" ? "text-rose-300" : g.tone === "amber" ? "text-amber" : "text-muted-foreground"}>{g.label}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[0.65rem] font-normal tabular-nums text-muted-foreground">{g.rows.length}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
              </h3>
              <ul className="glass divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
                {g.rows.map((r) => {
                  const chip = dateChip(r, today);
                  return (
                    <li key={r.id} style={glow(r.projectColor)} className="group relative flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-white/[0.035]" data-testid="todas-tarefa">
                      <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-[var(--glow)] opacity-60 transition group-hover:opacity-100 group-hover:shadow-[0_0_10px_var(--glow)]" />
                      <button type="button" onClick={() => check(r)} aria-label={r.done ? "Reabrir tarefa" : "Concluir tarefa"} className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${r.done ? "border-emerald bg-emerald text-background" : "border-white/30 hover:border-emerald hover:shadow-[0_0_12px_-2px_var(--emerald)]"}`}>{r.done && <Check size={12} strokeWidth={3} />}</button>
                      <button type="button" onClick={() => setEditId(r.id)} className="min-w-0 flex-1 text-left" aria-label={`Abrir ${r.title}`}>
                        <span className={`block truncate text-sm font-medium ${r.done ? "text-muted-foreground line-through" : ""}`}>{r.title}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.7rem] text-muted-foreground">
                          {by !== "projeto" && <span className="inline-flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-[var(--glow)]" />{r.project}</span>}
                          {r.client && by !== "cliente" && <span className="text-violet">{r.client}</span>}
                          {r.cat && !r.client && <span>{r.cat}</span>}
                          {r.front && <span className="tabular-nums text-cyan">{r.front.done}/{r.front.total} etapas</span>}
                          {r.files > 0 && <span className="inline-flex items-center gap-0.5"><Paperclip size={10} />{r.files}</span>}
                        </span>
                      </button>
                      {r.priority === "alta" && !r.done && <Flag size={13} style={{ color: PRIO["alta"] }} aria-label="Prioridade alta" />}
                      {chip && <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.68rem] tabular-nums ${TONE[chip.tone]}`}>{chip.text}</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
      </div>

      {editing && (
        <TaskEditDialog task={editing} categories={cats} clients={scopes.clients} saving={update.isPending} onClose={() => setEditId(null)}
          onSave={(patch) => update.mutate({ id: editing.id, patch }, { onSuccess: () => { setEditId(null); toast.success("Tarefa atualizada"); }, onError: (e) => toast.error(e.message) })}
          onDelete={() => del.mutate(editing.id, { onSuccess: () => { setEditId(null); toast.success("Tarefa excluída"); }, onError: (e) => toast.error(e.message) })} />
      )}
    </div>
  );
}
