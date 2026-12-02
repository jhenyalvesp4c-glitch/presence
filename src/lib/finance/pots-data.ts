/** Cofrinhos na nuvem (tabelas fin_pots e fin_pot_entries): só quem está logado, só as próprias linhas. */
import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { must, supabase } from "../data/db";
import type { Pot, PotEntry, PotKind } from "./pots";

type PRow = { id: string; name: string; bank: string; kind: PotKind; target: number | string | null; per_month: number | string | null; start_ym: string | null; card_id: string | null; note: string; position: number; closed: boolean };
type ERow = { id: string; pot_id: string; kind: PotEntry["kind"]; ym: string | null; entry_date: string | null; amount: number | string; status: "reservado" | "pago"; paid_on: string | null; label: string; from_account_id: string | null };
const PCOLS = "id, name, bank, kind, target, per_month, start_ym, card_id, note, position, closed", ECOLS = "id, pot_id, kind, ym, entry_date, amount, status, paid_on, label, from_account_id";
const num = (v: number | string | null) => (v === null ? null : Number(v));
const toPot = (r: PRow): Pot => ({ id: r.id, name: r.name, bank: r.bank, kind: r.kind, target: num(r.target), perMonth: num(r.per_month), startYm: r.start_ym, cardId: r.card_id, note: r.note, position: r.position, closed: r.closed });
const toEntry = (r: ERow): PotEntry => ({ id: r.id, potId: r.pot_id, kind: r.kind, ym: r.ym, date: r.entry_date, amount: Number(r.amount), status: r.status, paidOn: r.paid_on, label: r.label, fromAccountId: r.from_account_id });

export type PotDraft = Omit<Pot, "id" | "position" | "closed"> & { closed?: boolean };
export type EntryDraft = Omit<PotEntry, "id" | "potId">;
const potRow = (d: PotDraft) => ({ name: d.name.trim().slice(0, 80), bank: d.bank.trim().slice(0, 60), kind: d.kind, target: d.target, per_month: d.perMonth, start_ym: d.startYm, card_id: d.cardId, note: d.note.trim().slice(0, 500), ...(d.closed !== undefined ? { closed: d.closed } : {}) });
const entryRow = (potId: string, d: EntryDraft) => ({ pot_id: potId, kind: d.kind, ym: d.ym, entry_date: d.date, amount: Math.round(d.amount * 100) / 100, status: d.status, paid_on: d.paidOn, label: d.label.trim().slice(0, 120), from_account_id: d.fromAccountId });

const KEY = ["fin-pots"] as const;

/** Todos os cofrinhos e seus movimentos de uma vez (são poucos). */
export function usePots() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const pots = (must(await supabase.from("fin_pots").select(PCOLS).order("closed").order("position").order("created_at")) as PRow[]).map(toPot);
      const rows = (must(await supabase.from("fin_pot_entries").select(ECOLS).order("ym", { nullsFirst: true }).order("created_at").limit(5000)) as ERow[]).map(toEntry);
      const byPot: Record<string, PotEntry[]> = {}; for (const e of rows) (byPot[e.potId] ??= []).push(e);
      return { pots, byPot };
    },
  });
}

export function usePotActions() {
  const qc = useQueryClient(), refresh = useCallback(() => qc.invalidateQueries({ queryKey: KEY }), [qc]);
  const create = useMutation({
    mutationFn: async (v: { pot: PotDraft; entries: EntryDraft[]; position: number }) => {
      const p = must(await supabase.from("fin_pots").insert({ ...potRow(v.pot), position: v.position }).select(PCOLS)) as PRow[];
      const id = p[0]!.id; if (v.entries.length) must(await supabase.from("fin_pot_entries").insert(v.entries.map((e) => entryRow(id, e))).select("id"));
      return id;
    },
    onSuccess: () => void refresh(),
  });
  const update = useMutation({ mutationFn: async (v: { id: string; pot: PotDraft }) => { must(await supabase.from("fin_pots").update(potRow(v.pot)).eq("id", v.id).select("id")); }, onSuccess: () => void refresh() });
  const remove = useMutation({ mutationFn: async (id: string) => { must(await supabase.from("fin_pots").delete().eq("id", id).select("id")); }, onSuccess: () => void refresh() });
  const addEntries = useMutation({ mutationFn: async (v: { potId: string; entries: EntryDraft[] }) => { if (v.entries.length) must(await supabase.from("fin_pot_entries").insert(v.entries.map((e) => entryRow(v.potId, e))).select("id")); }, onSuccess: () => void refresh() });
  const patchEntry = useMutation({
    mutationFn: async (v: { id: string; patch: Partial<Pick<EntryDraft, "amount" | "status" | "paidOn" | "label" | "ym" | "date">> }) => {
      const { amount, status, paidOn, label, ym, date } = v.patch;
      must(await supabase.from("fin_pot_entries").update({ ...(amount !== undefined ? { amount: Math.round(amount * 100) / 100 } : {}), ...(status !== undefined ? { status } : {}), ...(paidOn !== undefined ? { paid_on: paidOn } : {}), ...(label !== undefined ? { label: label.slice(0, 120) } : {}), ...(ym !== undefined ? { ym } : {}), ...(date !== undefined ? { entry_date: date } : {}) }).eq("id", v.id).select("id"));
    },
    onSuccess: () => void refresh(),
  });
  const removeEntry = useMutation({ mutationFn: async (id: string) => { must(await supabase.from("fin_pot_entries").delete().eq("id", id).select("id")); }, onSuccess: () => void refresh() });
  return { create, update, remove, addEntries, patchEntry, removeEntry };
}
