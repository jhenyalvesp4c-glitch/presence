# EFFECT-060 · Portal de energia (card de clique)

- **Categoria:** Cards
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-060)
- **Demonstrações originais:** DEMO-41
- **Efeitos relacionados:** [EFFECT-061](./EFFECT-061.md), [EFFECT-017](./EFFECT-017.md), [EFFECT-015](./EFFECT-015.md)

## 1. Descrição visual

Card futurista que abre como um portal: anéis giram, uma linha de varredura percorre o card e o núcleo sincroniza.

## 2. Comportamento e funcionamento

Clique alterna aberto/fechado (aria-pressed). Anel tracejado gira 9 s e o secundário 5 s ao contrário; aberto: halo cresce 1,14×, núcleo vira ciano com ícone Check, linha de varredura (2,8 s) e texto troca com blur (AnimatePresence, 0,24 s). Toque encolhe a 0,98.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (AnimatePresence), CSS animation, CSS gradients
- Bibliotecas (além de React): motion, lucide-react

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/energy-portal.tsx`
- `src/design-system/styles/futuristic.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/futuristic-interactions.tsx`
- `src/styles.css (.energy-portal, .portal-*, @keyframes portal-spin/portal-scan)`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `effects/energy-portal.tsx: whileTap={motionEnabled ? { scale: 0.98 } : { scale: 1 }}`
- `effects/energy-portal.tsx: scale: open && motionEnabled ? 1.14 : 1,`
- `effects/energy-portal.tsx: opacity: open ? 1 : 0.72,`
- `effects/energy-portal.tsx: transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}`
- `effects/energy-portal.tsx: opacity: 0,`
- `effects/energy-portal.tsx: animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}`
- `effects/energy-portal.tsx: exit={{ opacity: 0, y: motionEnabled ? -5 : 0 }}`
- `effects/energy-portal.tsx: transition={{ duration: motionEnabled ? 0.24 : 0 }}`
- `futuristic.css: transition:`
- `futuristic.css: animation: ds-portal-spin 9s linear infinite;`
- `futuristic.css: animation: ds-portal-spin 5s linear infinite reverse;`
- `futuristic.css: animation: ds-portal-scan 2.8s ease-in-out infinite;`
- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`

## 7. Código-fonte completo

### `src/design-system/effects/energy-portal.tsx`

```tsx
/* FX: EnergyPortalInteraction — card de portal: clique para abrir (anéis girando, linha de varredura, núcleo sincroniza).
 * Origem: Premium UI Lab (screenshot-match, commit e182327), futuristic-interactions.tsx. Lógica e tempos preservados; classes ds-. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Orbit, ScanLine } from "lucide-react";
import { useDs } from "../hooks/ds-provider";

export function EnergyPortalInteraction() {
  const [open, setOpen] = useState(false);
  const { motionEnabled } = useDs();

  return (
    <motion.button
      type="button"
      className={`ds-energy-portal ${open ? "ds-is-open" : ""}`}
      aria-label={open ? "Fechar portal de energia" : "Abrir portal de energia"}
      aria-pressed={open}
      onClick={() => setOpen((value) => !value)}
      whileTap={motionEnabled ? { scale: 0.98 } : { scale: 1 }}
    >
      <span className="ds-portal-grid" aria-hidden="true" />
      <span className="ds-portal-scan" aria-hidden="true" />
      <span className="ds-interaction-topline">
        <span className="ds-card-tag">QNTM // 01</span>
        <ScanLine size={14} />
      </span>
      <span className="ds-portal-display">
        <motion.span
          className="ds-portal-halo"
          aria-hidden="true"
          animate={{
            scale: open && motionEnabled ? 1.14 : 1,
            opacity: open ? 1 : 0.72,
          }}
          transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="ds-portal-ring ds-portal-ring-primary" />
          <span className="ds-portal-ring ds-portal-ring-secondary" />
          <span className="ds-portal-core">{open ? <Check /> : <Orbit />}</span>
        </motion.span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="ds-portal-copy"
            key={String(open)}
            initial={{
              opacity: 0,
              y: motionEnabled ? 7 : 0,
              filter: motionEnabled ? "blur(5px)" : "blur(0px)",
            }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: motionEnabled ? -5 : 0 }}
            transition={{ duration: motionEnabled ? 0.24 : 0 }}
          >
            <strong>{open ? "Núcleo sincronizado" : "Portal em espera"}</strong>
            <span>{open ? "Frequência estável · 98,4%" : "Uma nova camada aguarda"}</span>
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="ds-interaction-footer">
        <span className="ds-interaction-status">
          <span className="ds-status-dot" />
          {open ? "CONEXÃO ATIVA" : "SISTEMA PRONTO"}
        </span>
        <span>{open ? "CLIQUE PARA FECHAR" : "CLIQUE PARA ABRIR"}</span>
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

.ds-portal-display {
  position: absolute;
  inset: 43px 16px 34px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.ds-portal-halo {
  position: relative;
  display: grid;
  place-items: center;
  width: 66px;
  height: 66px;
  flex-shrink: 0;
}

.ds-portal-ring {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.ds-portal-ring-primary {
  inset: 0;
  border: 1px dashed color-mix(in oklch, var(--ds-cyan) 65%, transparent);
  box-shadow:
    0 0 18px color-mix(in oklch, var(--ds-cyan) 12%, transparent),
    inset 0 0 18px color-mix(in oklch, var(--ds-violet) 10%, transparent);
  animation: ds-portal-spin 9s linear infinite;
}

.ds-portal-ring-primary::before {
  content: "";
  position: absolute;
  top: 6px;
  right: 7px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ds-cyan);
  box-shadow: 0 0 10px var(--ds-cyan);
}

.ds-portal-ring-secondary {
  inset: 8px;
  border: 1px solid color-mix(in oklch, var(--ds-violet) 58%, transparent);
  border-left-color: transparent;
  animation: ds-portal-spin 5s linear infinite reverse;
}

.ds-portal-core {
  position: relative;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid color-mix(in oklch, var(--ds-primary) 58%, transparent);
  border-radius: 50%;
  background: color-mix(in oklch, var(--ds-primary) 14%, var(--ds-card));
  color: var(--ds-primary);
  box-shadow: 0 0 20px color-mix(in oklch, var(--ds-primary) 18%, transparent);
  transition:
    color 0.35s,
    background 0.35s,
    box-shadow 0.35s;
}

.ds-portal-core svg {
  width: 19px;
  height: 19px;
}

.ds-portal-copy {
  display: block;
  margin-top: 11px;
  text-align: center;
}

.ds-portal-copy strong,
.ds-rebuild-content strong {
  display: block;
  font-family: var(--ds-font-display);
  font-size: 12px;
  font-weight: 650;
}

.ds-portal-copy > span {
  display: block;
  margin-top: 4px;
  color: var(--ds-muted-foreground);
  font-family: var(--ds-font-mono);
  font-size: 7px;
}

.ds-portal-scan {
  position: absolute;
  z-index: 1;
  left: 8%;
  right: 8%;
  top: 30%;
  height: 1px;
  opacity: 0;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, var(--ds-cyan), transparent);
  box-shadow: 0 0 12px color-mix(in oklch, var(--ds-cyan) 45%, transparent);
}

.ds-energy-portal.ds-is-open {
  border-color: color-mix(in oklch, var(--ds-cyan) 58%, var(--ds-border));
  background:
    radial-gradient(
      circle at 50% 42%,
      color-mix(in oklch, var(--ds-cyan) 15%, transparent),
      transparent 55%
    ),
    color-mix(in oklch, var(--ds-card) 90%, var(--ds-background));
  box-shadow:
    inset 0 0 30px color-mix(in oklch, var(--ds-cyan) 5%, transparent),
    0 18px 50px color-mix(in oklch, var(--ds-violet) 16%, transparent);
}

.ds-energy-portal.ds-is-open .ds-portal-core {
  color: var(--ds-cyan);
  background: color-mix(in oklch, var(--ds-cyan) 13%, var(--ds-card));
  box-shadow: 0 0 25px color-mix(in oklch, var(--ds-cyan) 24%, transparent);
}

.ds-energy-portal.ds-is-open .ds-portal-scan {
  opacity: 0.6;
  animation: ds-portal-scan 2.8s ease-in-out infinite;
}

.ds-energy-portal.ds-is-open .ds-status-dot {
  background: var(--ds-cyan);
  box-shadow: 0 0 9px color-mix(in oklch, var(--ds-cyan) 55%, transparent);
}

@media (max-width: 520px) {
  .ds-energy-portal,
    .ds-digital-rebuild {
      width: min(100%, 290px);
    }
}

@keyframes ds-portal-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ds-portal-scan {
  0%,
  100% {
    top: 29%;
    opacity: 0;
  }
  20%,
  80% {
    opacity: 0.6;
  }
  50% {
    top: 72%;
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
<EnergyPortalInteraction />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Só transform/opacity; animações CSS leves.

## 10. Limitações conhecidas

Tamanho fixo (270×210 px); textos em português dentro do componente.

## 11. Teste

Resultado registrado: renderização ✓; clique abre o portal (aria-pressed, "Núcleo sincronizado") ✓; clique fecha ("Portal em espera") ✓ (2026-12-03)
