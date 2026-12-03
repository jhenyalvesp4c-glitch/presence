# EFFECT-040 · Texto com gradiente espectral

- **Categoria:** Typography
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-040)
- **Demonstrações originais:** DEMO-01
- **Efeitos relacionados:** [EFFECT-031](./EFFECT-031.md)

## 1. Descrição visual

Texto em gradiente violeta→magenta→ciano que corre.

## 2. Comportamento e funcionamento

background-clip: text; background-size 300%; @keyframes spectrum-flow 10 s alternando.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS background-clip
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/spectrum-text.tsx`
- `src/design-system/styles/typography.css`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.hero-copy h2 span)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `className` | `string` | `—` | Tamanho/peso. |

## 6. Configurações de animação (valores lidos do código)

- `shell.css: animation: ds-spectrum-flow 10s ease-in-out infinite alternate;`
- `typography.css: animation: ds-spectrum-flow 10s ease-in-out infinite alternate;`

## 7. Código-fonte completo

### `src/design-system/effects/spectrum-text.tsx`

```tsx
/* FX: SpectrumText — texto com gradiente espectral que corre (violeta→magenta→ciano, 300% de largura, 10 s, alternando).
 * Origem: Premium UI Lab, styles.css (.hero-copy h2 span + @keyframes spectrum-flow). O CSS foi extraído para uma classe própria: .ds-spectrum-text. */
import type { ReactNode } from "react";

export function SpectrumText({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`ds-spectrum-text ${className}`}>{children}</span>;
}
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-hero-copy {
  position: relative;
  z-index: 2;
  padding: 44px 20px;
  pointer-events: none;
  width: 57%;
}

.ds-hero-copy h2 {
  font-size: 38px;
  line-height: 1.24;
  font-weight: 650;
  margin-bottom: 14px;
}

.ds-hero-copy h2 span {
  background: linear-gradient(
    90deg,
    var(--ds-foreground),
    var(--ds-violet),
    var(--ds-magenta),
    var(--ds-cyan),
    var(--ds-violet)
  );
  background-size: 300% 100%;
  animation: ds-spectrum-flow 10s ease-in-out infinite alternate;
  color: transparent;
  background-clip: text;
}

.ds-hero-copy p {
  color: var(--ds-muted-foreground);
  font-size: 12px;
  line-height: 1.8;
  max-width: 320px;
  margin-bottom: 20px;
}

.ds-hero-copy button,
.ds-hero-copy a {
  pointer-events: auto;
}

@media (min-width: 1500px) {
  .ds-hero-copy {
      padding-top: 48px;
    }
  .ds-hero-copy h2 {
      font-size: 43px;
    }
}

@media (max-width: 1100px) {
  .ds-hero-copy h2 {
      font-size: 32px;
    }
}

@media (max-width: 800px) {
  .ds-hero-copy {
      width: 60%;
    }
}

@media (max-width: 520px) {
  .ds-hero-copy {
      width: 100%;
      padding: 27px 16px 205px;
    }
  .ds-hero-copy h2 {
      font-size: 29px;
    }
  .ds-hero-copy p {
      max-width: 270px;
    }
  .ds-hero-copy button {
      height: 32px;
      font-size: 10px;
    }
}

.ds-hero-copy h2 {
  font-weight: 700;
}

.ds-hero-copy p {
  color: var(--ds-muted-foreground);
}

.ds-hero-copy h2 span {
  display: inline-block;
}

@media (max-width: 520px) {
  .ds-hero-copy h2 {
      font-size: 29px;
    }
}
```

### CSS do efeito · `src/design-system/styles/typography.css` (regras usadas por este efeito)

```css
.ds-hero-copy .ds-eyebrow {
  color: var(--ds-primary);
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
}

.ds-hero-copy .ds-eyebrow {
  color: var(--ds-violet);
}

.ds-spectrum-text {
  display: inline-block;
  background: linear-gradient(90deg, var(--ds-foreground), var(--ds-violet), var(--ds-magenta), var(--ds-cyan), var(--ds-violet));
  background-size: 300% 100%;
  animation: ds-spectrum-flow 10s ease-in-out infinite alternate;
  color: transparent;
  background-clip: text;
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
@keyframes ds-spectrum-flow {
  to {
    background-position: 100% 50%;
  }
}
```

## 8. Como usar em outro componente

```tsx
<h2>Além da interface. <SpectrumText>Dentro da experiência.</SpectrumText></h2>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

No original o estilo vivia em `.hero-copy h2 span`; aqui foi extraído para `.ds-spectrum-text` com os mesmos valores.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
