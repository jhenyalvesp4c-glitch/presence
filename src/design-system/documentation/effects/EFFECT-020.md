# EFFECT-020 · RippleButton

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-020)
- **Demonstrações originais:** DEMO-04, DEMO-15
- **Efeitos relacionados:** [EFFECT-022](./EFFECT-022.md)

## 1. Descrição visual

Onda que nasce no ponto do clique.

## 2. Comportamento e funcionamento

Cria um círculo de 200 px na coordenada local (centro se for teclado), escala 0→2 e opacidade 0,6→0 em 0,65 s.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/ripple-button.tsx`
- `src/design-system/components/ds-button.tsx`
- `src/design-system/styles/buttons.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `onClick` | `handler` | `—` | É preservado. |

## 6. Configurações de animação (valores lidos do código)

- `effects/ripple-button.tsx: initial={{ scale: 0, opacity: 0.6 }}`
- `effects/ripple-button.tsx: animate={{ scale: 2, opacity: 0 }}`
- `effects/ripple-button.tsx: transition={{ duration: 0.65 }}`
- `components/ds-button.tsx: link: "text-[var(--ds-primary)] underline-offset-4 hover:underline",`
- `buttons.css: transition: 0.25s;`
- `buttons.css: filter: brightness(1.08);`
- `buttons.css: backdrop-filter: blur(14px);`
- `buttons.css: transition:`
- `buttons.css: transition: transform 0.65s;`

## 7. Código-fonte completo

### `src/design-system/effects/ripple-button.tsx`

```tsx
/* FX: RippleButton — onda a partir do ponto do clique (0,65 s).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { DsButton, type DsButtonProps } from "../components/ds-button";
import { useDs } from "../hooks/ds-provider";

export function RippleButton({ children, onClick, className, ...props }: DsButtonProps) {
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(null);
  const { motionEnabled } = useDs();
  return (
    <DsButton
      variant="violet"
      {...props}
      className={cn("ds-ripple-button", className)}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (motionEnabled)
          setRipple({
            x: event.detail === 0 ? rect.width / 2 : event.clientX - rect.left,
            y: event.detail === 0 ? rect.height / 2 : event.clientY - rect.top,
            key: Date.now(),
          });
        onClick?.(event);
      }}
    >
      {ripple && (
        <motion.span
          key={ripple.key}
          className="ds-ripple-wave"
          style={{ left: ripple.x, top: ripple.y }}
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.65 }}
          onAnimationComplete={() =>
            setRipple((current) => (current?.key === ripple.key ? null : current))
          }
        />
      )}
      {children}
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

.ds-ripple-button {
  position: relative;
  overflow: hidden;
}

.ds-ripple-wave {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: color-mix(in oklch, var(--ds-foreground) 35%, transparent);
  pointer-events: none;
  transform: translate(-50%, -50%);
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
<RippleButton onClick={confirmar}>Confirmar</RippleButton>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Um elemento por clique.

## 10. Limitações conhecidas

Sem onda com movimento reduzido.

## 11. Teste

Resultado registrado: renderização ✓; cria a onda no clique ✓ (2026-12-03)
