# EFFECT-010 · Glass surface (vidro)

- **Categoria:** Glassmorphism
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-010)
- **Demonstrações originais:** DEMO-03, DEMO-10, DEMO-13
- **Efeitos relacionados:** [EFFECT-011](./EFFECT-011.md), [EFFECT-012](./EFFECT-012.md), [EFFECT-013](./EFFECT-013.md)

## 1. Descrição visual

Superfície de vidro com blur de 18 px, reflexo interno e gradiente violeta→ciano.

## 2. Comportamento e funcionamento

Borda translúcida, backdrop-filter blur(18px), sombra e brilho interno de 1 px no topo; filhos recuados em Z (translateZ 18 px) para profundidade quando inclinada.

## 3. Tecnologia e bibliotecas

- Técnicas: backdrop-filter, CSS gradients
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/glass-sample.tsx`
- `src/design-system/styles/glass.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/previews.tsx`
- `src/styles.css (.glass-sample)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `holographic` | `boolean` | `false` | Liga o espectro animado (EFFECT-011). |

## 6. Configurações de animação (valores lidos do código)

- `glass.css: backdrop-filter: blur(18px);`
- `glass.css: animation: ds-mesh 6s ease-in-out infinite alternate;`
- `glass.css: transition: opacity 0.4s;`

## 7. Código-fonte completo

### `src/design-system/components/glass-sample.tsx`

```tsx
/* FX: GlassSample — superfície de vidro (blur 18px, reflexo, luz do cursor); `holographic` liga o espectro animado.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { MoveUpRight, Sparkles } from "lucide-react";

import { TiltSurface } from "../effects/tilt-surface";

export function GlassSample({ holographic = false }: { holographic?: boolean }) {
  return (
    <TiltSurface className={`ds-glass-sample ${holographic ? "ds-hologram" : ""}`}>
      <div className="flex justify-between items-center">
        <label>RECEITA TOTAL</label>
        <Sparkles size={11} className="ds-text-primary" />
      </div>
      <strong>
        R$ 24.580<span className="text-xs ds-text-muted">,00</span>
      </strong>
      <div className="ds-trend">
        <MoveUpRight size={10} />
        12,8% <span className="ds-text-muted">vs. mês anterior</span>
      </div>
    </TiltSurface>
  );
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

.ds-hologram {
  background: linear-gradient(
    115deg,
    color-mix(in oklch, var(--ds-primary) 20%, transparent),
    color-mix(in oklch, var(--ds-violet) 35%, transparent),
    color-mix(in oklch, var(--ds-emerald) 20%, transparent)
  );
  background-size: 200% 200%;
  border: 1px solid color-mix(in oklch, var(--ds-foreground) 30%, transparent);
  animation: ds-mesh 6s ease-in-out infinite alternate;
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

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-primary { color: var(--ds-primary); }

.ds-text-muted { color: var(--ds-muted-foreground); }
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
@keyframes ds-mesh {
  to {
    background-position: 100% 100%;
  }
}
```

## 8. Como usar em outro componente

```tsx
<GlassSample />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

backdrop-filter é caro em muitos elementos ao mesmo tempo.

## 10. Limitações conhecidas

Precisa de algo atrás para o vidro mostrar.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
