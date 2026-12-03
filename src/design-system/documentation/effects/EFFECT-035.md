# EFFECT-035 · Entrada em sequência do hero

- **Categoria:** Motion Design
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-035)
- **Demonstrações originais:** DEMO-01
- **Efeitos relacionados:** [EFFECT-034](./EFFECT-034.md), [EFFECT-036](./EFFECT-036.md)

## 1. Descrição visual

Título, texto e botões entram um depois do outro.

## 2. Comportamento e funcionamento

Variantes hidden/visible com staggerChildren 0,12 s e delayChildren 0,08 s; título 0,8 s.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (variants)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/staggered-entrance.tsx`
- `src/design-system/components/overview-hero.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/overview.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `replayKey` | `number` | `0` | Mude para repetir a entrada. |

## 6. Configurações de animação (valores lidos do código)

- `effects/staggered-entrance.tsx: /* FX: StaggeredEntrance — filhos entram em sequência (staggerChildren 0,12 s, delayChildren 0,08 s; cada item sobe 18 px e aparece).`
- `effects/staggered-entrance.tsx: export function StaggeredEntrance({ children, className, replayKey = 0 }: { children: ReactNode; className?: string; replayKey?: number }) {`
- `effects/staggered-entrance.tsx: <motion.div key={replayKey} className={className} initial="hidden" animate="visible" transition={{ staggerChildren: motionEnabled ? 0.12 : 0, delayChildren: motionEnabled ? 0.08 : 0 }}>`
- `effects/staggered-entrance.tsx: export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {`
- `effects/staggered-entrance.tsx: const entry = { hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 }, visible: { opacity: 1, y: 0 } };`
- `effects/staggered-entrance.tsx: <motion.div variants={entry} className={className} transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}>`
- `components/overview-hero.tsx: const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });`
- `components/overview-hero.tsx: hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 },`
- `components/overview-hero.tsx: visible: { opacity: 1, y: 0 },`
- `components/overview-hero.tsx: staggerChildren: motionEnabled ? 0.12 : 0,`
- `components/overview-hero.tsx: delayChildren: motionEnabled ? 0.08 : 0,`
- `components/overview-hero.tsx: transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}`
- `components/overview-hero.tsx: <Reveal className="ds-stat-strip" delay={0.12}>`
- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`
- `shell.css: animation: ds-spectrum-flow 10s ease-in-out infinite alternate;`
- `shell.css: transition:`

## 7. Código-fonte completo

### `src/design-system/effects/staggered-entrance.tsx`

```tsx
/* FX: StaggeredEntrance — filhos entram em sequência (staggerChildren 0,12 s, delayChildren 0,08 s; cada item sobe 18 px e aparece).
 * Origem: Premium UI Lab, overview.tsx (hero: variantes hidden/visible). Use <StaggerItem> em cada filho. */
import type { ReactNode } from "react";
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function StaggeredEntrance({ children, className, replayKey = 0 }: { children: ReactNode; className?: string; replayKey?: number }) {
  const { motionEnabled } = useDs();
  return (
    <motion.div key={replayKey} className={className} initial="hidden" animate="visible" transition={{ staggerChildren: motionEnabled ? 0.12 : 0, delayChildren: motionEnabled ? 0.08 : 0 }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  const entry = { hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 }, visible: { opacity: 1, y: 0 } };
  return (
    <motion.div variants={entry} className={className} transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
```

### `src/design-system/components/overview-hero.tsx`

```tsx
/* FX: OverviewHero — hero com atmosfera viva, cubo 3D com parallax de rolagem, entradas em sequência, faixa de números e galeria.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Component,
  Orbit,
  Layers3,
  Zap,
  Play,
} from "lucide-react";
import { DsButton } from "./ds-button";
import { componentCount, type Category } from "../data/lab-data";
import { SculptureScene } from "../effects/sculpture-scene";
import { LibraryGrid } from "./library-grid";
import { DashboardDemo } from "./saas/dashboard-demo";
import { useDs } from "../hooks/ds-provider";
import { MagneticButton } from "../effects/magnetic-button";
import { Reveal } from "../effects/reveal";
import { LivingAtmosphere } from "../effects/living-atmosphere";

export function OverviewHero({ onNavigate }: { onNavigate?: (category: Category) => void }) {
  const { motionEnabled } = useDs();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const entry = {
    hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 },
    visible: { opacity: 1, y: 0 },
  };
  return (
    <>
      <div className="ds-page-heading">
        <div>
          <h1>
            Premium UI Lab<span className="ds-text-primary">.</span>
          </h1>
          <p>Seu espaço para experimentar o extraordinário.</p>
        </div>
        <span className="ds-version-badge">
          <span className="ds-status-dot" />
          V1.0 · CREATIVE WORKSPACE
        </span>
      </div>
      <section ref={hero} className="ds-hero" aria-label="Design e experimentação">
        <LivingAtmosphere hero />
        <motion.div className="ds-hero-depth" style={{ y: motionEnabled ? sceneY : 0 }}>
          <SculptureScene enabled={motionEnabled} />
        </motion.div>
        <motion.div
          className="ds-hero-copy"
          initial="hidden"
          animate="visible"
          transition={{
            staggerChildren: motionEnabled ? 0.12 : 0,
            delayChildren: motionEnabled ? 0.08 : 0,
          }}
        >
          <motion.span variants={entry} className="ds-eyebrow">
            <span className="size-1 rounded-full bg-[var(--ds-primary)]" />
            PREMIUM UI LAB / NEXT DIMENSION
          </motion.span>
          <motion.h2
            variants={entry}
            transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            Além da interface.
            <br />
            <span>Dentro da experiência.</span>
          </motion.h2>
          <motion.p variants={entry}>
            Design, movimento e tecnologia em um só lugar.
            <br />
            Explore. Experimente. Crie o próximo nível.
          </motion.p>
          <motion.div variants={entry} className="ds-hero-actions flex flex-wrap gap-3">
            <MagneticButton variant="neon" size="sm" asChild>
              <a href="#cards" onClick={(event) => { event.preventDefault(); onNavigate?.("cards"); }}>
                <Sparkles size={13} />
                Explorar componentes
                <ArrowUpRight size={13} />
              </a>
            </MagneticButton>
            <MagneticButton variant="glass" size="sm" asChild>
              <a href="#experimental" onClick={(event) => { event.preventDefault(); onNavigate?.("experimental"); }}>
                <Play size={11} />
                Abrir playground
              </a>
            </MagneticButton>
          </motion.div>
        </motion.div>
        <span className="ds-hero-tag">
          <span className="ds-status-dot" />
          LIVE RENDER <span className="ds-text-primary">/</span> WEBGL · INTERACTIVE
        </span>
      </section>
      <Reveal className="ds-stat-strip" delay={0.12}>
        {[
          {
            value: String(componentCount).padStart(2, "0"),
            label: "Componentes interativos",
            icon: Component,
          },
          { value: "06", label: "Coleções para explorar", icon: Layers3 },
          { value: "100%", label: "Feito para experimentar", icon: Orbit },
          { value: "∞", label: "Possibilidades criativas", icon: Zap },
        ].map((item) => (
          <div className="ds-stat-item" key={item.label}>
            <span className="ds-stat-icon">
              <item.icon size={16} />
            </span>
            <div>
              <strong>{item.value}</strong>
              <small>{item.label}</small>
            </div>
          </div>
        ))}
      </Reveal>
      <LibraryGrid />
      <Reveal className="ds-playground-section">
        <div className="ds-section-heading">
          <div>
            <div className="ds-eyebrow !text-[8px] ds-text-primary mb-2">IN ACTION</div>
            <h2>Do conceito ao produto.</h2>
            <p>Uma pequena amostra do que vem depois.</p>
          </div>
          <DsButton variant="glass" size="sm" asChild>
            <a href="#saas" onClick={(event) => { event.preventDefault(); onNavigate?.("saas"); }}>
              Explorar workspace
              <ArrowRight size={12} />
            </a>
          </DsButton>
        </div>
        <DashboardDemo compact />
      </Reveal>
    </>
  );
}
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-hero-atmosphere,
.ds-hero-depth {
  position: absolute;
  inset: 0;
}

.ds-hero-depth {
  z-index: 1;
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
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-hero-actions .ds-magnetic-host {
  pointer-events: auto;
}
```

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

@keyframes ds-spectrum-flow {
  to {
    background-position: 100% 50%;
  }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-primary { color: var(--ds-primary); }
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 15px;
}

.ds-page-heading h1 {
  font-size: 25px;
  font-weight: 650;
  margin-bottom: 7px;
}

.ds-page-heading p {
  color: var(--ds-muted-foreground);
  font-size: 12px;
}

.ds-version-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--ds-border);
  padding: 6px 9px;
  border-radius: 4px;
  font-size: 9px;
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
}

.ds-hero {
  position: relative;
  min-height: 310px;
  overflow: hidden;
  border-top: 1px solid var(--ds-border);
  border-bottom: 1px solid var(--ds-border);
  background: color-mix(in oklch, var(--ds-background) 45%, transparent);
  isolation: isolate;
}

.ds-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--ds-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--ds-grid) 1px, transparent 1px);
  background-size: 38px 38px;
  mask-image: linear-gradient(90deg, transparent, var(--ds-foreground));
}

.ds-hero-copy {
  position: relative;
  z-index: 2;
  padding: 44px 20px;
  pointer-events: none;
  width: 57%;
}

.ds-hero-copy h2 {
  font-size: 38px;
  line-height: 1.24;
  font-weight: 650;
  margin-bottom: 14px;
}

.ds-hero-copy h2 span {
  background: linear-gradient(
    90deg,
    var(--ds-foreground),
    var(--ds-violet),
    var(--ds-magenta),
    var(--ds-cyan),
    var(--ds-violet)
  );
  background-size: 300% 100%;
  animation: ds-spectrum-flow 10s ease-in-out infinite alternate;
  color: transparent;
  background-clip: text;
}

.ds-hero-copy p {
  color: var(--ds-muted-foreground);
  font-size: 12px;
  line-height: 1.8;
  max-width: 320px;
  margin-bottom: 20px;
}

.ds-hero-copy button,
.ds-hero-copy a {
  pointer-events: auto;
}

.ds-hero-tag {
  position: absolute;
  right: 18px;
  bottom: 18px;
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
  font-size: 8px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 7px;
}

.ds-stat-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 22px 0;
  border-bottom: 1px solid var(--ds-border);
  margin-bottom: 29px;
}

.ds-stat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 24px;
  border-right: 1px solid var(--ds-border);
}

.ds-stat-item:first-child {
  padding-left: 0;
}

.ds-stat-item:last-child {
  border: 0;
}

.ds-stat-icon {
  color: var(--ds-primary);
  width: 34px;
  height: 34px;
  border: 1px solid var(--ds-border);
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--ds-card);
}

.ds-stat-item:nth-child(2) .ds-stat-icon {
  color: var(--ds-violet);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-emerald);
}

.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-amber);
}

.ds-stat-item strong {
  font-family: var(--ds-font-display);
  font-size: 20px;
  font-weight: 650;
}

.ds-stat-item small {
  display: block;
  color: var(--ds-muted-foreground);
  font-size: 10px;
  margin-top: 2px;
}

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

.ds-playground-section {
  margin-top: 32px;
}

@media (min-width: 1500px) {
  .ds-hero {
      min-height: 320px;
    }
  .ds-hero-copy {
      padding-top: 48px;
    }
  .ds-hero-copy h2 {
      font-size: 43px;
    }
}

@media (max-width: 1100px) {
  .ds-stat-item {
      padding: 0 12px;
      gap: 9px;
    }
  .ds-hero-copy h2 {
      font-size: 32px;
    }
}

@media (max-width: 800px) {
  .ds-stat-item {
      flex-direction: column;
      align-items: flex-start;
      padding: 0 16px;
      gap: 8px;
    }
  .ds-stat-icon {
      display: none;
    }
  .ds-hero-copy {
      width: 60%;
    }
  .ds-hero {
      min-height: 290px;
    }
}

@media (max-width: 520px) {
  .ds-page-heading h1 {
      font-size: 23px;
    }
  .ds-page-heading p {
      font-size: 10px;
    }
  .ds-page-heading .ds-version-badge {
      display: none;
    }
  .ds-hero {
      min-height: 410px;
    }
  .ds-hero-copy {
      width: 100%;
      padding: 27px 16px 205px;
    }
  .ds-hero-copy h2 {
      font-size: 29px;
    }
  .ds-hero-copy p {
      max-width: 270px;
    }
  .ds-hero-tag {
      bottom: 12px;
      right: 10px;
    }
  .ds-hero-copy button {
      height: 32px;
      font-size: 10px;
    }
  .ds-stat-strip {
      padding: 20px 0;
    }
  .ds-stat-item {
      padding: 0 12px;
    }
  .ds-stat-item strong {
      font-size: 18px;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
  .ds-section-heading {
      flex-wrap: wrap;
      gap: 16px;
    }
  .ds-section-heading h2 {
      font-size: 16px;
    }
}

.ds-hero::before {
  opacity: 0.4;
  mask-image: linear-gradient(90deg, transparent 35%, var(--ds-foreground));
}

.ds-hero-copy h2 {
  font-weight: 700;
}

.ds-hero-copy p {
  color: var(--ds-muted-foreground);
}

.ds-hero-copy h2 span {
  display: inline-block;
}

.ds-hero-tag {
  color: var(--ds-cyan);
}

.ds-stat-strip {
  gap: 12px;
  padding: 22px 0;
}

.ds-stat-item {
  position: relative;
  padding: 15px 14px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  background: linear-gradient(
    120deg,
    color-mix(in oklch, var(--ds-violet) 10%, var(--ds-background)),
    color-mix(in oklch, var(--ds-card) 60%, transparent)
  );
  transition:
    border-color 0.35s,
    transform 0.35s;
}

.ds-stat-item:first-child {
  padding-left: 14px;
}

.ds-stat-item:last-child {
  border: 1px solid var(--ds-border);
}

.ds-stat-item:nth-child(even) {
  background: linear-gradient(
    120deg,
    color-mix(in oklch, var(--ds-cyan) 9%, var(--ds-background)),
    color-mix(in oklch, var(--ds-card) 60%, transparent)
  );
}

.ds-stat-item:hover {
  border-color: var(--ds-violet);
  transform: translateY(-3px);
}

.ds-stat-icon {
  background: color-mix(in oklch, var(--ds-violet) 12%, var(--ds-card));
  border-color: color-mix(in oklch, var(--ds-violet) 25%, var(--ds-border));
}

.ds-stat-item:nth-child(2) .ds-stat-icon,
.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-cyan);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-magenta);
}

.ds-stat-item small {
  line-height: 1.5;
  font-size: 9px;
}

.ds-stat-item strong {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1100px) {
  .ds-stat-strip {
      gap: 8px;
    }
  .ds-stat-item,
    .ds-stat-item:first-child {
      padding: 12px 9px;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
}

@media (max-width: 800px) {
  .ds-stat-item {
      flex-direction: row;
    }
}

@media (max-width: 520px) {
  .ds-stat-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      padding: 18px 0;
    }
  .ds-stat-item {
      flex-direction: row;
      padding: 10px 12px;
      gap: 10px;
    }
  .ds-stat-item .ds-stat-icon {
      display: grid;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }
  .ds-stat-item small {
      font-size: 8px;
    }
  .ds-hero-copy h2 {
      font-size: 29px;
    }
  .ds-hero-actions {
      gap: 8px;
    }
  .ds-hero-actions a {
      font-size: 10px;
      padding-inline: 9px;
    }
  .ds-hero-tag {
      font-size: 7px;
    }
}
```

### CSS do efeito · `src/design-system/styles/typography.css` (regras usadas por este efeito)

```css
.ds-eyebrow {
  font-family: var(--ds-font-mono);
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  color: var(--ds-muted-foreground);
}

.ds-hero-copy .ds-eyebrow {
  color: var(--ds-primary);
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
}

.ds-hero-copy .ds-eyebrow {
  color: var(--ds-violet);
}

.ds-eyebrow,
.ds-nav-label {
  letter-spacing: 0;
}
```

## 8. Como usar em outro componente

```tsx
<StaggeredEntrance>
  <StaggerItem><h2>Título</h2></StaggerItem>
  <StaggerItem><p>Texto</p></StaggerItem>
</StaggeredEntrance>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

No original estava embutido no hero; aqui virou um wrapper com as mesmas variantes e tempos.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
