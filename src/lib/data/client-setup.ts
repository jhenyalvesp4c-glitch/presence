/** Roteiro de implantação do cliente (client_setup): passos com status e anotação. Só as linhas do dono. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { chaseInfo, followDayKey, followInfo, missingRows, planReplace, stepSince, type SetupPhaseDef, type SetupStatus, type SetupStep } from "../setup";
import { factoryTemplate, loadSetupTemplate } from "./setup-templates";
import { must, supabase } from "./db";

type Row = { id: string; client_id: string; key: string; phase: string; phase_position: number; position: number; title: string; hint: string; status: SetupStatus; note: string; done_at: string | null; created_at: string; chase_days: number | null; chase_msg: string; chase_log: unknown; follow_days: number | null; follow_started_at: string | null; follow_log: unknown; wait_kind: "cliente" | "equipe" | null; wait_reason: string };
const COLS = "id, client_id, key, phase, phase_position, position, title, hint, status, note, done_at, created_at, chase_days, chase_msg, chase_log, follow_days, follow_started_at, follow_log, wait_kind, wait_reason";
const strs = (v: unknown): string[] => (Array.isArray(v) ? (v as unknown[]).filter((x): x is string => typeof x === "string") : []);
const toStep = (r: Row): SetupStep => ({ id: r.id, key: r.key, phase: r.phase, phaseIndex: r.phase_position, position: r.position, title: r.title, hint: r.hint, status: r.status, note: r.note, doneAt: r.done_at, createdAt: r.created_at, chaseDays: r.chase_days, chaseMsg: r.chase_msg, chaseLog: strs(r.chase_log), followDays: r.follow_days, followStartedAt: r.follow_started_at, followLog: strs(r.follow_log), waitKind: r.wait_kind, waitReason: r.wait_reason ?? "" });
const KEY = ["client-setup"] as const;

export const useClientSetup = (clientId: string) => useQuery({ queryKey: [...KEY, clientId], queryFn: async () => (must(await supabase.from("client_setup").select(COLS).eq("client_id", clientId).order("phase_position").order("position")) as Row[]).map(toStep) });

/** Andamento de todas as implantações (Central do dia). */
export type SetupSummary = { clientId: string; client: string; total: number; finished: number; blocked: number; next: string | null; nextId: string | null; nextHint: string; nextNote: string; nextNoteAt: string | null; chase: { enabled: boolean; requested: boolean; requestedAt: string | null; count: number; last: string | null; due: boolean; msg: string; kind: "cliente" | "equipe"; reason: string }; follow: ReturnType<typeof followInfo> & { msg: string } };
const SUMMARY_COLS = "id, client_id, title, hint, status, phase_position, position, done_at, created_at, note, note_at, chase_days, chase_msg, chase_log, follow_days, follow_started_at, follow_log, wait_kind, wait_reason, clients(name)";
type SummaryRow = { id: string; client_id: string; title: string; hint: string | null; status: SetupStatus; phase_position: number; position: number; done_at: string | null; created_at: string; note: string; note_at: string | null; chase_days: number | null; chase_msg: string; chase_log: unknown; follow_days: number | null; follow_started_at: string | null; follow_log: unknown; wait_kind: "cliente" | "equipe" | null; wait_reason: string | null; clients: { name: string } | { name: string }[] | null };
export const useSetupSummaries = () => useQuery({
  queryKey: [...KEY, "summaries"],
  queryFn: async (): Promise<SetupSummary[]> => {
    // o servidor devolve no máximo 1000 linhas por pedido: busca em páginas para não perder implantações
    const rows: SummaryRow[] = [];
    for (let from = 0; ; from += 1000) {
      const page = must(await supabase.from("client_setup").select(SUMMARY_COLS).order("id").range(from, from + 999)) as unknown as SummaryRow[];
      rows.push(...page);
      if (page.length < 1000) break;
    }
    const by = new Map<string, typeof rows>();
    for (const r of rows) (by.get(r.client_id) ?? by.set(r.client_id, []).get(r.client_id)!).push(r);
    const now = Date.now();
    return [...by.entries()].map(([clientId, list]) => {
      const sorted = [...list].sort((a, b) => a.phase_position - b.phase_position || a.position - b.position), open = sorted.filter((r) => r.status !== "done" && r.status !== "na");
      const c = sorted[0]?.clients, name = Array.isArray(c) ? c[0]?.name : c?.name;
      const cur = open.find((r) => r.status === "doing") ?? open.find((r) => r.status !== "blocked") ?? open[0];
      const log = Array.isArray(cur?.chase_log) ? (cur!.chase_log as unknown[]).filter((x): x is string => typeof x === "string") : [];
      const info = cur ? chaseInfo({ chaseDays: cur.chase_days, chaseLog: log }, stepSince(sorted.map((r) => ({ id: r.id, doneAt: r.done_at, createdAt: r.created_at })), cur.id), now) : { enabled: false, requested: false, requestedAt: null, count: 0, last: null, due: false };
      return { clientId, client: name ?? "Cliente", total: list.length, finished: list.length - open.length, blocked: list.filter((r) => r.status === "blocked").length, next: cur?.title ?? null, nextId: cur?.id ?? null, nextHint: cur?.hint ?? "", nextNote: cur?.note ?? "", nextNoteAt: cur?.note_at ?? null, chase: { enabled: info.enabled, requested: info.requested, requestedAt: info.requestedAt, count: info.count, last: info.last, due: info.due, msg: cur?.chase_msg ?? "", kind: cur?.wait_kind ?? "cliente", reason: cur?.wait_reason ?? "" }, follow: { ...followInfo({ followDays: cur?.follow_days ?? null, followStartedAt: cur?.follow_started_at ?? null, followLog: strs(cur?.follow_log) }, now), msg: followMsg(cur?.hint ?? "", followInfo({ followDays: cur?.follow_days ?? null, followStartedAt: cur?.follow_started_at ?? null, followLog: strs(cur?.follow_log) }, now).day) } };
    });
  },
});

/** Mensagem pronta de um dia do acompanhamento: o bloco ``` do "Como fazer" cujo título começa com "Dia N". */
export function followMsg(hint: string, day: number): string {
  if (day < 1) return "";
  const re = /```[^\n]*\n([\s\S]*?)```/g; let m: RegExpExecArray | null;
  while ((m = re.exec(hint))) { const head = hint.slice(Math.max(0, m.index - 80), m.index).split("\n").filter(Boolean).pop() ?? "", first = (m[0].split("\n")[0] ?? "").replace(/`/g, ""); if (new RegExp(`^\\s*(?:\\w+:\\s*)?dia\\s*${day}\\b`, "i").test(first.trim()) || new RegExp(`dia\\s*${day}\\b`, "i").test(head)) return m[1]!.trim(); }
  return "";
}
/** Começa o acompanhamento por dias: hoje é o Dia 1 e o passo fica "fazendo". */
export async function followStartStep(stepId: string, days: number): Promise<void> {
  must(await supabase.from("client_setup").update({ follow_days: days, follow_started_at: new Date().toISOString(), follow_log: [], status: "doing", done_at: null, updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Conclui o passo (usado ao marcar o último dia). */
export async function followFinishStep(stepId: string): Promise<void> {
  must(await supabase.from("client_setup").update({ status: "done", done_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Marca o dia de hoje como "mensagem enviada" no acompanhamento. */
export async function followMarkToday(stepId: string): Promise<void> {
  const row = must(await supabase.from("client_setup").select("follow_log").eq("id", stepId).single()) as unknown as { follow_log: unknown };
  const key = followDayKey(Date.now()), log = strs(row.follow_log);
  if (log.includes(key)) return;
  must(await supabase.from("client_setup").update({ follow_log: [...log, key], updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Aviso (anotação) de uma etapa da implantação, direto do card. */
export async function setStepNote(stepId: string, note: string): Promise<void> {
  must(await supabase.from("client_setup").update({ note: note.slice(0, 1000), note_at: note.trim() ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** "Solicitei": registra a data do pedido e deixa o passo como Aguardando (status "doing"). `kind` diz de quem se espera (cliente ou equipe) e `reason` é um motivo curto opcional. */
export async function requestStep(stepId: string, kind: "cliente" | "equipe" = "cliente", reason = "", days?: number): Promise<void> {
  must(await supabase.from("client_setup").update({ ...(days && days >= 1 && days <= 30 ? { chase_days: Math.floor(days) } : {}), status: "doing", done_at: null, chase_log: [new Date().toISOString()], wait_kind: kind, wait_reason: reason.trim().slice(0, 140), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Troca o motivo curto da espera em andamento. */
export async function setWaitReason(stepId: string, reason: string): Promise<void> {
  must(await supabase.from("client_setup").update({ wait_reason: reason.trim().slice(0, 140), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** "Recebi": o cliente respondeu, o passo está concluído. */
export async function receiveStep(stepId: string): Promise<void> {
  must(await supabase.from("client_setup").update({ status: "done", done_at: new Date().toISOString(), wait_kind: null, wait_reason: "", updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Desfaz um clique errado: tira uma cobrança do histórico (a data indicada, ou a última). */
export async function removeChase(stepId: string, iso?: string): Promise<void> {
  const r = (must(await supabase.from("client_setup").select("chase_log").eq("id", stepId).limit(1)) as { chase_log: unknown }[])[0];
  const log = (Array.isArray(r?.chase_log) ? (r!.chase_log as unknown[]).filter((x): x is string => typeof x === "string") : []).sort();
  if (log.length < 2) return; // a 1ª data é o "solicitei": para desfazer use undoRequest
  const at = iso && log.indexOf(iso) > 0 ? log.indexOf(iso) : log.length - 1;
  must(await supabase.from("client_setup").update({ chase_log: log.filter((_, i) => i !== at), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Desfaz o "Solicitei": volta o passo para A fazer e apaga o histórico de solicitação e cobranças. */
export async function undoRequest(stepId: string): Promise<void> {
  must(await supabase.from("client_setup").update({ status: "todo", done_at: null, chase_log: [], wait_kind: null, wait_reason: "", updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
/** Registra uma cobrança ("cobrei agora") no passo. */
/** Grava a mensagem pronta de cobrança só deste passo (deste cliente). */
export async function setChaseMsg(stepId: string, msg: string): Promise<void> {
  must(await supabase.from("client_setup").update({ chase_msg: msg.slice(0, 500), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}
export async function addChase(stepId: string): Promise<void> {
  const r = (must(await supabase.from("client_setup").select("chase_log").eq("id", stepId).limit(1)) as { chase_log: unknown }[])[0];
  const log = Array.isArray(r?.chase_log) ? (r!.chase_log as unknown[]).filter((x): x is string => typeof x === "string") : [];
  must(await supabase.from("client_setup").update({ chase_log: [...log, new Date().toISOString()].slice(-60), updated_at: new Date().toISOString() }).eq("id", stepId).select("id"));
}

/** Cria os passos que faltam do modelo (idempotente). Usado pelo botão "Criar roteiro" e pelo playbook. */
/** Modelo do cliente: o roteiro alternativo escolhido (ou já gravado no cliente) ou o padrão do projeto. */
async function templateFor(clientId: string, projectId: string, playbookId?: string | null): Promise<SetupPhaseDef[]> {
  let pb = playbookId;
  if (pb === undefined) pb = ((must(await supabase.from("clients").select("setup_playbook_id").eq("id", clientId).limit(1)) as { setup_playbook_id: string | null }[])[0]?.setup_playbook_id) ?? null;
  if (pb) { const { loadSetupPlaybook } = await import("./setup-playbooks"); const t = await loadSetupPlaybook(pb).catch(() => null); if (t?.length) return t; }
  return (await loadSetupTemplate(projectId).catch(() => null)) ?? factoryTemplate(projectId);
}
export async function seedSetup(clientId: string, projectId: string, playbookId?: string | null): Promise<number> {
  const have = (must(await supabase.from("client_setup").select("key").eq("client_id", clientId)) as { key: string }[]).map((r) => r.key);
  // só cria o modelo num cliente sem roteiro: quem já tem (e editou, apagou ou acrescentou passos) não recebe de volta o que apagou
  if (have.length) return 0;
  if (playbookId !== undefined) must(await supabase.from("clients").update({ setup_playbook_id: playbookId }).eq("id", clientId).select("id"));
  // o roteiro escolhido (ou o padrão do projeto, se a usuária configurou) vale no lugar do modelo de fábrica
  const template = await templateFor(clientId, projectId, playbookId);
  const rows = missingRows(template, have).map((r) => ({ ...r, client_id: clientId }));
  if (rows.length) must(await supabase.from("client_setup").insert(rows).select("id"));
  return rows.length;
}

/** Troca o roteiro de UM cliente pelo modelo padrão atual, preservando o andamento dos passos que continuam. */
export async function replaceSetup(clientId: string, projectId: string, playbookId?: string | null): Promise<"criado" | "atualizado"> {
  if (playbookId !== undefined) must(await supabase.from("clients").update({ setup_playbook_id: playbookId }).eq("id", clientId).select("id"));
  const existing = must(await supabase.from("client_setup").select("id, key, status, note").eq("client_id", clientId)) as { id: string; key: string; status: SetupStatus; note: string }[];
  if (!existing.length) { await seedSetup(clientId, projectId); return "criado"; }
  const template = await templateFor(clientId, projectId);
  if (!template.length) return "atualizado"; // projeto sem roteiro próprio: não mexe nos passos que o cliente já tem
  const plan = planReplace(template, existing);
  await Promise.all(plan.update.map(async ({ id, ...v }) => { must(await supabase.from("client_setup").update({ ...v, updated_at: new Date().toISOString() }).eq("id", id).select("id")); }));
  if (plan.insert.length) must(await supabase.from("client_setup").insert(plan.insert.map((r) => ({ ...r, client_id: clientId }))).select("id"));
  if (plan.remove.length) must(await supabase.from("client_setup").delete().in("id", plan.remove).select("id"));
  return "atualizado";
}

/** Puxa do roteiro (playbook) só o que falta neste cliente: passos e etapas novos. Não mexe em nada que já existe. Devolve quantos passos entraram. */
export async function syncMissingSteps(clientId: string, projectId: string): Promise<number> {
  const have = (must(await supabase.from("client_setup").select("key").eq("client_id", clientId)) as { key: string }[]).map((r) => r.key);
  const rows = missingRows(await templateFor(clientId, projectId), have).map((r) => ({ ...r, client_id: clientId }));
  if (rows.length) must(await supabase.from("client_setup").insert(rows).select("id"));
  return rows.length;
}

/** Aplica o roteiro padrão atual em todos os clientes: cria onde não há e atualiza onde há o antigo. */
export async function applyDefaultToAll(clientIds: string[], projectId: string): Promise<{ created: number; updated: number; failed: number }> {
  const out = { created: 0, updated: 0, failed: 0 };
  for (const id of clientIds) {
    try { (await replaceSetup(id, projectId)) === "criado" ? (out.created += 1) : (out.updated += 1); } catch { out.failed += 1; }
  }
  return out;
}

export function useSetupActions(clientId: string, projectId: string) {
  const qc = useQueryClient(), refresh = () => Promise.all([qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ["central"] })]);
  return {
    seed: useMutation({ mutationFn: () => seedSetup(clientId, projectId), onSuccess: refresh }),
    /** Troca o roteiro do cliente por outro (null = padrão do projeto), mantendo o andamento dos passos que continuam. */
    /** Muda a situação de vários passos de uma vez (ex.: marcar como "Não se aplica" os passos de IA). */
    setStatusMany: useMutation({ mutationFn: async (v: { ids: string[]; status: SetupStatus }) => { if (!v.ids.length) return; must(await supabase.from("client_setup").update({ status: v.status, done_at: v.status === "done" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).in("id", v.ids).select("id")); }, onSuccess: refresh }),
    syncMissing: useMutation({ mutationFn: () => syncMissingSteps(clientId, projectId), onSuccess: refresh }),
    switchPlaybook: useMutation({ mutationFn: (playbookId: string | null) => replaceSetup(clientId, projectId, playbookId), onSuccess: () => Promise.all([refresh(), qc.invalidateQueries({ queryKey: ["clients"] })]) }),
    setStatus: useMutation({ mutationFn: async (v: { id: string; status: SetupStatus }) => { must(await supabase.from("client_setup").update({ status: v.status, done_at: v.status === "done" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    chase: useMutation({ mutationFn: (id: string) => addChase(id), onSuccess: refresh }),
    unchase: useMutation({ mutationFn: (v: { id: string; at?: string }) => removeChase(v.id, v.at), onSuccess: refresh }),
    unrequest: useMutation({ mutationFn: (id: string) => undoRequest(id), onSuccess: refresh }),
    request: useMutation({ mutationFn: (id: string) => requestStep(id), onSuccess: refresh }),
    waitReason: useMutation({ mutationFn: (v: { id: string; reason: string }) => setWaitReason(v.id, v.reason), onSuccess: refresh }),
    receive: useMutation({ mutationFn: (id: string) => receiveStep(id), onSuccess: refresh }),
    followStart: useMutation({ mutationFn: (v: { id: string; days: number }) => followStartStep(v.id, v.days), onSuccess: refresh }),
    followMark: useMutation({ mutationFn: (id: string) => followMarkToday(id), onSuccess: refresh }),
    followReset: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("client_setup").update({ follow_started_at: null, follow_log: [], updated_at: new Date().toISOString() }).eq("id", id).select("id")); }, onSuccess: refresh }),
    setFollowDays: useMutation({ mutationFn: async (v: { id: string; days: number | null }) => { must(await supabase.from("client_setup").update({ follow_days: v.days, ...(v.days ? {} : { follow_started_at: null, follow_log: [] }), updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    setChase: useMutation({ mutationFn: async (v: { id: string; days: number | null; msg: string }) => { must(await supabase.from("client_setup").update({ chase_days: v.days, chase_msg: v.msg.slice(0, 500), updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    setNote: useMutation({ mutationFn: async (v: { id: string; note: string }) => { must(await supabase.from("client_setup").update({ note: v.note.slice(0, 2000), note_at: v.note.trim() ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    addStep: useMutation({ mutationFn: async (v: { phase: string; phaseIndex: number; title: string; position: number }) => { must(await supabase.from("client_setup").insert({ client_id: clientId, key: `custom-${Date.now().toString(36)}`, phase: v.phase, phase_position: v.phaseIndex, position: v.position, title: v.title.trim().slice(0, 200) }).select("id")); }, onSuccess: refresh }),
    rename: useMutation({ mutationFn: async (v: { id: string; title: string }) => { must(await supabase.from("client_setup").update({ title: v.title.trim().slice(0, 200), updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    setHint: useMutation({ mutationFn: async (v: { id: string; hint: string }) => { must(await supabase.from("client_setup").update({ hint: v.hint.slice(0, 4000), updated_at: new Date().toISOString() }).eq("id", v.id).select("id")); }, onSuccess: refresh }),
    move: useMutation({ mutationFn: async (v: { a: { id: string; position: number }; b: { id: string; position: number } }) => { must(await supabase.from("client_setup").update({ position: v.b.position }).eq("id", v.a.id).select("id")); must(await supabase.from("client_setup").update({ position: v.a.position }).eq("id", v.b.id).select("id")); }, onSuccess: refresh }),
    renamePhase: useMutation({ mutationFn: async (v: { from: string; to: string }) => { must(await supabase.from("client_setup").update({ phase: v.to.trim().slice(0, 80) }).eq("client_id", clientId).eq("phase", v.from).select("id")); }, onSuccess: refresh }),
    /** Tira a implantação inteira do cliente (apaga os passos). O cliente e as tarefas continuam. */
    clear: useMutation({ mutationFn: async () => { must(await supabase.from("client_setup").delete().eq("client_id", clientId).select("id")); must(await supabase.from("clients").update({ setup_playbook_id: null }).eq("id", clientId).select("id")); }, onSuccess: refresh }),
    removePhase: useMutation({ mutationFn: async (phase: string) => { must(await supabase.from("client_setup").delete().eq("client_id", clientId).eq("phase", phase).select("id")); }, onSuccess: refresh }),
    addPhase: useMutation({ mutationFn: async (v: { name: string; phaseIndex: number }) => { must(await supabase.from("client_setup").insert({ client_id: clientId, key: `custom-${Date.now().toString(36)}`, phase: v.name.trim().slice(0, 80), phase_position: v.phaseIndex, position: 0, title: "Primeiro passo", hint: "Descreva aqui como fazer este passo." }).select("id")); }, onSuccess: refresh }),
    remove: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("client_setup").delete().eq("id", id).select("id")); }, onSuccess: refresh }),
  };
}
