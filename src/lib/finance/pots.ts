/** Cofrinhos: dinheiro separado para o que vai sair ao longo dos meses. Lógica pura (sem rede). */
import { addMonths, round2 } from "./calc";

export type PotKind = "parcelas" | "mensal" | "livre";
export type Pot = { id: string; name: string; bank: string; kind: PotKind; target: number | null; perMonth: number | null; startYm: string | null; cardId: string | null; note: string; position: number; closed: boolean };
export type EntryKind = "deposito" | "conta" | "previsto";
export type PotEntry = { id: string; potId: string; kind: EntryKind; ym: string | null; date: string | null; amount: number; status: "reservado" | "pago"; paidOn: string | null; label: string; fromAccountId: string | null };

/** Valor por mês até completar o total: cada mês o valor fixo, o último fica com o que sobra (centavos certos). */
export function scheduleMonths(startYm: string, perMonth: number, total: number): { ym: string; amount: number }[] {
  const out: { ym: string; amount: number }[] = []; let left = round2(total);
  if (!(perMonth > 0) || !(left > 0)) return out;
  for (let i = 0; i < 120 && left > 0.004; i++) { const a = round2(Math.min(perMonth, left)); out.push({ ym: addMonths(startYm, i), amount: a }); left = round2(left - a); }
  return out;
}

export type MonthRow = { id: string; ym: string; amount: number; label: string; paid: boolean; paidOn: string | null; /** pago = já saiu; reservado = o cofrinho cobre; falta = ainda não tem dinheiro separado para este mês */ state: "pago" | "reservado" | "falta" };
export type PotSummary = {
  /** Dinheiro que está no cofrinho agora (entrou − já pago). */ balance: number;
  /** O que ainda vai sair (reservado e não pago). */ toPay: number; /** O que já foi pago. */ paid: number; /** Dinheiro que ainda vai entrar (previsto). */ expected: number;
  /** balance − toPay: sobra (positivo) ou falta (negativo). */ sobra: number; deposited: number; months: MonthRow[]; futureCount: number;
};
export function potSummary(entries: PotEntry[]): PotSummary {
  const dep = entries.filter((e) => e.kind === "deposito"), contas = entries.filter((e) => e.kind === "conta"), prev = entries.filter((e) => e.kind === "previsto" && e.status === "reservado");
  const sumA = (l: PotEntry[]) => round2(l.reduce((a, e) => a + e.amount, 0));
  const deposited = sumA(dep), paid = sumA(contas.filter((e) => e.status === "pago")), balance = round2(deposited - paid);
  const sorted = [...contas].sort((a, b) => (a.ym ?? "").localeCompare(b.ym ?? "") || a.label.localeCompare(b.label));
  let avail = balance;
  const months: MonthRow[] = sorted.map((e) => {
    if (e.status === "pago") return { id: e.id, ym: e.ym ?? "", amount: e.amount, label: e.label, paid: true, paidOn: e.paidOn, state: "pago" as const };
    const ok = avail + 0.004 >= e.amount; if (ok) avail = round2(avail - e.amount); else avail = 0;
    return { id: e.id, ym: e.ym ?? "", amount: e.amount, label: e.label, paid: false, paidOn: null, state: ok ? ("reservado" as const) : ("falta" as const) };
  });
  const toPay = sumA(contas.filter((e) => e.status === "reservado"));
  return { balance, toPay, paid, expected: sumA(prev), sobra: round2(balance - toPay), deposited, months, futureCount: months.filter((m) => !m.paid).length };
}

/** Para a fatura de um cartão num mês de vencimento: o que os cofrinhos ligados a ele já têm separado (reservado) e o que já pagaram. */
export function reservedForInvoice(pots: Pot[], entriesByPot: Record<string, PotEntry[]>, cardId: string, ym: string): { reserved: number; paid: number; pots: { id: string; name: string; reserved: number; paid: number }[] } {
  const list: { id: string; name: string; reserved: number; paid: number }[] = [];
  for (const p of pots) {
    if (p.closed || p.cardId !== cardId) continue;
    const rows = potSummary(entriesByPot[p.id] ?? []).months.filter((m) => m.ym === ym);
    const reserved = round2(rows.filter((m) => m.state === "reservado").reduce((a, m) => a + m.amount, 0)), paid = round2(rows.filter((m) => m.state === "pago").reduce((a, m) => a + m.amount, 0));
    if (reserved || paid) list.push({ id: p.id, name: p.name, reserved, paid });
  }
  return { reserved: round2(list.reduce((a, x) => a + x.reserved, 0)), paid: round2(list.reduce((a, x) => a + x.paid, 0)), pots: list };
}

/** Total guardado em todos os cofrinhos abertos. */
export const potsTotal = (pots: Pot[], entriesByPot: Record<string, PotEntry[]>): number => round2(pots.filter((p) => !p.closed).reduce((a, p) => a + potSummary(entriesByPot[p.id] ?? []).balance, 0));
