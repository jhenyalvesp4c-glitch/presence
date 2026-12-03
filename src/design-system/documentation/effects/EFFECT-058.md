# EFFECT-058 · Sistema de movimento reduzido

- **Categoria:** Accessibility & Performance
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-058)
- **Demonstrações originais:** DEMO-25, DEMO-37
- **Efeitos relacionados:** [EFFECT-012](./EFFECT-012.md), [EFFECT-019](./EFFECT-019.md)

## 1. Descrição visual

Interruptor de movimento + preferência do sistema, sem erro de hidratação.

## 2. Comportamento e funcionamento

useDsReducedMotion lê prefers-reduced-motion após a hidratação; DsProvider une com o interruptor; data-ds-motion pausa animações CSS; @media reduce remove animações e transições.

## 3. Tecnologia e bibliotecas

- Técnicas: matchMedia, React context, CSS
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/hooks/use-reduced-motion.ts`
- `src/design-system/hooks/ds-provider.tsx`
- `src/design-system/ds-root.tsx`
- `src/design-system/styles/base.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/hooks/use-lab-reduced-motion.ts`
- `src/components/lab/lab-context.tsx`
- `src/styles.css ([data-motion="off"], prefers-reduced-motion)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `motionEnabled` | `boolean` | `true` | Valor do contexto. |

## 6. Configurações de animação (valores lidos do código)

- `base.css: transition: none;`
- `base.css: animation: none !important;`
- `base.css: transition: none !important;`
- `buttons.css: transition: transform 0.3s;`

## 7. Código-fonte completo

### `src/design-system/hooks/use-reduced-motion.ts`

```ts
/* Lê "reduzir movimento" do sistema de forma reativa, só depois da hidratação.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, useState } from "react";

// Reactively read the preference after hydration; avoid motion's module-level
// singleton being initialized without a browser during SSR.
export function useDsReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}
```

### `src/design-system/hooks/ds-provider.tsx`

```tsx
/* Estado de movimento da biblioteca (liga/desliga) e favoritos da sessão.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { createContext, useContext, useState, type ReactNode } from "react";

import { useDsReducedMotion } from "./use-reduced-motion";

interface DsState {
  motionEnabled: boolean;
  setMotionEnabled: (value: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
}
const Context = createContext<DsState | null>(null);
/** Valor usado quando um efeito é colocado fora de <DsProvider>: movimento ligado (respeitando "reduzir movimento"), sem favoritos. */
const FALLBACK: DsState = { motionEnabled: true, setMotionEnabled: () => {}, favorites: [], toggleFavorite: () => {} };

/** `enabled` (opcional) controla o movimento de fora; sem ele, o provider guarda o próprio estado (como no original). */
export function DsProvider({ children, enabled }: { children: ReactNode; enabled?: boolean }) {
  const reduced = useDsReducedMotion();
  const [motion, setMotion] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  return (
    <Context.Provider
      value={{
        motionEnabled: (enabled ?? motion) && !reduced,
        setMotionEnabled: setMotion,
        favorites,
        toggleFavorite: (id) =>
          setFavorites((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id])),
      }}
    >
      {children}
    </Context.Provider>
  );
}
/** Diferente do original (que lançava erro sem provider), devolve um padrão seguro para os efeitos funcionarem em qualquer tela do Orion. */
export function useDs(): DsState {
  const reduced = useDsReducedMotion();
  const context = useContext(Context);
  return context ?? { ...FALLBACK, motionEnabled: !reduced };
}
```

### `src/design-system/ds-root.tsx`

```tsx
/* Raiz da biblioteca: aplica os tokens/tipografia (classe ds-root) e o interruptor de movimento (data-ds-motion) só à sua árvore.
 * Use ao redor de qualquer tela que use os efeitos: <DsRoot>…</DsRoot> (e importe "@/design-system/styles/index.css" uma vez). */
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { DsProvider, useDs } from "./hooks/ds-provider";

function Inner({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  const { motionEnabled } = useDs();
  return (
    <div {...rest} className={cn("ds-root", className)} data-ds-motion={motionEnabled ? "on" : "off"}>
      {children}
    </div>
  );
}
export function DsRoot({ motion, ...props }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; /** Controla o movimento de fora (opcional). */ motion?: boolean }) {
  return (
    <DsProvider {...(motion === undefined ? {} : { enabled: motion })}>
      <Inner {...props} />
    </DsProvider>
  );
}
```

### CSS do efeito · `src/design-system/styles/base.css` (regras usadas por este efeito)

```css
.ds-root[data-ds-motion="off"] *,
.ds-root[data-ds-motion="off"] *::before,
.ds-root[data-ds-motion="off"] *::after {
  animation-play-state: paused !important;
}

.ds-root[data-ds-motion="off"] .ds-chart-line {
  stroke-dashoffset: 0;
}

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

.ds-root[data-ds-motion="off"] .ds-sidebar,
.ds-root[data-ds-motion="off"] .ds-main {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .ds-root *,
    .ds-root *::before,
    .ds-root *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
}
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-root button svg,
.ds-root a svg {
  transition: transform 0.3s;
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-root {
  color-scheme: dark;
  background: var(--ds-background);
  color: var(--ds-foreground);
  font-family: var(--ds-font-sans);
  font-size: 14px;
  letter-spacing: 0;
  position: relative;
}

.ds-root *,
.ds-root *::before,
.ds-root *::after {
  border-color: var(--ds-border);
}

.ds-root h1,
.ds-root h2,
.ds-root h3,
.ds-root h4 {
  font-family: var(--ds-font-display);
  letter-spacing: 0;
}

.ds-root button,
.ds-root a,
.ds-root input {
  -webkit-tap-highlight-color: transparent;
}

.ds-root button {
  cursor: pointer;
}

.ds-root ::selection {
  background: color-mix(in oklch, var(--ds-primary) 25%, transparent);
  color: var(--ds-foreground);
}

.ds-root :focus-visible {
  outline: 2px solid var(--ds-primary);
  outline-offset: 4px;
}

.ds-root input,
.ds-root textarea {
  color: var(--ds-foreground);
}
```

## 8. Como usar em outro componente

```tsx
<DsRoot>…</DsRoot>  // e, dentro: const { motionEnabled, setMotionEnabled } = useDs();
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

—

## 10. Limitações conhecidas

Diferente do original, useDs() sem provider devolve um padrão seguro em vez de lançar erro.

## 11. Teste

Resultado registrado: renderização ✓; interruptor liga/desliga o movimento ✓ (2026-12-03)
