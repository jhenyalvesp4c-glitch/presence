# EFFECT-009 · Grade de fundo (preview-grid)

- **Categoria:** Backgrounds
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-009)
- **Demonstrações originais:** DEMO-04, DEMO-05, DEMO-08, DEMO-11, DEMO-12
- **Efeitos relacionados:** [EFFECT-008](./EFFECT-008.md)

## 1. Descrição visual

Grade fina de linhas (24 px) usando o token --ds-grid.

## 2. Comportamento e funcionamento

Dois linear-gradient de 1 px repetidos.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS gradients
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.preview-grid)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- (efeito estático ou valores só nos tokens)

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-preview-grid {
  background-image:
    linear-gradient(var(--ds-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--ds-grid) 1px, transparent 1px);
  background-size: 24px 24px;
}
```

## 8. Como usar em outro componente

```tsx
<div className="ds-preview-grid min-h-64" />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
