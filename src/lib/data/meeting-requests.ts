/** Pedidos de reunião a marcar e horários ocupados da equipe (meeting_requests, meeting_team_busy). Só as linhas do dono. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Attempt, Busy, MeetReq, MStatus } from "../meeting-board";
import { must, supabase } from "./db";

type Row = { id: string; project_id: string; client_id: string | null; client_name: string; topic: string; status: MStatus; meet_date: string | null; meet_time: string | null; duration_min: number; attempts: unknown; asked_at: string | null; chase_min: number | null; notes: string };
type BRow = { id: string; busy_date: string; start_time: string; end_time: string; label: string };
const COLS = "id, project_id, client_id, client_name, topic, status, meet_date, meet_time, duration_min, attempts, asked_at, chase_min, notes";
const hm = (t: string | null) => (t ? t.slice(0, 5) : null);
const attemptsOf = (v: unknown): Attempt[] => (Array.isArray(v) ? v.flatMap((a): Attempt[] => { const o = a as Record<string, unknown> | null; return o && typeof o === "object" ? [{ date: typeof o["date"] === "string" ? o["date"] : null, time: typeof o["time"] === "string" ? o["time"] : null, note: typeof o["note"] === "string" ? o["note"] : "", at: typeof o["at"] === "string" ? o["at"] : "" }] : []; }) : []);
const fromRow = (r: Row): MeetReq => ({ id: r.id, projectId: r.project_id, clientId: r.client_id, clientName: r.client_name, topic: r.topic, status: r.status, date: r.meet_date, time: hm(r.meet_time), duration: r.duration_min, attempts: attemptsOf(r.attempts), askedAt: r.asked_at, chaseMin: r.chase_min, notes: r.notes });
const toRow = (r: Omit<MeetReq, "id"> & { id?: string | undefined }) => ({
  ...(r.id ? { id: r.id } : {}), project_id: r.projectId, client_id: r.clientId, client_name: r.clientName.trim().slice(0, 160), topic: r.topic.trim().slice(0, 160), status: r.status,
  meet_date: r.date, meet_time: r.time, duration_min: Math.min(480, Math.max(5, Math.round(r.duration) || 60)), attempts: r.attempts, asked_at: r.askedAt, chase_min: r.chaseMin, notes: r.notes.trim().slice(0, 1000), updated_at: new Date().toISOString(),
});

const KEY = ["meeting-board"] as const;
export const useMeetingRequests = (projectId: string) => useQuery({ queryKey: [...KEY, "req", projectId], queryFn: async () => (must(await supabase.from("meeting_requests").select(COLS).eq("project_id", projectId).order("meet_date", { nullsFirst: false }).order("meet_time", { nullsFirst: false })) as Row[]).map(fromRow) });
export const useMeetingBusy = (projectId: string) => useQuery({ queryKey: [...KEY, "busy", projectId], queryFn: async (): Promise<Busy[]> => (must(await supabase.from("meeting_team_busy").select("id, busy_date, start_time, end_time, label").eq("project_id", projectId).order("busy_date").order("start_time")) as BRow[]).map((b) => ({ id: b.id, date: b.busy_date, start: b.start_time.slice(0, 5), end: b.end_time.slice(0, 5), label: b.label })) });

export function useMeetingActions(projectId: string) {
  const qc = useQueryClient(), refresh = () => qc.invalidateQueries({ queryKey: KEY });
  return {
    save: useMutation({ mutationFn: async (r: Omit<MeetReq, "id"> & { id?: string | undefined }) => {
      if (!r.clientName.trim() && !r.clientId) throw new Error("Diga de qual cliente é o pedido.");
      if (r.id) must(await supabase.from("meeting_requests").update(toRow(r)).eq("id", r.id).select("id"));
      else must(await supabase.from("meeting_requests").insert(toRow({ ...r, projectId })).select("id"));
    }, onSuccess: refresh }),
    remove: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("meeting_requests").delete().eq("id", id).select("id")); }, onSuccess: refresh }),
    addBusy: useMutation({ mutationFn: async (b: { date: string; start: string; end: string; label: string }) => {
      if (b.end <= b.start) throw new Error("O fim precisa ser depois do início.");
      must(await supabase.from("meeting_team_busy").insert({ project_id: projectId, busy_date: b.date, start_time: b.start, end_time: b.end, label: b.label.trim().slice(0, 80) }).select("id"));
    }, onSuccess: refresh }),
    removeBusy: useMutation({ mutationFn: async (id: string) => { must(await supabase.from("meeting_team_busy").delete().eq("id", id).select("id")); }, onSuccess: refresh }),
  };
}
