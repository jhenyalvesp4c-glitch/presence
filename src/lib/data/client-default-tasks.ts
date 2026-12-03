/** Tarefas padrão dos clientes: ler/gravar o modelo e criar as tarefas de um cliente (novo ou já existente). */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cleanTemplate, missingTitles, SEED_DEFAULT_TASKS } from "../default-tasks";
import { defaultProjectId } from "../dossiers";
import { must, supabase } from "./db";
import { createTaskRow, ensureClientCategory, nextClientOrder } from "./tasks";

type Row = { id: string; kind: "task" | "off"; title: string; position: number };
export type DefaultTemplate = { titles: string[]; auto: boolean; saved: boolean };

/** Filtro do projeto: o padrão também enxerga as linhas antigas (sem projeto). */
const inProject = (q: any, projectId: string) => (projectId === defaultProjectId() ? q.or(`project_id.is.null,project_id.eq.${projectId}`) : q.eq("project_id", projectId));

export async function loadTemplate(projectId: string = defaultProjectId()): Promise<DefaultTemplate> {
  const rows = must(await inProject(supabase.from("client_default_tasks").select("id, kind, title, position").order("position"), projectId)) as Row[];
  const tasks = rows.filter((r) => r.kind === "task").map((r) => r.title).filter(Boolean), off = rows.some((r) => r.kind === "off");
  // sem nada salvo: o projeto padrão usa o modelo que já vem com o Orion; os outros começam sem tarefas (cada projeto monta o seu)
  return { titles: tasks.length || off ? tasks : projectId === defaultProjectId() ? SEED_DEFAULT_TASKS : [], auto: !off, saved: rows.length > 0 };
}
export const useDefaultTemplate = (projectId: string = defaultProjectId()) => useQuery({ queryKey: ["client-default-tasks", projectId], queryFn: () => loadTemplate(projectId) });

/** Grava o modelo (lista de títulos + criar automático ligado/desligado). */
export async function saveTemplate(titles: string[], auto: boolean, projectId: string = defaultProjectId()): Promise<void> {
  const clean = cleanTemplate(titles);
  must(await inProject(supabase.from("client_default_tasks").delete().not("id", "is", null), projectId).select("id"));
  const project_id = projectId === defaultProjectId() ? null : projectId;
  const rows = [...clean.map((title, position) => ({ kind: "task", title, position, project_id })), ...(auto ? [] : [{ kind: "off", title: "", position: 0, project_id }])];
  if (rows.length) must(await supabase.from("client_default_tasks").insert(rows).select("id"));
}

/** Cria as tarefas do modelo para o cliente, uma depois da outra (a ordem de criação é a ordem das etapas). Não repete as que ele já tem. */
export async function createDefaultTasks(clientId: string, opts: { force?: boolean } = {}): Promise<number> {
  // o modelo é o do projeto do cliente
  const proj = (must(await supabase.from("clients").select("project_id").eq("id", clientId).limit(1)) as { project_id: string }[])[0]?.project_id;
  const tpl = await loadTemplate(proj);
  if (!tpl.titles.length || (!tpl.auto && !opts.force)) return 0;
  const have = must(await supabase.from("tasks").select("title").eq("client_id", clientId)) as { title: string }[];
  const todo = missingTitles(tpl.titles, have.map((h) => h.title));
  if (!todo.length) return 0;
  const category_id = await ensureClientCategory().catch(() => null);
  const base = await nextClientOrder(clientId).catch(() => null);
  let i = 0;
  for (const title of todo) await createTaskRow({ title, category_id, due_date: null, due_time: null }, { client_id: clientId, ...(base !== null ? { client_order: base + i++ } : {}) });
  return todo.length;
}

/** Clientes que ainda não têm nenhuma tarefa. */
export async function clientsWithoutTasks(ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const rows = must(await supabase.from("tasks").select("client_id").in("client_id", ids)) as { client_id: string }[];
  const have = new Set(rows.map((r) => r.client_id));
  return ids.filter((id) => !have.has(id));
}

export function useSaveDefaultTemplate(projectId: string = defaultProjectId()) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (v: { titles: string[]; auto: boolean }) => saveTemplate(v.titles, v.auto, projectId), onSuccess: () => qc.invalidateQueries({ queryKey: ["client-default-tasks"] }) });
}

/** Apaga uma tarefa (usado ao deixar um cliente igual ao padrão). */
export async function deleteTaskById(id: string): Promise<void> { must(await supabase.from("tasks").delete().eq("id", id).select("id")); }
