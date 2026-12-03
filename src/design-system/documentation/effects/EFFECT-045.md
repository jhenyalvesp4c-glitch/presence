# EFFECT-045 · Kanban com arrastar e animação de layout

- **Categoria:** Microinteractions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-045)
- **Demonstrações originais:** DEMO-27
- **Efeitos relacionados:** [EFFECT-044](./EFFECT-044.md)

## 1. Descrição visual

Cartões se reorganizam suavemente entre colunas.

## 2. Comportamento e funcionamento

AnimatePresence popLayout + layout; arrastar (HTML5 drag) e botão acessível para avançar.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (layout), HTML5 Drag and Drop
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/saas/kanban-demo.tsx`
- `src/design-system/styles/saas.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/saas-demos.tsx`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `components/saas/kanban-demo.tsx: initial={{ opacity: 0, y: 8 }}`
- `components/saas/kanban-demo.tsx: animate={{ opacity: 1, y: 0 }}`
- `components/saas/kanban-demo.tsx: exit={{ opacity: 0, scale: 0.95 }}`
- `buttons.css: transition:`
- `saas.css: transition:`

## 7. Código-fonte completo

### `src/design-system/components/saas/kanban-demo.tsx`

```tsx
/* FX: KanbanDemo — quadro com arrastar e soltar, animação de layout (AnimatePresence popLayout) e botão acessível.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Plus } from "lucide-react";

import { DsButton } from "../ds-button";

const initialTasks = [
  { id: 1, title: "Definir tokens de cor", label: "DESIGN SYSTEM", column: 0 },
  { id: 2, title: "Animações do onboarding", label: "MOTION", column: 0 },
  { id: 3, title: "Refinar os glass cards", label: "INTERFACE", column: 1 },
  { id: 4, title: "Biblioteca de ícones", label: "DESIGN SYSTEM", column: 2 },
];
export function KanbanDemo() {
  const [tasks, setTasks] = useState(initialTasks),
    [taskName, setTaskName] = useState("");
  const move = (id: number, column: number) =>
    setTasks((items) => items.map((item) => (item.id === id ? { ...item, column } : item)));
  return (
    <div>
      <form
        className="flex gap-3 max-w-md mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!taskName.trim()) return;
          setTasks((items) => [
            ...items,
            { id: Date.now(), title: taskName.trim(), label: "INTERFACE", column: 0 },
          ]);
          setTaskName("");
        }}
      >
        <input
          className="ds-input"
          aria-label="Nova tarefa"
          placeholder="Nova tarefa..."
          required
          value={taskName}
          onChange={(event) => setTaskName(event.target.value)}
        />
        <DsButton variant="neon" type="submit" size="icon" aria-label="Adicionar tarefa">
          <Plus />
        </DsButton>
      </form>
      <div className="ds-kanban-board">
        {["A fazer", "Em andamento", "Concluído"].map((column, index) => (
          <section
            key={column}
            className="ds-kanban-column"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const id = Number(event.dataTransfer.getData("text/plain"));
              if (Number.isFinite(id)) move(id, index);
            }}
          >
            <h3 className="flex justify-between px-3 text-xs">
              {column}
              <span className="ds-font-mono ds-text-muted">
                {tasks.filter((item) => item.column === index).length}
              </span>
            </h3>
            <AnimatePresence mode="popLayout">
              {tasks
                .filter((task) => task.column === index)
                .map((task) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={task.id}
                    className="ds-kanban-task"
                    draggable
                    onDragStart={(event) => {
                      const transfer =
                        "dataTransfer" in event ? (event.dataTransfer as DataTransfer) : null;
                      transfer?.setData("text/plain", String(task.id));
                    }}
                  >
                    <span className="ds-eyebrow !text-[7px] ds-text-violet">{task.label}</span>
                    <p className="mt-2">{task.title}</p>
                    <div className="flex justify-between items-center">
                      <span className="ds-avatar !size-5 !text-[6px]">JA</span>
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className="size-6 ds-icon-control"
                        aria-label={`${index === 2 ? "Reabrir" : "Avançar"} ${task.title}`}
                        onClick={() => move(task.id, (index + 1) % 3)}
                      >
                        {index === 2 ? <Check /> : <ArrowRight />}
                      </DsButton>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </section>
        ))}
      </div>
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
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-icon-control {
  color: var(--ds-muted-foreground);
}

.ds-card-actions .ds-icon-control {
  width: 24px;
  height: 23px;
}

.ds-card-actions .ds-icon-control svg {
  width: 12px;
}

.ds-input {
  width: 100%;
  height: 39px;
  border: 1px solid var(--ds-border);
  background: var(--ds-background);
  padding: 0 12px;
  border-radius: 6px;
  font-size: 12px;
}

.ds-input::placeholder {
  color: var(--ds-muted-foreground);
}

.ds-icon-control:hover svg {
  transform: translateY(-2px);
  color: var(--ds-cyan);
}

.ds-input {
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.ds-input:focus {
  border-color: var(--ds-violet);
  box-shadow: 0 0 18px color-mix(in oklch, var(--ds-violet) 12%, transparent);
}

@media (pointer: coarse) {
  .ds-card-actions .ds-icon-control {
      min-width: 30px;
      min-height: 30px;
    }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-violet { color: var(--ds-violet); }

.ds-text-muted { color: var(--ds-muted-foreground); }

.ds-font-mono { font-family: var(--ds-font-mono); }
```

### CSS do efeito · `src/design-system/styles/saas.css` (regras usadas por este efeito)

```css
.ds-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 10px;
  background: linear-gradient(145deg, var(--ds-deep-teal), var(--ds-secondary));
  color: var(--ds-primary);
  border: 1px solid var(--ds-border);
  flex-shrink: 0;
}

.ds-kanban-board {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.ds-kanban-column {
  min-height: 260px;
  background: color-mix(in oklch, var(--ds-card) 50%, transparent);
  border-top: 2px solid var(--ds-violet);
  padding: 16px 0;
}

.ds-kanban-column:nth-child(2) {
  border-color: var(--ds-primary);
}

.ds-kanban-column:nth-child(3) {
  border-color: var(--ds-emerald);
}

.ds-kanban-task {
  margin: 12px 10px;
  padding: 15px;
  border: 1px solid var(--ds-border);
  border-radius: 6px;
  background: var(--ds-card);
}

.ds-kanban-task p {
  font-size: 12px;
  margin-bottom: 10px;
}

@media (max-width: 520px) {
  .ds-topbar-actions .ds-avatar {
      display: none;
    }
  .ds-kanban-board {
      grid-template-columns: 1fr;
    }
  .ds-kanban-column {
      min-height: 100px;
    }
}

.ds-metric,
.ds-kanban-task {
  transition:
    border-color 0.3s,
    transform 0.3s;
}

.ds-metric:hover,
.ds-kanban-task:hover {
  border-color: color-mix(in oklch, var(--ds-cyan) 45%, var(--ds-border));
  transform: translateY(-2px);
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
<KanbanDemo />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Dados só da sessão.

## 11. Teste

Resultado registrado: renderização ✓; avança uma tarefa ✓ (2026-12-03)
