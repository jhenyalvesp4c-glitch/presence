/** Tarefas de todos os projetos reunidas numa lista só: montagem das linhas, filtros e agrupamentos (sem React, para testar). */
import type { Category, Color, Priority, Task } from "@/lib/types";

export type ProjectInfo = { id: string; name: string; color: Color };
export type ClientInfo = { id: string; name: string; project_id: string | null };

export type TaskRowAll = {
  id: string; title: string; done: boolean; priority: Priority; date: string | null; time: string | null;
  projectId: string; project: string; projectColor: Color; clientId: string | null; client: string; catId: string | null; cat: string;
  /** Frente (tarefa-mãe com subtarefas): quantas já foram feitas. */
  front: { done: number; total: number } | null; note: string; files: number;
};

export type StatusF = "pend" | "atras" | "hoje" | "semdata" | "feitas" | "todas";
export type GroupBy = "dia" | "projeto" | "cliente";
export type Filters = { status: StatusF; project: string; client: string; prio: "" | Priority; cat: string; q: string };
export const NO_FILTERS: Filters = { status: "pend", project: "", client: "", prio: "", cat: "", q: "" };

export const PERSONAL = "pessoal";
const COLORS: Color[] = ["cyan", "violet", "emerald", "amber", "rose"];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Cada tarefa vai para o projeto que ela mesma indica; sem isso, o do cliente dela; sem nenhum dos dois, "Pessoal". */
export function buildRows(tasks: Task[], clients: ClientInfo[], projects: ProjectInfo[], cats: Category[]): TaskRowAll[] {
  const cl = new Map(clients.map((c) => [c.id, c])), pr = new Map(projects.map((p) => [p.id, p])), ct = new Map(cats.map((c) => [c.id, c]));
  return tasks.map((t): TaskRowAll => {
    const c = t.client_id ? cl.get(t.client_id) : undefined, pid = t.project_id || c?.project_id || PERSONAL, p = pr.get(pid);
    const subs = Array.isArray(t.subtasks) ? t.subtasks : [];
    return {
      id: t.id, title: t.title, done: t.done, priority: t.priority, date: t.due_date, time: t.due_time ? t.due_time.slice(0, 5) : null,
      projectId: pid, project: pid === PERSONAL ? "Pessoal" : (p?.name ?? "Outro projeto"), projectColor: pid === PERSONAL ? "violet" : (p?.color ?? COLORS[Math.abs([...pid].reduce((a, ch) => a + ch.charCodeAt(0), 0)) % COLORS.length]!),
      clientId: t.client_id ?? null, client: c?.name ?? "", catId: t.category_id, cat: (t.category_id && ct.get(t.category_id)?.name) || "",
      front: t.sub_mode && subs.length ? { done: subs.filter((s) => s.done).length, total: subs.length } : null, note: t.description ?? "", files: t.attachments?.length ?? 0,
    };
  });
}

export const isOverdue = (r: TaskRowAll, today: string) => !r.done && !!r.date && r.date < today;
export const isToday = (r: TaskRowAll, today: string) => !r.done && r.date === today;
const matchStatus = (r: TaskRowAll, s: StatusF, today: string) => s === "todas" || (s === "pend" ? !r.done : s === "feitas" ? r.done : s === "atras" ? isOverdue(r, today) : s === "hoje" ? isToday(r, today) : !r.done && !r.date);

/** Aplica os filtros, menos o de situação quando `skipStatus` (para contar cada situação já respeitando os outros filtros). */
export function filterRows(rows: TaskRowAll[], f: Filters, today: string, skipStatus = false): TaskRowAll[] {
  const q = norm(f.q.trim());
  return rows.filter((r) => (skipStatus || matchStatus(r, f.status, today)) && (!f.project || r.projectId === f.project) && (!f.client || r.clientId === f.client) && (!f.prio || r.priority === f.prio) && (!f.cat || r.catId === f.cat)
    && (!q || norm(`${r.title} ${r.client} ${r.project} ${r.cat} ${r.note}`).includes(q)));
}

const PR: Record<Priority, number> = { alta: 0, media: 1, baixa: 2 };
/** Pendentes: o que vence antes primeiro (sem data por último); concluídas: as mais recentes primeiro. */
export function sortRows(rows: TaskRowAll[]): TaskRowAll[] {
  return [...rows].sort((a, b) => Number(a.done) - Number(b.done) || (a.done ? (b.date ?? "").localeCompare(a.date ?? "") : (a.date ?? "9999").localeCompare(b.date ?? "9999")) || (a.time ?? "99").localeCompare(b.time ?? "99") || PR[a.priority] - PR[b.priority] || a.title.localeCompare(b.title, "pt-BR"));
}

const addDaysIso = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export type Group = { key: string; label: string; tone: "rose" | "amber" | "cyan" | "violet" | "muted"; color?: Color; rows: TaskRowAll[] };

export function groupRows(rows: TaskRowAll[], by: GroupBy, today: string): Group[] {
  const sorted = sortRows(rows), out = new Map<string, Group>();
  const push = (key: string, label: string, tone: Group["tone"], r: TaskRowAll, color?: Color) => { const g = out.get(key) ?? out.set(key, { key, label, tone, ...(color ? { color } : {}), rows: [] }).get(key)!; g.rows.push(r); };
  const week = addDaysIso(today, 7), tomorrow = addDaysIso(today, 1);
  for (const r of sorted) {
    if (by === "projeto") push(r.projectId, r.project, "violet", r, r.projectColor);
    else if (by === "cliente") push(r.clientId ?? "—", r.client || "Sem cliente", "cyan", r);
    else if (r.done) push("9-feitas", "Concluídas", "muted", r);
    else if (!r.date) push("8-sem", "Sem data", "muted", r);
    else if (r.date < today) push("0-atras", "Atrasadas", "rose", r);
    else if (r.date === today) push("1-hoje", "Hoje", "amber", r);
    else if (r.date === tomorrow) push("2-amanha", "Amanhã", "cyan", r);
    else if (r.date <= week) push("3-semana", "Próximos 7 dias", "cyan", r);
    else push("4-depois", "Mais adiante", "violet", r);
  }
  const list = [...out.values()];
  return by === "dia" ? list.sort((a, b) => a.key.localeCompare(b.key)) : list.sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
}

/** "Hoje", "Amanhã", "Ontem" ou "12/12" (e quantos dias de atraso, quando passou). */
export function dateChip(r: TaskRowAll, today: string): { text: string; tone: "rose" | "amber" | "cyan" | "muted" } | null {
  if (!r.date) return null;
  const [y, m, d] = r.date.split("-"), short = `${d}/${m}`;
  if (r.done) return { text: short, tone: "muted" };
  if (r.date === today) return { text: r.time ? `Hoje · ${r.time}` : "Hoje", tone: "amber" };
  if (r.date === addDaysIso(today, 1)) return { text: r.time ? `Amanhã · ${r.time}` : "Amanhã", tone: "cyan" };
  if (r.date < today) { const n = Math.round((new Date(`${today}T12:00:00`).getTime() - new Date(`${r.date}T12:00:00`).getTime()) / 86_400_000); return { text: n === 1 ? "Ontem" : `${short} · ${n} dias de atraso`, tone: "rose" }; }
  return { text: y === today.slice(0, 4) ? short : `${short}/${y}`, tone: "muted" };
}
