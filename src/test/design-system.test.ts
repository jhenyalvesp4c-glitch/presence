import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CATEGORY_LABEL, DEMOS, EFFECTS } from "@/design-system/registry/effects-meta";
import { DEMO_COMPONENTS } from "@/design-system/showcase/demos";

const DS = join(process.cwd(), "src/design-system");

describe("biblioteca visual: catálogo × código × documentação × Showcase", () => {
  it("IDs únicos e sequenciais", () => {
    const ids = EFFECTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id, i) => expect(id).toBe(`EFFECT-${String(i + 1).padStart(3, "0")}`));
    const dids = DEMOS.map((d) => d.id);
    expect(new Set(dids).size).toBe(dids.length);
  });

  it("todo arquivo citado no catálogo existe", () => {
    const missing = EFFECTS.flatMap((e) => e.files.filter((f) => !existsSync(join(DS, f))).map((f) => `${e.id}:${f}`));
    expect(missing).toEqual([]);
  });

  it("todo efeito tem demonstração no Showcase (e nenhuma demonstração sobra)", () => {
    const ids = new Set(EFFECTS.map((e) => e.id));
    expect(EFFECTS.filter((e) => !DEMO_COMPONENTS[e.id]).map((e) => e.id)).toEqual([]);
    expect(Object.keys(DEMO_COMPONENTS).filter((id) => !ids.has(id))).toEqual([]);
    for (const [id, def] of Object.entries(DEMO_COMPONENTS)) if (def.combined) expect(ids.has(def.combined), `${id} → ${def.combined}`).toBe(true);
  });

  it("todo efeito tem documento individual com o código completo", () => {
    for (const e of EFFECTS) {
      const doc = join(DS, "documentation/effects", `${e.id}.md`);
      expect(existsSync(doc), `${e.id} sem documento (rode node scripts/build-effects-docs.mjs)`).toBe(true);
      const text = readFileSync(doc, "utf8");
      for (const f of e.files.filter((x) => /\.(tsx|ts)$/.test(x))) expect(text, `${e.id} não contém ${f}`).toContain(`src/design-system/${f}`);
    }
  });

  it("o manual e o inventário listam todos os efeitos e demonstrações", () => {
    const lib = readFileSync(join(process.cwd(), "VISUAL_EFFECTS_LIBRARY.md"), "utf8");
    const inv = readFileSync(join(process.cwd(), "VISUAL_EFFECTS_INVENTORY.md"), "utf8");
    for (const e of EFFECTS) { expect(lib).toContain(e.id); expect(inv).toContain(e.id); }
    for (const d of DEMOS) expect(inv).toContain(d.id);
  });

  it("relações entre efeitos, demonstrações e categorias são válidas", () => {
    const ids = new Set(EFFECTS.map((e) => e.id)), demos = new Set(DEMOS.map((d) => d.id));
    for (const e of EFFECTS) {
      expect(CATEGORY_LABEL[e.category], e.id).toBeTruthy();
      e.related.forEach((r) => expect(ids.has(r), `${e.id} → ${r}`).toBe(true));
      e.demos.forEach((d) => expect(demos.has(d), `${e.id} → ${d}`).toBe(true));
    }
    for (const d of DEMOS) { expect(d.effects.length, d.id).toBeGreaterThan(0); d.effects.forEach((id) => expect(ids.has(id), `${d.id} → ${id}`).toBe(true)); }
    // as duas direções do vínculo demonstração ↔ efeito têm de bater
    for (const d of DEMOS) for (const id of d.effects) expect(EFFECTS.find((e) => e.id === id)?.demos, `${id} deveria listar ${d.id}`).toContain(d.id);
    for (const e of EFFECTS) for (const d of e.demos) expect(DEMOS.find((x) => x.id === d)?.effects, `${d} deveria listar ${e.id}`).toContain(e.id);
  });

  it("CSS da biblioteca não vaza: sem seletores globais nem variáveis sem prefixo", () => {
    for (const f of readdirSync(join(DS, "styles")).filter((x) => x.endsWith(".css") && x !== "index.css")) {
      const css = readFileSync(join(DS, "styles", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      expect(css, `${f}: var sem --ds-`).not.toMatch(/var\(--(?!ds-)/);
      expect(css, `${f}: propriedade custom sem --ds-`).not.toMatch(/(^|[;{\s])--(?!ds-)[a-z][\w-]*\s*:/m);
      expect(css, `${f}: seletor global`).not.toMatch(/^(body|html|:root\s*\{\s*color-scheme)/m);
    }
  });
});
