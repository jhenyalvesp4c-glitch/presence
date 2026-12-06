/** Post-its do projeto na nuvem (sticky_notes): várias notas por projeto, cada uma com cor, título e lista; salva a cada mudança. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { asColor, sanitizeItems, type StickyNote } from "../sticky";
import { must, supabase } from "./db";

const key = (projectId: string) => ["sticky", projectId];
const MAIN: StickyNote = { noteId: "main", color: "amarelo", title: "Lembretes", items: [] };

export const useStickyNotes = (projectId: string) => useQuery({
  queryKey: key(projectId),
  queryFn: async (): Promise<StickyNote[]> => {
    const rows = must(await supabase.from("sticky_notes").select("note_id, color, title, items, created_at").eq("project_id", projectId).order("created_at")) as { note_id: string; color: string; title: string; items: unknown }[];
    const notes = rows.map((r): StickyNote => ({ noteId: r.note_id, color: asColor(r.color), title: (r.title || "Lembretes").slice(0, 40), items: sanitizeItems(r.items) }));
    return notes.length ? notes : [MAIN];
  },
});

export function useSaveStickyNote(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (n: StickyNote) => { must(await supabase.from("sticky_notes").upsert({ project_id: projectId, note_id: n.noteId, color: n.color, title: n.title.slice(0, 40), items: n.items, updated_at: new Date().toISOString() }, { onConflict: "user_id,project_id,note_id" }).select("id")); },
    onMutate: (n) => { qc.setQueryData<StickyNote[]>(key(projectId), (old) => { const l = old ?? []; return l.some((x) => x.noteId === n.noteId) ? l.map((x) => (x.noteId === n.noteId ? n : x)) : [...l, n]; }); },
    onError: () => { void qc.invalidateQueries({ queryKey: key(projectId) }); },
  });
}

export function useDeleteStickyNote(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (noteId: string) => { must(await supabase.from("sticky_notes").delete().eq("project_id", projectId).eq("note_id", noteId).select("id")); },
    onMutate: (noteId) => { qc.setQueryData<StickyNote[]>(key(projectId), (old) => { const l = (old ?? []).filter((x) => x.noteId !== noteId); return l.length ? l : [MAIN]; }); },
    onSettled: () => { void qc.invalidateQueries({ queryKey: key(projectId) }); },
  });
}
