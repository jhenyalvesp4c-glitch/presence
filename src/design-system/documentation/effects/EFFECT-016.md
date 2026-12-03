# EFFECT-016 · Camadas em perspectiva

- **Categoria:** 3D Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-016)
- **Demonstrações originais:** DEMO-08, DEMO-32
- **Efeitos relacionados:** [EFFECT-012](./EFFECT-012.md)

## 1. Descrição visual

Placa inclinada com camadas translúcidas atrás e flutuação suave.

## 2. Comportamento e funcionamento

rotateX 30°/rotateY −25°/rotateZ −12°, camadas em translateZ(−28/−50 px) e @keyframes layer-float (7 s).

## 3. Tecnologia e bibliotecas

- Técnicas: CSS 3D transforms
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/perspective-tile.tsx`
- `src/design-system/styles/three-d.css`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/previews.tsx`
- `src/components/lab/category-demos.tsx`
- `src/styles.css (.perspective-tile, .perspective-layer)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `layers` | `boolean` | `false` | Mostra as duas camadas atrás. |

## 6. Configurações de animação (valores lidos do código)

- `effects/perspective-tile.tsx: /* FX: PerspectiveTile — placa em perspectiva (rotateX 30 / rotateY -25 / rotateZ -12) com camadas atrás e flutuação (layer-float, 7 s).`
- `three-d.css: animation: ds-layer-float 7s ease-in-out infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/perspective-tile.tsx`

```tsx
/* FX: PerspectiveTile — placa em perspectiva (rotateX 30 / rotateY -25 / rotateZ -12) com camadas atrás e flutuação (layer-float, 7 s).
 * Origem: Premium UI Lab, previews.tsx (default) e category-demos.tsx (ExperimentalDemos → "Perspective layers"). CSS: styles/three-d.css. */
import type { ReactNode } from "react";
import { Box } from "lucide-react";

export function PerspectiveTile({ layers = false, children }: { layers?: boolean; children?: ReactNode }) {
  return (
    <div className="ds-perspective-tile">
      {layers && (
        <>
          <span className="ds-perspective-layer" />
          <span className="ds-perspective-layer ds-second" />
        </>
      )}
      {children ?? <Box className="ds-text-primary" size={layers ? 30 : 35} strokeWidth={layers ? 1.2 : 1} />}
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-primary { color: var(--ds-primary); }
```

### CSS do efeito · `src/design-system/styles/three-d.css` (regras usadas por este efeito)

```css
.ds-perspective-tile {
  width: 126px;
  height: 90px;
  border: 1px solid color-mix(in oklch, var(--ds-primary) 35%, transparent);
  background: linear-gradient(
    135deg,
    color-mix(in oklch, var(--ds-turquoise) 13%, transparent),
    color-mix(in oklch, var(--ds-violet) 15%, transparent)
  );
  border-radius: 8px;
  transform: rotateX(30deg) rotateY(-25deg) rotateZ(-12deg);
  display: grid;
  place-items: center;
  position: relative;
  box-shadow: 18px 20px 25px var(--ds-shadow);
}

.ds-perspective-tile::after {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid color-mix(in oklch, var(--ds-violet) 25%, transparent);
  border-radius: 8px;
  transform: translate(13px, 14px);
  z-index: -1;
}

.ds-perspective-tile {
  animation: ds-layer-float 7s ease-in-out infinite;
}

.ds-perspective-layer {
  position: absolute;
  inset: 0;
  border: 1px solid color-mix(in oklch, var(--ds-cyan) 50%, transparent);
  border-radius: inherit;
  background: color-mix(in oklch, var(--ds-violet) 9%, transparent);
  transform: translateZ(-28px) translate(-16px, -15px);
}

.ds-perspective-layer.ds-second {
  transform: translateZ(-50px) translate(-30px, -30px);
  border-color: color-mix(in oklch, var(--ds-magenta) 45%, transparent);
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
@keyframes ds-layer-float {
  50% {
    transform: rotateX(35deg) rotateY(-18deg) rotateZ(-8deg) translateY(-7px);
  }
}
```

## 8. Como usar em outro componente

```tsx
<PerspectiveTile layers />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

O ancestral precisa de `perspective`/`transform-style` para as camadas aparecerem em 3D.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
