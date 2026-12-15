import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deadlineIso, type Demand } from "../demands";
import type { Category, Color, Priority, Task } from "../types";
import { must, supabase } from "./db";
import { parseWaitingLog, type WaitingLog } from "../waiting";

const TASK_COLS = "id, title, description, description_at, category_id, priority, due_date, due_time, done, done_at, position, created_at, end_time, place, color, project_id, dossier_id, remind_before, client_id, attachments, client_order, person_id, sub_mode, subtasks, done_by, waiting_since, waiting_days, waiting_note, waiting_kind, waiting_log, stage";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () =>
      must(await supabase.from("task_categories").select("id, slug, name, icon, color, position").order("position")) as Category[],
  });
}

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: async () =>
      must(
        await supabase
          .from("tasks")
          .select(TASK_COLS)
          .order("position")
          .order("created_at"),
      ) as Task[],
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => Promise.all(["tasks", "schedule", "pending-count", "trainings"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
}

export type NewTask = {
  title: string;
  description?: string | null;
  category_id?: string | null;
  priority?: Priority;
  due_date?: string | null;
  due_time?: string | null;
  end_time?: string | null;
  remind_before?: number[] | null;
  client_id?: string | null;
  attachments?: { path: string; name: string; mime: string; size: number }[];
  client_order?: number | null;
  person_id?: string | null;
  sub_mode?: "par" | "seq" | null;
  subtasks?: { id: string; title: string; done: boolean }[];
  waiting_since?: string | null;
  waiting_days?: number | null;
  waiting_note?: string | null;
  waiting_kind?: "cliente" | "equipe" | null;
  waiting_log?: unknown;
  stage?: "verificar" | "enviar" | "retornar" | null;
};

/** Cria a tarefa no topo da lista manual (usado pela tela e pelo MCP). `extra` leva os campos novos (origem, vínculos). */
export async function createTaskRow(t: NewTask, extra: Record<string, unknown> = {}): Promise<Task> {
  const { data: first } = await supabase.from("tasks").select("position").order("position").limit(1).maybeSingle();
  const position = (first?.position ?? 1) - 1;
  return must(
    await supabase
      .from("tasks")
      .insert({ ...t, ...extra, title: t.title.trim().slice(0, 200), position })
      .select(TASK_COLS)
      .single(),
  ) as Task;
}

export function useCreateTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (t: NewTask) => createTaskRow(t),
    onSuccess: invalidate,
  });
}

/** Grava as subtarefas de uma frente (e se ela está concluída). */
export function useSetSubtasks() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, subtasks, done }: { id: string; subtasks: { id: string; title: string; done: boolean }[]; done: boolean }) => {
      must(await supabase.from("tasks").update({ subtasks, done, done_at: done ? new Date().toISOString() : null }).eq("id", id).select("id"));
    },
    onSuccess: invalidate,
  });
}

/** Troca entre "ao mesmo tempo" e "em ordem". */
export function useSetSubMode() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, mode }: { id: string; mode: "par" | "seq" }) => { must(await supabase.from("tasks").update({ sub_mode: mode }).eq("id", id).select("id")); },
    onSuccess: invalidate,
  });
}

export function useToggleTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, done, by }: { id: string; done: boolean; by?: string | null }) => {
      must(await supabase.from("tasks").update({ done, done_at: done ? new Date().toISOString() : null, done_by: done ? (by?.trim().slice(0, 80) || null) : null }).eq("id", id).select("id"));
      // Mantém a agenda do dia em sincronia com a tarefa.
      must(await supabase.from("schedule_items").update({ done }).eq("task_id", id).select("id"));
    },
    onSuccess: invalidate,
  });
}

export function useDeleteTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      must(await supabase.from("tasks").delete().eq("id", id).select("id"));
    },
    onSuccess: invalidate,
  });
}

/** Persiste a ordem manual (arrastar e soltar) gravando `position` de cada tarefa. */
export function useReorderTasks() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (orderedIds: string[]) => {
      await Promise.all(
        orderedIds.map(async (id, position) => must(await supabase.from("tasks").update({ position }).eq("id", id).select("id"))),
      );
    },
    onSuccess: invalidate,
  });
}

export function useUpdateTaskPriority() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, priority }: { id: string; priority: Priority }) => {
      must(await supabase.from("tasks").update({ priority }).eq("id", id).select("id"));
    },
    onSuccess: invalidate,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, color, icon }: { name: string; color: Color; icon: string }) => {
      const clean = name.trim().slice(0, 60);
      const base = clean.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "cat";
      const slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
      const { data: last } = await supabase.from("task_categories").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
      return must(
        await supabase
          .from("task_categories")
          .insert({ name: clean, color, icon, slug, position: (last?.position ?? 0) + 1 })
          .select("id, slug, name, icon, color, position")
          .single(),
      ) as Category;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useUpdateTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Pick<Task, "title" | "description" | "category_id" | "priority" | "due_date" | "due_time" | "end_time" | "remind_before" | "client_id" | "attachments" | "person_id">> }) => {
      const clean = { ...patch, ...(patch.title !== undefined ? { title: patch.title.trim().slice(0, 200) } : {}) };
      must(await supabase.from("tasks").update(clean).eq("id", id).select("id"));
    },
    onSuccess: invalidate,
  });
}


/** Tarefas que já nasceram de demandas deste projeto (código da demanda → id da tarefa). */
export function useDemandTasks(projectId: string | null) {
  return useQuery({
    queryKey: ["demand-tasks", projectId],
    enabled: !!projectId,
    queryFn: async () => new Map((must(await supabase.from("tasks").select("id, demand_code").eq("project_id", projectId!).not("demand_code", "is", null)) as { id: string; demand_code: string }[]).map((r) => [r.demand_code, r.id])),
  });
}

/** Texto e dados da tarefa que representa uma demanda. */
export function taskFromDemand(d: Demand, now: Date = new Date()): NewTask {
  const check = d.checklist?.length ? `\n\nChecklist da demanda:\n${d.checklist.map((c) => `${c.done ? "[x]" : "[ ]"} ${c.text}`).join("\n")}` : "";
  return {
    title: `${d.id.replace(/^#/, "")} · ${d.title}`.slice(0, 200),
    description: `${d.polo ? `Dossiê: ${d.polo}\n` : ""}${d.desc.trim()}${check}`.trim().slice(0, 2000) || null,
    priority: d.priority, due_date: deadlineIso(d.deadline, now),
  };
}

/** A categoria "Demandas" das Tarefas (cria na primeira vez; se já existir uma com esse nome, usa ela). */
export async function ensureDemandCategory(): Promise<string> {
  const all = must(await supabase.from("task_categories").select("id, slug, name, position")) as { id: string; slug: string; name: string; position: number }[];
  const hit = all.find((c) => c.slug === "demandas" || c.name.trim().toLowerCase() === "demandas");
  if (hit) return hit.id;
  const last = all.reduce((m, c) => Math.max(m, c.position), 0);
  return (must(await supabase.from("task_categories").insert({ name: "Demandas", color: "violet", icon: "layers", slug: "demandas", position: last + 1 }).select("id").single()) as { id: string }).id;
}

/** A categoria "Trabalho / Projetos" (trabalho geral, que não é de um polo). Se não existir, cria. */
export async function ensureWorkCategory(): Promise<string> {
  const all = must(await supabase.from("task_categories").select("id, slug, name, position")) as { id: string; slug: string; name: string; position: number }[];
  const hit = all.find((c) => c.slug === "trab") ?? all.find((c) => /^trabalho/i.test(c.name.trim()));
  if (hit) return hit.id;
  const last = all.reduce((m, c) => Math.max(m, c.position), 0);
  return (must(await supabase.from("task_categories").insert({ name: "Trabalho / Projetos", color: "cyan", icon: "laptop", slug: "trab", position: last + 1 }).select("id").single()) as { id: string }).id;
}

/** Próxima posição de uma tarefa nova na ficha do cliente: depois da última (nulo enquanto ninguém reorganizou, aí vale a ordem de criação). */
export async function nextClientOrder(clientId: string): Promise<number | null> {
  const rows = must(await supabase.from("tasks").select("client_order").eq("client_id", clientId).not("client_order", "is", null).order("client_order", { ascending: false }).limit(1)) as { client_order: number }[];
  return rows[0] ? rows[0].client_order + 1 : null;
}
/** Grava a ordem das tarefas de um cliente (a primeira da lista é a 0). */
export async function saveClientOrder(ids: string[]): Promise<void> {
  await Promise.all(ids.map(async (id, i) => must(await supabase.from("tasks").update({ client_order: i }).eq("id", id).select("id"))));
}

/** A categoria "Clientes" das Tarefas: tudo o que se faz para os clientes/polos (cria na primeira vez; se já existir uma com esse nome, usa ela). */
export async function ensureClientCategory(): Promise<string> {
  const all = must(await supabase.from("task_categories").select("id, slug, name, position")) as { id: string; slug: string; name: string; position: number }[];
  const hit = all.find((c) => c.slug === "clientes" || c.name.trim().toLowerCase() === "clientes");
  if (hit) return hit.id;
  const last = all.reduce((m, c) => Math.max(m, c.position), 0);
  return (must(await supabase.from("task_categories").insert({ name: "Clientes", color: "cyan", icon: "laptop", slug: "clientes", position: last + 1 }).select("id").single()) as { id: string }).id;
}

/** Coloca a demanda na lista de Tarefas (uma vez só: se já existe, devolve a existente). */
export async function addDemandAsTask(projectId: string, d: Demand): Promise<{ id: string; created: boolean }> {
  const have = must(await supabase.from("tasks").select("id").eq("project_id", projectId).eq("demand_code", d.id).limit(1)) as { id: string }[];
  if (have[0]) return { id: have[0].id, created: false };
  const category_id = await ensureDemandCategory();
  const t = await createTaskRow({ ...taskFromDemand(d), category_id }, { project_id: projectId, demand_code: d.id, source: "manual" });
  return { id: t.id, created: true };
}

/** "Aguardando o cliente": respondi e espero o ok (ou mais dúvidas) dele. Cada passo entra no histórico da tarefa. */
export function useWaitingActions() {
  const invalidate = useInvalidate();
  const now = () => new Date().toISOString();
  const read = async (id: string) => must(await supabase.from("tasks").select("description, waiting_log, waiting_kind").eq("id", id).single()) as unknown as { description: string | null; waiting_log: unknown; waiting_kind: string | null };
  const log = (cur: unknown, kind: WaitingLog["kind"], text: string): WaitingLog[] => [...parseWaitingLog(cur), { at: now(), kind, text: text.trim().slice(0, 500) }].slice(-50);
  const upd = async (id: string, patch: Record<string, unknown>) => { must(await supabase.from("tasks").update({ ...patch, updated_at: now() }).eq("id", id).select("id")); };
  return {
    /** "Respondi, aguardando": marca a espera, com o que foi respondido e (opcional) em quantos dias lembrar. */
    start: useMutation({ mutationFn: async (v: { id: string; note: string; days: number | null; kind?: "cliente" | "equipe" }) => { const r = await read(v.id); await upd(v.id, { waiting_since: now(), waiting_days: v.days, waiting_kind: v.kind ?? "cliente", waiting_note: v.note.trim().slice(0, 500), waiting_log: log(r.waiting_log, "resposta", v.note) }); }, onSuccess: invalidate }),
    /** "Cobrei": registra que você cobrou agora; o prazo da próxima cobrança conta daqui. */
    chase: useMutation({ mutationFn: async (id: string) => { const r = await read(id); await upd(id, { waiting_log: log(r.waiting_log, "cobrou", "") }); }, onSuccess: invalidate }),
    /** "Cliente deu ok": encerra a espera e conclui a tarefa. */
    ok: useMutation({ mutationFn: async (id: string) => {
      const r = await read(id);
      // a equipe respondeu: a vez passa para mim (retornar ao cliente), a tarefa continua aberta
      if (r.waiting_kind === "equipe") { await upd(id, { waiting_since: null, waiting_days: null, waiting_kind: null, waiting_log: log(r.waiting_log, "ok", ""), stage: "retornar" }); return; }
      await upd(id, { waiting_since: null, waiting_days: null, waiting_kind: null, waiting_log: log(r.waiting_log, "ok", ""), stage: null, done: true, done_at: now() }); must(await supabase.from("schedule_items").update({ done: true }).eq("task_id", id).select("id"));
    }, onSuccess: invalidate }),
    /** "Cliente tem dúvida": encerra a espera, deixa a tarefa aberta e guarda a dúvida no aviso. */
    doubt: useMutation({ mutationFn: async (v: { id: string; text: string }) => {
      const r = await read(v.id), d = new Date(), stamp = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`, txt = v.text.trim();
      const description = txt ? `${r.description ? `${r.description}\n\n` : ""}Dúvida do cliente (${stamp}): ${txt}`.slice(0, 4000) : r.description;
      await upd(v.id, { waiting_since: null, waiting_days: null, waiting_kind: null, waiting_log: log(r.waiting_log, "duvida", txt), ...(txt ? { description, description_at: now() } : {}) });
    }, onSuccess: invalidate }),
    /** Tira a tarefa da espera sem concluir. */
    cancel: useMutation({ mutationFn: async (id: string) => { const r = await read(id); await upd(id, { waiting_since: null, waiting_days: null, waiting_kind: null, waiting_log: log(r.waiting_log, "cancelou", "") }); }, onSuccess: invalidate }),
  };
}

/** Muda de quem é a vez na tarefa. "Aguardando equipe/cliente" liga a espera (com cobrança); as outras desligam a espera. */
export function useStageActions() {
  const invalidate = useInvalidate();
  const now = () => new Date().toISOString();
  return useMutation({
    mutationFn: async (v: { id: string; to: "verificar" | "enviar" | "equipe" | "cliente" | "retornar" | null }) => {
      const cur = must(await supabase.from("tasks").select("waiting_log").eq("id", v.id).single()) as unknown as { waiting_log: unknown };
      const off = { waiting_since: null, waiting_days: null, waiting_kind: null };
      const wait = (kind: "equipe" | "cliente", text: string) => ({ stage: null, waiting_since: now(), waiting_days: null, waiting_kind: kind, waiting_note: text, waiting_log: [...parseWaitingLog(cur.waiting_log), { at: now(), kind: "resposta" as const, text }].slice(-50) });
      const patch = v.to === "equipe" ? wait("equipe", "Enviei à equipe Aloha") : v.to === "cliente" ? wait("cliente", "Aguardando o cliente") : { ...off, stage: v.to };
      must(await supabase.from("tasks").update({ ...patch, updated_at: now() }).eq("id", v.id).select("id"));
    },
    onSuccess: invalidate,
  });
}
