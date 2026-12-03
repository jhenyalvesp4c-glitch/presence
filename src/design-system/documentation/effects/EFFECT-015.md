# EFFECT-015 · Borda viva (conic-gradient girando)

- **Categoria:** Borders & Gradients
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-015)
- **Demonstrações originais:** DEMO-12
- **Efeitos relacionados:** [EFFECT-014](./EFFECT-014.md)

## 1. Descrição visual

Luz que gira ao redor do card, como uma borda animada.

## 2. Comportamento e funcionamento

Pseudo-elemento de 160% com conic-gradient (primário/violeta) girando 360° em 6 s atrás de um conteúdo com 1 px de margem.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS conic-gradient, CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/edge-card.tsx`
- `src/design-system/styles/borders.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`
- `src/styles.css (.edge-sample, @keyframes edge-spin)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `contentClassName` | `string` | `—` | Classes do conteúdo interno. |

## 6. Configurações de animação (valores lidos do código)

- `borders.css: animation: ds-edge-spin 6s linear infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/edge-card.tsx`

```tsx
/* FX: EdgeCard — borda viva: gradiente cônico girando (6 s) atrás de um conteúdo de 1 px de margem.
 * Origem: Premium UI Lab, category-demos.tsx (CardsDemos → "Borda viva") + styles.css (.edge-sample, .edge-content, @keyframes edge-spin). Markup e CSS preservados. */
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EdgeCard({ children, className, contentClassName }: { children: ReactNode; className?: string; contentClassName?: string }) {
  return (
    <div className={cn("ds-edge-sample", className)}>
      <div className={cn("ds-edge-content", contentClassName)}>{children}</div>
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/borders.css` (regras usadas por este efeito)

```css
.ds-edge-sample {
  position: relative;
  padding: 1px;
  width: 210px;
  border-radius: 8px;
  overflow: hidden;
}

.ds-edge-sample::before {
  content: "";
  position: absolute;
  width: 160%;
  aspect-ratio: 1;
  left: -30%;
  top: -50%;
  background: conic-gradient(
    transparent 15%,
    var(--ds-primary),
    transparent 50%,
    var(--ds-violet),
    transparent 85%
  );
  animation: ds-edge-spin 6s linear infinite;
}

.ds-edge-content {
  position: relative;
  background: var(--ds-card);
  border-radius: 7px;
  padding: 28px 24px;
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
@keyframes ds-edge-spin {
  to {
    transform: rotate(360deg);
  }
}
```

## 8. Como usar em outro componente

```tsx
<EdgeCard><h3>Energia em movimento.</h3></EdgeCard>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Rotação por transform: barato.

## 10. Limitações conhecidas

Largura fixa de 210 px no CSS original.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
