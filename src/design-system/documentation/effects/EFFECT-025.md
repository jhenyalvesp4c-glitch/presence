# EFFECT-025 · Botão com estados de carregamento

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-025)
- **Demonstrações originais:** DEMO-16
- **Efeitos relacionados:** [EFFECT-021](./EFFECT-021.md)

## 1. Descrição visual

Pronto → carregando (spinner) → concluído (check).

## 2. Comportamento e funcionamento

Desabilita durante o carregamento (1,8 s no original), troca ícone e texto.

## 3. Tecnologia e bibliotecas

- Técnicas: React state
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/loading-button.tsx`
- `src/design-system/components/ds-button.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `delay` | `number` | `1800` | Duração simulada (ms). |
| `idle/busy/done` | `string` | `textos do original` | Rótulos. |

## 6. Configurações de animação (valores lidos do código)

- `effects/loading-button.tsx: /* FX: LoadingButton — botão com estados: pronto → carregando (spinner, desabilitado) → concluído (check). 'delay' simula a operação (1,8 s no original).`
- `effects/loading-button.tsx: export function LoadingButton({ idle = "Publicar experiência", busy = "Publicando...", done = "Publicado · testar novamente", delay = 1800, onDone }: { idle?: string; busy?: string; done?: string; delay?: number; onDone?: () => void }) {`
- `effects/loading-button.tsx: }, delay);`
- `effects/loading-button.tsx: }, [loading, delay, onDone]);`
- `components/ds-button.tsx: link: "text-[var(--ds-primary)] underline-offset-4 hover:underline",`
- `buttons.css: transition: 0.25s;`
- `buttons.css: filter: brightness(1.08);`
- `buttons.css: backdrop-filter: blur(14px);`
- `buttons.css: transition:`
- `buttons.css: transition: transform 0.65s;`

## 7. Código-fonte completo

### `src/design-system/effects/loading-button.tsx`

```tsx
/* FX: LoadingButton — botão com estados: pronto → carregando (spinner, desabilitado) → concluído (check). `delay` simula a operação (1,8 s no original).
 * Origem: Premium UI Lab, category-demos.tsx (ButtonsDemos → "Estados de carregamento"). */
import { useEffect, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

import { DsButton } from "../components/ds-button";

export function LoadingButton({ idle = "Publicar experiência", busy = "Publicando...", done = "Publicado · testar novamente", delay = 1800, onDone }: { idle?: string; busy?: string; done?: string; delay?: number; onDone?: () => void }) {
  const [loading, setLoading] = useState(false),
    [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setFinished(true);
      onDone?.();
    }, delay);
    return () => clearTimeout(timer);
  }, [loading, delay, onDone]);
  return (
    <DsButton variant="neon" disabled={loading} onClick={() => { setFinished(false); setLoading(true); }}>
      {loading ? <LoaderCircle className="animate-spin" /> : finished ? <Check /> : <ArrowRight />}
      {loading ? busy : finished ? done : idle}
    </DsButton>
  );
}
```

### `src/design-system/components/ds-button.tsx`

```tsx
/* Botão da biblioteca. Origem: components/ui/button.tsx do Premium UI Lab (variantes neon, glass e violet + as básicas).
 * Os estilos de neon/glass/violet vêm de styles/buttons.css (.ds-button-neon etc.); o resto usa os tokens --ds-*. */
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const dsButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-[var(--ds-primary)] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[var(--ds-primary)] text-[var(--ds-primary-foreground)] shadow hover:opacity-90",
        ghost: "hover:bg-[var(--ds-accent)] hover:text-[var(--ds-foreground)]",
        link: "text-[var(--ds-primary)] underline-offset-4 hover:underline",
        neon: "ds-button-neon",
        glass: "ds-button-glass",
        violet: "ds-button-violet",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface DsButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof dsButtonVariants> {
  asChild?: boolean;
}

export const DsButton = React.forwardRef<HTMLButtonElement, DsButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(dsButtonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
DsButton.displayName = "DsButton";
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-button-neon {
  background: linear-gradient(115deg, var(--ds-magenta), var(--ds-primary), var(--ds-violet));
  color: var(--ds-primary-foreground);
  border: 1px solid color-mix(in oklch, var(--ds-primary) 70%, var(--ds-foreground));
  box-shadow: 0 0 18px color-mix(in oklch, var(--ds-primary) 12%, transparent);
  transition: 0.25s;
}

.ds-button-neon:hover {
  box-shadow: 0 0 28px color-mix(in oklch, var(--ds-primary) 30%, transparent);
  filter: brightness(1.08);
}

.ds-button-glass {
  border: 1px solid var(--ds-border);
  color: var(--ds-foreground);
  background: color-mix(in oklch, var(--ds-secondary) 35%, transparent);
  backdrop-filter: blur(14px);
}

.ds-button-glass:hover {
  background: var(--ds-secondary);
  border-color: color-mix(in oklch, var(--ds-primary) 35%, var(--ds-border));
}

.ds-button-violet {
  border: 1px solid color-mix(in oklch, var(--ds-violet) 45%, transparent);
  color: var(--ds-foreground);
  background: color-mix(in oklch, var(--ds-violet) 15%, var(--ds-background));
  box-shadow: 0 0 16px color-mix(in oklch, var(--ds-violet) 8%, transparent);
}

.ds-button-violet:hover {
  background: color-mix(in oklch, var(--ds-violet) 30%, var(--ds-background));
}

.ds-button-neon,
.ds-button-glass,
.ds-button-violet {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  transition:
    transform 0.3s,
    box-shadow 0.3s,
    border-color 0.3s,
    background 0.3s;
}

.ds-button-neon::before,
.ds-button-glass::before,
.ds-button-violet::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    110deg,
    transparent 30%,
    color-mix(in oklch, var(--ds-foreground) 24%, transparent) 50%,
    transparent 70%
  );
  transform: translateX(-110%);
  transition: transform 0.65s;
}

.ds-button-neon:hover::before,
.ds-button-glass:hover::before,
.ds-button-violet:hover::before {
  transform: translateX(110%);
}

.ds-button-neon:active,
.ds-button-glass:active,
.ds-button-violet:active {
  transform: translateY(1px) scale(0.97);
}

.ds-button-neon {
  box-shadow:
    0 0 22px color-mix(in oklch, var(--ds-violet) 25%, transparent),
    inset 0 1px 0 color-mix(in oklch, var(--ds-foreground) 25%, transparent);
}

.ds-button-neon:hover {
  box-shadow: 0 0 30px color-mix(in oklch, var(--ds-magenta) 40%, transparent);
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-accent { accent-color: var(--ds-primary); }
```

## 8. Como usar em outro componente

```tsx
<LoadingButton onDone={() => toast.success("Pronto")} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Trivial.

## 10. Limitações conhecidas

Simula o trabalho; ligue a uma ação real.

## 11. Teste

Resultado registrado: renderização ✓; carregando → concluído ✓ (2026-12-03)
