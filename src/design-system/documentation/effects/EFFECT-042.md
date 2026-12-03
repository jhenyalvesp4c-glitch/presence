# EFFECT-042 · Ponto de status respirando

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-042)
- **Demonstrações originais:** DEMO-01, DEMO-26, DEMO-30, DEMO-35
- **Efeitos relacionados:** [EFFECT-041](./EFFECT-041.md)

## 1. Descrição visual

Pontinho esmeralda que pulsa devagar.

## 2. Comportamento e funcionamento

@keyframes status-breathe 4 s (opacidade 1→0,55) com glow.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/motion.css`
- `src/design-system/styles/shell.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.status-dot)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/futuristic.css` (regras usadas por este efeito)

```css
.ds-interaction-status .ds-status-dot {
  width: 4px;
  height: 4px;
  flex-shrink: 0;
}

.ds-energy-portal.ds-is-open .ds-status-dot {
  background: var(--ds-cyan);
  box-shadow: 0 0 9px color-mix(in oklch, var(--ds-cyan) 55%, transparent);
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
.ds-status-dot {
  width: 5px;
  height: 5px;
  display: inline-block;
  border-radius: 50%;
  background: var(--ds-emerald);
  box-shadow: 0 0 9px color-mix(in oklch, var(--ds-emerald) 40%, transparent);
}

.ds-status-dot {
  animation: ds-status-breathe 4s ease-in-out infinite;
}

@keyframes ds-status-breathe {
  50% {
    opacity: 0.55;
  }
}
```

## 8. Como usar em outro componente

```tsx
<span className="ds-status-dot" />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
