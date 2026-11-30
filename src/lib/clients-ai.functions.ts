/** Responde perguntas sobre os clientes com IA (OpenAI). Não grava nada: devolve a resposta, os polos que combinam e as ações para a pessoa confirmar. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { ClientsAnswer } from "./clients-ai";

const input = z.object({
  pergunta: z.string().trim().min(2, "Escreva ou fale a pergunta.").max(1000),
  hoje: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  resumo: z.string().min(2).max(120_000),
});

export type AskClientsResult = { ok: true; answer: ClientsAnswer } | { ok: false; error: string };

export const askClientsAI = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }): Promise<AskClientsResult> => {
    if (!process.env["OPENAI_API_KEY"]) return { ok: false, error: "A IA ainda não está ligada (falta OPENAI_API_KEY no servidor)." };
    try {
      const { SYSTEM, TOOL_NAME, answerSchema, toolSchema } = await import("./clients-ai");
      const { DEFAULT_MODEL } = await import("./mcp/interpret");
      const { makeCreate, OpenAIError, explain } = await import("./mcp/openai");
      const model = process.env["OPENAI_MODEL"]?.trim() || DEFAULT_MODEL, create = makeCreate();
      const first = { role: "user", content: [{ type: "input_text", text: `Hoje: ${data.hoje}\n\nResumo dos polos (JSON):\n${data.resumo}\n\nPergunta dela: ${data.pergunta}` }] };
      const retries: { role: "user"; content: { type: string; text: string }[] }[] = [];
      try {
        for (let round = 0; round < 3; round++) {
          const res = await create({
            model, instructions: SYSTEM, input: [first, ...retries],
            tools: [{ type: "function", name: TOOL_NAME, description: "Devolve a resposta, os polos que combinam e as ações pedidas.", parameters: toolSchema(), strict: false }],
            tool_choice: { type: "function", name: TOOL_NAME }, max_output_tokens: 6000, reasoning: { effort: "low" }, store: false,
          });
          const call = res.output.find((o) => o.type === "function_call" && o["name"] === TOOL_NAME);
          let problem = "";
          if (!call) problem = `Você não chamou a função ${TOOL_NAME}.`;
          else {
            let args: unknown;
            try { args = JSON.parse(String(call["arguments"])); } catch { problem = "Os argumentos não eram JSON válido."; }
            if (!problem) {
              const parsed = answerSchema.safeParse(args);
              if (parsed.success) return { ok: true, answer: parsed.data };
              problem = `Formato inválido: ${parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ")}.`;
            }
          }
          retries.push({ role: "user", content: [{ type: "input_text", text: `${problem} Corrija e chame a função ${TOOL_NAME} de novo.` }] });
        }
        return { ok: false, error: "Não consegui montar a resposta. Tente perguntar de outro jeito." };
      } catch (e) {
        if (e instanceof OpenAIError) return { ok: false, error: explain(e, model) };
        throw e;
      }
    } catch (e) {
      return { ok: false, error: `Não consegui responder agora: ${(e as Error).message}` };
    }
  });
