# EFFECT-055 · Tokens de cor (OKLCH)

- **Categoria:** Design Tokens
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-055)
- **Demonstrações originais:** DEMO-33
- **Efeitos relacionados:** [EFFECT-056](./EFFECT-056.md), [EFFECT-057](./EFFECT-057.md)

## 1. Descrição visual

Paleta roxo/violeta/magenta/ciano com esmeralda e âmbar, em OKLCH.

## 2. Comportamento e funcionamento

Variáveis --ds-* (fundo meia-noite digital, vidro violeta, primário elétrico…), explorador com cópia de cada token.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS custom properties
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/tokens.css`
- `src/design-system/components/token-explorer.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (:root)`
- `src/components/lab/documentation.tsx`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `glass.css: transition:`
- `glass.css: transition: opacity 0.35s;`
- `glass.css: transition: opacity 0.4s;`
- `glass.css: animation: ds-spectrum-flow 4s ease-in-out infinite alternate;`

## 7. Código-fonte completo

### `src/design-system/components/token-explorer.tsx`

```tsx
/* FX: TokenExplorer — grade de tokens OKLCH com cópia, tipografia, ritmo/easing/spring e uso semântico.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { codeExamples } from "../data/lab-data";
import { DsButton } from "./ds-button";

const tokens = [
  { id: "background", name: "Digital midnight", value: "oklch(0.125 0.028 290)" },
  { id: "card", name: "Violet glass", value: "oklch(0.185 0.039 292)" },
  { id: "primary", name: "Electric purple", value: "oklch(0.68 0.23 302)" },
  { id: "cyan", name: "Holographic cyan", value: "oklch(0.83 0.14 205)" },
  { id: "magenta", name: "Radiant magenta", value: "oklch(0.67 0.25 325)" },
  { id: "violet", name: "Ambient violet", value: "oklch(0.68 0.23 298)" },
  { id: "emerald", name: "Emerald green", value: "oklch(0.78 0.155 164)" },
  { id: "amber", name: "Amber gold", value: "oklch(0.79 0.13 78)" },
];
export function TokenExplorer() {
  const [copied, setCopied] = useState("");
  return (
    <>
      <div className="ds-token-grid">
        {tokens.map((token) => (
          <div key={token.id} className="ds-card p-4">
            <div className={`ds-token-swatch token-${token.id}`} />
            <h3 className="text-xs font-medium">{token.name}</h3>
            <div className="flex items-center justify-between mt-3">
              <span className="ds-font-mono text-[9px] ds-text-muted">--{token.id}</span>
              <DsButton
                variant="ghost"
                size="icon"
                className="ds-icon-control size-6"
                title={`Copiar token ${token.name}`}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`--${token.id}: ${token.value};`);
                    setCopied(token.id);
                    toast.success(`${token.name} copiado`);
                  } catch {
                    toast.error("Selecione o token para copiar manualmente.");
                  }
                }}
              >
                {copied === token.id ? <Check /> : <Copy />}
              </DsButton>
            </div>
            <p className="ds-font-mono text-[8px] ds-text-muted mt-2 break-all">
              {token.value}
            </p>
          </div>
        ))}
      </div>
      <div className="ds-doc-content">
        <h2>Tipografia</h2>
        <div className="border-y border-[color:var(--ds-border)] py-6 flex flex-wrap gap-x-16 gap-y-6">
          <div>
            <span className="ds-eyebrow">DISPLAY / MANROPE</span>
            <p className="!text-3xl !text-[var(--ds-foreground)] ds-font-display mt-3">Precisão. Presença.</p>
          </div>
          <div>
            <span className="ds-eyebrow">BODY / DM SANS</span>
            <p className="!text-lg !text-[var(--ds-foreground)] mt-3">Design em cada detalhe.</p>
          </div>
        </div>
        <h2>Ritmo & movimento</h2>
        <div className="flex flex-wrap gap-3">
          {[
            "Espaçamento · 4 / 8 / 16 / 24 / 32",
            "Radius · 4 / 6 / 8",
            "Easing · [0.22, 1, 0.36, 1]",
            "Spring · 180 / 22",
          ].map((item) => (
            <span className="ds-card-tag !text-[10px] !p-3" key={item}>
              {item}
            </span>
          ))}
        </div>
        <h2>Uso semântico</h2>
        <pre className="ds-code-block">{codeExamples.tokens}</pre>
      </div>
    </>
  );
}
```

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

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-card:hover .ds-card-preview > :not(.ds-aurora-art) {
  translate: 0 -5px;
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
.ds-root[data-ds-motion="off"] .ds-tilt-surface,
.ds-root[data-ds-motion="off"] .ds-stat-item,
.ds-root[data-ds-motion="off"] .ds-metric,
.ds-root[data-ds-motion="off"] .ds-kanban-task,
.ds-root[data-ds-motion="off"] .ds-card-preview > *,
.ds-root[data-ds-motion="off"] .ds-nav-item svg,
.ds-root[data-ds-motion="off"] .ds-icon-control svg {
  translate: none;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-icon-control {
  color: var(--ds-muted-foreground);
}

.ds-card-actions .ds-icon-control {
  width: 24px;
  height: 23px;
}

.ds-card-actions .ds-icon-control svg {
  width: 12px;
}

.ds-icon-control:hover svg {
  transform: translateY(-2px);
  color: var(--ds-cyan);
}

@media (pointer: coarse) {
  .ds-card-actions .ds-icon-control {
      min-width: 30px;
      min-height: 30px;
    }
}
```

### CSS do efeito · `src/design-system/styles/documentation.css` (regras usadas por este efeito)

```css
.ds-code-block {
  font-family: var(--ds-font-mono);
  font-size: 11px;
  color: var(--ds-turquoise);
  background: var(--ds-background);
  padding: 20px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  overflow: auto;
  line-height: 1.9;
  white-space: pre;
}

.ds-doc-content {
  max-width: 850px;
}

.ds-doc-content h2 {
  font-size: 20px;
  margin: 32px 0 14px;
}

.ds-doc-content p,
.ds-doc-content li {
  color: var(--ds-muted-foreground);
  line-height: 1.9;
  font-size: 13px;
}

.ds-doc-content a {
  color: var(--ds-primary);
}

.ds-token-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.ds-token-swatch {
  height: 100px;
  border-radius: 6px;
  border: 1px solid var(--ds-border);
  margin-bottom: 14px;
}

@media (max-width: 800px) {
  .ds-token-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 520px) {
  .ds-token-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
}
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
.ds-card {
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--ds-card);
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-primary) 35%, var(--ds-border));
  box-shadow: 0 8px 28px var(--ds-shadow);
}

.ds-card-tag {
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
  font-size: 8px;
  border: 1px solid var(--ds-border);
  padding: 3px 5px;
  border-radius: 3px;
}

@media (max-width: 520px) {
  .ds-card-tag {
      font-size: 6px;
    }
}

.ds-card {
  --ds-surface-accent: var(--ds-violet);
  position: relative;
  background: color-mix(in oklch, var(--ds-card) 76%, transparent);
}

.ds-card::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  z-index: 5;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    var(--ds-surface-accent),
    transparent 35%,
    transparent 60%,
    var(--ds-cyan)
  );
  background-size: 220% 220%;
  mask:
    linear-gradient(var(--ds-foreground) 0 0) content-box,
    linear-gradient(var(--ds-foreground) 0 0);
  mask-composite: exclude;
  opacity: 0.45;
  transition: opacity 0.35s;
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

.ds-card:hover::before {
  opacity: 1;
  animation: ds-spectrum-flow 4s ease-in-out infinite alternate;
}

.ds-card:hover::after,
.ds-glass-sample:hover::after {
  opacity: 1;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-surface-accent) 55%, var(--ds-border));
  box-shadow:
    0 14px 32px var(--ds-shadow),
    0 0 24px color-mix(in oklch, var(--ds-surface-accent) 10%, transparent);
}

@media (pointer: coarse) {
  .ds-card::after,
    .ds-atmosphere-light {
      display: none;
    }
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-muted { color: var(--ds-muted-foreground); }

.ds-font-display { font-family: var(--ds-font-display); }

.ds-font-mono { font-family: var(--ds-font-mono); }
```

### CSS do efeito · `src/design-system/styles/typography.css` (regras usadas por este efeito)

```css
.ds-eyebrow {
  font-family: var(--ds-font-mono);
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  color: var(--ds-muted-foreground);
}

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

.ds-eyebrow,
.ds-nav-label {
  letter-spacing: 0;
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
.meu { background: var(--ds-card); color: var(--ds-foreground); border-color: var(--ds-border); }
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

—

## 10. Limitações conhecidas

Prefixo --ds- para não colidir com os tokens do Orion.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
