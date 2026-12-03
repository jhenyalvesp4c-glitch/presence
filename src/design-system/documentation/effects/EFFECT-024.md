# EFFECT-024 · Brilho que varre o botão

- **Categoria:** Hover Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-024)
- **Demonstrações originais:** DEMO-14, DEMO-15
- **Efeitos relacionados:** [EFFECT-021](./EFFECT-021.md)

## 1. Descrição visual

Faixa de luz que atravessa o botão no hover.

## 2. Comportamento e funcionamento

::before linear-gradient 110° transladando de −110% a 110% em 0,65 s.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/buttons.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.lab-button-*::before)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- (efeito estático ou valores só nos tokens)

## 7. Código-fonte completo

## 8. Como usar em outro componente

```tsx
// incluso nas variantes neon/glass/violet
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
