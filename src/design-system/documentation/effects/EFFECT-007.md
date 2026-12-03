# EFFECT-007 · Luz que segue o cursor (PointerSurface)

- **Categoria:** Cursor Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-007)
- **Demonstrações originais:** DEMO-11, DEMO-25
- **Efeitos relacionados:** [EFFECT-013](./EFFECT-013.md), [EFFECT-012](./EFFECT-012.md)

## 1. Descrição visual

Círculo de luz radial (200 px) que acompanha o mouse dentro de uma superfície.

## 2. Comportamento e funcionamento

onPointerMove grava --ds-cursor-x/y no elemento (sem estado React); .ds-cursor-light usa radial-gradient(200px circle at var(--ds-cursor-x) var(--ds-cursor-y)). Ignora toque e respeita o interruptor de movimento.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS custom properties, Pointer Events
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/pointer-surface.tsx`
- `src/design-system/styles/lighting.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/styles.css (.cursor-light)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `className` | `string` | `—` | Classes da superfície (precisa de altura). |

## 6. Configurações de animação (valores lidos do código)

- (efeito estático ou valores só nos tokens)

## 7. Código-fonte completo

### `src/design-system/effects/pointer-surface.tsx`

```tsx
/* FX: PointerSurface — luz radial que acompanha o cursor (variáveis CSS, sem re-render).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useDs } from "../hooks/ds-provider";

export function PointerSurface({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionEnabled } = useDs();
  return (
    <div
      ref={ref}
      className={cn("relative pointer-surface", className)}
      onPointerMove={(event) => {
        if (!motionEnabled || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        ref.current?.style.setProperty("--ds-cursor-x", `${event.clientX - rect.left}px`);
        ref.current?.style.setProperty("--ds-cursor-y", `${event.clientY - rect.top}px`);
      }}
    >
      <div className="ds-cursor-light" />
      {children}
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/lighting.css` (regras usadas por este efeito)

```css
.ds-cursor-light {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    200px circle at var(--ds-cursor-x, 50%) var(--ds-cursor-y, 50%),
    color-mix(in oklch, var(--ds-primary) 17%, transparent),
    transparent 80%
  );
}
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-demo-stage {
  min-height: 280px;
  position: relative;
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  background: var(--ds-card);
  padding: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.ds-demo-stage.ds-tall {
  min-height: 360px;
}

@media (max-width: 520px) {
  .ds-demo-stage {
      padding: 20px;
    }
}
```

## 8. Como usar em outro componente

```tsx
<PointerSurface className="ds-demo-stage"><MeuCard /></PointerSurface>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Sem re-render.

## 10. Limitações conhecidas

Sem efeito em toque.

## 11. Teste

Resultado registrado: renderização ✓; luz segue o cursor ✓ (2026-12-03)
