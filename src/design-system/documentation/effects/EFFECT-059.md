# EFFECT-059 · Visualizador de código com copiar

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-059)
- **Demonstrações originais:** DEMO-40
- **Efeitos relacionados:** [EFFECT-055](./EFFECT-055.md)

## 1. Descrição visual

Janela com o exemplo da coleção e botão de copiar com retorno.

## 2. Comportamento e funcionamento

Clipboard API com toast de sucesso/erro e ícone que muda.

## 3. Tecnologia e bibliotecas

- Técnicas: Radix Dialog, Clipboard API
- Bibliotecas (além de React): @radix-ui/react-dialog, sonner

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/code-dialog.tsx`
- `src/design-system/data/lab-data.ts`
- `src/design-system/styles/documentation.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/code-dialog.tsx`
- `src/lib/lab-data.ts`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `category` | `Category` | `—` | Coleção do exemplo. |

## 6. Configurações de animação (valores lidos do código)

- `data/lab-data.ts: motion: 'import { motion } from 'motion/react';\nimport { useDsReducedMotion } from '@/design-system/hooks/use-reduced-motion';\n\nconst reduce = useDsReducedMotion();\n<motion.div\n  animate={{ y: reduce ? 0 : [0, -12, 0] }}\n  transition={{ duration: 4, repeat: Infinity }}\n/>',`
- `base.css: transition: none;`
- `base.css: animation: none !important;`
- `base.css: transition: none !important;`
- `buttons.css: transition: transform 0.3s;`
- `glass.css: transition:`
- `glass.css: backdrop-filter: blur(18px);`
- `glass.css: transition: opacity 0.35s;`
- `glass.css: transition: opacity 0.4s;`
- `glass.css: animation: ds-spectrum-flow 4s ease-in-out infinite alternate;`

## 7. Código-fonte completo

### `src/design-system/components/code-dialog.tsx`

```tsx
/* Janela com o exemplo de código de uma coleção, com botão de copiar.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { Check, Copy, Code2 } from "lucide-react";
import { toast } from "sonner";
import { DsButton } from "../components/ds-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { codeExamples, getCategory, type Category } from "../data/lab-data";
export function CodeDialog({
  category,
  open,
  onOpenChange,
}: {
  category: Category;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const code = codeExamples[category];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ds-root max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code2 className="size-4 ds-text-primary" />
            {getCategory(category)?.title}
          </DialogTitle>
          <DialogDescription>React · TypeScript</DialogDescription>
        </DialogHeader>
        <pre className="ds-code-block">{code}</pre>
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs ds-text-muted">Exemplo de implementação</span>
          <DsButton
            variant="neon"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                toast.success("Código copiado");
              } catch {
                toast.error("Não foi possível copiar. Selecione o código manualmente.");
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copiado" : "Copiar código"}
          </DsButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

### `src/design-system/data/lab-data.ts`

```ts
/* Catálogo original do laboratório (coleções, prévias da galeria e exemplos de código por coleção). Origem: screenshot-match/src/lib/lab-data.ts.
 * Os exemplos de código foram atualizados para os caminhos da biblioteca (@/design-system/…). */
import {
  Layers3,
  MousePointer2,
  Orbit,
  Palette,
  Boxes,
  Sparkles,
  LayoutDashboard,
  BookOpen,
  Component,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

export type Category =
  "cards" | "buttons" | "motion" | "backgrounds" | "saas" | "experimental" | "tokens" | "docs";
export interface LabCategory {
  id: Category;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  count: number;
}
export const categories: LabCategory[] = [
  {
    id: "cards",
    title: "Cards & superfícies",
    subtitle: "Transparência, camadas e profundidade.",
    icon: Layers3,
    count: 4,
  },
  {
    id: "backgrounds",
    title: "Backgrounds & luz",
    subtitle: "Atmosferas vivas, iluminação integrada.",
    icon: WandSparkles,
    count: 4,
  },
  {
    id: "buttons",
    title: "Botões & interações",
    subtitle: "Microinterações que fazem a diferença.",
    icon: MousePointer2,
    count: 4,
  },
  {
    id: "motion",
    title: "Motion design",
    subtitle: "Movimento com intenção e personalidade.",
    icon: Orbit,
    count: 4,
  },
  {
    id: "saas",
    title: "Componentes SaaS",
    subtitle: "Interfaces reais. Possibilidades infinitas.",
    icon: LayoutDashboard,
    count: 4,
  },
  {
    id: "experimental",
    title: "Experimental",
    subtitle: "A próxima dimensão das interfaces.",
    icon: Sparkles,
    count: 3,
  },
  {
    id: "tokens",
    title: "Design tokens",
    subtitle: "Uma linguagem visual, infinitas combinações.",
    icon: Palette,
    count: 8,
  },
  {
    id: "docs",
    title: "Documentação",
    subtitle: "Do laboratório para o seu próximo produto.",
    icon: BookOpen,
    count: 0,
  },
];
export const previews = [
  {
    id: "glass",
    title: "Glassmorphism",
    description: "Transparência que cria profundidade.",
    category: "cards" as Category,
    group: "Interface",
    tag: "GLASS · TILT",
    icon: Layers3,
    fresh: false,
  },
  {
    id: "buttons",
    title: "Botões & interações",
    description: "Pequenos detalhes. Grandes sensações.",
    category: "buttons" as Category,
    group: "Interface",
    tag: "MAGNETIC · GLOW",
    icon: MousePointer2,
    fresh: false,
  },
  {
    id: "motion",
    title: "Motion design",
    description: "Movimento que conecta experiências.",
    category: "motion" as Category,
    group: "Motion",
    tag: "SPRING · TRANSITIONS",
    icon: Orbit,
    fresh: true,
  },
  {
    id: "aurora",
    title: "Backgrounds & luz",
    description: "Atmosferas que vão além do fundo.",
    category: "backgrounds" as Category,
    group: "Efeitos",
    tag: "AURORA · MESH",
    icon: WandSparkles,
    fresh: false,
  },
  {
    id: "dashboard",
    title: "Componentes SaaS",
    description: "Dados com uma nova perspectiva.",
    category: "saas" as Category,
    group: "Interface",
    tag: "CHARTS · METRICS",
    icon: Boxes,
    fresh: false,
  },
  {
    id: "perspective",
    title: "Experimental",
    description: "Explore a próxima dimensão.",
    category: "experimental" as Category,
    group: "Efeitos",
    tag: "3D · HOLOGRAPHIC",
    icon: Component,
    fresh: true,
  },
];
export const codeExamples: Record<Category, string> = {
  cards: `import { TiltSurface } from '@/design-system/effects/tilt-surface';\n\n<TiltSurface className="ds-glass-sample">\n  <label>Receita mensal</label>\n  <strong>R$ 24.580</strong>\n</TiltSurface>`,
  buttons: `import { MagneticButton } from '@/design-system/effects/magnetic-button';\nimport { RippleButton } from '@/design-system/effects/ripple-button';\n\n<MagneticButton>Explorar possibilidades</MagneticButton>\n<RippleButton>Experimentar ripple</RippleButton>`,
  motion: `import { motion } from 'motion/react';\nimport { useDsReducedMotion } from '@/design-system/hooks/use-reduced-motion';\n\nconst reduce = useDsReducedMotion();\n<motion.div\n  animate={{ y: reduce ? 0 : [0, -12, 0] }}\n  transition={{ duration: 4, repeat: Infinity }}\n/>`,
  backgrounds: `import { AmbientBackground } from '@/design-system/effects/ambient-background';\n\n<AmbientBackground variant="aurora" />\n// variants: aurora | mesh | particles | cursor`,
  saas: `import { DashboardDemo } from '@/design-system/components/saas/dashboard-demo';\nimport { KanbanDemo } from '@/design-system/components/saas/kanban-demo';\nimport { ChatDemo } from '@/design-system/components/saas/chat-demo';\n\n<DashboardDemo />\n<KanbanDemo />\n<ChatDemo />`,
  experimental: `import { SculptureScene } from '@/design-system/effects/sculpture-scene';\n\n<div className="relative min-h-[360px]">\n  <SculptureScene enabled={true} centered />\n</div>\n// Three.js é carregado só no navegador`,
  tokens: `/* src/design-system/styles/tokens.css — tokens semânticos (prefixo --ds-) */\n:root {\n  --ds-primary: oklch(0.68 0.23 302);\n  --ds-violet: oklch(0.68 0.23 298);\n  --ds-emerald: oklch(0.78 0.155 164);\n}\n/* Uso: var(--ds-primary), classes ds-text-primary, .ds-card */`,
  docs: `import "@/design-system/styles/index.css";\nimport { DsRoot } from "@/design-system/ds-root";\n\n// Envolva a tela com <DsRoot> (tokens, tipografia e movimento)\n// e importe só os efeitos que for usar.`,
};
export function getCategory(id: string) {
  return categories.find((category) => category.id === id);
}
export const componentCount = categories.slice(0, 6).reduce((total, item) => total + item.count, 0);
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-card:hover .ds-card-preview > :not(.ds-aurora-art) {
  translate: 0 -5px;
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
.ds-root[data-ds-motion="off"] *,
.ds-root[data-ds-motion="off"] *::before,
.ds-root[data-ds-motion="off"] *::after {
  animation-play-state: paused !important;
}

.ds-root[data-ds-motion="off"] .ds-chart-line {
  stroke-dashoffset: 0;
}

.ds-root[data-ds-motion="off"] .ds-tilt-surface,
.ds-root[data-ds-motion="off"] .ds-stat-item,
.ds-root[data-ds-motion="off"] .ds-metric,
.ds-root[data-ds-motion="off"] .ds-kanban-task,
.ds-root[data-ds-motion="off"] .ds-card-preview > *,
.ds-root[data-ds-motion="off"] .ds-nav-item svg,
.ds-root[data-ds-motion="off"] .ds-icon-control svg {
  translate: none;
  transform: none;
}

.ds-root[data-ds-motion="off"] .ds-sidebar,
.ds-root[data-ds-motion="off"] .ds-main {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .ds-root *,
    .ds-root *::before,
    .ds-root *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-root button svg,
.ds-root a svg {
  transition: transform 0.3s;
}
```

### CSS do efeito · `src/design-system/styles/documentation.css` (regras usadas por este efeito)

```css
.ds-code-block {
  font-family: var(--ds-font-mono);
  font-size: 11px;
  color: var(--ds-turquoise);
  background: var(--ds-background);
  padding: 20px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  overflow: auto;
  line-height: 1.9;
  white-space: pre;
}
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
.ds-card {
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--ds-card);
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-primary) 35%, var(--ds-border));
  box-shadow: 0 8px 28px var(--ds-shadow);
}

.ds-glass-sample {
  width: 184px;
  min-height: 106px;
  padding: 15px;
  border: 1px solid color-mix(in oklch, var(--ds-foreground) 17%, transparent);
  border-radius: 8px;
  background: linear-gradient(
    130deg,
    color-mix(in oklch, var(--ds-foreground) 9%, transparent),
    color-mix(in oklch, var(--ds-secondary) 30%, transparent)
  );
  backdrop-filter: blur(18px);
  box-shadow: 0 16px 25px var(--ds-shadow);
}

.ds-glass-sample label {
  font-family: var(--ds-font-mono);
  font-size: 8px;
  color: var(--ds-muted-foreground);
}

.ds-glass-sample strong {
  display: block;
  font-family: var(--ds-font-display);
  font-size: 25px;
  margin-top: 7px;
  font-weight: 600;
}

.ds-glass-sample .ds-trend {
  font-size: 8px;
  color: var(--ds-emerald);
  display: flex;
  gap: 4px;
  align-items: center;
  margin-top: 8px;
}

@media (max-width: 520px) {
  .ds-glass-sample {
      width: 134px;
      padding: 12px;
    }
  .ds-glass-sample strong {
      font-size: 22px;
    }
}

.ds-card {
  --ds-surface-accent: var(--ds-violet);
  position: relative;
  background: color-mix(in oklch, var(--ds-card) 76%, transparent);
}

.ds-card::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  z-index: 5;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    var(--ds-surface-accent),
    transparent 35%,
    transparent 60%,
    var(--ds-cyan)
  );
  background-size: 220% 220%;
  mask:
    linear-gradient(var(--ds-foreground) 0 0) content-box,
    linear-gradient(var(--ds-foreground) 0 0);
  mask-composite: exclude;
  opacity: 0.45;
  transition: opacity 0.35s;
}

.ds-card::after,
.ds-glass-sample::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: radial-gradient(
    260px circle at var(--ds-cursor-x, 50%) var(--ds-cursor-y, 0%),
    color-mix(in oklch, var(--ds-cyan) 11%, transparent),
    transparent 80%
  );
  opacity: 0;
  transition: opacity 0.4s;
}

.ds-card:hover::before {
  opacity: 1;
  animation: ds-spectrum-flow 4s ease-in-out infinite alternate;
}

.ds-card:hover::after,
.ds-glass-sample:hover::after {
  opacity: 1;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-surface-accent) 55%, var(--ds-border));
  box-shadow:
    0 14px 32px var(--ds-shadow),
    0 0 24px color-mix(in oklch, var(--ds-surface-accent) 10%, transparent);
}

.ds-glass-sample {
  position: relative;
  background: linear-gradient(
    120deg,
    color-mix(in oklch, var(--ds-violet) 23%, transparent),
    color-mix(in oklch, var(--ds-foreground) 7%, transparent) 55%,
    color-mix(in oklch, var(--ds-cyan) 9%, transparent)
  );
  border-color: color-mix(in oklch, var(--ds-violet) 50%, var(--ds-border));
  box-shadow:
    0 16px 25px var(--ds-shadow),
    inset 0 1px 0 color-mix(in oklch, var(--ds-foreground) 16%, transparent);
}

.ds-glass-sample > * {
  transform: translateZ(18px);
}

.ds-glass-sample:hover {
  border-color: color-mix(in oklch, var(--ds-cyan) 60%, var(--ds-violet));
}

@media (pointer: coarse) {
  .ds-card::after,
    .ds-atmosphere-light {
      display: none;
    }
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}

.ds-glass-sample.ds-hologram {
  background: linear-gradient(
    115deg,
    color-mix(in oklch, var(--ds-cyan) 20%, transparent),
    color-mix(in oklch, var(--ds-violet) 35%, transparent),
    color-mix(in oklch, var(--ds-magenta) 20%, transparent)
  );
  background-size: 200% 200%;
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-root {
  color-scheme: dark;
  background: var(--ds-background);
  color: var(--ds-foreground);
  font-family: var(--ds-font-sans);
  font-size: 14px;
  letter-spacing: 0;
  position: relative;
}

.ds-root *,
.ds-root *::before,
.ds-root *::after {
  border-color: var(--ds-border);
}

.ds-root h1,
.ds-root h2,
.ds-root h3,
.ds-root h4 {
  font-family: var(--ds-font-display);
  letter-spacing: 0;
}

.ds-root button,
.ds-root a,
.ds-root input {
  -webkit-tap-highlight-color: transparent;
}

.ds-root button {
  cursor: pointer;
}

.ds-root ::selection {
  background: color-mix(in oklch, var(--ds-primary) 25%, transparent);
  color: var(--ds-foreground);
}

.ds-root :focus-visible {
  outline: 2px solid var(--ds-primary);
  outline-offset: 4px;
}

.ds-root input,
.ds-root textarea {
  color: var(--ds-foreground);
}

.ds-text-primary { color: var(--ds-primary); }

.ds-text-muted { color: var(--ds-muted-foreground); }
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
@keyframes ds-spectrum-flow {
  to {
    background-position: 100% 50%;
  }
}
```

## 8. Como usar em outro componente

```tsx
<CodeDialog category="cards" open={open} onOpenChange={setOpen} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

—

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓; abre o código e copia ✓ (2026-12-03)
