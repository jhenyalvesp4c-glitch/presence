# EFFECT-043 · Mini gráfico com linha que se desenha

- **Categoria:** Data Visualization
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-043)
- **Demonstrações originais:** DEMO-07
- **Efeitos relacionados:** [EFFECT-049](./EFFECT-049.md)

## 1. Descrição visual

Gráfico SVG cuja linha se desenha ao aparecer.

## 2. Comportamento e funcionamento

stroke-dasharray/offset 400→0 em 2 s (chart-draw); área suave embaixo; grade fina.

## 3. Tecnologia e bibliotecas

- Técnicas: SVG, CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/mini-chart.tsx`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/previews.tsx`
- `src/styles.css (.chart-line, @keyframes chart-draw)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `motion.css: animation: ds-chart-draw 2s ease-out forwards;`

## 7. Código-fonte completo

### `src/design-system/components/mini-chart.tsx`

```tsx
/* FX: MiniChart — mini gráfico SVG com a linha que se desenha (chart-draw).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
export function MiniChart() {
  return (
    <div className="ds-mini-chart">
      <div className="ds-chart-head">
        <div>
          Receita mensal
          <strong>
            R$ 24.580<span className="ds-text-emerald text-[8px] ml-3">↗ 12,8%</span>
          </strong>
        </div>
        <span className="ds-card-tag">30 DIAS</span>
      </div>
      <svg
        viewBox="0 0 230 65"
        className="ds-chart-svg"
        role="img"
        aria-label="Receita mensal em crescimento"
      >
        <path className="ds-chart-grid" d="M0 10H230M0 30H230M0 50H230" />
        <path
          className="ds-chart-area"
          d="M0 55L14 53L28 56L40 43L54 47L69 39L80 42L96 25L107 31L124 27L138 34L153 18L166 20L179 12L192 16L205 8L219 12L230 4V65H0Z"
        />
        <path
          className="ds-chart-line"
          d="M0 55L14 53L28 56L40 43L54 47L69 39L80 42L96 25L107 31L124 27L138 34L153 18L166 20L179 12L192 16L205 8L219 12L230 4"
        />
      </svg>
      <div className="flex justify-between text-[7px] ds-text-muted ds-font-mono">
        <span>01 NOV</span>
        <span>15 NOV</span>
        <span>30 NOV</span>
      </div>
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
.ds-root[data-ds-motion="off"] .ds-chart-line {
  stroke-dashoffset: 0;
}

@media (prefers-reduced-motion: reduce) {
  .ds-chart-line {
      stroke-dashoffset: 0;
    }
}
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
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
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
.ds-mini-chart {
  width: 80%;
}

.ds-chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 9px;
  color: var(--ds-muted-foreground);
}

.ds-chart-head strong {
  font-family: var(--ds-font-display);
  font-size: 21px;
  color: var(--ds-foreground);
  display: block;
  margin-top: 5px;
}

.ds-chart-svg {
  width: 100%;
  height: 70px;
  margin-top: 9px;
  overflow: visible;
}

.ds-chart-line {
  stroke: var(--ds-primary);
  fill: none;
  stroke-width: 2;
}

.ds-chart-area {
  fill: color-mix(in oklch, var(--ds-primary) 8%, transparent);
}

.ds-chart-grid {
  stroke: var(--ds-grid);
  stroke-width: 1;
}

@media (max-width: 520px) {
  .ds-mini-chart {
      width: 82%;
    }
  .ds-chart-head strong {
      font-size: 18px;
    }
}

.ds-chart-line {
  stroke: var(--ds-cyan);
  stroke-dasharray: 400;
  stroke-dashoffset: 400;
  animation: ds-chart-draw 2s ease-out forwards;
}

.ds-chart-area {
  fill: color-mix(in oklch, var(--ds-cyan) 10%, transparent);
}

@keyframes ds-chart-draw {
  to {
    stroke-dashoffset: 0;
  }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-emerald { color: var(--ds-emerald); }

.ds-text-muted { color: var(--ds-muted-foreground); }

.ds-font-mono { font-family: var(--ds-font-mono); }
```

## 8. Como usar em outro componente

```tsx
<MiniChart />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

Dados fixos.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
