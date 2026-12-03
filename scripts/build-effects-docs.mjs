#!/usr/bin/env node
/* Gera a documentação da biblioteca visual a partir do catálogo (src/design-system/registry/effects-meta.ts) e do código real:
 *   VISUAL_EFFECTS_LIBRARY.md                       (índice central + manual)
 *   VISUAL_EFFECTS_INVENTORY.md                     (inventário de cobertura)
 *   src/design-system/documentation/effects/EFFECT-xxx.md   (um por efeito, com o código completo)
 * Uso: node scripts/build-effects-docs.mjs
 * Os resultados dos testes vêm de src/design-system/documentation/test-results.json (gerado pelos testes no navegador; nunca inventado aqui). */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DS = join(ROOT, "src/design-system");
const DOC_DIR = join(DS, "documentation/effects");
const meta = await import(pathToFileURL(join(DS, "registry/effects-meta.ts")).href);
const { EFFECTS, DEMOS, CATEGORY_LABEL } = meta;
const read = (rel) => readFileSync(join(DS, rel), "utf8");
const tests = existsSync(join(DS, "documentation/test-results.json")) ? JSON.parse(readFileSync(join(DS, "documentation/test-results.json"), "utf8")) : { geradoEm: null, efeitos: {} };

/* ───── CSS: extrai só as regras que importam para cada efeito ───── */
function parseCss(text) {
  const out = []; let i = 0; const n = text.length;
  while (i < n) {
    while (i < n && /\s/.test(text[i])) i++;
    if (i >= n) break;
    if (text.startsWith("/*", i)) { i = text.indexOf("*/", i) + 2; continue; }
    const j = text.indexOf("{", i); if (j < 0) break;
    const prelude = text.slice(i, j).trim(); let depth = 1, k = j + 1;
    while (depth && k < n) { if (text[k] === "{") depth++; else if (text[k] === "}") depth--; k++; }
    out.push({ prelude, body: text.slice(j + 1, k - 1), raw: text.slice(i, k) }); i = k;
  }
  return out;
}
const cssFiles = readdirSync(join(DS, "styles")).filter((f) => f.endsWith(".css") && !["index.css"].includes(f));
const cssRules = cssFiles.flatMap((f) => parseCss(read(`styles/${f}`)).map((r) => ({ ...r, file: f })));
const classTokens = (text) => [...new Set([...text.matchAll(/\bds-[a-z][a-z0-9-]*/g)].map((m) => m[0]))];
const originClasses = (list) => [...new Set(list.flatMap((o) => [...o.matchAll(/\.([a-z][a-z0-9-]*)/g)].map((m) => `ds-${m[1].replace(/^lab-/, "")}`)))];

function cssFor(effect) {
  const code = effect.files.filter((f) => /\.(tsx|ts)$/.test(f)).map(read).join("\n") + "\n" + effect.usage;
  const tokens = new Set([...classTokens(code), ...originClasses(effect.origin)]);
  const wholeFiles = effect.files.filter((f) => f === "styles/tokens.css" || f === "styles/root.css");
  const selected = []; const used = new Set();
  const visit = (r) => {
    if (r.prelude.startsWith("@keyframes")) return false;
    if (r.prelude.startsWith("@media")) {
      const inner = parseCss(r.body).filter((x) => [...tokens].some((t) => new RegExp(`\\.${t}(?![\\w-])`).test(x.prelude)));
      if (!inner.length) return false;
      return `${r.prelude} {\n${inner.map((x) => "  " + x.raw.replace(/\n/g, "\n  ")).join("\n")}\n}`;
    }
    return [...tokens].some((t) => new RegExp(`\\.${t}(?![\\w-])`).test(r.prelude)) ? r.raw : false;
  };
  for (const r of cssRules) {
    if (wholeFiles.includes(`styles/${r.file}`)) continue;
    const hit = visit(r);
    if (hit) { selected.push({ file: r.file, text: hit }); for (const m of hit.matchAll(/animation(?:-name)?:[^;]*?(ds-[a-z-]+)/g)) used.add(m[1]); }
  }
  for (const k of used) { const r = cssRules.find((x) => x.prelude === `@keyframes ${k}`); if (r) selected.push({ file: r.file, text: r.raw }); }
  return { selected, wholeFiles };
}
const animationValues = (effect) => {
  const lines = [];
  for (const f of effect.files) {
    const txt = read(f);
    if (/\.(tsx|ts)$/.test(f)) for (const l of txt.split("\n")) if (/stiffness|damping|duration|ease|delay|stagger|repeat|rotate|scale:|opacity:|offset|threshold|rootMargin|fps|time - last|pixelRatio|Math\.min\(window\.devicePixelRatio|exposure|powerPreference/i.test(l) && !/^\s*(\/\/|\*|import)/.test(l)) lines.push(`${f}: ${l.trim()}`);
  }
  const css = cssFor(effect).selected;
  for (const s of css) for (const l of s.text.split("\n")) if (/^\s*(animation|transition|backdrop-filter|filter):/.test(l)) lines.push(`${s.file}: ${l.trim()}`);
  return [...new Set(lines)].slice(0, 24);
};

const fence = (lang, code) => "```" + lang + "\n" + code.replace(/\s+$/, "") + "\n```";
const langOf = (f) => (f.endsWith(".css") ? "css" : f.endsWith(".tsx") ? "tsx" : "ts");
const demoOf = (id) => DEMOS.filter((d) => d.effects.includes(id)).map((d) => d.id);
const testOf = (id) => tests.efeitos?.[id];
const testLabel = (id) => {
  const t = testOf(id); if (!t) return "—";
  const parts = [];
  if (t.render) parts.push(t.render.ok ? "renderização ✓" : "renderização ✗");
  for (const i of t.interacoes ?? []) parts.push(`${i.teste} ${i.ok ? "✓" : "✗"}`);
  return parts.join("; ") || "—";
};
const testedOk = (id) => { const t = testOf(id); return !!t && t.render?.ok === true && (t.interacoes ?? []).every((i) => i.ok); };
const hasInteraction = (id) => (testOf(id)?.interacoes ?? []).length > 0;
const statusOf = (id, fileOk, docOk, demoOk) => (!fileOk ? "Pendente" : testedOk(id) ? (hasInteraction(id) ? "Testado" : "Testado (só renderização)") : docOk && demoOk ? "Documentado" : demoOk ? "Implementado" : "Extraído");

mkdirSync(DOC_DIR, { recursive: true });
for (const f of readdirSync(DOC_DIR)) if (f.endsWith(".md")) rmSync(join(DOC_DIR, f));

/* ───── um documento por efeito ───── */
for (const e of EFFECTS) {
  const { selected, wholeFiles } = cssFor(e);
  const codeFiles = e.files.filter((f) => /\.(tsx|ts)$/.test(f));
  const cssBlocks = selected.reduce((acc, s) => { (acc[s.file] ??= []).push(s.text); return acc; }, {});
  const anim = animationValues(e);
  const md = [
    `# ${e.id} · ${e.name}`, "",
    `- **Categoria:** ${CATEGORY_LABEL[e.category]}`,
    `- **Demonstração visual:** Showcase em \`/efeitos\` (#${e.id})`,
    `- **Demonstrações originais:** ${demoOf(e.id).join(", ") || "—"}`,
    `- **Efeitos relacionados:** ${e.related.map((r) => `[${r}](./${r}.md)`).join(", ") || "—"}`, "",
    "## 1. Descrição visual", "", e.description, "",
    "## 2. Comportamento e funcionamento", "", e.behavior, "",
    "## 3. Tecnologia e bibliotecas", "", `- Técnicas: ${e.tech.join(", ")}`, `- Bibliotecas (além de React): ${e.libraries.length ? e.libraries.join(", ") : "nenhuma"}`, "",
    "## 4. Arquivos", "", "**Extraídos (reutilizáveis):**", ...e.files.map((f) => `- \`src/design-system/${f}\``), "", "**Origem no Premium UI Lab (repositório `screenshot-match`):**", ...e.origin.map((o) => `- \`${o}\``), "",
    "## 5. Parâmetros configuráveis", "",
    e.params.length ? ["| Nome | Tipo | Padrão | O que faz |", "|---|---|---|---|", ...e.params.map((p) => `| \`${p.name}\` | \`${p.type.replace(/\|/g, "\\|")}\` | \`${p.default.replace(/\|/g, "\\|")}\` | ${p.description} |`)].join("\n") : "Sem parâmetros: vem pronto no CSS/componente.", "",
    "## 6. Configurações de animação (valores lidos do código)", "", anim.length ? anim.map((l) => `- \`${l.replace(/`/g, "'")}\``).join("\n") : "- (efeito estático ou valores só nos tokens)", "",
    "## 7. Código-fonte completo", "",
    ...codeFiles.flatMap((f) => [`### \`src/design-system/${f}\``, "", fence(langOf(f), read(f)), ""]),
    ...wholeFiles.flatMap((f) => [`### \`src/design-system/${f}\` (arquivo inteiro)`, "", fence("css", read(f)), ""]),
    ...Object.entries(cssBlocks).flatMap(([f, blocks]) => [`### CSS do efeito · \`src/design-system/styles/${f}\` (regras usadas por este efeito)`, "", fence("css", blocks.join("\n\n")), ""]),
    "## 8. Como usar em outro componente", "", fence("tsx", e.usage), "",
    "Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).", "",
    "## 9. Cuidados de performance", "", e.performance, "",
    "## 10. Limitações conhecidas", "", e.limitations, "",
    "## 11. Teste", "", `Resultado registrado: ${testLabel(e.id)}${tests.geradoEm ? ` (${tests.geradoEm})` : ""}`, "",
  ].join("\n");
  writeFileSync(join(DOC_DIR, `${e.id}.md`), md);
}

/* ───── tokens para o manual ───── */
const tokenRows = [...read("styles/tokens.css").matchAll(/(--ds-[a-z-]+):\s*([^;]+);/g)].map((m) => `| \`${m[1]}\` | \`${m[2].trim()}\` |`);

/* ───── manual central ───── */
const byCat = {};
for (const e of EFFECTS) (byCat[e.category] ??= []).push(e);
const lib = [
  "# VISUAL_EFFECTS_LIBRARY — Biblioteca visual do Orion (extraída do Premium UI Lab)", "",
  `> Gerado por \`node scripts/build-effects-docs.mjs\` a partir do código real e do catálogo (\`src/design-system/registry/effects-meta.ts\`). **Não edite à mão**: rode o script. ${EFFECTS.length} efeitos · ${DEMOS.length} demonstrações originais.`, "",
  "## Como funciona", "",
  "- **Código:** `src/design-system/` (efeitos, componentes, hooks, estilos por categoria, tokens, catálogo e documentação).",
  "- **Showcase ao vivo:** rota `/efeitos` (Visual Effects Showcase): busca, filtros, controles de intensidade/velocidade/matiz, comparação, código e relações.",
  "- **Este manual** e **`VISUAL_EFFECTS_INVENTORY.md`** (cobertura). Um documento por efeito, com o código completo, em `src/design-system/documentation/effects/`.", "",
  "### Usar um efeito", "",
  fence("tsx", `import "@/design-system/styles/index.css"; // uma vez, na tela que usa os efeitos\nimport { DsRoot } from "@/design-system/ds-root";\nimport { TiltSurface } from "@/design-system/effects/tilt-surface";\n\n<DsRoot>\n  <TiltSurface className="ds-glass-sample">…</TiltSurface>\n</DsRoot>`), "",
  "- Classes têm prefixo `ds-` e variáveis `--ds-*`: nada vaza para o resto do Orion; os tokens do Orion não foram alterados.",
  "- Dependências adicionadas ao projeto: `motion` (animações), `three` + `@types/three` (cena 3D). `recharts`, Radix e `sonner` já existiam.",
  "- Movimento: `useDs()` / `DsProvider` unem o interruptor de movimento e `prefers-reduced-motion` (lido após a hidratação).", "",
  "## Índice de efeitos", "",
  "| ID | Nome | Categoria | Arquivos principais | Documento |", "|---|---|---|---|---|",
  ...EFFECTS.map((e) => `| ${e.id} | ${e.name} | ${CATEGORY_LABEL[e.category]} | ${e.files.filter((f) => !f.endsWith(".css")).slice(0, 2).map((f) => `\`${f}\``).join(", ") || e.files.slice(0, 1).map((f) => `\`${f}\``).join("")} | [${e.id}.md](./src/design-system/documentation/effects/${e.id}.md) |`), "",
  "## Por categoria", "",
  ...Object.entries(byCat).flatMap(([c, list]) => [`### ${CATEGORY_LABEL[c]}`, "", ...list.map((e) => `- [${e.id}](./src/design-system/documentation/effects/${e.id}.md) · ${e.name}`), ""]),
  "## Linguagem visual (receitas de combinação)", "",
  "Combine efeitos para reproduzir a identidade do Premium UI Lab (roxo/violeta/magenta com ciano, vidro e luz):", "",
  "| Estética pedida | Efeitos a consultar |", "|---|---|",
  "| Holográfica + glassmorphism + luz violeta + partículas flutuantes | EFFECT-011, EFFECT-010, EFFECT-012, EFFECT-001, EFFECT-006, EFFECT-005, EFFECT-055 |",
  "| Hero futurista | EFFECT-001, EFFECT-048, EFFECT-036, EFFECT-035, EFFECT-040, EFFECT-019, EFFECT-053 |",
  "| Cards premium com profundidade | EFFECT-010, EFFECT-012, EFFECT-013, EFFECT-014, EFFECT-018, EFFECT-016 |",
  "| Botões com personalidade | EFFECT-021, EFFECT-022, EFFECT-024, EFFECT-019, EFFECT-020, EFFECT-027 |",
  "| Fundo vivo de página | EFFECT-001, EFFECT-002, EFFECT-003, EFFECT-004, EFFECT-009 |",
  "| Dashboard/SaaS | EFFECT-050, EFFECT-049, EFFECT-044, EFFECT-045, EFFECT-051, EFFECT-052 |",
  "| Entradas e transições | EFFECT-034, EFFECT-035, EFFECT-037, EFFECT-017, EFFECT-033 |", "",
  "### Identidade, paleta e profundidade", "",
  "- **Identidade:** meia-noite digital (`--ds-background`), vidro violeta (`--ds-card`), primário elétrico (`--ds-primary`), realces ciano/magenta, esmeralda para sucesso e âmbar para alerta.",
  "- **Tipografia:** Manrope (títulos), DM Sans (texto), IBM Plex Mono (metadados, caixa alta com tracking).",
  "- **Profundidade e camadas:** vidro com blur 14–20 px + reflexo; sombras com glow na cor do item; transform 3D com perspectiva 800–1200 px; filhos em `translateZ`.",
  "- **Padrões de movimento:** easing `[0.22, 1, 0.36, 1]`, springs 180/22 (tilt), 240/18 (magnético), 380/32 (layout), entradas 0,65–0,8 s, loops ambientes 6–18 s, tudo pausável.", "",
  "### Tokens (`src/design-system/styles/tokens.css`)", "", "| Token | Valor |", "|---|---|", ...tokenRows, "",
  "## Cobertura", "", "Veja `VISUAL_EFFECTS_INVENTORY.md` (status por efeito e por demonstração) e `src/test/design-system.test.ts` (conferência automática catálogo × código × documentação × Showcase).", "",
].join("\n");
writeFileSync(join(ROOT, "VISUAL_EFFECTS_LIBRARY.md"), lib);

/* ───── inventário ───── */
const rows = EFFECTS.map((e) => {
  const fileOk = e.files.every((f) => existsSync(join(DS, f)));
  const docOk = existsSync(join(DOC_DIR, `${e.id}.md`));
  const demoOk = true; // conferido pelo teste: todo efeito tem demonstração em showcase/demos.tsx
  const st = statusOf(e.id, fileOk, docOk, demoOk);
  return { e, fileOk, docOk, demoOk, st };
});
const demoRows = DEMOS.map((d) => {
  const sts = d.effects.map((id) => rows.find((r) => r.e.id === id)?.st ?? "Pendente");
  const all = (s) => sts.every((x) => x === s);
  const st = sts.includes("Pendente") ? "Pendente" : all("Testado") ? "Testado" : sts.every((x) => x.startsWith("Testado") || x === "Documentado") ? (sts.some((x) => x === "Testado") ? "Testado (parcial)" : "Testado (só renderização)") : "Implementado";
  return { d, st };
});
const count = (list, key) => list.filter((r) => r[key ?? "st"] === undefined).length;
const tally = (list) => list.reduce((a, r) => ((a[r.st] = (a[r.st] ?? 0) + 1), a), {});
const inv = [
  "# VISUAL_EFFECTS_INVENTORY — Inventário de cobertura", "",
  `> Gerado por \`node scripts/build-effects-docs.mjs\`. Estados: Identificado → Em extração → Extraído → Implementado → Documentado → Testado (ou Pendente). **Testado** = renderização no Chromium sem erro de console **e** pelo menos uma interação verificada; **Testado (só renderização)** = só abriu e renderizou, sem interação conferida. Só aparece com resultado registrado em \`src/design-system/documentation/test-results.json\` (${tests.geradoEm ? `gerado em ${tests.geradoEm}` : "ainda não gerado"}).`, "",
  `## Resumo`, "", `- Demonstrações originais identificadas: **${DEMOS.length}**`, `- Efeitos individuais extraídos e catalogados: **${EFFECTS.length}**`, `- Efeitos por estado: ${Object.entries(tally(rows)).map(([k, v]) => `${k}: ${v}`).join(" · ")}`, `- Demonstrações por estado: ${Object.entries(tally(demoRows)).map(([k, v]) => `${k}: ${v}`).join(" · ")}`, "",
  "## Efeitos", "",
  "| ID | Nome | Origem | Categoria | Arquivo de implementação | Código extraído | Documentação | Demonstração visual | Teste realizado | Status |", "|---|---|---|---|---|---|---|---|---|---|",
  ...rows.map(({ e, fileOk, docOk, demoOk, st }) => `| ${e.id} | ${e.name} | ${e.origin.slice(0, 2).map((o) => `\`${o.split(" ")[0]}\``).join(", ")} | ${CATEGORY_LABEL[e.category]} | ${e.files.filter((f) => !f.endsWith(".css")).slice(0, 2).map((f) => `\`${f}\``).join(", ") || `\`${e.files[0]}\``} | ${fileOk ? "sim" : "não"} | ${docOk ? `[sim](./src/design-system/documentation/effects/${e.id}.md)` : "não"} | ${demoOk ? `sim (\`/efeitos#${e.id}\`)` : "não"} | ${testLabel(e.id)} | ${st} |`), "",
  "## Demonstrações originais (Premium UI Lab)", "",
  "| ID | Demonstração | Coleção | Origem | Efeitos extraídos dela | Status |", "|---|---|---|---|---|---|",
  ...demoRows.map(({ d, st }) => `| ${d.id} | ${d.name} | ${d.collection} | \`${d.origin}\` | ${d.effects.join(", ")} | ${st} |`), "",
  "## Conferência de cobertura", "",
  `- Efeitos no catálogo: ${EFFECTS.length}; documentos de efeito gerados: ${readdirSync(DOC_DIR).filter((f) => f.endsWith(".md")).length}.`,
  `- Demonstrações sem nenhum efeito associado: ${DEMOS.filter((d) => !d.effects.length).length}.`,
  `- Efeitos que não aparecem em nenhuma demonstração original: ${EFFECTS.filter((e) => !demoOf(e.id).length).map((e) => e.id).join(", ") || "nenhum"}.`,
  `- Arquivos citados no catálogo que não existem: ${EFFECTS.flatMap((e) => e.files.filter((f) => !existsSync(join(DS, f))).map((f) => `${e.id}:${f}`)).join(", ") || "nenhum"}.`,
  "- A conferência entre catálogo, código, documentação e Showcase também roda como teste automático (`npm test`).", "",
].join("\n");
writeFileSync(join(ROOT, "VISUAL_EFFECTS_INVENTORY.md"), inv);
console.log(`ok: ${EFFECTS.length} efeitos, ${DEMOS.length} demonstrações; status: ${JSON.stringify(tally(rows))}`);
