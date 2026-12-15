/** Quadro de horários de reunião: estados de cada pedido, conflitos com a equipe, horários livres, mensagens prontas e cobrança em minutos. Tudo puro, sem tela. */

export type MStatus = "proposta" | "equipe" | "cliente" | "confirmada" | "remarcar" | "desistiu" | "feita";
export type Attempt = { date: string | null; time: string | null; note: string; at: string };
export type MeetReq = {
  id: string; projectId: string; clientId: string | null; clientName: string; topic: string; status: MStatus;
  date: string | null; time: string | null; duration: number; attempts: Attempt[]; askedAt: string | null; chaseMin: number | null; notes: string;
};
export type Busy = { id: string; date: string; start: string; end: string; label: string };

export const STATUS: Record<MStatus, { label: string; short: string; tone: string }> = {
  proposta: { label: "Proposta", short: "Proposta", tone: "amber" },
  equipe: { label: "Aguardando equipe", short: "Equipe", tone: "violet" },
  cliente: { label: "Aguardando cliente", short: "Cliente", tone: "cyan" },
  confirmada: { label: "Confirmada", short: "Confirmada", tone: "emerald" },
  remarcar: { label: "Remarcar", short: "Remarcar", tone: "pink" },
  desistiu: { label: "Desistiu", short: "Desistiu", tone: "muted-foreground" },
  feita: { label: "Feita", short: "Feita", tone: "emerald" },
};
/** Pedidos ainda "vivos": ocupam horário e entram nos conflitos. */
export const ACTIVE: MStatus[] = ["proposta", "equipe", "cliente", "confirmada"];
export const isActive = (s: MStatus) => ACTIVE.includes(s);
export const isWaiting = (s: MStatus) => s === "equipe" || s === "cliente";
export const CHASE_OPTIONS = [15, 30, 60, 120] as const;

export const toMin = (t: string): number => { const [h, m] = t.split(":"); return Number(h) * 60 + Number(m ?? 0); };
export const hhmm = (min: number): string => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
/** 14:00 → "14h"; 14:30 → "14h30". */
export const spoken = (t: string): string => { const m = toMin(t), h = Math.floor(m / 60), r = m % 60; return r ? `${h}h${String(r).padStart(2, "0")}` : `${h}h`; };
const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;
const endOf = (r: { time: string | null; duration: number }) => (r.time ? toMin(r.time) + r.duration : 0);

export const isoOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso: string, n: number): string => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return isoOf(d); };
const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const dayWord = (iso: string | null, today: string): string => (!iso ? "" : iso === today ? "hoje" : iso === addDays(today, 1) ? "amanhã" : `dia ${br(iso)}`);

/** O que choca com este pedido: um horário em que a equipe está ocupada e/ou outro pedido vivo na mesma hora. */
export function conflictsFor(r: MeetReq, all: MeetReq[], busy: Busy[]): { busy: Busy | null; other: MeetReq | null } {
  if (!r.date || !r.time || !isActive(r.status)) return { busy: null, other: null };
  const a0 = toMin(r.time), a1 = a0 + r.duration;
  const b = busy.find((x) => x.date === r.date && overlaps(a0, a1, toMin(x.start), toMin(x.end))) ?? null;
  const o = all.find((x) => x.id !== r.id && x.date === r.date && !!x.time && isActive(x.status) && overlaps(a0, a1, toMin(x.time), endOf(x))) ?? null;
  return { busy: b, other: o };
}

/** Horários de início livres no dia (de 30 em 30 min): nem a equipe nem outro pedido vivo ocupam. */
export function freeSlots(date: string, busy: Busy[], all: MeetReq[], opts: { from?: number | undefined; to?: number | undefined; duration?: number | undefined; nowMin?: number | undefined } = {}): string[] {
  const from = opts.from ?? 8 * 60, to = opts.to ?? 19 * 60, dur = opts.duration ?? 60, out: string[] = [];
  const blocks = [
    ...busy.filter((b) => b.date === date).map((b) => [toMin(b.start), toMin(b.end)] as const),
    ...all.filter((r) => r.date === date && !!r.time && isActive(r.status)).map((r) => [toMin(r.time!), endOf(r)] as const),
  ];
  for (let s = from; s + dur <= to; s += 30) {
    if (opts.nowMin !== undefined && s < opts.nowMin) continue;
    if (!blocks.some(([b0, b1]) => overlaps(s, s + dur, b0, b1))) out.push(hhmm(s));
  }
  return out;
}

/** "há 5 min", "há 1 h 10", "há 2 dias". */
export function ago(min: number): string {
  if (min < 1) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  if (min < 1440) { const h = Math.floor(min / 60), m = min % 60; return `há ${h} h${m ? ` ${m}` : ""}`; }
  const d = Math.floor(min / 1440); return `há ${d} ${d === 1 ? "dia" : "dias"}`;
}

/** Cobrança em minutos: há quanto tempo a pergunta foi feita e se já passou do prazo escolhido. */
export function chaseInfo(r: MeetReq, nowMs: number): { waiting: boolean; mins: number; due: boolean; label: string } {
  if (!isWaiting(r.status) || !r.askedAt) return { waiting: false, mins: 0, due: false, label: "" };
  const mins = Math.max(0, Math.floor((nowMs - new Date(r.askedAt).getTime()) / 60000));
  return { waiting: true, mins, due: r.chaseMin != null && mins >= r.chaseMin, label: `perguntou ${ago(mins)}` };
}

const at = (r: MeetReq) => (r.time ? `às ${spoken(r.time)}` : "");
const what = (r: MeetReq) => `uma reunião${r.topic ? ` (${r.topic})` : ""}`;
export type MsgKind = "equipe" | "cliente" | "outro";
/** Mensagens prontas para colar no grupo da equipe ou no WhatsApp do cliente. */
export function buildMessage(kind: MsgKind, r: MeetReq, today: string): string {
  const when = [dayWord(r.date, today), at(r)].filter(Boolean).join(" ");
  const tried = r.attempts.filter((a) => a.time).map((a) => `${spoken(a.time!)}${a.note ? ` (${a.note})` : ""}`);
  if (kind === "equipe") return `Oi, time! O cliente ${r.clientName || "(cliente)"} pediu ${what(r)}${when ? ` ${when}` : ""}. Alguém consegue?${tried.length ? ` Já tentamos: ${tried.join(", ")}.` : ""}`;
  if (kind === "cliente") return `Olá! Conseguimos ${what(r)}${when ? ` ${when}` : ""}. Pode confirmar, por favor?`;
  return `Olá! Esse horário não vai dar certo por aqui. Poderia ser${when ? ` ${when}` : " em outro horário"}?`;
}

export type Summary = Record<MStatus, number> & { semHorario: number };
export function summarize(reqs: MeetReq[], day: string): Summary {
  const s: Summary = { proposta: 0, equipe: 0, cliente: 0, confirmada: 0, remarcar: 0, desistiu: 0, feita: 0, semHorario: 0 };
  for (const r of reqs) {
    if (r.date === day) s[r.status] += 1;
    else if (!r.date && isActive(r.status)) s.semHorario += 1;
    else if (r.status === "remarcar") s.remarcar += 1;
  }
  return s;
}

/** Marca uma tentativa que não deu certo e deixa o pedido para remarcar (com novo horário, se já houver). */
export function recordFailed(r: MeetReq, note: string, nowIso: string, next?: { date?: string | null; time?: string | null }): MeetReq {
  const attempts = [...r.attempts, { date: r.date, time: r.time, note: note.trim().slice(0, 140), at: nowIso }];
  const time = next?.time !== undefined ? next.time : null, date = next?.date !== undefined ? next.date : r.date;
  return { ...r, attempts, status: "remarcar", time, date, askedAt: null, chaseMin: null };
}

/** Compromisso do calendário a partir de um pedido confirmado. */
export function toAppointment(r: MeetReq): { title: string; date: string; time: string; end: string; color: string; notes: string } | null {
  if (!r.date || !r.time) return null;
  return { title: `Reunião: ${r.clientName || "cliente"}${r.topic ? ` · ${r.topic}` : ""}`, date: r.date, time: r.time, end: hhmm(toMin(r.time) + r.duration), color: "violet", notes: r.notes };
}
