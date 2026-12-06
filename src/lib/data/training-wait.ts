/** "Aguardando confirmação" do treinamento: quando a pessoa perguntou ao cliente os melhores horários e espera a resposta. */
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { must, supabase } from "./db";

export const useTrainingWaits = () => useQuery({
  queryKey: ["training-waits"],
  queryFn: async () => new Map((must(await supabase.from("clients").select("id, training_wait_at").not("training_wait_at", "is", null)) as { id: string; training_wait_at: string }[]).map((r) => [r.id, r.training_wait_at] as const)),
});

export async function setTrainingWait(clientId: string, at: string | null): Promise<void> {
  must(await supabase.from("clients").update({ training_wait_at: at }).eq("id", clientId).select("id"));
}

export const useRefreshTrainingWaits = () => { const qc = useQueryClient(); return () => qc.invalidateQueries({ queryKey: ["training-waits"] }); };
