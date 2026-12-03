# EFFECT-008 · Ambiente com luzes nos cantos

- **Categoria:** Backgrounds
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-008)
- **Demonstrações originais:** DEMO-03, DEMO-10, DEMO-13
- **Efeitos relacionados:** [EFFECT-009](./EFFECT-009.md)

## 1. Descrição visual

Fundo com um radial violeta embaixo à esquerda e um turquesa em cima à direita.

## 2. Comportamento e funcionamento

Dois radial-gradient elípticos sobre --ds-background.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS gradients
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.ambient-preview)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- (efeito estático ou valores só nos tokens)

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-ambient-preview {
  background:
    radial-gradient(
      ellipse at 15% 100%,
      color-mix(in oklch, var(--ds-violet) 40%, transparent),
      transparent 65%
    ),
    radial-gradient(
      ellipse at 95% 20%,
      color-mix(in oklch, var(--ds-turquoise) 25%, transparent),
      transparent 70%
    ),
    var(--ds-background);
}
```

## 8. Como usar em outro componente

```tsx
<div className="ds-ambient-preview min-h-64" />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
