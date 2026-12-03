# EFFECT-027 · Microinteração dos ícones

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-027)
- **Demonstrações originais:** DEMO-04, DEMO-35
- **Efeitos relacionados:** [EFFECT-019](./EFFECT-019.md)

## 1. Descrição visual

Ícones sobem, giram ou mudam de cor ao passar o mouse.

## 2. Comportamento e funcionamento

Transição de 0,3 s em svg de botões/links; ícone de controle sobe 2 px e fica ciano; ícone de navegação sobe e gira −6°; seta do botão magnético desliza.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS transitions
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/buttons.css`
- `src/design-system/styles/shell.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (button svg, .icon-control:hover svg, .nav-item:hover > svg, .magnetic-button:hover)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `shell.css: transition: 0.2s;`
- `shell.css: filter: drop-shadow(0 0 5px color-mix(in oklch, var(--ds-primary) 25%, transparent));`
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

.ds-magnetic-button:hover svg:last-child {
  transform: translateX(2px) rotate(-6deg);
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

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 13px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--ds-muted-foreground);
  margin-bottom: 5px;
  border: 1px solid transparent;
  transition: 0.2s;
}

.ds-nav-item:hover {
  color: var(--ds-foreground);
  background: var(--ds-muted);
}

.ds-nav-item.ds-is-active {
  color: var(--ds-primary);
  background: color-mix(in oklch, var(--ds-primary) 7%, transparent);
  border-color: color-mix(in oklch, var(--ds-primary) 12%, transparent);
}

.ds-nav-item.ds-is-active svg {
  filter: drop-shadow(0 0 5px color-mix(in oklch, var(--ds-primary) 25%, transparent));
}

.ds-collapsed .ds-nav-item {
  padding: 12px 14px;
}

.ds-nav-item {
  position: relative;
  isolation: isolate;
  white-space: nowrap;
}

.ds-nav-item > svg,
.ds-nav-item > span:not(.ds-nav-active-light) {
  position: relative;
  z-index: 1;
}

.ds-nav-item > svg {
  flex-shrink: 0;
  transition:
    transform 0.35s,
    color 0.35s;
}

.ds-nav-item:hover > svg {
  transform: translateY(-2px) rotate(-6deg);
  color: var(--ds-cyan);
}

.ds-nav-item:hover {
  background: linear-gradient(
    100deg,
    color-mix(in oklch, var(--ds-violet) 14%, transparent),
    color-mix(in oklch, var(--ds-cyan) 5%, transparent)
  );
}

.ds-nav-item.ds-is-active {
  color: var(--ds-foreground);
  background: transparent;
  border-color: transparent;
}
```

## 8. Como usar em outro componente

```tsx
// incluso: use .ds-icon-control em botões de ícone
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
