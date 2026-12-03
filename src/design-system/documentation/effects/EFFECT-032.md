# EFFECT-032 · Contador animado

- **Categoria:** Motion Design
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-032)
- **Demonstrações originais:** DEMO-20
- **Efeitos relacionados:** [EFFECT-043](./EFFECT-043.md)

## 1. Descrição visual

Número que conta de 0 até o valor.

## 2. Comportamento e funcionamento

animate(0, to, { duration 1,8 s, easeOut }) atualizando o texto; sem movimento vai direto.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (animate)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/animated-counter.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `to` | `number` | `1284` | Valor final. |
| `run` | `number` | `0` | Aumente para disparar. |
| `duration` | `number (s)` | `1.8` | Duração. |

## 6. Configurações de animação (valores lidos do código)

- `effects/animated-counter.tsx: /* FX: useAnimatedCounter — contador animado: interpola de 0 até 'to' em 1,8 s (easeOut); sem movimento, vai direto ao valor.`
- `effects/animated-counter.tsx: export function useAnimatedCounter(to = 1284, run = 0, duration = 1.8): number {`
- `effects/animated-counter.tsx: const controller = animate(0, to, { duration: motionEnabled ? duration : 0, onUpdate: (v) => setValue(Math.round(v)), ease: "easeOut" });`
- `effects/animated-counter.tsx: }, [run, motionEnabled, to, duration]);`

## 7. Código-fonte completo

### `src/design-system/effects/animated-counter.tsx`

```tsx
/* FX: useAnimatedCounter — contador animado: interpola de 0 até `to` em 1,8 s (easeOut); sem movimento, vai direto ao valor.
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Animated counter"). Aumente `run` para disparar de novo. */
import { useEffect, useState } from "react";
import { animate } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function useAnimatedCounter(to = 1284, run = 0, duration = 1.8): number {
  const { motionEnabled } = useDs();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (run === 0) return;
    const controller = animate(0, to, { duration: motionEnabled ? duration : 0, onUpdate: (v) => setValue(Math.round(v)), ease: "easeOut" });
    return () => controller.stop();
  }, [run, motionEnabled, to, duration]);
  return value;
}
```

## 8. Como usar em outro componente

```tsx
const n = useAnimatedCounter(1284, run);
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Atualiza o estado a cada quadro durante 1,8 s.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓; conta até 1.284 ✓ (2026-12-03)
