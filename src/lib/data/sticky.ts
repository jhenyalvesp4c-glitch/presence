/** Post-it do projeto na nuvem (sticky_notes): uma lista por projeto, salva a cada mudança. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sanitizeItems, type StickyItem } from "../sticky";
import { must, supabase } from "./db";

const key = (projectId: string) => ["sticky", projectId];

export const useSticky = (projectId: string) => useQuery({
  queryKey: key(projectId),
  queryFn: async () => sanitizeItems((must(await supabase.from("sticky_notes").select("items").eq("project_id", projectId).limit(1)) as { items: unknown }[])[0]?.items),
});

export function useSaveSticky(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: StickyItem[]) => { must(await supabase.from("sticky_notes").upsert({ project_id: projectId, items, updated_at: new Date().toISOString() }, { onConflict: "user_id,project_id" }).select("id")); },
    onMutate: (items) => { qc.setQueryData(key(projectId), items); },
    onError: () => { void qc.invalidateQueries({ queryKey: key(projectId) }); },
  });
}
