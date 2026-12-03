# EFFECT-054 · Galeria com filtros e favoritos

- **Categoria:** Cards
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-054)
- **Demonstrações originais:** DEMO-01, DEMO-03, DEMO-04, DEMO-05, DEMO-06, DEMO-07, DEMO-08
- **Efeitos relacionados:** [EFFECT-012](./EFFECT-012.md), [EFFECT-034](./EFFECT-034.md)

## 1. Descrição visual

Cards 3D filtráveis, com favoritos e botão de código.

## 2. Comportamento e funcionamento

Filtra por grupo, cascata de Reveal, TiltSurface em cada card, favoritos na sessão e CodeDialog.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion, React state
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/library-grid.tsx`
- `src/design-system/components/collection-preview.tsx`
- `src/design-system/styles/glass.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/previews.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `onOpenCategory` | `(category) => void` | `—` | Navegação sem roteador. |

## 6. Configurações de animação (valores lidos do código)

- `components/library-grid.tsx: <Reveal key={item.id} delay={index * 0.035}>`
- `components/collection-preview.tsx: animate={motionEnabled ? { y: [0, -9, 0], rotate: [-12, 0, -12] } : { y: 0, rotate: 0 }}`
- `components/collection-preview.tsx: transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}`
- `backgrounds.css: transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);`
- `buttons.css: transition:`
- `glass.css: transition:`
- `glass.css: transition: opacity 0.35s;`
- `glass.css: transition: opacity 0.4s;`
- `glass.css: animation: ds-spectrum-flow 4s ease-in-out infinite alternate;`
- `glass.css: backdrop-filter: blur(12px);`
- `motion.css: animation: ds-orbital-drift 18s linear infinite;`

## 7. Código-fonte completo

### `src/design-system/components/library-grid.tsx`

```tsx
/* FX: LibraryGrid — galeria com filtros, cards 3D, favoritos e código. Sem roteador: use onOpenCategory.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { ArrowUpRight, Code2, Star } from "lucide-react";

import { previews, type Category } from "../data/lab-data";
import { Reveal } from "../effects/reveal";
import { TiltSurface } from "../effects/tilt-surface";
import { useDs } from "../hooks/ds-provider";
import { CodeDialog } from "./code-dialog";
import { CollectionPreview } from "./collection-preview";
import { DsButton } from "./ds-button";

export function LibraryGrid({ onOpenCategory }: { onOpenCategory?: (category: Category) => void }) {
  const [filter, setFilter] = useState("Todos"),
    [codeCategory, setCodeCategory] = useState<Category>("cards"),
    [codeOpen, setCodeOpen] = useState(false);
  const { favorites, toggleFavorite } = useDs();
  return (
    <section>
      <div className="ds-section-heading">
        <div>
          <h2>
            Explore o laboratório
            <span className="ds-text-muted text-[10px] ds-font-mono ml-3">06 COLEÇÕES</span>
          </h2>
          <p>Um novo olhar para cada detalhe da interface.</p>
        </div>
        <div className="ds-segmented" aria-label="Filtrar coleções">
          {["Todos", "Interface", "Motion", "Efeitos"].map((item) => (
            <DsButton
              key={item}
              variant="ghost"
              className={filter === item ? "ds-active" : ""}
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
            >
              {item}
            </DsButton>
          ))}
        </div>
      </div>
      <div className="ds-library-grid" key={filter}>
        {previews
          .filter((item) => filter === "Todos" || item.group === filter)
          .map((item, index) => (
            <Reveal key={item.id} delay={index * 0.035}>
              <TiltSurface className={`ds-card collection-${item.id}`}>
                <div
                  className={`ds-card-preview ${item.id === "glass" ? "ds-ambient-preview" : "ds-preview-grid"}`}
                >
                  <CollectionPreview id={item.id} />
                </div>
                <div className="ds-card-info">
                  <div className="flex justify-between items-center gap-2">
                    <a href={`#${item.category}`} onClick={(event) => { event.preventDefault(); onOpenCategory?.(item.category); }} className="flex items-center gap-2 hover:text-[var(--ds-primary)]">
                      <h3>
                        {item.title}
                        {item.fresh && <span className="ds-new-pill">NEW</span>}
                      </h3>
                    </a>
                    <a
                      href={`#${item.category}`}
                      onClick={(event) => {
                        event.preventDefault();
                        onOpenCategory?.(item.category);
                      }}
                      aria-label={`Explorar ${item.title}`}
                      className="ds-text-muted hover:text-[var(--ds-primary)]"
                    >
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                  <p>{item.description}</p>
                  <div className="ds-card-meta">
                    <span className="ds-card-tag">{item.tag}</span>
                    <div className="ds-card-actions">
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className={`ds-icon-control ${favorites.includes(item.id) ? "!text-[var(--ds-amber)]" : ""}`}
                        title={
                          favorites.includes(item.id) ? "Remover favorito" : "Adicionar favorito"
                        }
                        aria-label={`${favorites.includes(item.id) ? "Remover" : "Favoritar"} ${item.title}`}
                        aria-pressed={favorites.includes(item.id)}
                        onClick={() => toggleFavorite(item.id)}
                      >
                        <Star fill={favorites.includes(item.id) ? "currentColor" : "none"} />
                      </DsButton>
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className="ds-icon-control"
                        title={`Código de ${item.title}`}
                        onClick={() => {
                          setCodeCategory(item.category);
                          setCodeOpen(true);
                        }}
                      >
                        <Code2 />
                      </DsButton>
                    </div>
                  </div>
                </div>
              </TiltSurface>
            </Reveal>
          ))}
      </div>
      <CodeDialog category={codeCategory} open={codeOpen} onOpenChange={setCodeOpen} />
    </section>
  );
}
```

### `src/design-system/components/collection-preview.tsx`

```tsx
/* Prévias da galeria (glass, botões, motion, aurora, dashboard, perspective).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Box, Check, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

import { AmbientBackground } from "../effects/ambient-background";
import { MagneticButton } from "../effects/magnetic-button";
import { RippleButton } from "../effects/ripple-button";
import { GlassSample } from "./glass-sample";
import { MiniChart } from "./mini-chart";
import { PerspectiveTile } from "../effects/perspective-tile";
import { useDs } from "../hooks/ds-provider";

export function CollectionPreview({ id }: { id: string }) {
  const { motionEnabled } = useDs();
  const [activated, setActivated] = useState(false);
  switch (id) {
    case "glass":
      return (
        <>
          <GlassSample />
          <svg className="ds-sample-spark" viewBox="0 0 52 30">
            <path
              d="M0 25L8 20L14 23L22 12L28 15L36 7L43 11L52 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
        </>
      );
    case "buttons":
      return (
        <div className="ds-preview-buttons">
          <MagneticButton onClick={() => toast.success("Novas possibilidades desbloqueadas")}>
            <Sparkles size={12} />
            Explorar possibilidades
            <ArrowRight size={12} />
          </MagneticButton>
          <RippleButton onClick={() => setActivated((value) => !value)}>
            {activated ? <Check size={12} /> : <Zap size={12} />}
            {activated ? "Interação ativada" : "Sinta a interação"}
          </RippleButton>
        </div>
      );
    case "motion":
      return (
        <>
          <div className="ds-orbit-lines">
            <span className="ds-orbit-satellite" />
          </div>
          <motion.div
            className="ds-motion-square"
            animate={motionEnabled ? { y: [0, -9, 0], rotate: [-12, 0, -12] } : { y: 0, rotate: 0 }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Box size={24} strokeWidth={1} />
          </motion.div>
          <span className="ds-preview-caption">motion in every detail.</span>
        </>
      );
    case "aurora":
      return (
        <>
          <AmbientBackground />
          <span className="ds-aurora-word">Beyond the surface.</span>
        </>
      );
    case "dashboard":
      return <MiniChart />;
    default:
      return <PerspectiveTile layers />;
  }
}
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-preview-grid {
  background-image:
    linear-gradient(var(--ds-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--ds-grid) 1px, transparent 1px);
  background-size: 24px 24px;
}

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

.ds-aurora-word {
  position: relative;
  font-size: 23px;
  font-family: var(--ds-font-display);
  font-weight: 500;
  z-index: 2;
}

@media (max-width: 520px) {
  .ds-aurora-word {
      font-size: 20px;
    }
}

.ds-card-preview > :not(.ds-aurora-art) {
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.ds-card:hover .ds-card-preview > :not(.ds-aurora-art) {
  translate: 0 -5px;
}

@media (max-width: 520px) {
  .ds-aurora-word {
      font-size: 17px;
      text-align: center;
    }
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

@media (prefers-reduced-motion: reduce) {
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-icon-control {
  color: var(--ds-muted-foreground);
}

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

.ds-card-actions .ds-icon-control {
  width: 24px;
  height: 23px;
}

.ds-card-actions .ds-icon-control svg {
  width: 12px;
}

.ds-preview-buttons {
  display: flex;
  flex-direction: column;
  gap: 11px;
  align-items: center;
}

.ds-preview-buttons button {
  min-width: 149px;
  height: 32px;
  font-size: 10px;
}

@media (max-width: 520px) {
  .ds-preview-buttons button {
      min-width: 123px;
      font-size: 8px;
      height: 28px;
    }
}

.ds-icon-control:hover svg {
  transform: translateY(-2px);
  color: var(--ds-cyan);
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

@media (max-width: 520px) {
  .ds-card-preview > .ds-preview-buttons {
      gap: 9px;
    }
}

@media (pointer: coarse) {
  .ds-card-actions .ds-icon-control {
      min-width: 30px;
      min-height: 30px;
    }
}
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
.ds-library-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.ds-card {
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--ds-card);
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-primary) 35%, var(--ds-border));
  box-shadow: 0 8px 28px var(--ds-shadow);
}

.ds-card-preview {
  height: 185px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background-color: var(--ds-background);
}

.ds-card-info {
  padding: 15px 17px;
  border-top: 1px solid var(--ds-border);
}

.ds-card-info h3 {
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.ds-card-info p {
  font-size: 10px;
  color: var(--ds-muted-foreground);
  margin-top: 6px;
}

.ds-card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 14px;
}

.ds-card-tag {
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
  font-size: 8px;
  border: 1px solid var(--ds-border);
  padding: 3px 5px;
  border-radius: 3px;
}

.ds-card-actions {
  display: flex;
  gap: 6px;
}

.ds-new-pill {
  font-family: var(--ds-font-mono);
  font-size: 7px;
  padding: 3px 5px;
  border-radius: 3px;
  background: color-mix(in oklch, var(--ds-emerald) 10%, transparent);
  color: var(--ds-emerald);
}

.ds-sample-spark {
  width: 52px;
  height: 31px;
  position: absolute;
  bottom: 40px;
  right: 68px;
  color: var(--ds-primary);
}

@media (min-width: 1500px) {
  .ds-card-preview {
      height: 220px;
    }
}

@media (max-width: 1100px) {
  .ds-library-grid {
      gap: 13px;
    }
  .ds-card-info {
      padding: 14px 13px;
    }
  .ds-card-preview {
      height: 165px;
    }
  .ds-sample-spark {
      right: 40px;
    }
}

@media (max-width: 800px) {
  .ds-library-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
}

@media (max-width: 520px) {
  .ds-library-grid {
      gap: 12px;
    }
  .ds-card-preview {
      height: 154px;
    }
  .ds-card-info {
      padding: 12px 10px;
    }
  .ds-card-info h3 {
      font-size: 10px;
      gap: 4px;
    }
  .ds-card-info p {
      font-size: 9px;
      line-height: 1.5;
      min-height: 26px;
    }
  .ds-card-tag {
      font-size: 6px;
    }
  .ds-card-meta {
      margin-top: 9px;
    }
  .ds-card-actions {
      gap: 0;
    }
  .ds-sample-spark {
      right: 25px;
      bottom: 40px;
      width: 33px;
    }
}

.ds-library-grid {
  perspective: 1200px;
}

.ds-card {
  --ds-surface-accent: var(--ds-violet);
  position: relative;
  background: color-mix(in oklch, var(--ds-card) 76%, transparent);
}

.ds-card::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  z-index: 5;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    var(--ds-surface-accent),
    transparent 35%,
    transparent 60%,
    var(--ds-cyan)
  );
  background-size: 220% 220%;
  mask:
    linear-gradient(var(--ds-foreground) 0 0) content-box,
    linear-gradient(var(--ds-foreground) 0 0);
  mask-composite: exclude;
  opacity: 0.45;
  transition: opacity 0.35s;
}

.ds-card::after,
.ds-glass-sample::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: radial-gradient(
    260px circle at var(--ds-cursor-x, 50%) var(--ds-cursor-y, 0%),
    color-mix(in oklch, var(--ds-cyan) 11%, transparent),
    transparent 80%
  );
  opacity: 0;
  transition: opacity 0.4s;
}

.ds-card:hover::before {
  opacity: 1;
  animation: ds-spectrum-flow 4s ease-in-out infinite alternate;
}

.ds-card:hover::after,
.ds-glass-sample:hover::after {
  opacity: 1;
}

.ds-card:hover {
  border-color: color-mix(in oklch, var(--ds-surface-accent) 55%, var(--ds-border));
  box-shadow:
    0 14px 32px var(--ds-shadow),
    0 0 24px color-mix(in oklch, var(--ds-surface-accent) 10%, transparent);
}

.ds-card-preview {
  background-color: color-mix(in oklch, var(--ds-background) 80%, transparent);
}

.ds-card-info {
  background: color-mix(in oklch, var(--ds-card) 60%, transparent);
  backdrop-filter: blur(12px);
}

.ds-card-info h3 {
  font-size: 13px;
}

@media (max-width: 520px) {
  .ds-card-info h3 {
      font-size: 10px;
    }
}

@media (pointer: coarse) {
  .ds-card::after,
    .ds-atmosphere-light {
      display: none;
    }
  .ds-card:hover .ds-card-preview > * {
      translate: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/motion.css` (regras usadas por este efeito)

```css
.ds-orbit-lines {
  position: absolute;
  inset: 14px 45px;
  border: 1px solid var(--ds-grid);
  border-radius: 50%;
  transform: rotate(-25deg);
}

.ds-orbit-lines::after {
  content: "";
  position: absolute;
  inset: 12px -12px;
  border: 1px solid var(--ds-grid);
  border-radius: 50%;
}

.ds-motion-square {
  width: 53px;
  height: 53px;
  border-radius: 13px;
  background: linear-gradient(
    145deg,
    color-mix(in oklch, var(--ds-violet) 55%, var(--ds-background)),
    color-mix(in oklch, var(--ds-primary) 25%, var(--ds-background))
  );
  border: 1px solid color-mix(in oklch, var(--ds-violet) 55%, transparent);
  box-shadow: 0 0 22px color-mix(in oklch, var(--ds-violet) 18%, transparent);
  display: grid;
  place-items: center;
  color: var(--ds-foreground);
}

.ds-preview-caption {
  position: absolute;
  bottom: 17px;
  font-family: var(--ds-font-mono);
  font-size: 8px;
  color: var(--ds-muted-foreground);
}

.ds-orbit-lines {
  border-color: color-mix(in oklch, var(--ds-violet) 25%, transparent);
  animation: ds-orbital-drift 18s linear infinite;
}

.ds-orbit-lines::after {
  border-color: color-mix(in oklch, var(--ds-cyan) 20%, transparent);
}

.ds-orbit-satellite {
  position: absolute;
  top: 18%;
  right: 8%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ds-cyan);
  box-shadow: 0 0 12px var(--ds-cyan);
}

@keyframes ds-spectrum-flow {
  to {
    background-position: 100% 50%;
  }
}

@keyframes ds-orbital-drift {
  to {
    transform: rotate(335deg);
  }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-muted { color: var(--ds-muted-foreground); }

.ds-font-mono { font-family: var(--ds-font-mono); }
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.ds-section-heading h2 {
  font-size: 17px;
  font-weight: 650;
}

.ds-section-heading p {
  font-size: 11px;
  color: var(--ds-muted-foreground);
  margin-top: 6px;
}

@media (max-width: 520px) {
  .ds-section-heading {
      flex-wrap: wrap;
      gap: 16px;
    }
  .ds-section-heading h2 {
      font-size: 16px;
    }
}
```

## 8. Como usar em outro componente

```tsx
<LibraryGrid onOpenCategory={abrir} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Favoritos só na sessão.

## 11. Teste

Resultado registrado: renderização ✓; filtra a galeria ✓ (2026-12-03)
