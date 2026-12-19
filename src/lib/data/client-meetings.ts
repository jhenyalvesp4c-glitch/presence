/** Agendar uma reunião ou treinamento do cliente: vira compromisso (Calendário e Tarefas) já ligado ao cliente, com aviso antes. Treinamento também vira turma (Documentação → Treinamentos). */
import { must, supabase } from "./db";
import { saveAppointment } from "./appointments";
import { TRAINING_COLOR } from "../trainings";
import { splitPlace } from "../meeting-place";

export type MeetingKind = "reuniao" | "treinamento";
export type ScheduleInput = { clientId: string; clientName: string; projectId: string; dossierId: string | null; compId: string | undefined; kind: MeetingKind; title: string; date: string; time: string; place: string; notes?: string; remind: number[]; /** se vier, edita essa reunião em vez de criar */ id?: string };

export async function scheduleClientMeeting(input: ScheduleInput): Promise<string> {
  const i = { ...input, ...splitPlace(input.place, input.notes ?? "") };
  const id = await saveAppointment({ title: i.title, date: i.date, time: i.time || undefined, place: i.place || undefined, notes: i.notes || undefined, color: i.kind === "treinamento" ? TRAINING_COLOR : "violet", dossierId: i.dossierId ?? undefined }, i.compId, i.projectId, i.id);
  must(await supabase.from("tasks").update({ client_id: i.clientId, remind_before: i.time && i.remind.length ? i.remind : null }).eq("id", id).select("id"));
  // a reunião com hora também entra em Horários (confirmada), ligada à tarefa: remarcar aqui atualiza lá
  if (i.kind === "reuniao" && i.time) {
    const topic = i.title.replace(/^Reunião\s*[:—-]\s*/i, "").trim().slice(0, 160) || "Reunião";
    must(await supabase.from("meeting_requests").upsert({ task_id: id, project_id: i.projectId, client_id: i.clientId, client_name: i.clientName.trim().slice(0, 160), topic, status: "confirmada", meet_date: i.date, meet_time: i.time, asked_at: null, chase_min: null }, { onConflict: "task_id" }).select("id"));
  } else must(await supabase.from("meeting_requests").delete().eq("task_id", id).select("id"));
  // a turma (training_sessions) acompanha o tipo: treinamento tem uma, reunião não
  const have = must(await supabase.from("training_sessions").select("id").eq("task_id", id)) as { id: string }[];
  if (i.kind === "treinamento" && !have.length) must(await supabase.from("training_sessions").insert({ task_id: id, group_name: i.clientName.trim().slice(0, 120) || "Turma", people: 0, script_key: "", script_title: "", notes: "" }).select("id"));
  if (i.kind === "reuniao" && have.length) must(await supabase.from("training_sessions").delete().eq("task_id", id).select("id"));
  return id;
}
