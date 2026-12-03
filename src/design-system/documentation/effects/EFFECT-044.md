# EFFECT-044 · Elevação em cards de métrica

- **Categoria:** Hover Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-044)
- **Demonstrações originais:** DEMO-02, DEMO-09, DEMO-26, DEMO-27
- **Efeitos relacionados:** [EFFECT-053](./EFFECT-053.md), [EFFECT-050](./EFFECT-050.md)

## 1. Descrição visual

Cards sobem 2–3 px e a borda acende em ciano ao passar o mouse.

## 2. Comportamento e funcionamento

transform translateY(−2/−3 px) + border-color ciano 45%, transição de 0,3 s.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS transitions
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/saas.css`
- `src/design-system/styles/shell.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.metric:hover, .kanban-task:hover, .stat-item:hover)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `saas.css: transition:`
- `shell.css: transition:`

## 7. Código-fonte completo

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
```

### CSS do efeito · `src/design-system/styles/saas.css` (regras usadas por este efeito)

```css
.ds-metric {
  padding: 18px;
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  background: linear-gradient(
    130deg,
    var(--ds-card),
    color-mix(in oklch, var(--ds-deep-teal) 30%, var(--ds-card))
  );
}

.ds-metric small {
  color: var(--ds-muted-foreground);
  font-size: 10px;
}

.ds-metric strong {
  display: block;
  font-size: 25px;
  font-family: var(--ds-font-display);
  margin-top: 9px;
}

.ds-kanban-task {
  margin: 12px 10px;
  padding: 15px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  background: var(--ds-card);
}

.ds-kanban-task p {
  font-size: 12px;
  margin-bottom: 10px;
}

@media (max-width: 520px) {
  .ds-metric {
      padding: 12px 9px;
    }
  .ds-metric small {
      font-size: 8px;
    }
  .ds-metric strong {
      font-size: 18px;
    }
}

.ds-metric,
.ds-kanban-task {
  transition:
    border-color 0.3s,
    transform 0.3s;
}

.ds-metric:hover,
.ds-kanban-task:hover {
  border-color: color-mix(in oklch, var(--ds-cyan) 45%, var(--ds-border));
  transform: translateY(-2px);
}
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-stat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 24px;
  border-right: 1px solid var(--ds-border);
}

.ds-stat-item:first-child {
  padding-left: 0;
}

.ds-stat-item:last-child {
  border: 0;
}

.ds-stat-item:nth-child(2) .ds-stat-icon {
  color: var(--ds-violet);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-emerald);
}

.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-amber);
}

.ds-stat-item strong {
  font-family: var(--ds-font-display);
  font-size: 20px;
  font-weight: 650;
}

.ds-stat-item small {
  display: block;
  color: var(--ds-muted-foreground);
  font-size: 10px;
  margin-top: 2px;
}

@media (max-width: 1100px) {
  .ds-stat-item {
      padding: 0 12px;
      gap: 9px;
    }
}

@media (max-width: 800px) {
  .ds-stat-item {
      flex-direction: column;
      align-items: flex-start;
      padding: 0 16px;
      gap: 8px;
    }
}

@media (max-width: 520px) {
  .ds-stat-item {
      padding: 0 12px;
    }
  .ds-stat-item strong {
      font-size: 18px;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
}

.ds-stat-item {
  position: relative;
  padding: 15px 14px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  background: linear-gradient(
    120deg,
    color-mix(in oklch, var(--ds-violet) 10%, var(--ds-background)),
    color-mix(in oklch, var(--ds-card) 60%, transparent)
  );
  transition:
    border-color 0.35s,
    transform 0.35s;
}

.ds-stat-item:first-child {
  padding-left: 14px;
}

.ds-stat-item:last-child {
  border: 1px solid var(--ds-border);
}

.ds-stat-item:nth-child(even) {
  background: linear-gradient(
    120deg,
    color-mix(in oklch, var(--ds-cyan) 9%, var(--ds-background)),
    color-mix(in oklch, var(--ds-card) 60%, transparent)
  );
}

.ds-stat-item:hover {
  border-color: var(--ds-violet);
  transform: translateY(-3px);
}

.ds-stat-item:nth-child(2) .ds-stat-icon,
.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-cyan);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-magenta);
}

.ds-stat-item small {
  line-height: 1.5;
  font-size: 9px;
}

.ds-stat-item strong {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1100px) {
  .ds-stat-item,
    .ds-stat-item:first-child {
      padding: 12px 9px;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
}

@media (max-width: 800px) {
  .ds-stat-item {
      flex-direction: row;
    }
}

@media (max-width: 520px) {
  .ds-stat-item {
      flex-direction: row;
      padding: 10px 12px;
      gap: 10px;
    }
  .ds-stat-item .ds-stat-icon {
      display: grid;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
}
```

## 8. Como usar em outro componente

```tsx
<div className="ds-metric">…</div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

Desligado com movimento reduzido.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
