/** Linha do tempo de atualizações de cada tarefa (task_updates). Só as linhas do dono. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { groupUpdates, isKind, type TaskUpdate, type UpdateKind } from "../task-updates";
import { must, supabase } from "./db";

const KEY = ["task-updates"] as const;

export const useTaskUpdates = () => useQuery({
  queryKey: KEY,
  queryFn: async () => {
    const rows = must(await supabase.from("task_updates").select("id, task_id, kind, text, created_at").order("created_at", { ascending: false }).range(0, 999)) as { id: string; task_id: string; kind: string; text: string; created_at: string }[];
    return groupUpdates(rows.flatMap((r): TaskUpdate[] => (isKind(r.kind) ? [{ ...r, kind: r.kind }] : [])));
  },
});

export function useTaskUpdateActions() {
  const qc = useQueryClient(), refresh = () => qc.invalidateQueries({ queryKey: KEY });
  return {
    add: useMutation({ mutationFn: async (v: { taskId: string; kind: UpdateKind; text: string }) => { must(await supabase.from("task_updates").insert({ task_id: v.taskId, kind: v.kind, text: v.text.trim().slice(0, 2000) }).select("id")); }, onSuccess: refresh }),
    remove: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("task_updates").delete().eq("id", id).select("id")); }, onSuccess: refresh }),
  };
}
