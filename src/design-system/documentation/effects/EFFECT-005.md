# EFFECT-005 · Partículas em CSS

- **Categoria:** Particles
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-005)
- **Demonstrações originais:** DEMO-24
- **Efeitos relacionados:** [EFFECT-006](./EFFECT-006.md)

## 1. Descrição visual

Duas grades de pontos (primário e violeta) que sobem em paralaxe (16 s).

## 2. Comportamento e funcionamento

Dois radial-gradient pontuais com tamanhos 47×43 e 71×59 px e background-position animado em direções opostas, opacidade 0,4.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS gradients, CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/ambient-background.tsx`
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/styles.css (.particle-art, @keyframes particles)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `variant` | `string` | `"particles"` | No original a classe usada era `particles-art` (inexistente no CSS); aqui o nome foi corrigido para `.ds-particle-art`. |

## 6. Configurações de animação (valores lidos do código)

- `backgrounds.css: animation: ds-particles 16s linear infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/ambient-background.tsx`

```tsx
/* FX: AmbientBackground — aurora | mesh | particles | cursor.
 * Nota: no original a variante "particles" usava a classe `particles-art`, que não existia no CSS (o estilo é `.particle-art`); aqui o nome foi corrigido.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { PointerSurface } from "./pointer-surface";

export function AmbientBackground({
  variant = "aurora",
}: {
  variant?: "aurora" | "mesh" | "particles" | "cursor";
}) {
  if (variant !== "cursor") return <div aria-hidden="true" className={`ds-${variant === "particles" ? "particle" : variant}-art`} />;
  return <PointerSurface className="absolute inset-0" />;
}
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-particle-art {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle, var(--ds-primary) 0.8px, transparent 1px),
    radial-gradient(circle, var(--ds-violet) 0.7px, transparent 1px);
  background-size:
    47px 43px,
    71px 59px;
  opacity: 0.4;
  animation: ds-particles 16s linear infinite;
}

@keyframes ds-particles {
  to {
    background-position:
      47px -43px,
      -71px -59px;
  }
}
```

## 8. Como usar em outro componente

```tsx
<AmbientBackground variant="particles" />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

Padrão repetitivo (grade); para partículas orgânicas veja EFFECT-006.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
