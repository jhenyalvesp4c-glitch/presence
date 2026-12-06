/** Projetos e clientes de todos os projetos (só nome, cor e a que projeto pertencem), para reunir as tarefas numa lista só. */
import { useQuery } from "@tanstack/react-query";

import type { ClientInfo, ProjectInfo } from "../all-tasks";
import type { Color } from "../types";
import { must, supabase } from "./db";

const OK: Color[] = ["cyan", "violet", "emerald", "amber", "rose"];

export const useTaskScopes = () => useQuery({
  queryKey: ["task-scopes"],
  queryFn: async (): Promise<{ projects: ProjectInfo[]; clients: ClientInfo[] }> => {
    const [p, c] = await Promise.all([
      supabase.from("projects").select("id, name, color").order("position"),
      supabase.from("clients").select("id, name, project_id").order("name"),
    ]);
    const projects = (must(p) as { id: string; name: string; color: string | null }[]).map((x): ProjectInfo => ({ id: x.id, name: x.name, color: (OK as string[]).includes(x.color ?? "") ? (x.color as Color) : "cyan" }));
    return { projects, clients: must(c) as ClientInfo[] };
  },
});
