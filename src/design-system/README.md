# Biblioteca visual (design-system)

Extraída do **Premium UI Lab** (repositório `screenshot-match`). Veja `VISUAL_EFFECTS_LIBRARY.md` (manual), `VISUAL_EFFECTS_INVENTORY.md` (cobertura) e a rota **/efeitos** (Showcase ao vivo).

```
effects/        efeitos reutilizáveis (tilt, magnético, ripple, reveal, aurora/mesh/partículas, atmosfera em canvas, cena 3D, borda viva, flip…)
components/     peças compostas (vidro, galeria, SaaS, shell, stat strip, tokens…) e demos por coleção
hooks/          movimento reduzido + provider do interruptor de movimento
styles/         CSS por categoria (prefixo ds-, variáveis --ds-*); index.css importa tudo na ordem certa
registry/       catálogo (effects-meta.ts): fonte única do Showcase, da documentação e do inventário
showcase/       página /efeitos (demos.tsx = uma demonstração por efeito)
documentation/  um .md por efeito (gerado) + test-results.json (resultado dos testes no navegador)
data/           catálogo original de coleções e exemplos de código
```

Uso: `import "@/design-system/styles/index.css"` (uma vez) e envolva a tela com `<DsRoot>`.
Novo efeito: código + CSS (`ds-`) + entrada em `registry/effects-meta.ts` + demo em `showcase/demos.tsx` + `node scripts/build-effects-docs.mjs`.
