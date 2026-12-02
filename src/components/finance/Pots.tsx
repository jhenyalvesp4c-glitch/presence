/** Aba Cofrinhos: dinheiro separado (Nubank, Mercado Pago…) para o que vai sair ao longo dos meses, com o mês a mês de cada um. */
import { useMemo, useState } from "react";
import { Check, ChevronRight, Coins, PiggyBank, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { addMonths, brl, dateBR, isoOf, monthLabel, round2, totalBalance, ymOf } from "@/lib/finance/calc";
import { potSummary, potsTotal, scheduleMonths, type Pot, type PotEntry, type PotKind } from "@/lib/finance/pots";
import { usePotActions, usePots, type EntryDraft, type PotDraft } from "@/lib/finance/pots-data";
import { useFinance } from "@/lib/finance/store";
import { ConfirmDelete, Empty, Field, Head, Modal, MoneyInput, Panel, Pill, Select, TextInput, btn } from "./ui";

const KIND_LABEL: Record<PotKind, string> = { parcelas: "Quitar parcelas (valor por mês até acabar)", mensal: "Conta do mês (todo mês)", livre: "Livre (guardar para algo)" };
const STATE_UI = { pago: { t: "Pago", c: "var(--emerald)" }, reservado: { t: "Reservado", c: "var(--cyan)" }, falta: { t: "Falta dinheiro", c: "oklch(0.72 0.18 10)" } } as const;
const ent = (kind: EntryDraft["kind"], amount: number, o: Partial<EntryDraft> = {}): EntryDraft => ({ kind, ym: null, date: null, amount, status: "reservado", paidOn: null, label: "", fromAccountId: null, ...o });

/** Os cofrinhos que a Jheny descreveu (valores dela); tudo editável depois. */
function seed(todayIso: string, cardId: string | null): { pot: PotDraft; entries: EntryDraft[] }[] {
  const now = ymOf(todayIso), next = addMonths(now, 1), base = { target: null, perMonth: null, startYm: null, cardId: null, note: "", bank: "" };
  return [
    { pot: { ...base, name: "Quitar Pix no crédito", bank: "Nubank", kind: "parcelas", target: 1212.96, perMonth: 157.45, startYm: next, cardId, note: "R$ 157,45 por mês até quitar. O deste mês já foi pago." },
      entries: [ent("deposito", 1212.96, { date: todayIso, label: "Valor que já estava no cofrinho" }), ...scheduleMonths(next, 157.45, 1212.96).map((m) => ent("conta", m.amount, { ym: m.ym, label: "Pix no crédito" }))] },
    { pot: { ...base, name: "Contas de casa", kind: "mensal", perMonth: 501, startYm: now }, entries: [ent("deposito", 501, { date: todayIso, label: "Valor que já estava no cofrinho" }), ent("conta", 501, { ym: now, label: "Contas de casa" })] },
    { pot: { ...base, name: "Kindle · parte do marido", kind: "livre", target: 400, note: "Ele transfere R$ 200 neste mês e R$ 200 em janeiro (total R$ 400)." },
      entries: [ent("deposito", 150, { date: todayIso, label: "Já recebido" }), ent("previsto", 50, { ym: now, label: "Falta o marido transferir" }), ent("previsto", 200, { ym: next, label: "Marido transfere em janeiro" })] },
    { pot: { ...base, name: "Cílios", kind: "mensal", perMonth: 160, startYm: now, note: "Manutenção 2× no mês (R$ 80 cada)." }, entries: [ent("deposito", 160, { date: todayIso, label: "Valor que já estava no cofrinho" }), ent("conta", 160, { ym: now, label: "Manutenção dos cílios (2× R$ 80)" })] },
    { pot: { ...base, name: "Kindle · minha parte", kind: "livre", note: "O que falta pagar depois que o marido completar os R$ 400." }, entries: [ent("deposito", 356.31, { date: todayIso, label: "Valor que já estava no cofrinho" })] },
  ];
}

export function PotsView() {
  const { state, today, upsertAccount } = useFinance(), q = usePots(), act = usePotActions(), todayIso = isoOf(today);
  const [sel, setSel] = useState<string | null>(null), [form, setForm] = useState<{ edit: Pot | null } | null>(null), [dep, setDep] = useState<Pot | null>(null), [addM, setAddM] = useState<Pot | null>(null), [del, setDel] = useState<Pot | null>(null);
  const pots = q.data?.pots ?? [], by = q.data?.byPot ?? {};
  const open = pots.filter((p) => !p.closed), total = potsTotal(pots, by), free = totalBalance(state, today);
  const banks = useMemo(() => { const m = new Map<string, Pot[]>(); for (const p of open) (m.get(p.bank.trim() || "Sem banco") ?? m.set(p.bank.trim() || "Sem banco", []).get(p.bank.trim() || "Sem banco")!).push(p); return [...m.entries()]; }, [open]);
  const nowYm = ymOf(todayIso);
  const monthOut = round2(open.reduce((a, p) => a + potSummary(by[p.id] ?? []).months.filter((m) => m.ym === nowYm && !m.paid).reduce((x, m) => x + m.amount, 0), 0));
  const err = (e: Error) => toast.error(e.message);
  const startSeed = () => {
    const card = state.cards.find((c) => /nubank/i.test(c.name))?.id ?? null;
    void Promise.all(seed(todayIso, card).map((s, i) => act.create.mutateAsync({ pot: s.pot, entries: s.entries, position: i }))).then(() => toast.success("Cofrinhos criados. Confira os valores e ajuste o que precisar.")).catch(err);
  };

  return (
    <div className="space-y-5" data-testid="fin-cofrinhos">
      <Panel glow="var(--emerald)">
        <Head icon={PiggyBank} title="Cofrinhos" sub="Dinheiro separado para o que vai sair. Ele sai do saldo principal e você para de contar com ele." right={<button className={btn.primary} onClick={() => setForm({ edit: null })} data-testid="cofrinho-novo"><Plus size={15} /> Novo cofrinho</button>} />
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["Guardado nos cofrinhos", brl(total), "text-emerald"], ["Livre nas contas", brl(free), ""], ["Sai dos cofrinhos neste mês", brl(monthOut), "text-amber"]].map(([l, v, c]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.03] px-2 py-2.5"><p className="text-[0.62rem] uppercase tracking-wider text-muted-foreground">{l}</p><p className={`font-display text-lg font-semibold tabular-nums ${c}`}>{v}</p></div>))}
        </div>
      </Panel>

      {q.isPending && <p className="text-sm text-muted-foreground">Carregando os cofrinhos…</p>}
      {q.isError && <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">Não consegui ler os cofrinhos: {(q.error as Error).message}</p>}
      {!q.isPending && !open.length && <Panel><Empty icon={Coins} title="Nenhum cofrinho ainda" hint="Crie um por vez ou comece com os que você me contou (Pix no crédito, contas de casa, Kindle, cílios)." action={<div className="flex flex-wrap justify-center gap-2"><button className={btn.primary} onClick={startSeed} disabled={act.create.isPending} data-testid="cofrinho-seed">Começar com os meus cofrinhos</button><button className={btn.ghost} onClick={() => setForm({ edit: null })}>Criar um</button></div>} /></Panel>}

      {banks.map(([bank, list]) => (
        <section key={bank} className="space-y-2">
          <p className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{bank} · {brl(round2(list.reduce((a, p) => a + potSummary(by[p.id] ?? []).balance, 0)))}</p>
          {list.map((p) => {
            const s = potSummary(by[p.id] ?? []), on = sel === p.id, next = s.months.find((m) => !m.paid);
            return (
              <Panel key={p.id} glow="var(--emerald)" className="!p-4 sm:!p-5" data-testid="cofrinho-card">
                <button onClick={() => setSel(on ? null : p.id)} aria-expanded={on} className="flex w-full items-center gap-3 text-left">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald/15 text-emerald"><PiggyBank size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block break-words font-display text-base font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">{next ? `Próximo: ${monthLabel(next.ym)} · ${brl(next.amount)}` : s.months.length ? "Tudo pago" : p.note || "Sem contas previstas"}{s.futureCount > 1 ? ` · faltam ${s.futureCount} meses` : ""}</span></span>
                  <span className="text-right"><span className="block font-display text-lg font-semibold tabular-nums text-emerald">{brl(s.balance)}</span>
                    {s.months.length > 0 && <Pill color={s.sobra < -0.004 ? "oklch(0.72 0.18 10)" : "var(--emerald)"}>{s.sobra < -0.004 ? `falta ${brl(-s.sobra)}` : `sobra ${brl(s.sobra)}`}</Pill>}</span>
                  <ChevronRight size={16} className={`shrink-0 text-muted-foreground transition ${on ? "rotate-90" : ""}`} />
                </button>
                {on && <PotDetail pot={p} entries={by[p.id] ?? []} onDeposit={() => setDep(p)} onAddMonth={() => setAddM(p)} onEdit={() => setForm({ edit: p })} onDelete={() => setDel(p)} />}
              </Panel>);
          })}
        </section>))}

      {form && <PotForm edit={form.edit} cards={state.cards} onClose={() => setForm(null)} onSave={(pot, entries) => {
        if (form.edit) act.update.mutate({ id: form.edit.id, pot }, { onSuccess: () => { toast.success("Cofrinho atualizado"); setForm(null); }, onError: err });
        else act.create.mutate({ pot, entries, position: pots.length }, { onSuccess: (id) => { toast.success("Cofrinho criado"); setForm(null); setSel(id); }, onError: err });
      }} saving={act.create.isPending || act.update.isPending} />}
      {dep && <DepositModal pot={dep} accounts={state.accounts.filter((a) => a.kind !== "cofrinho")} onClose={() => setDep(null)} saving={act.addEntries.isPending} onSave={(d, accountId) => {
        act.addEntries.mutate({ potId: dep.id, entries: [d] }, { onSuccess: () => {
          if (accountId) { const a = state.accounts.find((x) => x.id === accountId); if (a) upsertAccount({ ...a, balanceBase: round2(a.balanceBase - d.amount) }); }
          toast.success(accountId ? "Guardado. O valor saiu do saldo da conta." : "Guardado no cofrinho."); setDep(null);
        }, onError: err });
      }} />}
      {addM && <AddMonthModal pot={addM} entries={by[addM.id] ?? []} onClose={() => setAddM(null)} saving={act.addEntries.isPending} onSave={(list) => act.addEntries.mutate({ potId: addM.id, entries: list }, { onSuccess: () => { toast.success("Mês adicionado"); setAddM(null); }, onError: err })} />}
      <ConfirmDelete open={!!del} what={del ? `o cofrinho “${del.name}” e todo o histórico dele` : ""} onCancel={() => setDel(null)} onConfirm={() => { if (del) act.remove.mutate(del.id, { onSuccess: () => { toast.success("Cofrinho excluído"); setDel(null); setSel(null); }, onError: err }); }} />
    </div>
  );
}

function PotDetail({ pot, entries, onDeposit, onAddMonth, onEdit, onDelete }: { pot: Pot; entries: PotEntry[]; onDeposit: () => void; onAddMonth: () => void; onEdit: () => void; onDelete: () => void }) {
  const { state, today, upsertAccount } = useFinance(), act = usePotActions(), s = potSummary(entries), todayIso = isoOf(today), err = (e: Error) => toast.error(e.message);
  const card = state.cards.find((c) => c.id === pot.cardId);
  const prev = entries.filter((e) => e.kind === "previsto").sort((a, b) => (a.ym ?? "").localeCompare(b.ym ?? ""));
  const deps = entries.filter((e) => e.kind === "deposito").sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const [undo, setUndo] = useState<PotEntry | null>(null);
  const paidBefore = (m: { ym: string; paidOn: string | null }) => !!m.paidOn && m.paidOn.slice(0, 7) < m.ym;
  return (
    <div className="mt-4 space-y-4 border-t border-white/10 pt-4" data-testid="cofrinho-detalhe">
      <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[["No cofrinho", brl(s.balance), "text-emerald"], ["Ainda vai sair", brl(s.toPay), "text-amber"], [s.sobra < -0.004 ? "Falta" : "Sobra", brl(Math.abs(s.sobra)), s.sobra < -0.004 ? "text-destructive" : "text-emerald"], ["Já pago", brl(s.paid), ""]].map(([l, v, c]) => (
          <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.03] px-2 py-2"><p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">{l}</p><p className={`font-display text-base font-semibold tabular-nums ${c}`}>{v}</p></div>))}
      </div>
      {pot.note && <p className="text-xs text-muted-foreground">{pot.note}</p>}
      {card && <p className="text-xs text-muted-foreground">Ligado à fatura do cartão <b className="text-foreground">{card.name}</b>: o que está reservado aqui aparece abatido da fatura do mês.</p>}

      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Mês a mês</p>
        {s.months.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma conta prevista. Use “Adicionar mês”.</p> : (
          <ul className="space-y-1" data-testid="cofrinho-meses">{s.months.map((m) => { const u = STATE_UI[m.state]; return (
            <li key={m.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-sm">
              <span className="w-16 shrink-0 font-medium">{monthLabel(m.ym)}</span>
              <span className="min-w-0 flex-1 text-xs text-muted-foreground">{m.label}{m.paid && m.paidOn ? ` · pago em ${dateBR(m.paidOn)}${paidBefore(m) ? " (antecipado)" : ""}` : ""}</span>
              <span className="tabular-nums">{brl(m.amount)}</span><Pill color={u.c}>{u.t}</Pill>
              {m.paid ? <button className={btn.icon} aria-label="Desfazer pagamento" title="Desfazer pagamento" onClick={() => act.patchEntry.mutate({ id: m.id, patch: { status: "reservado", paidOn: null } }, { onError: err })}><Undo2 size={14} /></button>
                : <button className={`${btn.ghost} !px-3 !py-1 text-xs`} data-testid="cofrinho-pagar" onClick={() => act.patchEntry.mutate({ id: m.id, patch: { status: "pago", paidOn: todayIso } }, { onSuccess: () => toast.success("Marcado como pago"), onError: err })}><Check size={13} /> Paguei</button>}
              {!m.paid && <button className={btn.icon} aria-label="Remover este mês" title="Remover" onClick={() => act.removeEntry.mutate(m.id, { onError: err })}><Trash2 size={14} /></button>}
            </li>); })}</ul>)}
      </div>

      {prev.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Ainda vai entrar</p>
          <ul className="space-y-1">{prev.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-sm">
              <span className="w-16 shrink-0 font-medium">{e.ym ? monthLabel(e.ym) : ""}</span><span className="min-w-0 flex-1 text-xs text-muted-foreground">{e.label}{e.status === "pago" ? " · recebido" : ""}</span>
              <span className="tabular-nums">{brl(e.amount)}</span>
              {e.status === "reservado" ? <button className={`${btn.ghost} !px-3 !py-1 text-xs`} onClick={() => act.addEntries.mutate({ potId: pot.id, entries: [ent("deposito", e.amount, { date: todayIso, label: e.label || "Recebido" })] }, { onSuccess: () => act.patchEntry.mutate({ id: e.id, patch: { status: "pago", paidOn: todayIso } }), onError: err })}>Recebi</button> : <Pill color="var(--emerald)">Recebido</Pill>}
            </li>))}</ul>
        </div>)}

      <div className="flex flex-wrap gap-2">
        <button className={btn.primary} onClick={onDeposit} data-testid="cofrinho-guardar"><Plus size={14} /> Guardar dinheiro</button>
        <button className={btn.ghost} onClick={onAddMonth}>Adicionar mês</button>
        <button className={btn.ghost} onClick={onEdit}><Pencil size={13} /> Editar</button>
        <button className={btn.danger} onClick={onDelete}><Trash2 size={13} /> Excluir</button>
      </div>

      {deps.length > 0 && (
        <details className="text-xs text-muted-foreground"><summary className="cursor-pointer select-none">Histórico do que entrou ({deps.length})</summary>
          <ul className="mt-1.5 space-y-1">{deps.map((e) => (
            <li key={e.id} className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-1.5"><span className="w-20 shrink-0">{e.date ? dateBR(e.date) : ""}</span><span className="min-w-0 flex-1">{e.label || "Guardado"}{e.fromAccountId ? " · saiu do saldo" : ""}</span><span className="tabular-nums text-foreground">{brl(e.amount)}</span>
              <button className={btn.icon} aria-label="Remover entrada" onClick={() => setUndo(e)}><Trash2 size={13} /></button></li>))}</ul></details>)}
      <ConfirmDelete open={!!undo} what={undo ? `a entrada de ${brl(undo.amount)}${undo.fromAccountId ? " (o valor volta para o saldo da conta)" : ""}` : ""} onCancel={() => setUndo(null)} onConfirm={() => {
        const e = undo; if (!e) return;
        act.removeEntry.mutate(e.id, { onSuccess: () => { if (e.fromAccountId) { const a = state.accounts.find((x) => x.id === e.fromAccountId); if (a) upsertAccount({ ...a, balanceBase: round2(a.balanceBase + e.amount) }); } setUndo(null); }, onError: err });
      }} />
    </div>
  );
}

function PotForm({ edit, cards, onClose, onSave, saving }: { edit: Pot | null; cards: { id: string; name: string }[]; onClose: () => void; onSave: (p: PotDraft, entries: EntryDraft[]) => void; saving: boolean }) {
  const now = ymOf(isoOf(new Date())), nextYm = addMonths(now, 1);
  const [name, setName] = useState(edit?.name ?? ""), [bank, setBank] = useState(edit?.bank ?? ""), [kind, setKind] = useState<PotKind>(edit?.kind ?? "livre"), [target, setTarget] = useState<number | undefined>(edit?.target ?? undefined), [per, setPer] = useState<number | undefined>(edit?.perMonth ?? undefined);
  const [start, setStart] = useState(edit?.startYm ?? nextYm), [cardId, setCardId] = useState(edit?.cardId ?? ""), [note, setNote] = useState(edit?.note ?? ""), [has, setHas] = useState<number | undefined>(undefined);
  const ok = name.trim().length > 0 && (kind !== "parcelas" || (!!per && per > 0 && (edit || (!!target && target > 0))));
  const submit = () => {
    const pot: PotDraft = { name, bank, kind, target: target ?? null, perMonth: per ?? null, startYm: kind === "livre" ? null : start, cardId: cardId || null, note };
    if (edit) return onSave(pot, []);
    const t = isoOf(new Date()), entries: EntryDraft[] = [];
    if (has && has > 0) entries.push(ent("deposito", has, { date: t, label: "Valor que já estava no cofrinho" }));
    if (kind === "parcelas" && per && target) for (const m of scheduleMonths(start, per, target)) entries.push(ent("conta", m.amount, { ym: m.ym, label: name.trim() }));
    if (kind === "mensal" && per) entries.push(ent("conta", per, { ym: start, label: name.trim() }));
    onSave(pot, entries);
  };
  return (
    <Modal open onClose={onClose} title={edit ? "Editar cofrinho" : "Novo cofrinho"} footer={<><button className={btn.ghost} onClick={onClose}>Cancelar</button><button className={btn.primary} onClick={submit} disabled={!ok || saving} data-testid="cofrinho-salvar">{saving ? "Salvando…" : "Salvar"}</button></>}>
      <div className="space-y-3">
        <Field label="Nome"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Quitar Pix no crédito" data-testid="cofrinho-nome" maxLength={80} /></Field>
        <Field label="Onde está o dinheiro" hint="Nubank, Mercado Pago… (só para agrupar)"><TextInput value={bank} onChange={(e) => setBank(e.target.value)} maxLength={60} /></Field>
        <Field label="Tipo"><Select value={kind} onChange={(e) => setKind(e.target.value as PotKind)}>{(Object.keys(KIND_LABEL) as PotKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</Select></Field>
        {kind !== "livre" && <div className="grid grid-cols-2 gap-3"><Field label={kind === "parcelas" ? "Valor por mês" : "Valor do mês"}><MoneyInput value={per} onChange={setPer} /></Field><Field label="Começa em"><TextInput type="month" value={start} onChange={(e) => setStart(e.target.value)} /></Field></div>}
        {kind === "parcelas" && !edit && <Field label="Total a quitar" hint="O mês a mês é montado sozinho até bater este valor."><MoneyInput value={target} onChange={setTarget} /></Field>}
        {kind === "livre" && <Field label="Meta (opcional)"><MoneyInput value={target} onChange={setTarget} /></Field>}
        {!edit && <Field label="Quanto já tem guardado" hint="Não mexe no saldo da conta: é dinheiro que já está separado."><MoneyInput value={has} onChange={setHas} /></Field>}
        {cards.length > 0 && <Field label="Ligado à fatura de qual cartão?" hint="O que estiver reservado aqui aparece abatido da fatura."><Select value={cardId} onChange={(e) => setCardId(e.target.value)}><option value="">Nenhum</option>{cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>}
        <Field label="Observação"><TextInput value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></Field>
      </div>
    </Modal>
  );
}

function DepositModal({ pot, accounts, onClose, onSave, saving }: { pot: Pot; accounts: { id: string; name: string }[]; onClose: () => void; onSave: (d: EntryDraft, accountId: string | null) => void; saving: boolean }) {
  const [amount, setAmount] = useState<number | undefined>(undefined), [acc, setAcc] = useState(""), [kind, setKind] = useState<"guardei" | "rendimento">("guardei");
  return (
    <Modal open onClose={onClose} title={`Guardar em ${pot.name}`} width="max-w-md" footer={<><button className={btn.ghost} onClick={onClose}>Cancelar</button><button className={btn.primary} disabled={!amount || amount <= 0 || saving} onClick={() => onSave(ent("deposito", amount!, { date: isoOf(new Date()), label: kind === "rendimento" ? "Rendimento" : acc ? "Enviado da conta" : "Guardado", fromAccountId: kind === "guardei" && acc ? acc : null }), kind === "guardei" && acc ? acc : null)} data-testid="cofrinho-guardar-ok">Guardar</button></>}>
      <div className="space-y-3">
        <div className="flex gap-2"><button className={kind === "guardei" ? btn.primary : btn.ghost} onClick={() => setKind("guardei")}>Enviei dinheiro</button><button className={kind === "rendimento" ? btn.primary : btn.ghost} onClick={() => setKind("rendimento")}>Rendimento</button></div>
        <Field label="Valor"><MoneyInput value={amount} onChange={setAmount} autoFocus data-testid="cofrinho-valor" /></Field>
        {kind === "guardei" && <Field label="De qual conta saiu?" hint="Escolhendo uma conta, o valor sai do saldo dela e você para de contar com ele."><Select value={acc} onChange={(e) => setAcc(e.target.value)}><option value="">Já estava separado (não mexe no saldo)</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>}
      </div>
    </Modal>
  );
}

function AddMonthModal({ pot, entries, onClose, onSave, saving }: { pot: Pot; entries: PotEntry[]; onClose: () => void; onSave: (l: EntryDraft[]) => void; saving: boolean }) {
  const last = entries.filter((e) => e.kind === "conta" && e.ym).map((e) => e.ym!).sort().at(-1), [ym, setYm] = useState(last ? addMonths(last, 1) : ymOf(isoOf(new Date()))), [amount, setAmount] = useState<number | undefined>(pot.perMonth ?? undefined), [label, setLabel] = useState(pot.name);
  return (
    <Modal open onClose={onClose} title={`Adicionar mês · ${pot.name}`} width="max-w-md" footer={<><button className={btn.ghost} onClick={onClose}>Cancelar</button><button className={btn.primary} disabled={!amount || amount <= 0 || saving} onClick={() => onSave([ent("conta", amount!, { ym, label })])}>Adicionar</button></>}>
      <div className="space-y-3"><Field label="Mês"><TextInput type="month" value={ym} onChange={(e) => setYm(e.target.value)} /></Field><Field label="Valor"><MoneyInput value={amount} onChange={setAmount} /></Field><Field label="Descrição"><TextInput value={label} onChange={(e) => setLabel(e.target.value)} maxLength={120} /></Field></div>
    </Modal>
  );
}
