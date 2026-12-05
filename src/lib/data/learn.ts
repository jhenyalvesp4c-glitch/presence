/** Aulas do Centro de Aprendizado, por projeto (tabela learn_lessons) + espelho no Segundo Cérebro. */
import { useCallback, useEffect, useState } from "react";
import { must, ownerId, supabase } from "./db";
import { BUCKET, deleteMirrors, upsertMirrors, uploadFiles, type NewFile } from "./brain";
import { moduleOf, scrub, type Lesson } from "../learn";

type Row = { id: string; project_id: string; module: string; title: string; summary: string; topics: unknown; concepts: unknown; steps: unknown; actions: unknown; cautions: unknown; glossary: unknown; images: unknown; notes: string; source_url: string; source_kind: Lesson["sourceKind"]; done: boolean; position: number; created_at: string };
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const toLesson = (r: Row): Lesson => ({
  id: r.id, projectId: r.project_id, module: r.module, title: r.title, summary: r.summary, topics: arr(r.topics), concepts: arr(r.concepts), steps: arr(r.steps), actions: arr(r.actions),
  cautions: arr(r.cautions), glossary: arr(r.glossary), images: arr(r.images), notes: r.notes, sourceUrl: r.source_url, sourceKind: r.source_kind, done: r.done, position: r.position, createdAt: r.created_at,
});
const toRow = (l: Lesson) => ({
  user_id: ownerId(), id: l.id, project_id: l.projectId, module: l.module, title: l.title.slice(0, 200), summary: l.summary.slice(0, 8000), topics: l.topics, concepts: l.concepts, steps: l.steps, actions: l.actions,
  cautions: l.cautions, glossary: l.glossary, images: l.images, notes: l.notes.slice(0, 20000), source_url: l.sourceUrl.slice(0, 1000), source_kind: l.sourceKind, done: l.done, position: l.position,
});

const refId = (l: Lesson) => `aula:${l.projectId}:${l.id}`;
/** Códigos antigos (antes de as aulas terem prefixo próprio): são trocados pelo novo ao sincronizar. */
const oldRefIds = (l: Lesson) => [`lesson:${l.id}`, `px:${l.projectId}:lesson:${l.id}`];
/** Texto da aula para o Segundo Cérebro (sem senhas). */
export const lessonText = (l: Lesson) => scrub([
  `Aula (${moduleOf(l.module).name}): ${l.title}`, l.summary,
  l.topics.length ? `Tópicos: ${l.topics.join("; ")}` : "",
  ...l.concepts.map((c) => `${c.title}: ${c.text}`),
  ...l.steps.map((s, i) => `Passo ${i + 1} — ${s.title}: ${s.text}`),
  l.actions.length ? `Ações importantes: ${l.actions.map((a) => a.text).join("; ")}` : "",
  l.cautions.length ? `Cuidados: ${l.cautions.join("; ")}` : "",
  l.glossary.length ? `Glossário: ${l.glossary.map((g) => `${g.term} = ${g.meaning}`).join("; ")}` : "",
  l.notes ? `Anotações: ${l.notes}` : "",
].filter(Boolean).join("\n"));
const mirror = (l: Lesson) => upsertMirrors([{ refId: refId(l), title: `Aula (${moduleOf(l.module).name}): ${l.title}`, text: lessonText(l), attachments: l.images, summary: l.summary }]);
/** Garante no Segundo Cérebro todas as aulas do projeto (recria as que sumiram e troca o código antigo). */
export async function syncLessonMirrors(ls: Lesson[]) {
  if (!ls.length) return;
  await deleteMirrors(ls.flatMap(oldRefIds));
  await upsertMirrors(ls.map((l) => ({ refId: refId(l), title: `Aula (${moduleOf(l.module).name}): ${l.title}`, text: lessonText(l), attachments: l.images, summary: l.summary })));
}

export async function loadLessons(projectId: string): Promise<Lesson[]> {
  const rows = must(await supabase.from("learn_lessons").select("*").eq("project_id", projectId).order("position").order("created_at")) as Row[];
  return rows.map(toLesson);
}
export async function saveLesson(l: Lesson) {
  must(await supabase.from("learn_lessons").upsert(toRow(l), { onConflict: "user_id,id" }).select("id"));
  await mirror(l); // se falhar, o erro aparece: a aula precisa ir para o Segundo Cérebro
}
export async function removeLesson(l: Lesson) {
  must(await supabase.from("learn_lessons").delete().eq("id", l.id).select("id"));
  if (l.images.length) await supabase.storage.from(BUCKET).remove(l.images.map((a) => a.path));
  await deleteMirrors([refId(l), ...oldRefIds(l)]).catch(() => undefined);
}
export const uploadPrints = (projectId: string, files: NewFile[]) => uploadFiles(`aprender/${projectId}`, files);

export function useLessons(projectId: string) {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [err, setErr] = useState("");
  const reload = useCallback(() => { loadLessons(projectId).then((l) => { setLessons(l); setErr(""); void syncLessonMirrors(l).catch(() => undefined); }).catch((e: Error) => { setErr(e.message); setLessons([]); }); }, [projectId]);
  useEffect(() => { setLessons(null); reload(); }, [reload]);
  const upsert = useCallback(async (l: Lesson) => {
    setLessons((o) => (o ?? []).some((x) => x.id === l.id) ? (o ?? []).map((x) => (x.id === l.id ? l : x)) : [...(o ?? []), l]);
    await saveLesson(l);
  }, []);
  const remove = useCallback(async (l: Lesson) => { setLessons((o) => (o ?? []).filter((x) => x.id !== l.id)); await removeLesson(l); }, []);
  return { lessons, err, reload, upsert, remove };
}
