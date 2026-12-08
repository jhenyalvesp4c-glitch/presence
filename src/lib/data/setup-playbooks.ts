/** Roteiros de implantação alternativos do projeto (setup_playbooks): ao criar um cliente escolhe-se qual usar. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sanitizeTemplate, type SetupPhaseDef } from "../setup";
import { must, supabase } from "./db";

export type SetupPlaybook = { id: string; name: string; description: string; phases: SetupPhaseDef[] };
type Row = { id: string; name: string; description: string; phases: unknown };
const KEY = ["setup-playbooks"] as const;
const fromRow = (r: Row): SetupPlaybook => ({ id: r.id, name: r.name, description: r.description ?? "", phases: sanitizeTemplate(r.phases) ?? [] });

export async function loadSetupPlaybooks(projectId: string): Promise<SetupPlaybook[]> {
  return (must(await supabase.from("setup_playbooks").select("id,name,description,phases").eq("project_id", projectId).order("created_at")) as Row[]).map(fromRow);
}
export async function loadSetupPlaybook(id: string): Promise<SetupPhaseDef[] | null> {
  const r = must(await supabase.from("setup_playbooks").select("phases").eq("id", id).limit(1)) as { phases: unknown }[];
  return r[0] ? sanitizeTemplate(r[0].phases) : null;
}
export const useSetupPlaybooks = (projectId: string) => useQuery({ queryKey: [...KEY, projectId], queryFn: () => loadSetupPlaybooks(projectId) });

export function useSetupPlaybookActions(projectId: string) {
  const qc = useQueryClient(), refresh = () => qc.invalidateQueries({ queryKey: KEY });
  return {
    /** Cria (sem id) ou atualiza um roteiro alternativo. Não mexe em clientes que já usam o roteiro. */
    save: useMutation({ mutationFn: async (v: { id?: string; name: string; phases: SetupPhaseDef[] }) => {
      const clean = sanitizeTemplate(v.phases); if (!clean) throw new Error("O roteiro precisa de ao menos uma fase com um passo.");
      const name = v.name.trim().slice(0, 80); if (!name) throw new Error("Dê um nome ao roteiro.");
      if (v.id) must(await supabase.from("setup_playbooks").update({ name, phases: clean, updated_at: new Date().toISOString() }).eq("id", v.id).select("id"));
      else must(await supabase.from("setup_playbooks").insert({ project_id: projectId, name, phases: clean }).select("id"));
    }, onSuccess: refresh }),
    remove: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("clients").update({ setup_playbook_id: null }).eq("setup_playbook_id", id).select("id")); must(await supabase.from("setup_playbooks").delete().eq("id", id).select("id")); }, onSuccess: refresh }),
  };
}
