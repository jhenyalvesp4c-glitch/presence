/** A "próxima ação" de cada cliente: uma frase só que responde "o que eu faço com este cliente agora?", e as visões da lista (Hoje, Implantando, Suporte, Aguardando, Em dia). */
import { isMyTurn, stageOf } from "@/lib/task-stage";
import { waitingInfo } from "@/lib/waiting";

export type ActionKind = "atrasada" | "cobrar" | "hoje" | "implantar" | "aguardando" | "tarefa" | "emdia";
export type Visao = "todos" | "aresolver" | "aguardcliente" | "aguardequipe" | "hoje" | "minhavez" | "implantando" | "suporte" | "aguardando" | "emdia" | "pausados";
type Tk = { id: string; title: string; done: boolean; due_date?: string | null | undefined; waiting_since?: string | null | undefined; waiting_days?: number | null | undefined; waiting_note?: string | null | undefined; waiting_kind?: string | null | undefined; waiting_log?: unknown; stage?: "verificar" | "enviar" | "retornar" | null | undefined };
type Su = { total: number; finished: number; next: string | null; chase: { requested: boolean; due: boolean; kind: "cliente" | "equipe" } };
export type NextAction = { kind: ActionKind; label: string; detail: string };
export type Flags = { hoje: boolean; aresolver: boolean; aguardcliente: boolean; aguardequipe: boolean; minhavez: boolean; implantando: boolean; suporte: boolean; aguardando: boolean; emdia: boolean };

const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const whoOf = (k: string | null | undefined) => (k === "equipe" ? "equipe" : "cliente");

export function nextAction(tasks: Tk[], setup: Su | undefined, todayIso: string, now: number): NextAction {
  const open = tasks.filter((t) => !t.done), impl = !!setup && setup.total > 0 && setup.finished < setup.total && !!setup.next;
  const over = open.filter((t) => t.due_date && t.due_date < todayIso).sort((a, b) => a.due_date!.localeCompare(b.due_date!))[0];
  if (over) return { kind: "atrasada", label: over.title, detail: `venceu em ${br(over.due_date!)}` };
  const wt = open.map((t) => ({ t, w: waitingInfo(t, now) })).filter((x) => x.w.waiting);
  const dueW = wt.find((x) => x.w.due);
  if (dueW) return { kind: "cobrar", label: dueW.t.title, detail: `cobrar ${whoOf(dueW.w.kind)} · ${dueW.w.label}` };
  if (impl && setup!.chase.requested && setup.chase.due) return { kind: "cobrar", label: setup.next!, detail: `cobrar ${setup.chase.kind} · etapa ${setup.finished + 1} de ${setup.total}` };
  const today = open.find((t) => t.due_date === todayIso);
  if (today) return { kind: "hoje", label: today.title, detail: "para hoje" };
  if (impl && !setup!.chase.requested) return { kind: "implantar", label: setup!.next!, detail: `etapa ${setup!.finished + 1} de ${setup!.total}` };
  if (impl) return { kind: "aguardando", label: setup!.next!, detail: `aguardando ${setup!.chase.kind} · etapa ${setup!.finished + 1} de ${setup!.total}` };
  if (wt[0]) return { kind: "aguardando", label: wt[0].t.title, detail: `aguardando ${whoOf(wt[0].w.kind)} · ${wt[0].w.label}` };
  if (open[0]) return { kind: "tarefa", label: open[0].title, detail: open.length > 1 ? `+${open.length - 1} ${open.length - 1 === 1 ? "tarefa" : "tarefas"}` : "tarefa aberta" };
  return { kind: "emdia", label: "Tudo em dia", detail: "sem pendências" };
}

/** Em quais visões o cliente aparece (pode estar em mais de uma). */
export function clientFlags(tasks: Tk[], setup: Su | undefined, todayIso: string, now: number): Flags {
  const open = tasks.filter((t) => !t.done), impl = !!setup && setup.total > 0 && setup.finished < setup.total;
  const hoje = open.some((t) => !!t.due_date && t.due_date <= todayIso) || open.some((t) => waitingInfo(t, now).due) || (impl && setup!.chase.requested && setup!.chase.due);
  const aguardando = open.some((t) => waitingInfo(t, now).waiting) || (impl && setup!.chase.requested);
  const suporte = open.length > 0;
  const minhavez = open.some((t) => isMyTurn(stageOf(t, now)));
  // "a resolver": tem tarefa aberta em que ainda não mandei nada (nem pedi ao cliente, nem à equipe)
  const waitKind = (t: Tk) => (waitingInfo(t, now).waiting ? (t.waiting_kind === "equipe" ? "equipe" : "cliente") : null);
  const aresolver = open.some((t) => !waitKind(t)), aguardcliente = open.some((t) => waitKind(t) === "cliente"), aguardequipe = open.some((t) => waitKind(t) === "equipe");
  return { hoje, aresolver, aguardcliente, aguardequipe, minhavez, implantando: impl, suporte, aguardando, emdia: !hoje && !impl && !suporte };
}
export const inVisao = (f: Flags, v: Visao): boolean => v === "todos" || (v !== "pausados" && f[v]);

/** Tom (variável de cor) de cada tipo de ação: sempre o mesmo, para entender o card pela cor. */
export const ACTION_TONE: Record<ActionKind, string> = { atrasada: "destructive", cobrar: "amber", hoje: "amber", implantar: "violet", aguardando: "cyan", tarefa: "pink", emdia: "emerald" };
export const ACTION_TITLE: Record<ActionKind, string> = { atrasada: "Atrasada", cobrar: "Cobrar", hoje: "Hoje", implantar: "Implantar", aguardando: "Aguardando", tarefa: "Fazer", emdia: "Em dia" };
