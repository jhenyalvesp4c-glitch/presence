# EFFECT-056 · Sistema tipográfico

- **Categoria:** Typography
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-056)
- **Demonstrações originais:** DEMO-33, DEMO-34
- **Efeitos relacionados:** [EFFECT-055](./EFFECT-055.md)

## 1. Descrição visual

Manrope nos títulos, DM Sans no texto e IBM Plex Mono nos metadados.

## 2. Comportamento e funcionamento

--ds-font-display/sans/mono; .ds-eyebrow (mono, caixa alta); títulos sem tracking.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/tokens.css`
- `src/design-system/styles/typography.css`
- `src/design-system/styles/root.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css`
- `src/components/lab/documentation.tsx`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- (efeito estático ou valores só nos tokens)

## 7. Código-fonte completo

### `src/design-system/styles/tokens.css` (arquivo inteiro)

```css
/* Premium UI Lab → design-system: tokens (OKLCH). Valores idênticos aos de screenshot-match/src/styles.css (:root).
   Todos com prefixo --ds- para não colidir com os tokens do Orion (que continuam intactos). */
:root {
  --ds-background: oklch(0.125 0.028 290);
  --ds-foreground: oklch(0.95 0.012 290);
  --ds-card: oklch(0.185 0.039 292);
  --ds-popover: oklch(0.19 0.036 290);
  --ds-primary: oklch(0.68 0.23 302);
  --ds-cyan: oklch(0.83 0.14 205);
  --ds-magenta: oklch(0.67 0.25 325);
  --ds-primary-foreground: oklch(0.99 0.004 290);
  --ds-secondary: oklch(0.245 0.052 290);
  --ds-muted: oklch(0.21 0.036 290);
  --ds-muted-foreground: oklch(0.72 0.034 290);
  --ds-accent: oklch(0.255 0.052 295);
  --ds-border: oklch(0.4 0.065 295 / 0.46);
  --ds-destructive: oklch(0.68 0.18 20);
  --ds-violet: oklch(0.68 0.23 298);
  --ds-emerald: oklch(0.78 0.155 164);
  --ds-amber: oklch(0.79 0.13 78);
  --ds-turquoise: oklch(0.75 0.13 183);
  --ds-sidebar: oklch(0.145 0.034 290);
  --ds-deep-teal: oklch(0.23 0.055 210);
  --ds-shadow: oklch(0.06 0.024 290 / 0.7);
  --ds-grid: oklch(0.6 0.09 290 / 0.07);
  --ds-scene-cyan: oklch(0.8 0.14 205);
  --ds-scene-violet: oklch(0.64 0.25 305);
  --ds-scene-highlight: oklch(0.91 0.07 300);
  --ds-radius: 8px;
  --ds-font-sans: "DM Sans", sans-serif;
  --ds-font-display: "Manrope", sans-serif;
  --ds-font-mono: "IBM Plex Mono", monospace;
}
```

### `src/design-system/styles/root.css` (arquivo inteiro)

```css
/* Escopo da biblioteca: tudo o que o laboratório original definia em `body`, `*` e `@layer base` vale só dentro de .ds-root,
   para não mexer no resto do Orion. Envolva as telas que usam os efeitos com <DsRoot>. */
.ds-root {
  color-scheme: dark;
  background: var(--ds-background);
  color: var(--ds-foreground);
  font-family: var(--ds-font-sans);
  font-size: 14px;
  letter-spacing: 0;
  position: relative;
}
.ds-root *,
.ds-root *::before,
.ds-root *::after {
  border-color: var(--ds-border);
}
.ds-root h1,
.ds-root h2,
.ds-root h3,
.ds-root h4 {
  font-family: var(--ds-font-display);
  letter-spacing: 0;
}
.ds-root button,
.ds-root a,
.ds-root input {
  -webkit-tap-highlight-color: transparent;
}
.ds-root button {
  cursor: pointer;
}
.ds-root ::selection {
  background: color-mix(in oklch, var(--ds-primary) 25%, transparent);
  color: var(--ds-foreground);
}
.ds-root :focus-visible {
  outline: 2px solid var(--ds-primary);
  outline-offset: 4px;
}
.ds-root input,
.ds-root textarea {
  color: var(--ds-foreground);
}
/* utilitários que o laboratório pedia ao tema Tailwind dele (text-primary, text-muted-foreground…) */
.ds-text-primary { color: var(--ds-primary); }
.ds-text-violet { color: var(--ds-violet); }
.ds-text-cyan { color: var(--ds-cyan); }
.ds-text-emerald { color: var(--ds-emerald); }
.ds-text-amber { color: var(--ds-amber); }
.ds-text-turquoise { color: var(--ds-turquoise); }
.ds-text-muted { color: var(--ds-muted-foreground); }
.ds-text-foreground { color: var(--ds-foreground); }
.ds-font-display { font-family: var(--ds-font-display); }
.ds-font-mono { font-family: var(--ds-font-mono); }
.ds-accent { accent-color: var(--ds-primary); }
```

## 8. Como usar em outro componente

```tsx
<h1 className="ds-font-display">Precisão. Presença.</h1>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

—

## 10. Limitações conhecidas

As fontes precisam ser carregadas (a rota /efeitos carrega do Google Fonts).

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
