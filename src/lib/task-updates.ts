/** Tipos de atualização da linha do tempo de uma tarefa e o que cada um faz com a situação ("de quem é a vez"). */
import type { Stage } from "@/lib/task-stage";

export type UpdateKind = "enviei_equipe" | "equipe_respondeu" | "enviei_cliente" | "cliente_respondeu" | "reuniao" | "obs";
export type TaskUpdate = { id: string; task_id: string; kind: UpdateKind; text: string; created_at: string };

export const UPDATE_KINDS: { key: UpdateKind; label: string; short: string; tone: string; stage: Stage | null }[] = [
  { key: "enviei_equipe", label: "Enviei à equipe", short: "Enviei", tone: "violet", stage: "equipe" },
  { key: "equipe_respondeu", label: "Equipe respondeu", short: "Equipe", tone: "cyan", stage: "retornar" },
  { key: "enviei_cliente", label: "Enviei ao cliente", short: "Ao cliente", tone: "amber", stage: "cliente" },
  { key: "cliente_respondeu", label: "Cliente respondeu", short: "Cliente", tone: "emerald", stage: "verificar" },
  { key: "reuniao", label: "Reunião", short: "Reunião", tone: "pink", stage: null },
  { key: "obs", label: "Observação", short: "Nota", tone: "muted", stage: null },
];
export const KIND_BY_KEY = Object.fromEntries(UPDATE_KINDS.map((k) => [k.key, k])) as Record<UpdateKind, (typeof UPDATE_KINDS)[number]>;
export const isKind = (v: string): v is UpdateKind => v in KIND_BY_KEY;

/** Agrupa por tarefa, do mais novo para o mais antigo. */
export function groupUpdates(list: TaskUpdate[]): Map<string, TaskUpdate[]> {
  const m = new Map<string, TaskUpdate[]>();
  for (const u of [...list].sort((a, b) => b.created_at.localeCompare(a.created_at))) (m.get(u.task_id) ?? m.set(u.task_id, []).get(u.task_id)!).push(u);
  return m;
}
