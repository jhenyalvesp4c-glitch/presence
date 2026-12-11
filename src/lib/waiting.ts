/** "Aguardando o cliente": eu já respondi e espero ele dar o ok ou mandar mais dúvidas. Regras puras (sem rede). */
export type WaitingLog = { at: string; kind: "resposta" | "ok" | "duvida" | "cancelou" | "cobrou"; text: string };
type W = { waiting_since?: string | null | undefined; waiting_days?: number | null | undefined; waiting_note?: string | null | undefined; waiting_kind?: string | null | undefined; waiting_log?: unknown };

export const parseWaitingLog = (v: unknown): WaitingLog[] =>
  (Array.isArray(v) ? v : []).filter((x): x is WaitingLog => !!x && typeof x === "object" && typeof (x as WaitingLog).at === "string" && typeof (x as WaitingLog).text === "string");

/** Situação da espera: desde quando, há quantos dias e se já passou do prazo de lembrar. */
export function waitingInfo(t: W, now: number) {
  const since = t.waiting_since ? new Date(t.waiting_since).getTime() : NaN;
  if (!Number.isFinite(since)) return { waiting: false as const, since: null, days: 0, label: "", dueAt: null, due: false, note: "", kind: "cliente" as "cliente" | "equipe", count: 0, last: null as string | null };
  const days = Math.max(0, Math.floor((now - since) / 86_400_000)), d = t.waiting_days ?? null;
  const cobr = parseWaitingLog(t.waiting_log).filter((x) => x.kind === "cobrou" && new Date(x.at).getTime() >= since), last = cobr.length ? cobr[cobr.length - 1]!.at : null;
  const base = last ? new Date(last).getTime() : since, dueAt = d ? base + d * 86_400_000 : null;
  return { waiting: true as const, since: t.waiting_since!, days, label: days === 0 ? "desde hoje" : days === 1 ? "há 1 dia" : `há ${days} dias`, dueAt, due: dueAt !== null && now >= dueAt, note: t.waiting_note ?? "", kind: (t.waiting_kind === "equipe" ? "equipe" : "cliente") as "cliente" | "equipe", count: cobr.length, last };
}

/** Quantas tarefas abertas do cliente estão esperando resposta dele. */
export const countWaiting = (tasks: (W & { client_id?: string | null | undefined; done: boolean })[], clientId: string): number =>
  tasks.filter((t) => t.client_id === clientId && !t.done && !!t.waiting_since).length;
