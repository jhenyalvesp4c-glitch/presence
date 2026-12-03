# EFFECT-034 · Reveal ao rolar

- **Categoria:** Scroll Animations
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-034)
- **Demonstrações originais:** DEMO-02, DEMO-03, DEMO-04, DEMO-09
- **Efeitos relacionados:** [EFFECT-035](./EFFECT-035.md)

## 1. Descrição visual

Elementos entram ao chegar na tela.

## 2. Comportamento e funcionamento

whileInView uma vez (10% visível): opacity 0→1, y 28→0, rotateX 5→0 em 0,7 s com atraso opcional; sem movimento já nasce visível.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (whileInView)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/reveal.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `delay` | `number (s)` | `0` | Atraso da entrada (cascata). |

## 6. Configurações de animação (valores lidos do código)

- `effects/reveal.tsx: /* FX: Reveal — entrada ao rolar (once, 10%, 700 ms, ease [0.22,1,0.36,1]).`
- `effects/reveal.tsx: delay = 0,`
- `effects/reveal.tsx: delay?: number;`
- `effects/reveal.tsx: initial={{ opacity: active ? 0 : 1, y: active ? 28 : 0, rotateX: active ? 5 : 0 }}`
- `effects/reveal.tsx: whileInView={{ opacity: 1, y: 0, rotateX: 0 }}`
- `effects/reveal.tsx: duration: active ? 0.7 : 0,`
- `effects/reveal.tsx: delay: active ? delay : 0,`
- `effects/reveal.tsx: ease: [0.22, 1, 0.36, 1],`

## 7. Código-fonte completo

### `src/design-system/effects/reveal.tsx`

```tsx
/* FX: Reveal — entrada ao rolar (once, 10%, 700 ms, ease [0.22,1,0.36,1]).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { type ReactNode } from "react";
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { motionEnabled } = useDs();
  const active = motionEnabled;
  return (
    <motion.div
      className={className}
      initial={{ opacity: active ? 0 : 1, y: active ? 28 : 0, rotateX: active ? 5 : 0 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: active ? 0.7 : 0,
        delay: active ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
```

## 8. Como usar em outro componente

```tsx
<Reveal delay={0.1}><Card/></Reveal>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Observa visibilidade (IntersectionObserver).

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
