# EFFECT-019 · MagneticButton

- **Categoria:** Buttons
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-019)
- **Demonstrações originais:** DEMO-01, DEMO-04, DEMO-14
- **Efeitos relacionados:** [EFFECT-021](./EFFECT-021.md), [EFFECT-024](./EFFECT-024.md)

## 1. Descrição visual

Botão que é atraído pelo ponteiro e volta ao sair.

## 2. Comportamento e funcionamento

Desloca x/y em 18% da distância ao centro; springs 240/18; inclui brilho (EFFECT-024) e seta que se move.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (springs)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/magnetic-button.tsx`
- `src/design-system/components/ds-button.tsx`
- `src/design-system/styles/buttons.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/components/ui/button.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `…DsButtonProps` | `ButtonProps` | `variant neon` | Aceita as props do botão. |

## 6. Configurações de animação (valores lidos do código)

- `effects/magnetic-button.tsx: const springX = useSpring(x, { stiffness: 240, damping: 18 }),`
- `effects/magnetic-button.tsx: springY = useSpring(y, { stiffness: 240, damping: 18 });`
- `components/ds-button.tsx: link: "text-[var(--ds-primary)] underline-offset-4 hover:underline",`
- `buttons.css: transition: 0.25s;`
- `buttons.css: filter: brightness(1.08);`
- `buttons.css: backdrop-filter: blur(14px);`
- `buttons.css: transition:`
- `buttons.css: transition: transform 0.65s;`

## 7. Código-fonte completo

### `src/design-system/effects/magnetic-button.tsx`

```tsx
/* FX: MagneticButton — botão atraído pelo ponteiro (18% da distância, springs 240/18).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { DsButton, type DsButtonProps } from "../components/ds-button";
import { useDs } from "../hooks/ds-provider";

export function MagneticButton({ children, className, ...props }: DsButtonProps) {
  const { motionEnabled } = useDs();
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 240, damping: 18 }),
    springY = useSpring(y, { stiffness: 240, damping: 18 });
  useEffect(() => {
    if (!motionEnabled) {
      x.set(0);
      y.set(0);
    }
  }, [motionEnabled, x, y]);
  return (
    <motion.div
      className="ds-magnetic-host"
      style={{ x: motionEnabled ? springX : 0, y: motionEnabled ? springY : 0 }}
      onMouseMove={(event) => {
        if (!motionEnabled || props.disabled) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.18);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <DsButton variant="neon" className={cn("ds-magnetic-button", className)} {...props}>
        {children}
      </DsButton>
    </motion.div>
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

.ds-hero-actions .ds-magnetic-host {
  pointer-events: auto;
}

.ds-magnetic-host {
  display: inline-flex;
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

.ds-magnetic-button:hover svg:last-child {
  transform: translateX(2px) rotate(-6deg);
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-accent { accent-color: var(--ds-primary); }
```

## 8. Como usar em outro componente

```tsx
<MagneticButton onClick={salvar}>Salvar experiência</MagneticButton>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Valores animados fora do React.

## 10. Limitações conhecidas

Só com mouse; sem efeito em toque ou movimento reduzido.

## 11. Teste

Resultado registrado: renderização ✓; é atraído pelo ponteiro ✓ (2026-12-03)
