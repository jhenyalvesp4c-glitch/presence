# EFFECT-004 · Mesh gradient

- **Categoria:** Backgrounds
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-004)
- **Demonstrações originais:** DEMO-23
- **Efeitos relacionados:** [EFFECT-003](./EFFECT-003.md)

## 1. Descrição visual

Dois radiais (violeta e turquesa) sobre o fundo que deslizam (14 s).

## 2. Comportamento e funcionamento

background-size 150% com background-position animado de 0 a 100% (@keyframes ds-mesh), alternando.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS gradients, CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/ambient-background.tsx`
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/effects.tsx`
- `src/styles.css (.mesh-art, @keyframes mesh)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `variant` | `string` | `"mesh"` | Use <AmbientBackground variant="mesh" />. |

## 6. Configurações de animação (valores lidos do código)

- `backgrounds.css: animation: ds-mesh 14s ease-in-out infinite alternate;`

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
.ds-mesh-art {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse at 10% 10%,
      color-mix(in oklch, var(--ds-violet) 45%, transparent),
      transparent 65%
    ),
    radial-gradient(
      ellipse at 80% 80%,
      color-mix(in oklch, var(--ds-turquoise) 40%, transparent),
      transparent 70%
    ),
    var(--ds-background);
  background-size: 150% 150%;
  animation: ds-mesh 14s ease-in-out infinite alternate;
}

@keyframes ds-mesh {
  to {
    background-position: 100% 100%;
  }
}
```

## 8. Como usar em outro componente

```tsx
<AmbientBackground variant="mesh" />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS, barato.

## 10. Limitações conhecidas

Cores fixas nos tokens --ds-violet/--ds-turquoise.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
