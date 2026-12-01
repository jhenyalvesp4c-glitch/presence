/** "Frentes": tarefa-mãe com subtarefas que andam ao mesmo tempo. Lógica pura (prazo, urgência, próxima ação). */
export type Sub = { id: string; title: string; done: boolean };
export type FrontLike = { end_time?: string | null | undefined; sub_mode?: "par" | "seq" | null | undefined; subtasks?: Sub[] | null | undefined; done: boolean; due_date?: string | null | undefined; due_time?: string | null | undefined };
export type FrontKind = "late" | "soon" | "later" | "open" | "done";

export const isFront = (t: { sub_mode?: string | null | undefined }): boolean => t.sub_mode === "par" || t.sub_mode === "seq";
export const subsOf = (t: FrontLike): Sub[] => (Array.isArray(t.subtasks) ? t.subtasks : []);
export const newSubId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Momento do prazo: sem hora, vale o fim do dia. */
export const dueMs = (t: FrontLike): number | null => (t.due_date ? new Date(`${t.due_date}T${t.due_time ? t.due_time.slice(0, 5) : "23:59"}:00`).getTime() : null);

/** Limite ("entregar até"): data da tarefa + hora limite (end_time). Sem data ou sem hora limite, não há limite. */
export const limitMs = (t: FrontLike): number | null => (t.due_date && t.end_time ? new Date(`${t.due_date}T${t.end_time.slice(0, 5)}:00`).getTime() : null);

export const fmtIn = (ms: number): string => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} d`; };

/** Situação da frente: concluída, atrasada, perto do prazo (até 6 h, ou hoje sem hora), com prazo, ou sem prazo. */
export function frontTone(t: FrontLike, now: number): { kind: FrontKind; chip: string } {
  const subs = subsOf(t);
  if (t.done || (subs.length > 0 && subs.every((s) => s.done))) return { kind: "done", chip: "Concluída" };
  const limit = limitMs(t);
  if (limit !== null) return limitTone(t, now, limit);
  const due = dueMs(t);
  if (due === null) return { kind: "open", chip: "" };
  if (due < now) return { kind: "late", chip: `atrasada ${fmtIn(now - due)}` };
  if (t.due_time) return due - now < 6 * 3600_000 ? { kind: "soon", chip: `em ${fmtIn(due - now)}` } : { kind: "later", chip: `em ${fmtIn(due - now)}` };
  const same = new Date(now).toDateString() === new Date(due).toDateString();
  return same ? { kind: "soon", chip: "hoje" } : { kind: "later", chip: `em ${fmtIn(due - now)}` };
}
const RANK: Record<FrontKind, number> = { late: 0, soon: 1, later: 2, open: 3, done: 4 };
/** Mais urgente primeiro (atrasadas, perto do prazo, com prazo, sem prazo, concluídas). */
export const byUrgency = <T extends FrontLike>(list: T[], now: number): T[] => [...list].sort((a, b) => RANK[frontTone(a, now).kind] - RANK[frontTone(b, now).kind] || (dueMs(a) ?? Infinity) - (dueMs(b) ?? Infinity));

/** Próxima ação da frente: a primeira subtarefa que falta (em ordem ou não, é sempre a primeira pendente). */
export const nextSub = (t: FrontLike): Sub | null => subsOf(t).find((s) => !s.done) ?? null;
/** Em ordem: só a próxima pode ser marcada; ao mesmo tempo: qualquer uma. */
export const canToggle = (t: FrontLike, subId: string): boolean => { const s = subsOf(t).find((x) => x.id === subId); return !!s && (s.done || t.sub_mode !== "seq" || nextSub(t)?.id === subId); };

export type SubPatch = { subtasks: Sub[]; done: boolean };
/** Marca/desmarca uma subtarefa. A frente se conclui sozinha quando a última é marcada, e reabre se alguma voltar. */
export function toggleSub(t: FrontLike, subId: string): SubPatch | null {
  if (!canToggle(t, subId)) return null;
  const subtasks = subsOf(t).map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
  return { subtasks, done: subtasks.length > 0 && subtasks.every((s) => s.done) };
}
export function addSub(t: FrontLike, title: string): SubPatch | null {
  const clean = title.trim().slice(0, 200); if (!clean) return null;
  return { subtasks: [...subsOf(t), { id: newSubId(), title: clean, done: false }], done: false };
}
export function removeSub(t: FrontLike, subId: string): SubPatch {
  const subtasks = subsOf(t).filter((s) => s.id !== subId);
  return { subtasks, done: subtasks.length > 0 && subtasks.every((s) => s.done) };
}
/** Texto com uma subtarefa por linha (aceita "-", "*", "•" e numeração no começo). */
export const parseSubLines = (text: string): Sub[] => text.split("\n").map((l) => l.replace(/^[\s\-*•·]+|^\s*\d+[.)]\s+/g, "").trim()).filter(Boolean).slice(0, 40).map((title) => ({ id: newSubId(), title: title.slice(0, 200), done: false }));
export const subProgress = (t: FrontLike): { done: number; total: number; pct: number } => { const s = subsOf(t), done = s.filter((x) => x.done).length; return { done, total: s.length, pct: s.length ? Math.round((done / s.length) * 100) : t.done ? 100 : 0 }; };

const faltam = (ms: number): string => { const w = fmtIn(ms); return `${/^1 /.test(w) ? "falta" : "faltam"} ${w}`; };
/** Com limite: o prazo que conta é o limite ("faltam 1 h"). Passou da hora combinada mas ainda dá tempo = urgente; passou do limite = atrasada. */
function limitTone(t: FrontLike, now: number, limit: number): { kind: FrontKind; chip: string } {
  if (limit < now) return { kind: "late", chip: `passou do limite há ${fmtIn(now - limit)}` };
  const due = dueMs(t), pastGoal = !!t.due_time && due !== null && due < now;
  return { kind: pastGoal || limit - now < 6 * 3600_000 ? "soon" : "later", chip: faltam(limit - now) };
}
/** Texto do limite para tarefas comuns (sem frente); vazio se não há limite. */
export const limitChip = (t: FrontLike, now: number): { kind: FrontKind; chip: string } | null => { const l = limitMs(t); return l === null || t.done ? null : limitTone(t, now, l); };
