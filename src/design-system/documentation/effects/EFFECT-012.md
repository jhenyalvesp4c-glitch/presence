# EFFECT-012 · TiltSurface (inclinação 3D)

- **Categoria:** 3D Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-012)
- **Demonstrações originais:** DEMO-03, DEMO-04, DEMO-08, DEMO-11, DEMO-32
- **Efeitos relacionados:** [EFFECT-010](./EFFECT-010.md), [EFFECT-013](./EFFECT-013.md)

## 1. Descrição visual

Superfície que se inclina para o ponteiro e sobe levemente ao passar o mouse.

## 2. Comportamento e funcionamento

rotateX/rotateY de até 5° (mapeamento ±0,5×10) com springs stiffness 180/damping 22; hover z 8, y −4 (spring 220/24); perspectiva 800; grava --ds-cursor-x/y.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (springs), CSS 3D
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/tilt-surface.tsx`
- `src/design-system/styles/glass.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/styles.css (.tilt-surface)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Liga/desliga a inclinação. |
| `className` | `string` | `—` | Classes da superfície. |

## 6. Configurações de animação (valores lidos do código)

- `effects/tilt-surface.tsx: const rotateX = useSpring(x, { stiffness: 180, damping: 22 });`
- `effects/tilt-surface.tsx: const rotateY = useSpring(y, { stiffness: 180, damping: 22 });`
- `effects/tilt-surface.tsx: rotateX: active ? rotateX : 0,`
- `effects/tilt-surface.tsx: rotateY: active ? rotateY : 0,`
- `effects/tilt-surface.tsx: transition={{ type: "spring", stiffness: 220, damping: 24 }}`
- `glass.css: backdrop-filter: blur(18px);`
- `glass.css: transition: opacity 0.4s;`

## 7. Código-fonte completo

### `src/design-system/effects/tilt-surface.tsx`

```tsx
/* FX: TiltSurface — inclinação 3D que segue o ponteiro (springs 180/22) com luz do cursor.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, type ReactNode, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { useDs } from "../hooks/ds-provider";

export function TiltSurface({
  children,
  className,
  enabled = true,
}: {
  children: ReactNode;
  className?: string;
  enabled?: boolean;
}) {
  const { motionEnabled } = useDs();
  const active = enabled && motionEnabled;
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(y, { stiffness: 180, damping: 22 });
  useEffect(() => {
    if (!active) {
      x.set(0);
      y.set(0);
    }
  }, [active, x, y]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(-((event.clientY - rect.top) / rect.height - 0.5) * 10);
    y.set(((event.clientX - rect.left) / rect.width - 0.5) * 10);
    event.currentTarget.style.setProperty("--ds-cursor-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--ds-cursor-y", `${event.clientY - rect.top}px`);
  };
  return (
    <motion.div
      className={cn("ds-tilt-surface", className)}
      onPointerMove={move}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{
        rotateX: active ? rotateX : 0,
        rotateY: active ? rotateY : 0,
        transformPerspective: 800,
      }}
      whileHover={active ? { z: 8, y: -4 } : { z: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
    >
      {children}
    </motion.div>
  );
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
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
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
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

.ds-tilt-surface {
  position: relative;
  transform-style: preserve-3d;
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

.ds-card:hover::after,
.ds-glass-sample:hover::after {
  opacity: 1;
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

## 8. Como usar em outro componente

```tsx
<TiltSurface className="ds-glass-sample">…</TiltSurface>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Valores animados fora do React.

## 10. Limitações conhecidas

Ignora toque; desligado com “reduzir movimento”.

## 11. Teste

Resultado registrado: renderização ✓; inclina com o mouse ✓ (2026-12-03)
