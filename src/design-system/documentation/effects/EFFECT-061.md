# EFFECT-061 · Reconstrução digital (card que se fragmenta)

- **Categoria:** Cards
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-061)
- **Demonstrações originais:** DEMO-42
- **Efeitos relacionados:** [EFFECT-060](./EFFECT-060.md), [EFFECT-033](./EFFECT-033.md), [EFFECT-017](./EFFECT-017.md)

## 1. Descrição visual

Card que se desfaz em 22 fragmentos luminosos ao clique e se reconstrói em outra composição.

## 2. Comportamento e funcionamento

Fases idle→out→in→idle (340 ms + 440 ms): fragmentos ciano/violeta/magenta se espalham e voltam; o conteúdo troca com blur e escala; borda fica magenta durante a troca; botão desabilitado (aria-busy) até terminar. Sem movimento, apenas troca o estado.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (AnimatePresence), CSS
- Bibliotecas (além de React): motion, lucide-react

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/digital-rebuild.tsx`
- `src/design-system/styles/futuristic.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/futuristic-interactions.tsx`
- `src/styles.css (.digital-rebuild, .rebuild-*)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `effects/digital-rebuild.tsx: whileTap={motionEnabled && phase === "idle" ? { scale: 0.98 } : { scale: 1 }}`
- `effects/digital-rebuild.tsx: {phase === "idle" ? <Binary size={14} /> : <RotateCcw size={14} />}`
- `effects/digital-rebuild.tsx: opacity: 0,`
- `effects/digital-rebuild.tsx: scale: motionEnabled ? 0.94 : 1,`
- `effects/digital-rebuild.tsx: animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}`
- `effects/digital-rebuild.tsx: scale: motionEnabled ? 1.04 : 1,`
- `effects/digital-rebuild.tsx: transition={{ duration: motionEnabled ? 0.3 : 0 }}`
- `effects/digital-rebuild.tsx: scale: 0.4,`
- `effects/digital-rebuild.tsx: opacity: [0, 1, 0],`
- `effects/digital-rebuild.tsx: scale: [0.4, 1, 0.2],`
- `effects/digital-rebuild.tsx: transition={{ duration: 0.44, delay: fragment.id * 0.009, ease: "easeOut" }}`
- `futuristic.css: transition:`
- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/digital-rebuild.tsx`

```tsx
/* FX: DigitalRebuildInteraction — card que se fragmenta em partículas e se reconstrói em outra forma ao clicar.
 * Origem: Premium UI Lab (screenshot-match, commit e182327), futuristic-interactions.tsx. Lógica e tempos preservados; classes ds-. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Binary, RotateCcw } from "lucide-react";
import { useDs } from "../hooks/ds-provider";

type RebuildPhase = "idle" | "out" | "in";

const fragments = Array.from({ length: 22 }, (_, index) => ({
  id: index,
  left: 8 + ((index * 37) % 84),
  top: 12 + ((index * 53) % 72),
  x: ((index * 47) % 110) - 55,
  y: ((index * 31) % 90) - 45,
}));

export function DigitalRebuildInteraction() {
  const [shifted, setShifted] = useState(false);
  const [phase, setPhase] = useState<RebuildPhase>("idle");
  const timers = useRef<number[]>([]);
  const { motionEnabled } = useDs();

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const rebuild = () => {
    if (phase !== "idle") return;
    if (!motionEnabled) {
      setShifted((value) => !value);
      return;
    }

    timers.current.forEach((timer) => window.clearTimeout(timer));
    setPhase("out");
    timers.current = [
      window.setTimeout(() => {
        setShifted((value) => !value);
        setPhase("in");
      }, 340),
      window.setTimeout(() => setPhase("idle"), 780),
    ];
  };

  return (
    <motion.button
      type="button"
      className={`ds-digital-rebuild ds-is-${phase} ${shifted ? "ds-is-shifted" : ""}`}
      aria-label={shifted ? "Restaurar composição digital original" : "Reconstruir card digital"}
      aria-busy={phase !== "idle"}
      disabled={phase !== "idle"}
      onClick={rebuild}
      whileTap={motionEnabled && phase === "idle" ? { scale: 0.98 } : { scale: 1 }}
    >
      <span className="ds-rebuild-grid" aria-hidden="true" />
      <span className="ds-interaction-topline">
        <span className="ds-card-tag">{shifted ? "FRGM // B-12" : "FRGM // A-07"}</span>
        {phase === "idle" ? <Binary size={14} /> : <RotateCcw size={14} />}
      </span>
      <span className="ds-rebuild-display">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="ds-rebuild-content"
            key={String(shifted)}
            initial={{
              opacity: 0,
              scale: motionEnabled ? 0.94 : 1,
              filter: motionEnabled ? "blur(7px)" : "blur(0px)",
            }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              scale: motionEnabled ? 1.04 : 1,
              filter: motionEnabled ? "blur(7px)" : "blur(0px)",
            }}
            transition={{ duration: motionEnabled ? 0.3 : 0 }}
          >
            <span className="ds-rebuild-glyph" aria-hidden="true">
              <Binary />
            </span>
            <strong>{shifted ? "Nova frequência" : "Matéria digital"}</strong>
            <span>
              {shifted
                ? "Fragmentos realinhados em outra forma."
                : "Uma identidade pronta para mudar."}
            </span>
          </motion.span>
        </AnimatePresence>
      </span>
      {phase !== "idle" && motionEnabled && (
        <span className="ds-rebuild-fragments" aria-hidden="true">
          {fragments.map((fragment) => {
            const style = {
              left: `${fragment.left}%`,
              top: `${fragment.top}%`,
            };
            return (
              <motion.span
                key={fragment.id}
                style={style}
                initial={{
                  x: phase === "in" ? fragment.x : 0,
                  y: phase === "in" ? fragment.y : 0,
                  opacity: 0,
                  scale: 0.4,
                }}
                animate={{
                  x: phase === "out" ? fragment.x : 0,
                  y: phase === "out" ? fragment.y : 0,
                  opacity: [0, 1, 0],
                  scale: [0.4, 1, 0.2],
                }}
                transition={{ duration: 0.44, delay: fragment.id * 0.009, ease: "easeOut" }}
              />
            );
          })}
        </span>
      )}
      <span className="ds-interaction-footer">
        <span className="ds-interaction-status">
          <span className="ds-status-dot" />
          {phase === "idle" ? (shifted ? "FORMA ALTERNATIVA" : "FORMA ORIGINAL") : "RECONSTRUINDO"}
        </span>
        <span>{phase === "idle" ? "CLIQUE PARA RECONSTRUIR" : "AGUARDE"}</span>
      </span>
    </motion.button>
  );
}
```

### CSS do efeito · `src/design-system/styles/futuristic.css` (regras usadas por este efeito)

```css
.ds-energy-portal,
.ds-digital-rebuild {
  position: relative;
  isolation: isolate;
  width: min(100%, 270px);
  height: 210px;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid color-mix(in oklch, var(--ds-violet) 38%, var(--ds-border));
  border-radius: 12px;
  background:
    radial-gradient(
      circle at 50% 42%,
      color-mix(in oklch, var(--ds-violet) 13%, transparent),
      transparent 52%
    ),
    color-mix(in oklch, var(--ds-card) 92%, var(--ds-background));
  color: var(--ds-foreground);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--ds-foreground) 5%, transparent),
    0 18px 45px color-mix(in oklch, var(--ds-shadow) 55%, transparent);
  text-align: left;
  transition:
    border-color 0.35s,
    box-shadow 0.35s,
    background 0.35s;
}

.ds-energy-portal:hover,
.ds-digital-rebuild:hover:not(:disabled) {
  border-color: color-mix(in oklch, var(--ds-cyan) 58%, var(--ds-border));
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--ds-foreground) 7%, transparent),
    0 20px 50px color-mix(in oklch, var(--ds-violet) 12%, transparent);
}

.ds-portal-grid,
.ds-rebuild-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(var(--ds-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--ds-grid) 1px, transparent 1px);
  background-size: 22px 22px;
  mask-image: radial-gradient(circle at center, var(--ds-foreground), transparent 78%);
  opacity: 0.65;
}

.ds-interaction-topline,
.ds-interaction-footer {
  position: absolute;
  left: 16px;
  right: 16px;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--ds-muted-foreground);
  pointer-events: none;
}

.ds-interaction-topline {
  top: 14px;
}

.ds-interaction-topline > svg {
  color: var(--ds-cyan);
  opacity: 0.75;
}

.ds-interaction-footer {
  bottom: 12px;
  font-family: var(--ds-font-mono);
  font-size: 6.5px;
  line-height: 1.4;
}

.ds-interaction-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ds-interaction-status .ds-status-dot {
  width: 4px;
  height: 4px;
  flex-shrink: 0;
}

.ds-portal-copy strong,
.ds-rebuild-content strong {
  display: block;
  font-family: var(--ds-font-display);
  font-size: 12px;
  font-weight: 650;
}

.ds-energy-portal.ds-is-open .ds-status-dot {
  background: var(--ds-cyan);
  box-shadow: 0 0 9px color-mix(in oklch, var(--ds-cyan) 55%, transparent);
}

.ds-digital-rebuild {
  background:
    radial-gradient(
      circle at 50% 45%,
      color-mix(in oklch, var(--ds-magenta) 10%, transparent),
      transparent 55%
    ),
    color-mix(in oklch, var(--ds-card) 92%, var(--ds-background));
}

.ds-digital-rebuild:disabled {
  cursor: wait;
  opacity: 1;
}

.ds-rebuild-display {
  position: absolute;
  inset: 43px 18px 34px;
  display: grid;
  place-items: center;
  text-align: center;
  pointer-events: none;
}

.ds-rebuild-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.ds-rebuild-glyph {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  margin-bottom: 13px;
  border: 1px solid color-mix(in oklch, var(--ds-magenta) 60%, transparent);
  border-radius: 9px;
  background: color-mix(in oklch, var(--ds-magenta) 11%, var(--ds-card));
  color: var(--ds-magenta);
  box-shadow: 0 0 24px color-mix(in oklch, var(--ds-magenta) 14%, transparent);
  transform: rotate(45deg);
  transition:
    color 0.35s,
    border-color 0.35s,
    background 0.35s;
}

.ds-rebuild-glyph svg {
  width: 19px;
  height: 19px;
  transform: rotate(-45deg);
}

.ds-rebuild-content strong {
  font-size: 15px;
}

.ds-rebuild-content > span:last-child {
  max-width: 195px;
  margin-top: 7px;
  color: var(--ds-muted-foreground);
  font-size: 8px;
  line-height: 1.5;
}

.ds-rebuild-fragments {
  position: absolute;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  pointer-events: none;
}

.ds-rebuild-fragments > span {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 1px;
  background: var(--ds-cyan);
  box-shadow: 0 0 8px color-mix(in oklch, var(--ds-cyan) 70%, transparent);
}

.ds-rebuild-fragments > span:nth-child(3n) {
  width: 3px;
  height: 7px;
  background: var(--ds-violet);
  box-shadow: 0 0 8px color-mix(in oklch, var(--ds-violet) 70%, transparent);
}

.ds-rebuild-fragments > span:nth-child(4n) {
  background: var(--ds-magenta);
  box-shadow: 0 0 8px color-mix(in oklch, var(--ds-magenta) 70%, transparent);
}

.ds-digital-rebuild.ds-is-shifted {
  border-color: color-mix(in oklch, var(--ds-cyan) 48%, var(--ds-border));
}

.ds-digital-rebuild.ds-is-shifted .ds-rebuild-glyph {
  color: var(--ds-cyan);
  border-color: color-mix(in oklch, var(--ds-cyan) 62%, transparent);
  background: color-mix(in oklch, var(--ds-cyan) 10%, var(--ds-card));
  box-shadow: 0 0 24px color-mix(in oklch, var(--ds-cyan) 16%, transparent);
}

.ds-digital-rebuild.ds-is-out,
.ds-digital-rebuild.ds-is-in {
  border-color: color-mix(in oklch, var(--ds-magenta) 65%, var(--ds-border));
}

@media (max-width: 520px) {
  .ds-energy-portal,
    .ds-digital-rebuild {
      width: min(100%, 290px);
    }
}
```

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
.ds-card-tag {
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
  font-size: 8px;
  border: 1px solid var(--ds-border);
  padding: 3px 5px;
  border-radius: 3px;
}

@media (max-width: 520px) {
  .ds-card-tag {
      font-size: 6px;
    }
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
<DigitalRebuildInteraction />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

22 elementos só durante a transição (~0,8 s).

## 10. Limitações conhecidas

Tamanho fixo (270×210 px).

## 11. Teste

Resultado registrado: renderização ✓; clique gera 22 fragmentos ✓; reconstrói ("Nova frequência") e restaura ("Matéria digital") ✓ (2026-12-03)
