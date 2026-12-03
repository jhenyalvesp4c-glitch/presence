# VISUAL_EFFECTS_INVENTORY — Inventário de cobertura

> Gerado por `node scripts/build-effects-docs.mjs`. Estados: Identificado → Em extração → Extraído → Implementado → Documentado → Testado (ou Pendente). **Testado** = renderização no Chromium sem erro de console **e** pelo menos uma interação verificada; **Testado (só renderização)** = só abriu e renderizou, sem interação conferida. Só aparece com resultado registrado em `src/design-system/documentation/test-results.json` (gerado em 2026-12-03).

## Resumo

- Demonstrações originais identificadas: **42**
- Efeitos individuais extraídos e catalogados: **61**
- Efeitos por estado: Testado (só renderização): 37 · Testado: 24
- Demonstrações por estado: Testado (parcial): 18 · Testado (só renderização): 12 · Testado: 12

## Efeitos

| ID | Nome | Origem | Categoria | Arquivo de implementação | Código extraído | Documentação | Demonstração visual | Teste realizado | Status |
|---|---|---|---|---|---|---|---|---|---|
| EFFECT-001 | Living Atmosphere (ondas + partículas em canvas) | `src/components/lab/atmosphere.tsx`, `src/styles.css` | Backgrounds | `effects/living-atmosphere.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-001.md) | sim (`/efeitos#EFFECT-001`) | renderização ✓ | Testado (só renderização) |
| EFFECT-002 | Luz do ponteiro na atmosfera | `src/components/lab/atmosphere.tsx`, `src/styles.css` | Lighting | `effects/living-atmosphere.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-002.md) | sim (`/efeitos#EFFECT-002`) | renderização ✓ | Testado (só renderização) |
| EFFECT-003 | Aurora | `src/components/lab/effects.tsx`, `src/styles.css` | Backgrounds | `effects/ambient-background.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-003.md) | sim (`/efeitos#EFFECT-003`) | renderização ✓ | Testado (só renderização) |
| EFFECT-004 | Mesh gradient | `src/components/lab/effects.tsx`, `src/styles.css` | Backgrounds | `effects/ambient-background.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-004.md) | sim (`/efeitos#EFFECT-004`) | renderização ✓ | Testado (só renderização) |
| EFFECT-005 | Partículas em CSS | `src/components/lab/effects.tsx`, `src/styles.css` | Particles | `effects/ambient-background.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-005.md) | sim (`/efeitos#EFFECT-005`) | renderização ✓ | Testado (só renderização) |
| EFFECT-006 | Partículas em canvas (com cruzes de mira) | `src/components/lab/atmosphere.tsx` | Particles | `effects/living-atmosphere.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-006.md) | sim (`/efeitos#EFFECT-006`) | renderização ✓ | Testado (só renderização) |
| EFFECT-007 | Luz que segue o cursor (PointerSurface) | `src/components/lab/effects.tsx`, `src/styles.css` | Cursor Effects | `effects/pointer-surface.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-007.md) | sim (`/efeitos#EFFECT-007`) | renderização ✓; luz segue o cursor ✓ | Testado |
| EFFECT-008 | Ambiente com luzes nos cantos | `src/styles.css` | Backgrounds | `styles/backgrounds.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-008.md) | sim (`/efeitos#EFFECT-008`) | renderização ✓ | Testado (só renderização) |
| EFFECT-009 | Grade de fundo (preview-grid) | `src/styles.css` | Backgrounds | `styles/backgrounds.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-009.md) | sim (`/efeitos#EFFECT-009`) | renderização ✓ | Testado (só renderização) |
| EFFECT-010 | Glass surface (vidro) | `src/components/lab/previews.tsx`, `src/styles.css` | Glassmorphism | `components/glass-sample.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-010.md) | sim (`/efeitos#EFFECT-010`) | renderização ✓ | Testado (só renderização) |
| EFFECT-011 | Superfície holográfica | `src/components/lab/previews.tsx`, `src/styles.css` | Holographic Effects | `components/glass-sample.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-011.md) | sim (`/efeitos#EFFECT-011`) | renderização ✓ | Testado (só renderização) |
| EFFECT-012 | TiltSurface (inclinação 3D) | `src/components/lab/effects.tsx`, `src/styles.css` | 3D Effects | `effects/tilt-surface.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-012.md) | sim (`/efeitos#EFFECT-012`) | renderização ✓; inclina com o mouse ✓ | Testado |
| EFFECT-013 | Holofote do cursor no card | `src/styles.css`, `src/components/lab/effects.tsx` | Cursor Effects | `effects/tilt-surface.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-013.md) | sim (`/efeitos#EFFECT-013`) | renderização ✓ | Testado (só renderização) |
| EFFECT-014 | Borda de gradiente no hover (spectrum) | `src/styles.css` | Borders & Gradients | `styles/glass.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-014.md) | sim (`/efeitos#EFFECT-014`) | renderização ✓ | Testado (só renderização) |
| EFFECT-015 | Borda viva (conic-gradient girando) | `src/components/lab/category-demos.tsx`, `src/styles.css` | Borders & Gradients | `effects/edge-card.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-015.md) | sim (`/efeitos#EFFECT-015`) | renderização ✓ | Testado (só renderização) |
| EFFECT-016 | Camadas em perspectiva | `src/components/lab/previews.tsx`, `src/components/lab/category-demos.tsx` | 3D Effects | `effects/perspective-tile.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-016.md) | sim (`/efeitos#EFFECT-016`) | renderização ✓ | Testado (só renderização) |
| EFFECT-017 | Flip de card (rotateY) | `src/components/lab/category-demos.tsx` | Transitions | `effects/flip-card.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-017.md) | sim (`/efeitos#EFFECT-017`) | renderização ✓; vira o card ✓ | Testado |
| EFFECT-018 | Elevação da prévia no hover | `src/styles.css` | Hover Effects | `styles/glass.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-018.md) | sim (`/efeitos#EFFECT-018`) | renderização ✓ | Testado (só renderização) |
| EFFECT-019 | MagneticButton | `src/components/lab/effects.tsx`, `src/components/ui/button.tsx` | Buttons | `effects/magnetic-button.tsx`, `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-019.md) | sim (`/efeitos#EFFECT-019`) | renderização ✓; é atraído pelo ponteiro ✓ | Testado |
| EFFECT-020 | RippleButton | `src/components/lab/effects.tsx` | Microinteractions | `effects/ripple-button.tsx`, `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-020.md) | sim (`/efeitos#EFFECT-020`) | renderização ✓; cria a onda no clique ✓ | Testado |
| EFFECT-021 | Botão neon | `src/styles.css`, `src/components/ui/button.tsx` | Buttons | `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-021.md) | sim (`/efeitos#EFFECT-021`) | renderização ✓ | Testado (só renderização) |
| EFFECT-022 | Botão de vidro | `src/styles.css`, `src/components/ui/button.tsx` | Buttons | `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-022.md) | sim (`/efeitos#EFFECT-022`) | renderização ✓ | Testado (só renderização) |
| EFFECT-023 | Botão violeta | `src/styles.css`, `src/components/ui/button.tsx` | Buttons | `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-023.md) | sim (`/efeitos#EFFECT-023`) | renderização ✓ | Testado (só renderização) |
| EFFECT-024 | Brilho que varre o botão | `src/styles.css` | Hover Effects | `styles/buttons.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-024.md) | sim (`/efeitos#EFFECT-024`) | renderização ✓ | Testado (só renderização) |
| EFFECT-025 | Botão com estados de carregamento | `src/components/lab/category-demos.tsx` | Microinteractions | `effects/loading-button.tsx`, `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-025.md) | sim (`/efeitos#EFFECT-025`) | renderização ✓; carregando → concluído ✓ | Testado |
| EFFECT-026 | Botão de alternar com brilho | `src/components/lab/category-demos.tsx` | Microinteractions | `effects/glow-toggle-button.tsx`, `components/ds-button.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-026.md) | sim (`/efeitos#EFFECT-026`) | renderização ✓; alterna aria-pressed ✓ | Testado |
| EFFECT-027 | Microinteração dos ícones | `src/styles.css` | Microinteractions | `styles/buttons.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-027.md) | sim (`/efeitos#EFFECT-027`) | renderização ✓ | Testado (só renderização) |
| EFFECT-028 | Controle segmentado | `src/styles.css` | Microinteractions | `styles/buttons.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-028.md) | sim (`/efeitos#EFFECT-028`) | renderização ✓; troca o item ativo ✓ | Testado |
| EFFECT-029 | Floating spring (quadrado flutuante) | `src/components/lab/category-demos.tsx`, `src/components/lab/previews.tsx` | Motion Design | `effects/floating-square.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-029.md) | sim (`/efeitos#EFFECT-029`) | renderização ✓ | Testado (só renderização) |
| EFFECT-030 | Órbitas com satélite | `src/styles.css` | Motion Design | `effects/floating-square.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-030.md) | sim (`/efeitos#EFFECT-030`) | renderização ✓ | Testado (só renderização) |
| EFFECT-031 | Tipografia cinética | `src/components/lab/category-demos.tsx` | Typography | `effects/kinetic-text.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-031.md) | sim (`/efeitos#EFFECT-031`) | renderização ✓; repete a entrada ✓ | Testado |
| EFFECT-032 | Contador animado | `src/components/lab/category-demos.tsx` | Motion Design | `effects/animated-counter.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-032.md) | sim (`/efeitos#EFFECT-032`) | renderização ✓; conta até 1.284 ✓ | Testado |
| EFFECT-033 | Transição entre estados | `src/components/lab/category-demos.tsx` | Transitions | `effects/state-transition.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-033.md) | sim (`/efeitos#EFFECT-033`) | renderização ✓; troca de estado ✓ | Testado |
| EFFECT-034 | Reveal ao rolar | `src/components/lab/effects.tsx` | Scroll Animations | `effects/reveal.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-034.md) | sim (`/efeitos#EFFECT-034`) | renderização ✓ | Testado (só renderização) |
| EFFECT-035 | Entrada em sequência do hero | `src/components/lab/overview.tsx` | Motion Design | `effects/staggered-entrance.tsx`, `components/overview-hero.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-035.md) | sim (`/efeitos#EFFECT-035`) | renderização ✓ | Testado (só renderização) |
| EFFECT-036 | Paralaxe de rolagem | `src/components/lab/overview.tsx` | Scroll Animations | `effects/scroll-parallax.tsx`, `components/overview-hero.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-036.md) | sim (`/efeitos#EFFECT-036`) | renderização ✓ | Testado (só renderização) |
| EFFECT-037 | Transição de página | `src/components/lab/lab-shell.tsx` | Transitions | `effects/page-transition.tsx`, `components/shell/ds-shell.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-037.md) | sim (`/efeitos#EFFECT-037`) | renderização ✓; troca de página ✓ | Testado |
| EFFECT-038 | Indicador de navegação com layout compartilhado | `src/components/lab/lab-shell.tsx`, `src/styles.css` | Layout & Navigation | `components/shell/nav-rail.tsx`, `components/shell/ds-shell.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-038.md) | sim (`/efeitos#EFFECT-038`) | renderização ✓; indicador muda de item ✓ | Testado |
| EFFECT-039 | Brilho que cruza o item ativo | `src/styles.css` | Microinteractions | `components/shell/nav-rail.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-039.md) | sim (`/efeitos#EFFECT-039`) | renderização ✓ | Testado (só renderização) |
| EFFECT-040 | Texto com gradiente espectral | `src/styles.css` | Typography | `effects/spectrum-text.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-040.md) | sim (`/efeitos#EFFECT-040`) | renderização ✓ | Testado (só renderização) |
| EFFECT-041 | Logo flutuante (brand hover) | `src/styles.css` | Motion Design | `components/shell/nav-rail.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-041.md) | sim (`/efeitos#EFFECT-041`) | renderização ✓ | Testado (só renderização) |
| EFFECT-042 | Ponto de status respirando | `src/styles.css` | Microinteractions | `styles/motion.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-042.md) | sim (`/efeitos#EFFECT-042`) | renderização ✓ | Testado (só renderização) |
| EFFECT-043 | Mini gráfico com linha que se desenha | `src/components/lab/previews.tsx`, `src/styles.css` | Data Visualization | `components/mini-chart.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-043.md) | sim (`/efeitos#EFFECT-043`) | renderização ✓ | Testado (só renderização) |
| EFFECT-044 | Elevação em cards de métrica | `src/styles.css` | Hover Effects | `styles/saas.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-044.md) | sim (`/efeitos#EFFECT-044`) | renderização ✓ | Testado (só renderização) |
| EFFECT-045 | Kanban com arrastar e animação de layout | `src/components/lab/saas-demos.tsx` | Microinteractions | `components/saas/kanban-demo.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-045.md) | sim (`/efeitos#EFFECT-045`) | renderização ✓; avança uma tarefa ✓ | Testado |
| EFFECT-046 | Balões de chat animados | `src/components/lab/saas-demos.tsx` | Transitions | `components/saas/chat-demo.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-046.md) | sim (`/efeitos#EFFECT-046`) | renderização ✓; envia mensagem ✓ | Testado |
| EFFECT-047 | Formulário com confirmação animada | `src/components/lab/saas-demos.tsx` | Transitions | `components/saas/form-demo.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-047.md) | sim (`/efeitos#EFFECT-047`) | renderização ✓; confirma o convite ✓ | Testado |
| EFFECT-048 | SculptureScene (Three.js) | `src/components/lab/sculpture-scene.tsx`, `src/styles.css` | 3D Effects | `effects/sculpture-scene.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-048.md) | sim (`/efeitos#EFFECT-048`) | renderização ✓ | Testado (só renderização) |
| EFFECT-049 | RevenueChart (Recharts temático) | `src/components/lab/saas-demos.tsx` | Data Visualization | `components/saas/revenue-chart.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-049.md) | sim (`/efeitos#EFFECT-049`) | renderização ✓ | Testado (só renderização) |
| EFFECT-050 | Dashboard de demonstração | `src/components/lab/saas-demos.tsx` | Cards | `components/saas/dashboard-demo.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-050.md) | sim (`/efeitos#EFFECT-050`) | renderização ✓; alterna período ✓ | Testado |
| EFFECT-051 | Sidebar e topbar de vidro retráteis | `src/components/lab/lab-shell.tsx`, `src/styles.css` | Layout & Navigation | `components/shell/ds-shell.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-051.md) | sim (`/efeitos#EFFECT-051`) | renderização ✓; recolhe a sidebar ✓ | Testado |
| EFFECT-052 | Paleta de comandos (Ctrl/⌘ K opcional) | `src/components/lab/lab-shell.tsx` | Layout & Navigation | `components/shell/ds-shell.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-052.md) | sim (`/efeitos#EFFECT-052`) | renderização ✓; botão de busca abre a paleta ✓ | Testado |
| EFFECT-053 | Faixa de números (stat strip) | `src/components/lab/overview.tsx`, `src/styles.css` | Cards | `components/stat-strip.tsx`, `components/overview-hero.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-053.md) | sim (`/efeitos#EFFECT-053`) | renderização ✓ | Testado (só renderização) |
| EFFECT-054 | Galeria com filtros e favoritos | `src/components/lab/previews.tsx` | Cards | `components/library-grid.tsx`, `components/collection-preview.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-054.md) | sim (`/efeitos#EFFECT-054`) | renderização ✓; filtra a galeria ✓ | Testado |
| EFFECT-055 | Tokens de cor (OKLCH) | `src/styles.css`, `src/components/lab/documentation.tsx` | Design Tokens | `components/token-explorer.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-055.md) | sim (`/efeitos#EFFECT-055`) | renderização ✓ | Testado (só renderização) |
| EFFECT-056 | Sistema tipográfico | `src/styles.css`, `src/components/lab/documentation.tsx` | Typography | `styles/tokens.css` | sim | [sim](./src/design-system/documentation/effects/EFFECT-056.md) | sim (`/efeitos#EFFECT-056`) | renderização ✓ | Testado (só renderização) |
| EFFECT-057 | Tokens de ritmo e movimento | `src/components/lab/documentation.tsx`, `src/lib/lab-data.ts` | Design Tokens | `components/token-explorer.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-057.md) | sim (`/efeitos#EFFECT-057`) | renderização ✓ | Testado (só renderização) |
| EFFECT-058 | Sistema de movimento reduzido | `src/hooks/use-lab-reduced-motion.ts`, `src/components/lab/lab-context.tsx` | Accessibility & Performance | `hooks/use-reduced-motion.ts`, `hooks/ds-provider.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-058.md) | sim (`/efeitos#EFFECT-058`) | renderização ✓; interruptor liga/desliga o movimento ✓ | Testado |
| EFFECT-059 | Visualizador de código com copiar | `src/components/lab/code-dialog.tsx`, `src/lib/lab-data.ts` | Microinteractions | `components/code-dialog.tsx`, `data/lab-data.ts` | sim | [sim](./src/design-system/documentation/effects/EFFECT-059.md) | sim (`/efeitos#EFFECT-059`) | renderização ✓; abre o código e copia ✓ | Testado |
| EFFECT-060 | Portal de energia (card de clique) | `src/components/lab/futuristic-interactions.tsx`, `src/styles.css` | Cards | `effects/energy-portal.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-060.md) | sim (`/efeitos#EFFECT-060`) | renderização ✓; clique abre o portal (aria-pressed, "Núcleo sincronizado") ✓; clique fecha ("Portal em espera") ✓ | Testado |
| EFFECT-061 | Reconstrução digital (card que se fragmenta) | `src/components/lab/futuristic-interactions.tsx`, `src/styles.css` | Cards | `effects/digital-rebuild.tsx` | sim | [sim](./src/design-system/documentation/effects/EFFECT-061.md) | sim (`/efeitos#EFFECT-061`) | renderização ✓; clique gera 22 fragmentos ✓; reconstrói ("Nova frequência") e restaura ("Matéria digital") ✓ | Testado |

## Demonstrações originais (Premium UI Lab)

| ID | Demonstração | Coleção | Origem | Efeitos extraídos dela | Status |
|---|---|---|---|---|---|
| DEMO-01 | Hero da visão geral (atmosfera, cubo 3D, entradas, parallax) | Visão geral | `src/components/lab/overview.tsx` | EFFECT-001, EFFECT-002, EFFECT-006, EFFECT-019, EFFECT-028, EFFECT-035, EFFECT-036, EFFECT-040, EFFECT-042, EFFECT-048, EFFECT-054 | Testado (parcial) |
| DEMO-02 | Faixa de números (stat strip) | Visão geral | `src/components/lab/overview.tsx` | EFFECT-034, EFFECT-044, EFFECT-053 | Testado (só renderização) |
| DEMO-03 | Galeria · Glassmorphism | Galeria | `src/components/lab/previews.tsx` | EFFECT-008, EFFECT-010, EFFECT-012, EFFECT-013, EFFECT-014, EFFECT-018, EFFECT-034, EFFECT-054 | Testado (parcial) |
| DEMO-04 | Galeria · Botões & interações | Galeria | `src/components/lab/previews.tsx` | EFFECT-009, EFFECT-012, EFFECT-014, EFFECT-018, EFFECT-019, EFFECT-020, EFFECT-027, EFFECT-034, EFFECT-054 | Testado (parcial) |
| DEMO-05 | Galeria · Motion design | Galeria | `src/components/lab/previews.tsx` | EFFECT-009, EFFECT-014, EFFECT-018, EFFECT-029, EFFECT-030, EFFECT-054 | Testado (parcial) |
| DEMO-06 | Galeria · Backgrounds & luz (aurora) | Galeria | `src/components/lab/previews.tsx` | EFFECT-003, EFFECT-014, EFFECT-018, EFFECT-054 | Testado (parcial) |
| DEMO-07 | Galeria · Componentes SaaS (mini gráfico) | Galeria | `src/components/lab/previews.tsx` | EFFECT-014, EFFECT-018, EFFECT-043, EFFECT-054 | Testado (parcial) |
| DEMO-08 | Galeria · Experimental (perspectiva) | Galeria | `src/components/lab/previews.tsx` | EFFECT-009, EFFECT-012, EFFECT-014, EFFECT-016, EFFECT-018, EFFECT-054 | Testado (parcial) |
| DEMO-09 | Playground da visão geral (dashboard compacto) | Visão geral | `src/components/lab/overview.tsx` | EFFECT-034, EFFECT-044, EFFECT-050 | Testado (parcial) |
| DEMO-10 | Cards · Glass surface | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-008, EFFECT-010, EFFECT-013 | Testado (só renderização) |
| DEMO-11 | Cards · Iluminação dinâmica | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-007, EFFECT-009, EFFECT-012 | Testado (parcial) |
| DEMO-12 | Cards · Borda viva | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-009, EFFECT-015 | Testado (só renderização) |
| DEMO-13 | Cards · Camadas & estados (flip) | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-008, EFFECT-010, EFFECT-017, EFFECT-022 | Testado (parcial) |
| DEMO-14 | Botões · Magnetic button | Botões & interações | `src/components/lab/category-demos.tsx` | EFFECT-019, EFFECT-021, EFFECT-024 | Testado (parcial) |
| DEMO-15 | Botões · Ripple effect | Botões & interações | `src/components/lab/category-demos.tsx` | EFFECT-020, EFFECT-023, EFFECT-024 | Testado (parcial) |
| DEMO-16 | Botões · Estados de carregamento | Botões & interações | `src/components/lab/category-demos.tsx` | EFFECT-021, EFFECT-025 | Testado (parcial) |
| DEMO-17 | Botões · Glow & toggle | Botões & interações | `src/components/lab/category-demos.tsx` | EFFECT-022, EFFECT-026 | Testado (parcial) |
| DEMO-18 | Motion · Floating spring | Motion design | `src/components/lab/category-demos.tsx` | EFFECT-029, EFFECT-030 | Testado (só renderização) |
| DEMO-19 | Motion · Kinetic typography | Motion design | `src/components/lab/category-demos.tsx` | EFFECT-031 | Testado |
| DEMO-20 | Motion · Animated counter | Motion design | `src/components/lab/category-demos.tsx` | EFFECT-032 | Testado |
| DEMO-21 | Motion · Transições entre estados | Motion design | `src/components/lab/category-demos.tsx` | EFFECT-033 | Testado |
| DEMO-22 | Backgrounds · Aurora | Backgrounds & luz | `src/components/lab/category-demos.tsx` | EFFECT-003 | Testado (só renderização) |
| DEMO-23 | Backgrounds · Mesh gradient | Backgrounds & luz | `src/components/lab/category-demos.tsx` | EFFECT-004 | Testado (só renderização) |
| DEMO-24 | Backgrounds · Partículas | Backgrounds & luz | `src/components/lab/category-demos.tsx` | EFFECT-005 | Testado (só renderização) |
| DEMO-25 | Backgrounds · Cursor-following light (com intensidade e movimento) | Backgrounds & luz | `src/components/lab/category-demos.tsx` | EFFECT-007, EFFECT-058 | Testado |
| DEMO-26 | SaaS · Dashboard (métricas, gráfico, tabela) | Componentes SaaS | `src/components/lab/saas-demos.tsx` | EFFECT-028, EFFECT-042, EFFECT-044, EFFECT-049, EFFECT-050 | Testado (parcial) |
| DEMO-27 | SaaS · Kanban | Componentes SaaS | `src/components/lab/saas-demos.tsx` | EFFECT-044, EFFECT-045 | Testado (parcial) |
| DEMO-28 | SaaS · Chat | Componentes SaaS | `src/components/lab/saas-demos.tsx` | EFFECT-046 | Testado |
| DEMO-29 | SaaS · Formulário | Componentes SaaS | `src/components/lab/saas-demos.tsx` | EFFECT-047 | Testado |
| DEMO-30 | Experimental · Sculpture playground (Three.js) | Experimental | `src/components/lab/category-demos.tsx` | EFFECT-042, EFFECT-048 | Testado (só renderização) |
| DEMO-31 | Experimental · Holographic surface | Experimental | `src/components/lab/category-demos.tsx` | EFFECT-011 | Testado (só renderização) |
| DEMO-32 | Experimental · Perspective layers | Experimental | `src/components/lab/category-demos.tsx` | EFFECT-012, EFFECT-016 | Testado (parcial) |
| DEMO-33 | Tokens · Explorador (paleta, tipografia, ritmo, uso semântico) | Design tokens | `src/components/lab/documentation.tsx` | EFFECT-055, EFFECT-056, EFFECT-057 | Testado (só renderização) |
| DEMO-34 | Documentação · Stack, estrutura e como reutilizar | Documentação | `src/components/lab/documentation.tsx` | EFFECT-056 | Testado (só renderização) |
| DEMO-35 | Shell · Sidebar, navegação e marca | Shell | `src/components/lab/lab-shell.tsx` | EFFECT-001, EFFECT-027, EFFECT-038, EFFECT-039, EFFECT-041, EFFECT-042, EFFECT-051 | Testado (parcial) |
| DEMO-36 | Shell · Paleta de comandos | Shell | `src/components/lab/lab-shell.tsx` | EFFECT-052 | Testado |
| DEMO-37 | Shell · Preferências, notificações e favoritos | Shell | `src/components/lab/lab-shell.tsx` | EFFECT-051, EFFECT-058 | Testado |
| DEMO-38 | Shell · Transição de página e rodapé | Shell | `src/components/lab/lab-shell.tsx` | EFFECT-037, EFFECT-051 | Testado |
| DEMO-39 | Atmosfera viva do fundo da página | Shell | `src/components/lab/atmosphere.tsx` | EFFECT-001, EFFECT-002, EFFECT-006 | Testado (só renderização) |
| DEMO-40 | Janela de código com copiar | Shell | `src/components/lab/code-dialog.tsx` | EFFECT-059 | Testado |
| DEMO-41 | Cards · Portal de energia | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-060 | Testado |
| DEMO-42 | Cards · Reconstrução digital | Cards & superfícies | `src/components/lab/category-demos.tsx` | EFFECT-061 | Testado |

## Conferência de cobertura

- Efeitos no catálogo: 61; documentos de efeito gerados: 61.
- Demonstrações sem nenhum efeito associado: 0.
- Efeitos que não aparecem em nenhuma demonstração original: nenhum.
- Arquivos citados no catálogo que não existem: nenhum.
- A conferência entre catálogo, código, documentação e Showcase também roda como teste automático (`npm test`).
