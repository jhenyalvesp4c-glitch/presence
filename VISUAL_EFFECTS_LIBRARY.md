# VISUAL_EFFECTS_LIBRARY — Biblioteca visual do Orion (extraída do Premium UI Lab)

> Gerado por `node scripts/build-effects-docs.mjs` a partir do código real e do catálogo (`src/design-system/registry/effects-meta.ts`). **Não edite à mão**: rode o script. 61 efeitos · 42 demonstrações originais.

## Como funciona

- **Código:** `src/design-system/` (efeitos, componentes, hooks, estilos por categoria, tokens, catálogo e documentação).
- **Showcase ao vivo:** rota `/efeitos` (Visual Effects Showcase): busca, filtros, controles de intensidade/velocidade/matiz, comparação, código e relações.
- **Este manual** e **`VISUAL_EFFECTS_INVENTORY.md`** (cobertura). Um documento por efeito, com o código completo, em `src/design-system/documentation/effects/`.

### Usar um efeito

```tsx
import "@/design-system/styles/index.css"; // uma vez, na tela que usa os efeitos
import { DsRoot } from "@/design-system/ds-root";
import { TiltSurface } from "@/design-system/effects/tilt-surface";

<DsRoot>
  <TiltSurface className="ds-glass-sample">…</TiltSurface>
</DsRoot>
```

- Classes têm prefixo `ds-` e variáveis `--ds-*`: nada vaza para o resto do Orion; os tokens do Orion não foram alterados.
- Dependências adicionadas ao projeto: `motion` (animações), `three` + `@types/three` (cena 3D). `recharts`, Radix e `sonner` já existiam.
- Movimento: `useDs()` / `DsProvider` unem o interruptor de movimento e `prefers-reduced-motion` (lido após a hidratação).

## Índice de efeitos

| ID | Nome | Categoria | Arquivos principais | Documento |
|---|---|---|---|---|
| EFFECT-001 | Living Atmosphere (ondas + partículas em canvas) | Backgrounds | `effects/living-atmosphere.tsx` | [EFFECT-001.md](./src/design-system/documentation/effects/EFFECT-001.md) |
| EFFECT-002 | Luz do ponteiro na atmosfera | Lighting | `effects/living-atmosphere.tsx` | [EFFECT-002.md](./src/design-system/documentation/effects/EFFECT-002.md) |
| EFFECT-003 | Aurora | Backgrounds | `effects/ambient-background.tsx` | [EFFECT-003.md](./src/design-system/documentation/effects/EFFECT-003.md) |
| EFFECT-004 | Mesh gradient | Backgrounds | `effects/ambient-background.tsx` | [EFFECT-004.md](./src/design-system/documentation/effects/EFFECT-004.md) |
| EFFECT-005 | Partículas em CSS | Particles | `effects/ambient-background.tsx` | [EFFECT-005.md](./src/design-system/documentation/effects/EFFECT-005.md) |
| EFFECT-006 | Partículas em canvas (com cruzes de mira) | Particles | `effects/living-atmosphere.tsx` | [EFFECT-006.md](./src/design-system/documentation/effects/EFFECT-006.md) |
| EFFECT-007 | Luz que segue o cursor (PointerSurface) | Cursor Effects | `effects/pointer-surface.tsx` | [EFFECT-007.md](./src/design-system/documentation/effects/EFFECT-007.md) |
| EFFECT-008 | Ambiente com luzes nos cantos | Backgrounds | `styles/backgrounds.css` | [EFFECT-008.md](./src/design-system/documentation/effects/EFFECT-008.md) |
| EFFECT-009 | Grade de fundo (preview-grid) | Backgrounds | `styles/backgrounds.css` | [EFFECT-009.md](./src/design-system/documentation/effects/EFFECT-009.md) |
| EFFECT-010 | Glass surface (vidro) | Glassmorphism | `components/glass-sample.tsx` | [EFFECT-010.md](./src/design-system/documentation/effects/EFFECT-010.md) |
| EFFECT-011 | Superfície holográfica | Holographic Effects | `components/glass-sample.tsx` | [EFFECT-011.md](./src/design-system/documentation/effects/EFFECT-011.md) |
| EFFECT-012 | TiltSurface (inclinação 3D) | 3D Effects | `effects/tilt-surface.tsx` | [EFFECT-012.md](./src/design-system/documentation/effects/EFFECT-012.md) |
| EFFECT-013 | Holofote do cursor no card | Cursor Effects | `effects/tilt-surface.tsx` | [EFFECT-013.md](./src/design-system/documentation/effects/EFFECT-013.md) |
| EFFECT-014 | Borda de gradiente no hover (spectrum) | Borders & Gradients | `styles/glass.css` | [EFFECT-014.md](./src/design-system/documentation/effects/EFFECT-014.md) |
| EFFECT-015 | Borda viva (conic-gradient girando) | Borders & Gradients | `effects/edge-card.tsx` | [EFFECT-015.md](./src/design-system/documentation/effects/EFFECT-015.md) |
| EFFECT-016 | Camadas em perspectiva | 3D Effects | `effects/perspective-tile.tsx` | [EFFECT-016.md](./src/design-system/documentation/effects/EFFECT-016.md) |
| EFFECT-017 | Flip de card (rotateY) | Transitions | `effects/flip-card.tsx` | [EFFECT-017.md](./src/design-system/documentation/effects/EFFECT-017.md) |
| EFFECT-018 | Elevação da prévia no hover | Hover Effects | `styles/glass.css` | [EFFECT-018.md](./src/design-system/documentation/effects/EFFECT-018.md) |
| EFFECT-019 | MagneticButton | Buttons | `effects/magnetic-button.tsx`, `components/ds-button.tsx` | [EFFECT-019.md](./src/design-system/documentation/effects/EFFECT-019.md) |
| EFFECT-020 | RippleButton | Microinteractions | `effects/ripple-button.tsx`, `components/ds-button.tsx` | [EFFECT-020.md](./src/design-system/documentation/effects/EFFECT-020.md) |
| EFFECT-021 | Botão neon | Buttons | `components/ds-button.tsx` | [EFFECT-021.md](./src/design-system/documentation/effects/EFFECT-021.md) |
| EFFECT-022 | Botão de vidro | Buttons | `components/ds-button.tsx` | [EFFECT-022.md](./src/design-system/documentation/effects/EFFECT-022.md) |
| EFFECT-023 | Botão violeta | Buttons | `components/ds-button.tsx` | [EFFECT-023.md](./src/design-system/documentation/effects/EFFECT-023.md) |
| EFFECT-024 | Brilho que varre o botão | Hover Effects | `styles/buttons.css` | [EFFECT-024.md](./src/design-system/documentation/effects/EFFECT-024.md) |
| EFFECT-025 | Botão com estados de carregamento | Microinteractions | `effects/loading-button.tsx`, `components/ds-button.tsx` | [EFFECT-025.md](./src/design-system/documentation/effects/EFFECT-025.md) |
| EFFECT-026 | Botão de alternar com brilho | Microinteractions | `effects/glow-toggle-button.tsx`, `components/ds-button.tsx` | [EFFECT-026.md](./src/design-system/documentation/effects/EFFECT-026.md) |
| EFFECT-027 | Microinteração dos ícones | Microinteractions | `styles/buttons.css` | [EFFECT-027.md](./src/design-system/documentation/effects/EFFECT-027.md) |
| EFFECT-028 | Controle segmentado | Microinteractions | `styles/buttons.css` | [EFFECT-028.md](./src/design-system/documentation/effects/EFFECT-028.md) |
| EFFECT-029 | Floating spring (quadrado flutuante) | Motion Design | `effects/floating-square.tsx` | [EFFECT-029.md](./src/design-system/documentation/effects/EFFECT-029.md) |
| EFFECT-030 | Órbitas com satélite | Motion Design | `effects/floating-square.tsx` | [EFFECT-030.md](./src/design-system/documentation/effects/EFFECT-030.md) |
| EFFECT-031 | Tipografia cinética | Typography | `effects/kinetic-text.tsx` | [EFFECT-031.md](./src/design-system/documentation/effects/EFFECT-031.md) |
| EFFECT-032 | Contador animado | Motion Design | `effects/animated-counter.tsx` | [EFFECT-032.md](./src/design-system/documentation/effects/EFFECT-032.md) |
| EFFECT-033 | Transição entre estados | Transitions | `effects/state-transition.tsx` | [EFFECT-033.md](./src/design-system/documentation/effects/EFFECT-033.md) |
| EFFECT-034 | Reveal ao rolar | Scroll Animations | `effects/reveal.tsx` | [EFFECT-034.md](./src/design-system/documentation/effects/EFFECT-034.md) |
| EFFECT-035 | Entrada em sequência do hero | Motion Design | `effects/staggered-entrance.tsx`, `components/overview-hero.tsx` | [EFFECT-035.md](./src/design-system/documentation/effects/EFFECT-035.md) |
| EFFECT-036 | Paralaxe de rolagem | Scroll Animations | `effects/scroll-parallax.tsx`, `components/overview-hero.tsx` | [EFFECT-036.md](./src/design-system/documentation/effects/EFFECT-036.md) |
| EFFECT-037 | Transição de página | Transitions | `effects/page-transition.tsx`, `components/shell/ds-shell.tsx` | [EFFECT-037.md](./src/design-system/documentation/effects/EFFECT-037.md) |
| EFFECT-038 | Indicador de navegação com layout compartilhado | Layout & Navigation | `components/shell/nav-rail.tsx`, `components/shell/ds-shell.tsx` | [EFFECT-038.md](./src/design-system/documentation/effects/EFFECT-038.md) |
| EFFECT-039 | Brilho que cruza o item ativo | Microinteractions | `components/shell/nav-rail.tsx` | [EFFECT-039.md](./src/design-system/documentation/effects/EFFECT-039.md) |
| EFFECT-040 | Texto com gradiente espectral | Typography | `effects/spectrum-text.tsx` | [EFFECT-040.md](./src/design-system/documentation/effects/EFFECT-040.md) |
| EFFECT-041 | Logo flutuante (brand hover) | Motion Design | `components/shell/nav-rail.tsx` | [EFFECT-041.md](./src/design-system/documentation/effects/EFFECT-041.md) |
| EFFECT-042 | Ponto de status respirando | Microinteractions | `styles/motion.css` | [EFFECT-042.md](./src/design-system/documentation/effects/EFFECT-042.md) |
| EFFECT-043 | Mini gráfico com linha que se desenha | Data Visualization | `components/mini-chart.tsx` | [EFFECT-043.md](./src/design-system/documentation/effects/EFFECT-043.md) |
| EFFECT-044 | Elevação em cards de métrica | Hover Effects | `styles/saas.css` | [EFFECT-044.md](./src/design-system/documentation/effects/EFFECT-044.md) |
| EFFECT-045 | Kanban com arrastar e animação de layout | Microinteractions | `components/saas/kanban-demo.tsx` | [EFFECT-045.md](./src/design-system/documentation/effects/EFFECT-045.md) |
| EFFECT-046 | Balões de chat animados | Transitions | `components/saas/chat-demo.tsx` | [EFFECT-046.md](./src/design-system/documentation/effects/EFFECT-046.md) |
| EFFECT-047 | Formulário com confirmação animada | Transitions | `components/saas/form-demo.tsx` | [EFFECT-047.md](./src/design-system/documentation/effects/EFFECT-047.md) |
| EFFECT-048 | SculptureScene (Three.js) | 3D Effects | `effects/sculpture-scene.tsx` | [EFFECT-048.md](./src/design-system/documentation/effects/EFFECT-048.md) |
| EFFECT-049 | RevenueChart (Recharts temático) | Data Visualization | `components/saas/revenue-chart.tsx` | [EFFECT-049.md](./src/design-system/documentation/effects/EFFECT-049.md) |
| EFFECT-050 | Dashboard de demonstração | Cards | `components/saas/dashboard-demo.tsx` | [EFFECT-050.md](./src/design-system/documentation/effects/EFFECT-050.md) |
| EFFECT-051 | Sidebar e topbar de vidro retráteis | Layout & Navigation | `components/shell/ds-shell.tsx` | [EFFECT-051.md](./src/design-system/documentation/effects/EFFECT-051.md) |
| EFFECT-052 | Paleta de comandos (Ctrl/⌘ K opcional) | Layout & Navigation | `components/shell/ds-shell.tsx` | [EFFECT-052.md](./src/design-system/documentation/effects/EFFECT-052.md) |
| EFFECT-053 | Faixa de números (stat strip) | Cards | `components/stat-strip.tsx`, `components/overview-hero.tsx` | [EFFECT-053.md](./src/design-system/documentation/effects/EFFECT-053.md) |
| EFFECT-054 | Galeria com filtros e favoritos | Cards | `components/library-grid.tsx`, `components/collection-preview.tsx` | [EFFECT-054.md](./src/design-system/documentation/effects/EFFECT-054.md) |
| EFFECT-055 | Tokens de cor (OKLCH) | Design Tokens | `components/token-explorer.tsx` | [EFFECT-055.md](./src/design-system/documentation/effects/EFFECT-055.md) |
| EFFECT-056 | Sistema tipográfico | Typography | `styles/tokens.css` | [EFFECT-056.md](./src/design-system/documentation/effects/EFFECT-056.md) |
| EFFECT-057 | Tokens de ritmo e movimento | Design Tokens | `components/token-explorer.tsx` | [EFFECT-057.md](./src/design-system/documentation/effects/EFFECT-057.md) |
| EFFECT-058 | Sistema de movimento reduzido | Accessibility & Performance | `hooks/use-reduced-motion.ts`, `hooks/ds-provider.tsx` | [EFFECT-058.md](./src/design-system/documentation/effects/EFFECT-058.md) |
| EFFECT-059 | Visualizador de código com copiar | Microinteractions | `components/code-dialog.tsx`, `data/lab-data.ts` | [EFFECT-059.md](./src/design-system/documentation/effects/EFFECT-059.md) |
| EFFECT-060 | Portal de energia (card de clique) | Cards | `effects/energy-portal.tsx` | [EFFECT-060.md](./src/design-system/documentation/effects/EFFECT-060.md) |
| EFFECT-061 | Reconstrução digital (card que se fragmenta) | Cards | `effects/digital-rebuild.tsx` | [EFFECT-061.md](./src/design-system/documentation/effects/EFFECT-061.md) |

## Por categoria

### Backgrounds

- [EFFECT-001](./src/design-system/documentation/effects/EFFECT-001.md) · Living Atmosphere (ondas + partículas em canvas)
- [EFFECT-003](./src/design-system/documentation/effects/EFFECT-003.md) · Aurora
- [EFFECT-004](./src/design-system/documentation/effects/EFFECT-004.md) · Mesh gradient
- [EFFECT-008](./src/design-system/documentation/effects/EFFECT-008.md) · Ambiente com luzes nos cantos
- [EFFECT-009](./src/design-system/documentation/effects/EFFECT-009.md) · Grade de fundo (preview-grid)

### Lighting

- [EFFECT-002](./src/design-system/documentation/effects/EFFECT-002.md) · Luz do ponteiro na atmosfera

### Particles

- [EFFECT-005](./src/design-system/documentation/effects/EFFECT-005.md) · Partículas em CSS
- [EFFECT-006](./src/design-system/documentation/effects/EFFECT-006.md) · Partículas em canvas (com cruzes de mira)

### Cursor Effects

- [EFFECT-007](./src/design-system/documentation/effects/EFFECT-007.md) · Luz que segue o cursor (PointerSurface)
- [EFFECT-013](./src/design-system/documentation/effects/EFFECT-013.md) · Holofote do cursor no card

### Glassmorphism

- [EFFECT-010](./src/design-system/documentation/effects/EFFECT-010.md) · Glass surface (vidro)

### Holographic Effects

- [EFFECT-011](./src/design-system/documentation/effects/EFFECT-011.md) · Superfície holográfica

### 3D Effects

- [EFFECT-012](./src/design-system/documentation/effects/EFFECT-012.md) · TiltSurface (inclinação 3D)
- [EFFECT-016](./src/design-system/documentation/effects/EFFECT-016.md) · Camadas em perspectiva
- [EFFECT-048](./src/design-system/documentation/effects/EFFECT-048.md) · SculptureScene (Three.js)

### Borders & Gradients

- [EFFECT-014](./src/design-system/documentation/effects/EFFECT-014.md) · Borda de gradiente no hover (spectrum)
- [EFFECT-015](./src/design-system/documentation/effects/EFFECT-015.md) · Borda viva (conic-gradient girando)

### Transitions

- [EFFECT-017](./src/design-system/documentation/effects/EFFECT-017.md) · Flip de card (rotateY)
- [EFFECT-033](./src/design-system/documentation/effects/EFFECT-033.md) · Transição entre estados
- [EFFECT-037](./src/design-system/documentation/effects/EFFECT-037.md) · Transição de página
- [EFFECT-046](./src/design-system/documentation/effects/EFFECT-046.md) · Balões de chat animados
- [EFFECT-047](./src/design-system/documentation/effects/EFFECT-047.md) · Formulário com confirmação animada

### Hover Effects

- [EFFECT-018](./src/design-system/documentation/effects/EFFECT-018.md) · Elevação da prévia no hover
- [EFFECT-024](./src/design-system/documentation/effects/EFFECT-024.md) · Brilho que varre o botão
- [EFFECT-044](./src/design-system/documentation/effects/EFFECT-044.md) · Elevação em cards de métrica

### Buttons

- [EFFECT-019](./src/design-system/documentation/effects/EFFECT-019.md) · MagneticButton
- [EFFECT-021](./src/design-system/documentation/effects/EFFECT-021.md) · Botão neon
- [EFFECT-022](./src/design-system/documentation/effects/EFFECT-022.md) · Botão de vidro
- [EFFECT-023](./src/design-system/documentation/effects/EFFECT-023.md) · Botão violeta

### Microinteractions

- [EFFECT-020](./src/design-system/documentation/effects/EFFECT-020.md) · RippleButton
- [EFFECT-025](./src/design-system/documentation/effects/EFFECT-025.md) · Botão com estados de carregamento
- [EFFECT-026](./src/design-system/documentation/effects/EFFECT-026.md) · Botão de alternar com brilho
- [EFFECT-027](./src/design-system/documentation/effects/EFFECT-027.md) · Microinteração dos ícones
- [EFFECT-028](./src/design-system/documentation/effects/EFFECT-028.md) · Controle segmentado
- [EFFECT-039](./src/design-system/documentation/effects/EFFECT-039.md) · Brilho que cruza o item ativo
- [EFFECT-042](./src/design-system/documentation/effects/EFFECT-042.md) · Ponto de status respirando
- [EFFECT-045](./src/design-system/documentation/effects/EFFECT-045.md) · Kanban com arrastar e animação de layout
- [EFFECT-059](./src/design-system/documentation/effects/EFFECT-059.md) · Visualizador de código com copiar

### Motion Design

- [EFFECT-029](./src/design-system/documentation/effects/EFFECT-029.md) · Floating spring (quadrado flutuante)
- [EFFECT-030](./src/design-system/documentation/effects/EFFECT-030.md) · Órbitas com satélite
- [EFFECT-032](./src/design-system/documentation/effects/EFFECT-032.md) · Contador animado
- [EFFECT-035](./src/design-system/documentation/effects/EFFECT-035.md) · Entrada em sequência do hero
- [EFFECT-041](./src/design-system/documentation/effects/EFFECT-041.md) · Logo flutuante (brand hover)

### Typography

- [EFFECT-031](./src/design-system/documentation/effects/EFFECT-031.md) · Tipografia cinética
- [EFFECT-040](./src/design-system/documentation/effects/EFFECT-040.md) · Texto com gradiente espectral
- [EFFECT-056](./src/design-system/documentation/effects/EFFECT-056.md) · Sistema tipográfico

### Scroll Animations

- [EFFECT-034](./src/design-system/documentation/effects/EFFECT-034.md) · Reveal ao rolar
- [EFFECT-036](./src/design-system/documentation/effects/EFFECT-036.md) · Paralaxe de rolagem

### Layout & Navigation

- [EFFECT-038](./src/design-system/documentation/effects/EFFECT-038.md) · Indicador de navegação com layout compartilhado
- [EFFECT-051](./src/design-system/documentation/effects/EFFECT-051.md) · Sidebar e topbar de vidro retráteis
- [EFFECT-052](./src/design-system/documentation/effects/EFFECT-052.md) · Paleta de comandos (Ctrl/⌘ K opcional)

### Data Visualization

- [EFFECT-043](./src/design-system/documentation/effects/EFFECT-043.md) · Mini gráfico com linha que se desenha
- [EFFECT-049](./src/design-system/documentation/effects/EFFECT-049.md) · RevenueChart (Recharts temático)

### Cards

- [EFFECT-050](./src/design-system/documentation/effects/EFFECT-050.md) · Dashboard de demonstração
- [EFFECT-053](./src/design-system/documentation/effects/EFFECT-053.md) · Faixa de números (stat strip)
- [EFFECT-054](./src/design-system/documentation/effects/EFFECT-054.md) · Galeria com filtros e favoritos
- [EFFECT-060](./src/design-system/documentation/effects/EFFECT-060.md) · Portal de energia (card de clique)
- [EFFECT-061](./src/design-system/documentation/effects/EFFECT-061.md) · Reconstrução digital (card que se fragmenta)

### Design Tokens

- [EFFECT-055](./src/design-system/documentation/effects/EFFECT-055.md) · Tokens de cor (OKLCH)
- [EFFECT-057](./src/design-system/documentation/effects/EFFECT-057.md) · Tokens de ritmo e movimento

### Accessibility & Performance

- [EFFECT-058](./src/design-system/documentation/effects/EFFECT-058.md) · Sistema de movimento reduzido

## Linguagem visual (receitas de combinação)

Combine efeitos para reproduzir a identidade do Premium UI Lab (roxo/violeta/magenta com ciano, vidro e luz):

| Estética pedida | Efeitos a consultar |
|---|---|
| Holográfica + glassmorphism + luz violeta + partículas flutuantes | EFFECT-011, EFFECT-010, EFFECT-012, EFFECT-001, EFFECT-006, EFFECT-005, EFFECT-055 |
| Hero futurista | EFFECT-001, EFFECT-048, EFFECT-036, EFFECT-035, EFFECT-040, EFFECT-019, EFFECT-053 |
| Cards premium com profundidade | EFFECT-010, EFFECT-012, EFFECT-013, EFFECT-014, EFFECT-018, EFFECT-016 |
| Botões com personalidade | EFFECT-021, EFFECT-022, EFFECT-024, EFFECT-019, EFFECT-020, EFFECT-027 |
| Fundo vivo de página | EFFECT-001, EFFECT-002, EFFECT-003, EFFECT-004, EFFECT-009 |
| Dashboard/SaaS | EFFECT-050, EFFECT-049, EFFECT-044, EFFECT-045, EFFECT-051, EFFECT-052 |
| Entradas e transições | EFFECT-034, EFFECT-035, EFFECT-037, EFFECT-017, EFFECT-033 |

### Identidade, paleta e profundidade

- **Identidade:** meia-noite digital (`--ds-background`), vidro violeta (`--ds-card`), primário elétrico (`--ds-primary`), realces ciano/magenta, esmeralda para sucesso e âmbar para alerta.
- **Tipografia:** Manrope (títulos), DM Sans (texto), IBM Plex Mono (metadados, caixa alta com tracking).
- **Profundidade e camadas:** vidro com blur 14–20 px + reflexo; sombras com glow na cor do item; transform 3D com perspectiva 800–1200 px; filhos em `translateZ`.
- **Padrões de movimento:** easing `[0.22, 1, 0.36, 1]`, springs 180/22 (tilt), 240/18 (magnético), 380/32 (layout), entradas 0,65–0,8 s, loops ambientes 6–18 s, tudo pausável.

### Tokens (`src/design-system/styles/tokens.css`)

| Token | Valor |
|---|---|
| `--ds-background` | `oklch(0.125 0.028 290)` |
| `--ds-foreground` | `oklch(0.95 0.012 290)` |
| `--ds-card` | `oklch(0.185 0.039 292)` |
| `--ds-popover` | `oklch(0.19 0.036 290)` |
| `--ds-primary` | `oklch(0.68 0.23 302)` |
| `--ds-cyan` | `oklch(0.83 0.14 205)` |
| `--ds-magenta` | `oklch(0.67 0.25 325)` |
| `--ds-primary-foreground` | `oklch(0.99 0.004 290)` |
| `--ds-secondary` | `oklch(0.245 0.052 290)` |
| `--ds-muted` | `oklch(0.21 0.036 290)` |
| `--ds-muted-foreground` | `oklch(0.72 0.034 290)` |
| `--ds-accent` | `oklch(0.255 0.052 295)` |
| `--ds-border` | `oklch(0.4 0.065 295 / 0.46)` |
| `--ds-destructive` | `oklch(0.68 0.18 20)` |
| `--ds-violet` | `oklch(0.68 0.23 298)` |
| `--ds-emerald` | `oklch(0.78 0.155 164)` |
| `--ds-amber` | `oklch(0.79 0.13 78)` |
| `--ds-turquoise` | `oklch(0.75 0.13 183)` |
| `--ds-sidebar` | `oklch(0.145 0.034 290)` |
| `--ds-deep-teal` | `oklch(0.23 0.055 210)` |
| `--ds-shadow` | `oklch(0.06 0.024 290 / 0.7)` |
| `--ds-grid` | `oklch(0.6 0.09 290 / 0.07)` |
| `--ds-scene-cyan` | `oklch(0.8 0.14 205)` |
| `--ds-scene-violet` | `oklch(0.64 0.25 305)` |
| `--ds-scene-highlight` | `oklch(0.91 0.07 300)` |
| `--ds-radius` | `8px` |
| `--ds-font-sans` | `"DM Sans", sans-serif` |
| `--ds-font-display` | `"Manrope", sans-serif` |
| `--ds-font-mono` | `"IBM Plex Mono", monospace` |

## Cobertura

Veja `VISUAL_EFFECTS_INVENTORY.md` (status por efeito e por demonstração) e `src/test/design-system.test.ts` (conferência automática catálogo × código × documentação × Showcase).
