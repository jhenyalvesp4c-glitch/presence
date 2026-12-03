# EFFECT-003 · Aurora

- **Categoria:** Backgrounds
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-003)
- **Demonstrações originais:** DEMO-06, DEMO-22
- **Efeitos relacionados:** [EFFECT-004](./EFFECT-004.md), [EFFECT-005](./EFFECT-005.md)

## 1. Descrição visual

Duas cortinas de luz cônicas desfocadas que balançam (12 s).

## 2. Comportamento e funcionamento

Dois pseudo-elementos com conic-gradient (violeta/turquesa), blur 20 px, rotação e deslocamento alternados (@keyframes ds-aurora).

## 3. Tecnologia e bibliotecas

- Técnicas: CSS conic-gradient, CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/ambient-background.tsx`
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/styles.css (.aurora-art, @keyframes aurora)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `variant` | `"aurora"\|"mesh"\|"particles"\|"cursor"` | `"aurora"` | Escolhe o fundo. |

## 6. Configurações de animação (valores lidos do código)

- `backgrounds.css: filter: blur(20px);`
- `backgrounds.css: animation: ds-aurora 12s ease-in-out infinite alternate;`
- `backgrounds.css: transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);`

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
.ds-aurora-art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--ds-background);
}

.ds-aurora-art::before,
.ds-aurora-art::after {
  content: "";
  position: absolute;
  width: 120%;
  height: 140%;
  left: -10%;
  top: -50%;
  background: conic-gradient(
    from 120deg at 50% 100%,
    transparent 20%,
    color-mix(in oklch, var(--ds-primary) 38%, transparent),
    color-mix(in oklch, var(--ds-turquoise) 25%, transparent),
    transparent 65%
  );
  filter: blur(20px);
  transform: rotate(-12deg);
  animation: ds-aurora 12s ease-in-out infinite alternate;
}

.ds-aurora-art::after {
  background: conic-gradient(
    from 140deg at 50% 100%,
    transparent 20%,
    color-mix(in oklch, var(--ds-violet) 40%, transparent),
    transparent 65%
  );
  transform: rotate(30deg);
  animation-delay: -5s;
}

.ds-card-preview > :not(.ds-aurora-art) {
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.ds-card:hover .ds-card-preview > :not(.ds-aurora-art) {
  translate: 0 -5px;
}

@keyframes ds-aurora {
  to {
    transform: rotate(20deg) translateX(10%);
  }
}
```

## 8. Como usar em outro componente

```tsx
<div className="relative min-h-80 overflow-hidden">
  <AmbientBackground variant="aurora" />
</div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Blur de 20 px em elemento grande: evite empilhar várias auroras.

## 10. Limitações conhecidas

O ancestral precisa de position relativa e altura definida.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
