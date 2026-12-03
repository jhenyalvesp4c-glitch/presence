# EFFECT-029 · Floating spring (quadrado flutuante)

- **Categoria:** Motion Design
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-029)
- **Demonstrações originais:** DEMO-05, DEMO-18
- **Efeitos relacionados:** [EFFECT-030](./EFFECT-030.md)

## 1. Descrição visual

Quadrado que flutua e gira em loop.

## 2. Comportamento e funcionamento

y 0→−24→0 e rotate −15→0→−15, duração configurável (padrão 4 s), easeInOut infinito; controles de pausa e duração na demonstração.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/floating-square.tsx`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`
- `src/components/lab/previews.tsx`
- `src/styles.css (.motion-square)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `playing` | `boolean` | `true` | Reproduz/pausa. |
| `duration` | `number (s)` | `4` | Velocidade. |
| `distance` | `number (px)` | `24` | Altura do voo. |

## 6. Configurações de animação (valores lidos do código)

- `effects/floating-square.tsx: /* FX: FloatingSquare — quadrado que flutua e gira (spring suave, y 0→-24→0, rotate -15→0→-15) sobre linhas de órbita com satélite.`
- `effects/floating-square.tsx: export function FloatingSquare({ playing = true, duration = 4, distance = 24, satellite = false }: { playing?: boolean; duration?: number; distance?: number; satellite?: boolean }) {`
- `effects/floating-square.tsx: animate={playing && motionEnabled ? { y: [0, -distance, 0], rotate: [-15, 0, -15] } : { y: 0, rotate: 0 }}`
- `effects/floating-square.tsx: transition={{ duration, repeat: Infinity, ease: "easeInOut" }}`
- `motion.css: animation: ds-orbital-drift 18s linear infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/floating-square.tsx`

```tsx
/* FX: FloatingSquare — quadrado que flutua e gira (spring suave, y 0→-24→0, rotate -15→0→-15) sobre linhas de órbita com satélite.
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Floating spring") + previews.tsx ("motion"). CSS: .ds-motion-square, .ds-orbit-lines, .ds-orbit-satellite. */
import { motion } from "motion/react";
import { Box } from "lucide-react";

import { useDs } from "../hooks/ds-provider";

export function FloatingSquare({ playing = true, duration = 4, distance = 24, satellite = false }: { playing?: boolean; duration?: number; distance?: number; satellite?: boolean }) {
  const { motionEnabled } = useDs();
  return (
    <>
      <div className="ds-orbit-lines">{satellite && <span className="ds-orbit-satellite" />}</div>
      <motion.div
        className="ds-motion-square"
        animate={playing && motionEnabled ? { y: [0, -distance, 0], rotate: [-15, 0, -15] } : { y: 0, rotate: 0 }}
        transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
      >
        <Box size={25} />
      </motion.div>
    </>
  );
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
.ds-orbit-lines {
  position: absolute;
  inset: 14px 45px;
  border: 1px solid var(--ds-grid);
  border-radius: 50%;
  transform: rotate(-25deg);
}

.ds-orbit-lines::after {
  content: "";
  position: absolute;
  inset: 12px -12px;
  border: 1px solid var(--ds-grid);
  border-radius: 50%;
}

.ds-motion-square {
  width: 53px;
  height: 53px;
  border-radius: 13px;
  background: linear-gradient(
    145deg,
    color-mix(in oklch, var(--ds-violet) 55%, var(--ds-background)),
    color-mix(in oklch, var(--ds-primary) 25%, var(--ds-background))
  );
  border: 1px solid color-mix(in oklch, var(--ds-violet) 55%, transparent);
  box-shadow: 0 0 22px color-mix(in oklch, var(--ds-violet) 18%, transparent);
  display: grid;
  place-items: center;
  color: var(--ds-foreground);
}

.ds-orbit-lines {
  border-color: color-mix(in oklch, var(--ds-violet) 25%, transparent);
  animation: ds-orbital-drift 18s linear infinite;
}

.ds-orbit-lines::after {
  border-color: color-mix(in oklch, var(--ds-cyan) 20%, transparent);
}

.ds-orbit-satellite {
  position: absolute;
  top: 18%;
  right: 8%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ds-cyan);
  box-shadow: 0 0 12px var(--ds-cyan);
}

@keyframes ds-orbital-drift {
  to {
    transform: rotate(335deg);
  }
}
```

## 8. Como usar em outro componente

```tsx
<FloatingSquare playing duration={4} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Transform: barato.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
