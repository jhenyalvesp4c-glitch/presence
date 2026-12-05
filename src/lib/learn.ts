/** Centro de Aprendizado: tipos, módulos e progresso. Sem acesso a banco aqui (ver data/learn.ts). */
import { z } from "zod";
import type { Attachment } from "./data/brain";

export type ModuleDef = { id: string; name: string; color: "cyan" | "violet" | "magenta" | "emerald" | "amber" | "pink" };
/** Módulos de um CRM de atendimento por WhatsApp. A IA classifica a aula em um deles. */
export const MODULES: ModuleDef[] = [
  { id: "visao", name: "Visão geral", color: "cyan" },
  { id: "atendimento", name: "Atendimento", color: "violet" },
  { id: "contatos", name: "Contatos e clientes", color: "emerald" },
  { id: "funil", name: "Funil e vendas", color: "amber" },
  { id: "automacao", name: "Automações e robôs", color: "magenta" },
  { id: "campanhas", name: "Campanhas e disparos", color: "pink" },
  { id: "integracoes", name: "Canais e integrações", color: "cyan" },
  { id: "equipe", name: "Equipe e permissões", color: "violet" },
  { id: "relatorios", name: "Relatórios", color: "emerald" },
  { id: "config", name: "Configurações", color: "amber" },
  { id: "geral", name: "Outros", color: "pink" },
];
const TONES: ModuleDef["color"][] = ["cyan", "violet", "magenta", "emerald", "amber", "pink"];
/** Módulos criados pela usuária: o id é "c:" + o nome. */
export const customModuleId = (name: string) => `c:${name.trim().replace(/\s+/g, " ").slice(0, 38)}`;
export const moduleOf = (id: string): ModuleDef => {
  const m = MODULES.find((x) => x.id === id);
  if (m) return m;
  if (id.startsWith("c:") && id.length > 2) return { id, name: id.slice(2), color: TONES[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length]! };
  return MODULES[MODULES.length - 1]!;
};
/** Módulos de fábrica + os criados (que já têm aula ou estão em uso), com "Outros" por último. */
export const allModules = (ls: { module: string }[], extra: string[] = []): ModuleDef[] => {
  const custom = [...new Set([...ls.map((l) => l.module), ...extra].filter((m) => m.startsWith("c:") && m.length > 2))].sort((a, b) => a.localeCompare(b)).map(moduleOf);
  return [...MODULES.slice(0, -1), ...custom, MODULES[MODULES.length - 1]!];
};

export type Action = { text: string; done: boolean };
export type Step = { title: string; text: string; image?: number | undefined };
export type Concept = { title: string; text: string };
export type Term = { term: string; meaning: string };
export type LessonImage = Attachment & { caption: string };
export type Lesson = {
  id: string; projectId: string; module: string; title: string; summary: string;
  topics: string[]; concepts: Concept[]; steps: Step[]; actions: Action[]; cautions: string[]; glossary: Term[]; images: LessonImage[];
  notes: string; sourceUrl: string; sourceKind: "prints" | "audio" | "texto"; done: boolean; position: number; createdAt: string;
};

/** Rascunho que a IA devolve (nada é salvo antes de a usuária revisar). */
export const draftSchema = z.object({
  modulo: z.string().max(40), titulo: z.string().min(1).max(160), resumo: z.string().max(4000),
  topicos: z.array(z.string().max(160)).max(12),
  conceitos: z.array(z.object({ titulo: z.string().max(120), texto: z.string().max(1800) })).max(20).default([]),
  passos: z.array(z.object({ titulo: z.string().max(160), texto: z.string().max(1200), imagem: z.number().int().min(1).max(20).optional() })).max(30),
  acoes: z.array(z.string().max(240)).max(12), cuidados: z.array(z.string().max(300)).max(10),
  glossario: z.array(z.object({ termo: z.string().max(80), significado: z.string().max(300) })).max(15),
  legendas: z.array(z.string().max(200)).max(20),
});
export type LessonDraft = z.infer<typeof draftSchema>;

export const TOOL_NAME = "montar_aula";
export const SYSTEM = `Você ajuda uma pessoa que está aprendendo a usar um CRM de atendimento por WhatsApp a transformar prints, anotações e falas de treinamento em uma aula de consulta, em português do Brasil. O objetivo é ENTENDER o sistema (o que é cada função, para que serve, como funciona); o "como fazer" (passos) só entra quando o material realmente ensinar um procedimento.
Regras: use SOMENTE o que aparece nos prints e no texto; não invente funções, botões ou números. Se algo estiver ilegível, diga na lista de cuidados. Passos curtos e no imperativo ("Clique em…"). Cite o nome exato dos menus/botões como aparecem na tela. Cada passo pode apontar para a "Imagem N" que o mostra. "legendas" tem uma legenda curta por imagem, na ordem. Nunca copie senhas, tokens ou chaves que apareçam. "modulo" deve ser um destes ids: ${MODULES.map((m) => m.id).join(", ")}. "acoes" são o que a pessoa precisa lembrar de fazer/configurar; "cuidados" são erros comuns e pegadinhas.`;

/** Quando há fala (transcrição de vídeo/áudio ou anotações longas), a explicação do treinador é a fonte principal. */
export const SPEECH_RULES = `
A FONTE PRINCIPAL é a FALA do treinador (a transcrição abaixo): é nela que está a explicação de verdade. Siga a ordem em que ele fala.
O OBJETIVO É A PESSOA ENTENDER O SISTEMA, não só saber operá-lo. Muitas vezes o treinador explica PARA QUE SERVE uma função, e não como se faz: nesse caso a aula é conceitual. Capture: o que a função/tela/recurso É, para que SERVE, por que existe, como FUNCIONA por dentro (o que acontece quando…), em que situações usar, regras, limites e exceções, como se relaciona com outras partes do sistema, exemplos e cenários que ele deu.
"conceitos": é o coração da aula. Uma ideia por item (título curto + texto claro em linguagem simples), por exemplo: "Para que serve", "Como funciona", "Quando usar", "Regras e limites", "Exemplo", "Relação com outras funções". Use só os que a fala sustentar e aprofunde com o que ele disse (números, nomes, condições).
"passos": SÓ se o treinador realmente ensinar um procedimento (clique aqui, depois ali). Se ele apenas explica o que a função é ou faz, devolva "passos" VAZIO. Nunca transforme explicação em tutorial nem invente passos.
"acoes": só o que ele mandou lembrar ou configurar (pode ser vazio). "cuidados": o que ele alertou ou disse para não fazer. "resumo": 3 a 6 frases dizendo o que é e para que serve, em linguagem simples. "topicos": assuntos tratados. "glossario": termos que ele definiu.
Os prints são APOIO: use-os só para confirmar nomes exatos de menus/botões. Não descreva a tela por conta própria. Se a fala estiver confusa ou cortada, diga isso em "cuidados" em vez de inventar.`;

export const toolSchema = () => ({
  type: "object", additionalProperties: false,
  required: ["modulo", "titulo", "resumo", "topicos", "conceitos", "passos", "acoes", "cuidados", "glossario", "legendas"],
  properties: {
    modulo: { type: "string", enum: MODULES.map((m) => m.id) }, titulo: { type: "string" }, resumo: { type: "string" },
    topicos: { type: "array", items: { type: "string" } },
    conceitos: { type: "array", items: { type: "object", additionalProperties: false, required: ["titulo", "texto"], properties: { titulo: { type: "string" }, texto: { type: "string" } } } },
    passos: { type: "array", items: { type: "object", additionalProperties: false, required: ["titulo", "texto"], properties: { titulo: { type: "string" }, texto: { type: "string" }, imagem: { type: "integer" } } } },
    acoes: { type: "array", items: { type: "string" } }, cuidados: { type: "array", items: { type: "string" } },
    glossario: { type: "array", items: { type: "object", additionalProperties: false, required: ["termo", "significado"], properties: { termo: { type: "string" }, significado: { type: "string" } } } },
    legendas: { type: "array", items: { type: "string" } },
  },
});

/** Tira do texto o que parece senha/token antes de enviar à IA ou guardar. */
export const scrub = (t: string) => t.replace(/(senha|password|token|chave|api[-_ ]?key|secret)\s*[:=]\s*\S+/gi, "$1: [oculto]");

export const progress = (ls: Lesson[]) => {
  const total = ls.length, done = ls.filter((l) => l.done).length;
  const acts = ls.flatMap((l) => l.actions), actDone = acts.filter((a) => a.done).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0, actions: acts.length, actDone, prints: ls.reduce((n, l) => n + l.images.length, 0) };
};
