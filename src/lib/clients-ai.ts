/**
 * Perguntas sobre os clientes (por texto ou voz). A tela monta um resumo curto de cada polo (sem senhas, e-mails ou telefones),
 * o servidor pergunta à IA e ela devolve: a resposta, quais polos combinam (para filtrar a lista) e, se foi pedido, ações para confirmar.
 * Nada aqui fala com a rede (a chamada fica em clients-ai.functions.ts).
 */
import { z } from "zod/v4";
import { clientSteps, clientTaskStats, orderClientTasks } from "./client-progress";
import { isFront, subsOf } from "./fronts";

type T = { id: string; title: string; client_id?: string | null | undefined; done: boolean; due_date?: string | null | undefined; due_time?: string | null | undefined; description?: string | null | undefined; category_id?: string | null | undefined; sub_mode?: "par" | "seq" | null | undefined; subtasks?: { id: string; title: string; done: boolean }[] | null | undefined; created_at?: string | undefined; client_order?: number | null | undefined };
type C = { id: string; name: string; status: string; notes: string };
type P = { client_id: string; name: string; role: string };

const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export type SnapshotClient = {
  id: string; nome: string; status: string; etapa: string | null; aviso_da_etapa?: string; progresso: string; atrasadas: number; para_hoje: number;
  abertas: string[]; frentes?: string[]; aviso_geral?: string; pessoas?: string[]; reuniao_proxima?: string;
};

/** Resumo de cada polo para a IA. Só o que ajuda a responder: etapa atual, tarefas abertas, avisos, pessoas e a próxima reunião. */
export function buildClientsSnapshot(clients: C[], tasks: T[], people: P[], today: string, compId?: string): SnapshotClient[] {
  return clients.map((c) => {
    const mine = tasks.filter((t) => t.client_id === c.id), plain = mine.filter((t) => !isFront(t)), st = clientSteps(plain, c.id), stats = clientTaskStats(tasks, c.id, today);
    const open = orderClientTasks(mine.filter((t) => !t.done && !isFront(t))).slice(0, 8).map((t) => `${t.title}${t.due_date ? ` (até ${dm(t.due_date)})` : ""}`);
    const fronts = mine.filter((t) => isFront(t) && !t.done).map((t) => `${t.title}${subsOf(t).length ? ` — ${subsOf(t).filter((s) => !s.done).length} subtarefa(s) falta(m)` : ""}`);
    const meet = compId ? mine.filter((t) => t.category_id === compId && !t.done && t.due_date && t.due_date >= today).sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))[0] : undefined;
    const who = people.filter((p) => p.client_id === c.id).map((p) => (p.role ? `${p.name} (${p.role})` : p.name));
    const next = st.next ? mine.find((t) => t.id === st.next!.id) : undefined;
    return {
      id: c.id, nome: c.name, status: c.status, etapa: st.next?.title ?? null,
      ...(next?.description?.trim() ? { aviso_da_etapa: next.description.trim().slice(0, 300) } : {}),
      progresso: `${st.done}/${st.total}`, atrasadas: stats.overdue, para_hoje: stats.today, abertas: open,
      ...(fronts.length ? { frentes: fronts.slice(0, 5) } : {}),
      ...(c.notes.trim() ? { aviso_geral: c.notes.trim().slice(0, 300) } : {}),
      ...(who.length ? { pessoas: who.slice(0, 8) } : {}),
      ...(meet ? { reuniao_proxima: `${dm(meet.due_date!)}${meet.due_time ? ` ${meet.due_time.slice(0, 5)}` : ""} · ${meet.title}` } : {}),
    };
  });
}

const action = z.object({
  tipo: z.enum(["criar_tarefa", "aviso_geral"]).describe("criar_tarefa = nova tarefa no polo; aviso_geral = escrever o aviso geral do polo (substitui o texto atual)."),
  clienteId: z.string().describe("O id do polo, exatamente como veio no resumo."),
  titulo: z.string().max(200).describe("Para criar_tarefa: o título da tarefa. Para aviso_geral: o texto do aviso."),
  data: z.string().optional().describe("Só para criar_tarefa, se ela deu prazo: AAAA-MM-DD."),
});
export const answerSchema = z.object({
  resposta: z.string().min(1).max(3000).describe("A resposta, em português do Brasil, direta e curta. Pode usar linhas com '• '."),
  clientes: z.array(z.string()).max(80).describe("Os ids dos polos que respondem à pergunta, quando ela pede uma lista/filtro/seleção ('quais…', 'mostra só…'). Vazio se a pergunta não é sobre um grupo de polos."),
  tituloFiltro: z.string().max(60).optional().describe("Nome curto para o filtro, ex.: 'Aguardando horário de funcionamento'."),
  acoes: z.array(action).max(30).optional().describe("Só se ela PEDIU para fazer algo (criar tarefa, escrever aviso). Nunca por conta própria."),
});
export type ClientsAnswer = z.infer<typeof answerSchema>;

export const TOOL_NAME = "responder";
export const toolSchema = () => { const { $schema: _s, ...rest } = z.toJSONSchema(answerSchema, { target: "draft-2020-12" }) as Record<string, unknown>; return rest; };

export const SYSTEM = `Você é o Orion e ajuda a Jheny a acompanhar os clientes (polos) dela. Ela dá suporte e implantação: cada polo tem uma "etapa atual" (a primeira tarefa que falta), tarefas abertas, avisos e pessoas.
Você recebe o resumo de cada polo em JSON e a pergunta dela. Responda chamando a função ${TOOL_NAME}.
Regras:
- Responda só com o que está no resumo. Se não tiver a informação, diga que não tem. Nunca invente polo, nome, data ou etapa.
- O MESMO CASO pode estar escrito de jeitos diferentes ("Aguardando horário de funcionamento", "Solicitei o horário de funcionamento, estou aguardando o retorno"). Quando ela perguntar por uma situação, junte todos os polos em que ela aparece, olhando a etapa atual, as tarefas abertas e os avisos, mesmo com palavras diferentes.
- Perguntas de lista ("quais…", "quem…", "mostra só…"): preencha "clientes" com os ids e dê um "tituloFiltro" curto. Na resposta diga quantos são e cite os nomes.
- Perguntas de número ou resumo ("quantos…", "como estamos…"): responda direto; use "clientes" só se fizer sentido filtrar.
- Datas: hoje é a data informada; "atrasadas" são tarefas abertas com prazo vencido.
- Ações: só se ela pediu ("crie uma tarefa para…", "escreva um aviso em…"). Use "acoes" com o id do polo; nunca faça nada por conta própria e não prometa o que não está em "acoes".
- Português do Brasil, tom simples e direto, sem enrolar.`;
