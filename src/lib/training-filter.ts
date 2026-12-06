/** Situação do treinamento de cada cliente e os filtros da lista (falta agendar, aguardando, feitos por mim ou por outros, por período). */
type T = { id: string; title: string; client_id?: string | null | undefined; category_id?: string | null | undefined; done: boolean; due_date?: string | null | undefined; done_at?: string | null | undefined; done_by?: string | null | undefined };

export type TrainingInfo = { state: "falta" | "aguardando" | "agendado" | "feito"; by: string; date: string | null };
export type TrainingF = "todos" | "falta" | "aguardando" | "agendado" | "eu" | "outros" | "semnome";
export type PeriodF = "tudo" | "semana" | "mes" | "30d";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
/** O nome da própria pessoa (ou "eu"). */
export const isMe = (by: string) => { const n = norm(by); return n === "eu" || n.startsWith("jheny"); };

export function trainingInfo(clientId: string, tasks: T[], turmaIds: Set<string>, compCat: string | undefined, waiting: boolean): TrainingInfo {
  const mine = tasks.filter((t) => t.client_id === clientId && !!compCat && t.category_id === compCat && (turmaIds.has(t.id) || /treinamento/i.test(t.title)));
  const done = mine.filter((t) => t.done).sort((a, b) => (b.due_date ?? "").localeCompare(a.due_date ?? ""))[0];
  if (done) return { state: "feito", by: (done.done_by ?? "").trim(), date: done.due_date ?? done.done_at?.slice(0, 10) ?? null };
  const open = mine.filter((t) => !t.done).sort((a, b) => (a.due_date ?? "9").localeCompare(b.due_date ?? "9"))[0];
  if (open) return { state: "agendado", by: "", date: open.due_date ?? null };
  return { state: waiting ? "aguardando" : "falta", by: "", date: null };
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Primeiro dia do período (a data de hoje é "AAAA-MM-DD"); null = sem limite. */
export function periodStart(p: PeriodF, today: string): string | null {
  const d = new Date(`${today}T12:00:00`);
  if (p === "semana") { d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }
  if (p === "mes") return `${today.slice(0, 7)}-01`;
  if (p === "30d") { d.setDate(d.getDate() - 30); return iso(d); }
  return null;
}

export function matchesTraining(i: TrainingInfo, f: TrainingF, period: PeriodF, today: string): boolean {
  if (f === "todos") return true;
  if (f === "falta") return i.state === "falta" || i.state === "aguardando";
  if (f === "aguardando") return i.state === "aguardando";
  if (f === "agendado") return i.state === "agendado";
  if (i.state !== "feito") return false;
  const from = periodStart(period, today);
  if (from && !(i.date && i.date >= from && i.date <= today)) return false;
  return f === "eu" ? !!i.by && isMe(i.by) : f === "outros" ? !!i.by && !isMe(i.by) : !i.by;
}
