# EFFECT-018 · Elevação da prévia no hover

- **Categoria:** Hover Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-018)
- **Demonstrações originais:** DEMO-03, DEMO-04, DEMO-05, DEMO-06, DEMO-07, DEMO-08
- **Efeitos relacionados:** [EFFECT-014](./EFFECT-014.md)

## 1. Descrição visual

O conteúdo da prévia sobe 5 px ao passar o mouse no card.

## 2. Comportamento e funcionamento

`translate` 0 −5px com transição de 0,6 s (cubic-bezier .22,1,.36,1), exceto na aurora.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS transitions
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/glass.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.card-preview > *)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `backgrounds.css: transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);`
- `glass.css: transition:`
- `glass.css: transition: opacity 0.35s;`
- `glass.css: transition: opacity 0.4s;`
- `glass.css: animation: ds-spectrum-flow 4s ease-in-out infinite alternate;`

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-card-preview > :not(.ds-aurora-art) {
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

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
@media (max-width: 520px) {
  .ds-card-preview > .ds-preview-buttons {
      gap: 9px;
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

.ds-card-preview {
  height: 185px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background-color: var(--ds-background);
}

@media (min-width: 1500px) {
  .ds-card-preview {
      height: 220px;
    }
}

@media (max-width: 1100px) {
  .ds-card-preview {
      height: 165px;
    }
}

@media (max-width: 520px) {
  .ds-card-preview {
      height: 154px;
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

.ds-card-preview {
  background-color: color-mix(in oklch, var(--ds-background) 80%, transparent);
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
// incluso em .ds-card/.ds-card-preview
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

Desligado em toque e com movimento reduzido.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
