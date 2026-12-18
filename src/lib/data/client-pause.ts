/** "Pausar até o retorno": o cliente sai de Suporte e de Todos e fica guardado na visão Pausados, com as tarefas intactas. */
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { must, supabase } from "./db";

export type Pause = { at: string; until: string | null };

export const useClientPauses = () => useQuery({
  queryKey: ["client-pauses"],
  queryFn: async () => new Map((must(await supabase.from("clients").select("id, paused_at, paused_until").not("paused_at", "is", null)) as { id: string; paused_at: string; paused_until: string | null }[]).map((r) => [r.id, { at: r.paused_at, until: r.paused_until }] as const)),
});

/** Uma pausa com data volta sozinha quando a data chega; sem data, só volta quando eu retomar. */
export const pauseActive = (p: Pause | undefined, todayIso: string): boolean => !!p && (!p.until || p.until > todayIso);

export async function pauseClient(clientId: string, until: string | null): Promise<void> {
  must(await supabase.from("clients").update({ paused_at: new Date().toISOString(), paused_until: until }).eq("id", clientId).select("id"));
}
export async function resumeClient(clientId: string): Promise<void> {
  must(await supabase.from("clients").update({ paused_at: null, paused_until: null }).eq("id", clientId).select("id"));
}
export const useRefreshPauses = () => { const qc = useQueryClient(); return () => qc.invalidateQueries({ queryKey: ["client-pauses"] }); };
