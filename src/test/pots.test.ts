import { describe, expect, it } from "vitest";

import { potSummary, potsTotal, reservedForInvoice, scheduleMonths, type Pot, type PotEntry } from "@/lib/finance/pots";

const E = (o: Partial<PotEntry> & Pick<PotEntry, "kind" | "amount">): PotEntry => ({ id: Math.random().toString(36).slice(2), potId: "p", ym: null, date: null, status: "reservado", paidOn: null, label: "", fromAccountId: null, ...o });
const pot = (o: Partial<Pot> = {}): Pot => ({ id: "p", name: "Quitar Pix", bank: "Nubank", kind: "parcelas", target: 1212.96, perMonth: 157.45, startYm: "2027-01", cardId: "c", note: "", position: 0, closed: false, ...o });

describe("cofrinhos", () => {
  it("monta o mês a mês até bater o total, com os centavos no último", () => {
    const s = scheduleMonths("2027-01", 157.45, 1212.96);
    expect(s).toHaveLength(8); expect(s[0]).toEqual({ ym: "2027-01", amount: 157.45 }); expect(s[6]).toEqual({ ym: "2027-07", amount: 157.45 }); expect(s[7]).toEqual({ ym: "2027-08", amount: 110.81 });
    expect(Math.round(s.reduce((a, x) => a + x.amount, 0) * 100) / 100).toBe(1212.96);
  });
  it("saldo, o que falta pagar e a cobertura de cada mês", () => {
    const entries = [E({ kind: "deposito", amount: 300 }), E({ kind: "conta", ym: "2027-01", amount: 157.45 }), E({ kind: "conta", ym: "2027-02", amount: 157.45 }), E({ kind: "conta", ym: "2027-03", amount: 157.45 })];
    const s = potSummary(entries);
    expect(s).toMatchObject({ balance: 300, toPay: 472.35, paid: 0, sobra: -172.35 });
    expect(s.months.map((m) => m.state)).toEqual(["reservado", "falta", "falta"].map((x, i) => (i === 0 ? "reservado" : x)));
  });
  it("pagar tira do cofrinho; pago antecipado conta como pago", () => {
    const entries = [E({ kind: "deposito", amount: 400 }), E({ kind: "conta", ym: "2027-01", amount: 157.45, status: "pago", paidOn: "2026-12-20" }), E({ kind: "conta", ym: "2027-02", amount: 157.45 })];
    const s = potSummary(entries);
    expect(s).toMatchObject({ balance: 242.55, paid: 157.45, toPay: 157.45, sobra: 85.1 }); expect(s.months.map((m) => m.state)).toEqual(["pago", "reservado"]);
  });
  it("previsto (a receber) não conta como dinheiro no cofrinho", () => {
    const s = potSummary([E({ kind: "deposito", amount: 150 }), E({ kind: "previsto", amount: 50, ym: "2026-12" })]);
    expect(s).toMatchObject({ balance: 150, expected: 50 });
  });
  it("fatura: soma o reservado e o pago dos cofrinhos ligados ao cartão naquele mês", () => {
    const by = { p: [E({ kind: "deposito", amount: 400 }), E({ kind: "conta", ym: "2027-01", amount: 157.45 }), E({ kind: "conta", ym: "2027-02", amount: 157.45, status: "pago" })] };
    expect(reservedForInvoice([pot()], by, "c", "2027-01")).toMatchObject({ reserved: 157.45, paid: 0 });
    expect(reservedForInvoice([pot()], by, "c", "2027-02")).toMatchObject({ reserved: 0, paid: 157.45 });
    expect(reservedForInvoice([pot()], by, "outro", "2027-01").reserved).toBe(0);
    expect(potsTotal([pot()], by)).toBe(242.55);
  });
});
