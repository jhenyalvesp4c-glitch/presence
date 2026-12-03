# EFFECT-031 · Tipografia cinética

- **Categoria:** Typography
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-031)
- **Demonstrações originais:** DEMO-19
- **Efeitos relacionados:** [EFFECT-040](./EFFECT-040.md)

## 1. Descrição visual

Palavras que sobem e aparecem em sequência.

## 2. Comportamento e funcionamento

Cada palavra y 35→0 e opacity 0→1; atraso de 0,14 s por palavra; 0,65 s; ease [0.22,1,0.36,1].

## 3. Tecnologia e bibliotecas

- Técnicas: Motion
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/kinetic-text.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/category-demos.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `text` | `string` | `"Make it move."` | Texto. |
| `replayKey` | `number` | `0` | Mude para repetir. |

## 6. Configurações de animação (valores lidos do código)

- `effects/kinetic-text.tsx: /* FX: KineticText — tipografia cinética: cada palavra sobe e aparece em sequência (0,14 s entre palavras, 0,65 s, ease [0.22,1,0.36,1]).`
- `effects/kinetic-text.tsx: initial={{ opacity: 0, y: motionEnabled ? 35 : 0 }}`
- `effects/kinetic-text.tsx: animate={{ opacity: 1, y: 0 }}`
- `effects/kinetic-text.tsx: transition={{ delay: motionEnabled ? index * 0.14 : 0, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}`

## 7. Código-fonte completo

### `src/design-system/effects/kinetic-text.tsx`

```tsx
/* FX: KineticText — tipografia cinética: cada palavra sobe e aparece em sequência (0,14 s entre palavras, 0,65 s, ease [0.22,1,0.36,1]).
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Kinetic typography"). Troque `replayKey` para repetir a entrada. */
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function KineticText({ text = "Make it move.", replayKey = 0, className = "ds-font-display text-3xl font-semibold" }: { text?: string; replayKey?: number; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <div key={replayKey} className="flex flex-wrap justify-center gap-x-2 overflow-hidden">
      {text.split(" ").map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: motionEnabled ? 35 : 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: motionEnabled ? index * 0.14 : 0, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={className}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-font-display { font-family: var(--ds-font-display); }
```

## 8. Como usar em outro componente

```tsx
<KineticText text="Make it move." replayKey={n} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Uma animação por palavra.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓; repete a entrada ✓ (2026-12-03)
