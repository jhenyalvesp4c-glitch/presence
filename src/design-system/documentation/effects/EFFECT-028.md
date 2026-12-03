# EFFECT-028 · Controle segmentado

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-028)
- **Demonstrações originais:** DEMO-01, DEMO-26
- **Efeitos relacionados:** [EFFECT-054](./EFFECT-054.md)

## 1. Descrição visual

Alternador em pílulas com a ativa em gradiente e brilho.

## 2. Comportamento e funcionamento

Item ativo com linear-gradient violeta→primário e glow; hover tinge de violeta.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/styles/buttons.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.segmented)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `buttons.css: transition:`

## 7. Código-fonte completo

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-segmented {
  display: flex;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  background: var(--ds-card);
}

.ds-segmented button {
  border-radius: 4px;
  height: 27px;
  padding: 0 12px;
  font-size: 10px;
  color: var(--ds-muted-foreground);
}

.ds-segmented button.ds-active {
  background: linear-gradient(120deg, var(--ds-violet), var(--ds-primary));
  color: var(--ds-primary-foreground);
  box-shadow: 0 0 16px color-mix(in oklch, var(--ds-violet) 30%, transparent);
}

.ds-segmented button {
  transition:
    background 0.3s,
    box-shadow 0.3s,
    color 0.3s;
}

.ds-segmented button:hover:not(.ds-active) {
  background: color-mix(in oklch, var(--ds-violet) 15%, transparent);
  color: var(--ds-foreground);
}
```

## 8. Como usar em outro componente

```tsx
<div className="ds-segmented"><DsButton variant="ghost" className="ds-active">Todos</DsButton>…</div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓; troca o item ativo ✓ (2026-12-03)
