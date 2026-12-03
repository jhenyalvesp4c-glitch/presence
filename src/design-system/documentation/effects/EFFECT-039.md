# EFFECT-039 · Brilho que cruza o item ativo

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-039)
- **Demonstrações originais:** DEMO-35
- **Efeitos relacionados:** [EFFECT-038](./EFFECT-038.md)

## 1. Descrição visual

Reflexo que atravessa o item de navegação ativo a cada 7 s.

## 2. Comportamento e funcionamento

::after com gradiente translúcido e @keyframes navigation-shimmer.

## 3. Tecnologia e bibliotecas

- Técnicas: CSS animation
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/shell/nav-rail.tsx`
- `src/design-system/styles/shell.css`
- `src/design-system/styles/motion.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/styles.css (.nav-active-light::after)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `components/shell/nav-rail.tsx: {active && <motion.span className="ds-nav-active-light" layoutId="ds-nav-rail-indicator" transition={motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }} />}`
- `base.css: transition: none;`
- `shell.css: transition:`
- `shell.css: transition: 0.2s;`
- `shell.css: filter: drop-shadow(0 0 5px color-mix(in oklch, var(--ds-primary) 25%, transparent));`
- `shell.css: backdrop-filter: blur(20px);`
- `shell.css: animation: ds-brand-hover 8s ease-in-out infinite;`
- `shell.css: animation: ds-navigation-shimmer 7s ease-in-out infinite;`

## 7. Código-fonte completo

### `src/design-system/components/shell/nav-rail.tsx`

```tsx
/* FX: NavRail — marca flutuante + itens de navegação com indicador de layout compartilhado (spring 380/32) e brilho que cruza.
 * Origem: Premium UI Lab, lab-shell.tsx (.lab-brand e .lab-nav). Recorte do shell para usar a navegação sozinha, sem a barra fixa. */
import { motion } from "motion/react";
import { Hexagon, type LucideIcon } from "lucide-react";

import { useDs } from "../../hooks/ds-provider";

export interface NavRailItem { id: string; label: string; icon: LucideIcon; count?: number }

export function NavRail({ items, activeId, onSelect, title = "Premium UI", accent = "Lab", subtitle = "DESIGN. MOTION. EXPERIENCE." }: { items: NavRailItem[]; activeId: string; onSelect: (id: string) => void; title?: string; accent?: string; subtitle?: string }) {
  const { motionEnabled } = useDs();
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3" style={{ background: "var(--ds-sidebar)", width: 236, maxWidth: "100%" }}>
      <div className="ds-brand" style={{ height: 72, padding: "0 10px" }}>
        <span className="ds-brand-icon">
          <Hexagon size={22} strokeWidth={1.7} />
        </span>
        <span className="ds-brand-text">
          <strong>
            {title} <span className="ds-text-primary">{accent}</span>
          </strong>
          <small>{subtitle}</small>
        </span>
      </div>
      <nav className="ds-nav">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                onSelect(item.id);
              }}
              className={`ds-nav-item ${active ? "ds-is-active" : ""}`}
              title={item.label}
            >
              {active && <motion.span className="ds-nav-active-light" layoutId="ds-nav-rail-indicator" transition={motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }} />}
              <item.icon size={16} />
              <span className="ds-nav-text">{item.label}</span>
              {item.count !== undefined && <span className="ds-nav-count">{String(item.count).padStart(2, "0")}</span>}
            </a>
          );
        })}
      </nav>
    </div>
  );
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

.ds-root[data-ds-motion="off"] .ds-sidebar,
.ds-root[data-ds-motion="off"] .ds-main {
  transition: none;
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-primary { color: var(--ds-primary); }
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: 236px;
  z-index: 30;
  background: var(--ds-sidebar);
  border-right: 1px solid var(--ds-border);
  display: flex;
  flex-direction: column;
  transition:
    width 0.25s,
    transform 0.25s;
}

.ds-brand {
  height: 88px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 24px;
  flex-shrink: 0;
}

.ds-brand-icon {
  width: 35px;
  height: 39px;
  display: grid;
  place-items: center;
  color: var(--ds-primary);
  background: color-mix(in oklch, var(--ds-primary) 9%, transparent);
  border: 1px solid color-mix(in oklch, var(--ds-primary) 32%, transparent);
  border-radius: 9px;
  transform: rotate(-8deg);
  box-shadow: 0 0 24px color-mix(in oklch, var(--ds-primary) 7%, transparent);
}

.ds-brand-icon svg {
  transform: rotate(8deg);
}

.ds-brand strong {
  font-family: var(--ds-font-display);
  font-size: 16px;
  font-weight: 750;
}

.ds-brand small {
  display: block;
  font-size: 9px;
  color: var(--ds-muted-foreground);
  margin-top: 5px;
  font-family: var(--ds-font-mono);
}

.ds-nav {
  padding: 0 13px;
  overflow-y: auto;
}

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

.ds-nav-count {
  margin-left: auto;
  font-size: 9px;
  color: var(--ds-muted-foreground);
  font-family: var(--ds-font-mono);
}

.ds-collapsed .ds-sidebar {
  width: 76px;
}

.ds-collapsed .ds-brand {
  padding: 0 20px;
}

.ds-collapsed .ds-nav-text,
.ds-collapsed .ds-nav-count,
.ds-collapsed .ds-brand-text {
  max-width: 0;
  opacity: 0;
  overflow: hidden;
}

.ds-collapsed .ds-nav-item {
  padding: 12px 14px;
}

.ds-collapsed .ds-nav {
  margin-top: 20px;
}

@media (max-width: 1100px) {
  .ds-sidebar {
      width: 205px;
    }
  .ds-brand {
      padding: 0 18px;
    }
}

@media (max-width: 800px) {
  .ds-sidebar {
      transform: translateX(-100%);
      width: 236px;
      box-shadow: 20px 0 40px var(--ds-shadow);
    }
  .ds-mobile-open .ds-sidebar {
      transform: translateX(0);
    }
  .ds-collapsed .ds-sidebar {
      width: 236px;
    }
  .ds-collapsed .ds-nav-text,
    .ds-collapsed .ds-nav-count,
    .ds-collapsed .ds-brand-text,
    .ds-collapsed .ds-nav-label,
    .ds-collapsed .ds-sidebar-footer {
      display: revert;
    }
}

.ds-sidebar {
  background: color-mix(in oklch, var(--ds-sidebar) 94%, transparent);
  backdrop-filter: blur(20px);
  overflow: hidden;
  transition:
    width 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.ds-brand-icon {
  color: var(--ds-foreground);
  border-color: color-mix(in oklch, var(--ds-violet) 60%, transparent);
  background: linear-gradient(
    135deg,
    color-mix(in oklch, var(--ds-magenta) 25%, transparent),
    color-mix(in oklch, var(--ds-cyan) 15%, transparent)
  );
  box-shadow: 0 0 24px color-mix(in oklch, var(--ds-violet) 25%, transparent);
  animation: ds-brand-hover 8s ease-in-out infinite;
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

.ds-nav-active-light {
  position: absolute;
  inset: -1px;
  border: 1px solid color-mix(in oklch, var(--ds-violet) 65%, transparent);
  border-right-color: var(--ds-cyan);
  border-radius: 6px;
  background: linear-gradient(
    105deg,
    color-mix(in oklch, var(--ds-violet) 45%, var(--ds-sidebar)),
    color-mix(in oklch, var(--ds-cyan) 9%, var(--ds-sidebar))
  );
  box-shadow:
    inset 3px 0 13px color-mix(in oklch, var(--ds-magenta) 25%, transparent),
    inset -3px 0 9px color-mix(in oklch, var(--ds-cyan) 30%, transparent),
    0 0 18px color-mix(in oklch, var(--ds-violet) 15%, transparent);
  overflow: hidden;
  pointer-events: none;
}

.ds-nav-active-light::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    transparent 25%,
    color-mix(in oklch, var(--ds-foreground) 10%, transparent),
    transparent 65%
  );
  transform: translateX(-100%);
  animation: ds-navigation-shimmer 7s ease-in-out infinite;
}

.ds-nav-text,
.ds-brand-text,
.ds-nav-count {
  max-width: 180px;
  opacity: 1;
  transition:
    opacity 0.2s,
    max-width 0.4s;
}

.ds-brand {
  white-space: nowrap;
}

@media (max-width: 800px) {
  .ds-collapsed .ds-nav-text,
    .ds-collapsed .ds-brand-text,
    .ds-collapsed .ds-nav-count {
      opacity: 1;
      max-width: 180px;
    }
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
@keyframes ds-brand-hover {
  50% {
    transform: translateY(-3px) rotate(3deg);
  }
}

@keyframes ds-navigation-shimmer {
  20%,
  100% {
    transform: translateX(110%);
  }
}
```

## 8. Como usar em outro componente

```tsx
// incluso em .ds-nav-active-light
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só CSS.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
