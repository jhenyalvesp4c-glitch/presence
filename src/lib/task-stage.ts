/** De quem é a vez em cada tarefa de cliente: eu verifico, enviar à equipe, aguardando equipe/cliente ou retornar ao cliente. */
import { waitingInfo } from "@/lib/waiting";

export type Stage = "verificar" | "enviar" | "equipe" | "cliente" | "retornar";
/** As situações que o selo mostra, na ordem do menu. */
export const STAGES: { key: Stage; label: string; hint: string; tone: string }[] = [
  { key: "verificar", label: "Eu verifico", hint: "Sou eu quem vai olhar e resolver", tone: "cyan" },
  { key: "enviar", label: "Enviar à equipe", hint: "Não resolvo: falta mandar no grupo", tone: "pink" },
  { key: "equipe", label: "Aguardando equipe", hint: "Já enviei e espero o retorno", tone: "violet" },
  { key: "cliente", label: "Aguardando cliente", hint: "Espero a resposta do cliente", tone: "amber" },
  { key: "retornar", label: "Retornar ao cliente", hint: "Já tenho a resposta: falta avisar o cliente", tone: "emerald" },
];
export const STAGE_BY_KEY = Object.fromEntries(STAGES.map((s) => [s.key, s])) as Record<Stage, (typeof STAGES)[number]>;

type T = { done?: boolean | undefined; stage?: "verificar" | "enviar" | "retornar" | null | undefined; waiting_since?: string | null | undefined; waiting_days?: number | null | undefined; waiting_note?: string | null | undefined; waiting_kind?: string | null | undefined; waiting_log?: unknown };

/** A situação atual da tarefa: a espera (cliente ou equipe) tem prioridade; senão a situação escolhida; senão nenhuma. */
export function stageOf(t: T, now = Date.now()): Stage | null {
  if (t.done) return null;
  const w = waitingInfo({ waiting_since: t.waiting_since ?? null, waiting_days: t.waiting_days ?? null, waiting_note: t.waiting_note ?? null, waiting_kind: t.waiting_kind ?? null, waiting_log: t.waiting_log }, now);
  if (w.waiting) return w.kind === "equipe" ? "equipe" : "cliente";
  return t.stage ?? null;
}
/** Tarefas em que a vez é minha (verificar, enviar à equipe ou retornar ao cliente). */
export const isMyTurn = (s: Stage | null): boolean => s === "verificar" || s === "enviar" || s === "retornar";
