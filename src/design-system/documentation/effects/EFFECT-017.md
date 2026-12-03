# EFFECT-017 · Flip de card (rotateY)

- **Categoria:** Transitions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-017)
- **Demonstrações originais:** DEMO-13
- **Efeitos relacionados:** [EFFECT-033](./EFFECT-033.md)

## 1. Descrição visual

Troca de face com rotação 3D de ±70°.

## 2. Comportamento e funcionamento

AnimatePresence mode=wait; entra de −70°, sai para +70° em 0,3 s; sem movimento só troca.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (AnimatePresence)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/flip-card.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `flipped` | `boolean` | `—` | Face atual. |
| `front/back` | `ReactNode` | `—` | Conteúdo das faces. |

## 6. Configurações de animação (valores lidos do código)

- `effects/flip-card.tsx: /* FX: FlipCard — troca de face com rotação 3D (rotateY ±70°, 0,3 s) usando AnimatePresence. Sem movimento, só troca o conteúdo.`
- `effects/flip-card.tsx: initial={{ rotateY: motionEnabled ? -70 : 0, opacity: 0 }}`
- `effects/flip-card.tsx: animate={{ rotateY: 0, opacity: 1 }}`
- `effects/flip-card.tsx: exit={{ rotateY: motionEnabled ? 70 : 0, opacity: 0 }}`
- `effects/flip-card.tsx: transition={{ duration: 0.3 }}`
- `glass.css: backdrop-filter: blur(18px);`
- `glass.css: transition: opacity 0.4s;`

## 7. Código-fonte completo

### `src/design-system/effects/flip-card.tsx`

```tsx
/* FX: FlipCard — troca de face com rotação 3D (rotateY ±70°, 0,3 s) usando AnimatePresence. Sem movimento, só troca o conteúdo.
 * Origem: Premium UI Lab, category-demos.tsx (CardsDemos → "Camadas & estados"). */
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function FlipCard({ flipped, front, back, className = "ds-glass-sample" }: { flipped: boolean; front: ReactNode; back: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={String(flipped)}
        initial={{ rotateY: motionEnabled ? -70 : 0, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        exit={{ rotateY: motionEnabled ? 70 : 0, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className={className}
      >
        {flipped ? back : front}
      </motion.div>
    </AnimatePresence>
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

## 8. Como usar em outro componente

```tsx
<FlipCard flipped={flipped} front={<Frente/>} back={<Verso/>} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Rotação por troca de elemento, não por duas faces simultâneas.

## 11. Teste

Resultado registrado: renderização ✓; vira o card ✓ (2026-12-03)
