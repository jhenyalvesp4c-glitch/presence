# Orion (presence)

As regras do projeto estão em `AGENTS.md` (leia inteiro). Resumo da biblioteca visual:

## Biblioteca visual — consultar antes de desenvolver ou modificar qualquer front-end
- **Skill `visual-intelligence` — use SEMPRE:** ao mexer em qualquer coisa de front-end, mesmo um detalhe, invoque primeiro a skill `visual-intelligence` e aplique os efeitos dela para deixar o sistema mais bonito e futurista. Sem a skill na sessão, use a biblioteca local e avise. Regra completa em `AGENTS.md`.
- **Futurista = interação:** cards que viram ao clicar (EFFECT-017), portal de energia (060), card que se fragmenta e reconstrói (061), cards/botões flutuantes (029/030/019), tilt 3D e borda viva. Detalhes em `AGENTS.md`.
- A biblioteca de efeitos extraída do Premium UI Lab está em `src/design-system/` (catálogo: `src/design-system/registry/effects-meta.ts`; manual: `VISUAL_EFFECTS_LIBRARY.md`; inventário: `VISUAL_EFFECTS_INVENTORY.md`; laboratório ao vivo: `/efeitos`).
- Procure efeitos existentes antes de implementar novos; reutilize os códigos originais; combine efeitos quando o contexto visual permitir; consulte `src/design-system/documentation/effects/` para configurar intensidade, velocidade e comportamento.
- Preserve a identidade visual do sistema (`docs/LINGUAGEM-VISUAL.md`) e evite duplicar implementações.
- Atualize a biblioteca sempre que criar um efeito reutilizável (código + catálogo + demonstração em `showcase/demos.tsx` + `node scripts/build-effects-docs.mjs`); o teste `src/test/design-system.test.ts` confere a sincronia.
