# EFFECT-014 · Borda de gradiente no hover (spectrum)

- **Categoria:** Borders & Gradients
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-014)
- **Demonstrações originais:** DEMO-03, DEMO-04, DEMO-05, DEMO-06, DEMO-07, DEMO-08
- **Efeitos relacionados:** [EFFECT-015](./EFFECT-015.md)

## 1. Descrição visual

Borda de 1 px com gradiente violeta→ciano que acende e corre ao passar o mouse no card.

## 2. Comportamento e funcionamento

::before com padding 1 px e máscara (mask-composite: exclude), opacity 0,45→1 e animação spectrum-flow (4 s).

## 3. Tecnologia e bibliotecas

- Técnicas: CSS mask, CSS gradients
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/glass.css`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.lab-card::before, @keyframes spectrum-flow)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `--ds-surface-accent` | `CSS var` | `var(--ds-violet)` | Cor de partida da borda (ciano/magenta nas coleções). |

## 6. Configurações de animação (valores lidos do código)

- `glass.css: transition:`
- `glass.css: transition: opacity 0.35s;`
- `glass.css: transition: opacity 0.4s;`
- `glass.css: animation: ds-spectrum-flow 4s ease-in-out infinite alternate;`

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-collection-aurora,
.ds-collection-perspective {
  --ds-surface-accent: var(--ds-magenta);
}

.ds-card:hover .ds-card-preview > :not(.ds-aurora-art) {
  translate: 0 -5px;
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
@media (prefers-reduced-motion: reduce) {
  .ds-card:hover .ds-card-preview > * {
      translate: none;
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
<div className="ds-card ds-collection-aurora">…</div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

Precisa de `.ds-card`.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
