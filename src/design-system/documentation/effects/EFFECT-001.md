# EFFECT-001 · Living Atmosphere (ondas + partículas em canvas)

- **Categoria:** Backgrounds
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-001)
- **Demonstrações originais:** DEMO-01, DEMO-35, DEMO-39
- **Efeitos relacionados:** [EFFECT-002](./EFFECT-002.md), [EFFECT-006](./EFFECT-006.md)

## 1. Descrição visual

Atmosfera viva de linhas luminosas ondulantes violeta/magenta/ciano com partículas, desenhada em um único canvas.

## 2. Comportamento e funcionamento

3 camadas de curvas senoidais animadas (14 linhas no fundo da página, 20 no hero, 9 em telas de toque) mais 38–44 partículas que sobem devagar; o ponteiro desloca as ondas com suavização (0,07). Roda a ~24 fps, pausa fora da tela e com a aba oculta, e limita o pixel ratio.

## 3. Tecnologia e bibliotecas

- Técnicas: Canvas 2D, IntersectionObserver, ResizeObserver, CSS
- Bibliotecas (além de React): nenhuma

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/living-atmosphere.tsx`
- `src/design-system/styles/backgrounds.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/atmosphere.tsx`
- `src/styles.css (.living-atmosphere, .hero-atmosphere)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `hero` | `boolean` | `false` | Variante do hero: mais linhas, mais opacidade e curva mais baixa; o ponteiro é lido no elemento pai. |

## 6. Configurações de animação (valores lidos do código)

- `effects/living-atmosphere.tsx: /* FX: LivingAtmosphere — ondas luminosas e partículas num canvas (24 fps, pausa fora da tela, luz do ponteiro).`
- `effects/living-atmosphere.tsx: const ratio = Math.min(window.devicePixelRatio, coarse ? 1 : 1.5);`
- `effects/living-atmosphere.tsx: if (!visible || document.hidden || time - last < 42) return;`
- `backgrounds.css: transition: opacity 0.6s;`
- `base.css: transition: none;`
- `base.css: animation: none !important;`
- `base.css: transition: none !important;`
- `buttons.css: transition: transform 0.3s;`

## 7. Código-fonte completo

### `src/design-system/effects/living-atmosphere.tsx`

```tsx
/* FX: LivingAtmosphere — ondas luminosas e partículas num canvas (24 fps, pausa fora da tela, luz do ponteiro).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, useRef } from "react";
import { useDs } from "../hooks/ds-provider";

// One canvas per atmosphere: bounded geometry, no per-frame React state.
export function LivingAtmosphere({ hero = false }: { hero?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { motionEnabled } = useDs();
  useEffect(() => {
    const element = canvas.current;
    const surface = element?.parentElement;
    const context = element?.getContext("2d");
    if (!element || !surface || !context) return;
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      visible = true;
    let pointerX = 0,
      pointerY = 0,
      smoothX = 0,
      smoothY = 0;
    const colors = getComputedStyle(document.documentElement);
    const palette = ["--violet", "--magenta", "--cyan"].map((name) =>
      colors.getPropertyValue(name).trim(),
    );
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lineCount = coarse ? 9 : hero ? 20 : 14;
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const t = motionEnabled ? time * 0.00018 : 0;
      smoothX += (pointerX - smoothX) * 0.07;
      smoothY += (pointerY - smoothY) * 0.07;
      for (let layer = 0; layer < 3; layer++) {
        context.strokeStyle = palette[layer] ?? colors.getPropertyValue("--violet");
        context.lineWidth = hero ? 0.85 : 0.65;
        for (let line = 0; line < lineCount; line++) {
          context.globalAlpha = (hero ? 0.25 : 0.11) * (1 - line / (lineCount * 1.4));
          context.beginPath();
          for (let point = 0; point <= 64; point++) {
            const x = (point / 64) * width;
            const phase = (x / Math.max(width, 1)) * 7 + t * (layer + 1) * 0.5;
            const envelope = Math.pow(Math.sin((point / 64) * Math.PI), 2);
            const y =
              height * (hero ? 0.78 : 0.66) -
              x * 0.12 +
              Math.sin(phase + layer * 1.6 + line * 0.045) * height * 0.17 * envelope +
              Math.cos(phase * 0.63 - t) * height * 0.08 +
              line * 3.5 +
              smoothY * (layer + 1) * 4 +
              smoothX * envelope * 8;
            if (point === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
          context.stroke();
        }
      }
      const count = coarse ? 15 : hero ? 38 : 44;
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.618034) % 1) * width + Math.sin(t * 0.7 + i) * 13 + width) % width;
        const y = (((i * 0.414214) % 1) * height - t * (5 + (i % 4)) + height * 10) % height;
        context.fillStyle = palette[i % 3] ?? "";
        context.globalAlpha = 0.2 + (Math.sin(t * 2 + i) + 1) * 0.23;
        context.beginPath();
        context.arc(x, y, i % 7 === 0 ? 1.6 : 0.65, 0, Math.PI * 2);
        context.fill();
        if (i % 11 === 0) {
          context.globalAlpha *= 0.45;
          context.fillRect(x - 4, y - 0.35, 8, 0.7);
          context.fillRect(x - 0.35, y - 4, 0.7, 8);
        }
      }
      context.globalAlpha = 1;
    };
    const resize = () => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, coarse ? 1 : 1.5);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    };
    const target = hero ? surface.parentElement : surface.closest(".ds-root");
    const pointer = (event: Event) => {
      if (!(event instanceof PointerEvent) || !motionEnabled || coarse) return;
      const rect = surface.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / Math.max(width, 1) - 0.5;
      pointerY = (event.clientY - rect.top) / Math.max(height, 1) - 0.5;
      surface.style.setProperty("--ds-light-x", `${event.clientX - rect.left}px`);
      surface.style.setProperty("--ds-light-y", `${event.clientY - rect.top}px`);
      surface.dataset["dsPointer"] = "active";
    };
    const leave = () => {
      pointerX = 0;
      pointerY = 0;
      delete surface.dataset["dsPointer"];
    };
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    const visibility = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    });
    visibility.observe(surface);
    target?.addEventListener("pointermove", pointer, { passive: true });
    target?.addEventListener("pointerleave", leave);
    resize();
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden || time - last < 42) return;
      last = time;
      draw(time);
    };
    if (motionEnabled) frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      target?.removeEventListener("pointermove", pointer);
      target?.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [motionEnabled, hero]);
  return (
    <div className={hero ? "ds-hero-atmosphere" : "ds-living-atmosphere"} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="ds-atmosphere-light" />
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/backgrounds.css` (regras usadas por este efeito)

```css
.ds-living-atmosphere {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.ds-living-atmosphere canvas,
.ds-hero-atmosphere canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.ds-hero-atmosphere,
.ds-hero-depth {
  position: absolute;
  inset: 0;
}

.ds-hero-atmosphere {
  pointer-events: none;
}

.ds-atmosphere-light {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.6s;
  background: radial-gradient(
    380px circle at var(--ds-light-x, 65%) var(--ds-light-y, 50%),
    color-mix(in oklch, var(--ds-violet) 12%, transparent),
    transparent 75%
  );
}

[data-ds-pointer="active"] .ds-atmosphere-light {
  opacity: 1;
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

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
@media (pointer: coarse) {
  .ds-card::after,
    .ds-atmosphere-light {
      display: none;
    }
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
<div className="relative min-h-[320px] overflow-hidden">
  <LivingAtmosphere hero />
</div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Canvas limitado (sem estado React por quadro), 24 fps, pausa fora da tela; pixel ratio ≤ 1,5 (1 em toque).

## 10. Limitações conhecidas

A variante sem `hero` usa posição `fixed` (cobre a janela): em demonstrações contidas, o contêiner precisa de `contain: layout paint`.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
