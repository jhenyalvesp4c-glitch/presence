/** Monta o rascunho de uma aula com IA a partir de prints + anotações. Não grava nada. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { LessonDraft } from "./learn";

const file = z.object({ name: z.string().min(1).max(200), mime: z.string().min(1).max(100), data: z.string().max(4_200_000) });
const input = z.object({
  notes: z.string().max(60000).default(""), moduleHint: z.string().max(40).optional(), titleHint: z.string().max(160).optional(),
  files: z.array(file).max(12).refine((l) => l.reduce((n, f) => n + f.data.length, 0) <= 4_200_000, "Prints grandes demais (máx. ~3 MB no total)."),
}).refine((v) => v.files.length > 0 || v.notes.trim().length >= 10, "Envie ao menos um print ou escreva uma anotação.");

export type LessonResult = { ok: true; draft: LessonDraft } | { ok: false; error: string };

export const generateLesson = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }): Promise<LessonResult> => {
    if (!process.env["OPENAI_API_KEY"]) return { ok: false, error: "A IA ainda não está ligada (falta OPENAI_API_KEY no servidor)." };
    try {
      const { SYSTEM, SPEECH_RULES, TOOL_NAME, draftSchema, toolSchema, scrub } = await import("./learn");
      const { DEFAULT_MODEL } = await import("./mcp/interpret");
      const { makeCreate, OpenAIError, explain } = await import("./mcp/openai");
      const model = process.env["OPENAI_MODEL"]?.trim() || DEFAULT_MODEL;
      const create = makeCreate();
      const speech = data.notes.trim().length >= 300; // há fala: ela manda; os prints só apoiam
      const parts: { type: string; text?: string; image_url?: string; detail?: string }[] = [];
      const text = [data.titleHint ? `Título sugerido: ${data.titleHint}` : "", data.moduleHint ? `Módulo sugerido: ${data.moduleHint}` : "", data.notes.trim() ? `${speech ? "FALA DO TREINADOR (transcrição)" : "Anotações da pessoa"}:\n${scrub(data.notes)}` : ""].filter(Boolean).join("\n") || "Monte a aula só com os prints.";
      parts.push({ type: "input_text", text });
      let n = 0;
      for (const f of data.files) {
        if (!f.mime.startsWith("image/")) continue;
        n++; parts.push({ type: "input_text", text: `Imagem ${n} (apoio): ${f.name}` }, { type: "input_image", image_url: `data:${f.mime};base64,${f.data}`, detail: speech ? "low" : "high" });
      }
      const first = { role: "user", content: parts };
      const retries: { role: "user"; content: { type: string; text: string }[] }[] = [];
      try {
        for (let round = 0; round < 3; round++) {
          const res = await create({
            model, instructions: speech ? `${SYSTEM}\n${SPEECH_RULES}` : SYSTEM, input: [first, ...retries],
            tools: [{ type: "function", name: TOOL_NAME, description: "Devolve a aula organizada.", parameters: toolSchema(), strict: false }],
            tool_choice: { type: "function", name: TOOL_NAME }, max_output_tokens: 12000, reasoning: { effort: speech ? "medium" : "low" }, store: false,
          });
          if (res.status === "incomplete") return { ok: false, error: "Conteúdo grande demais para montar de uma vez. Envie menos prints." };
          const call = res.output.find((o) => o.type === "function_call" && o["name"] === TOOL_NAME);
          let problem = "";
          if (!call) problem = `Você não chamou a função ${TOOL_NAME}.`;
          else {
            let args: unknown;
            try { args = JSON.parse(String(call["arguments"])); } catch { problem = "Os argumentos não eram JSON válido."; }
            if (!problem) {
              const p = draftSchema.safeParse(args);
              if (p.success) return { ok: true, draft: p.data };
              problem = `Formato inválido: ${p.error.issues.slice(0, 6).map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ")}.`;
            }
          }
          retries.push({ role: "user", content: [{ type: "input_text", text: `${problem} Corrija e chame ${TOOL_NAME} de novo.` }] });
        }
        return { ok: false, error: "A IA não conseguiu montar a aula. Tente de novo com mais anotações." };
      } catch (e) {
        if (e instanceof OpenAIError) return { ok: false, error: explain(e, model) };
        throw e;
      }
    } catch (e) {
      return { ok: false, error: `Não consegui montar a aula agora: ${(e as Error).message}` };
    }
  });
