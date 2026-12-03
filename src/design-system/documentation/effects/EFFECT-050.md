# EFFECT-050 · Dashboard de demonstração

- **Categoria:** Cards
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-050)
- **Demonstrações originais:** DEMO-09, DEMO-26
- **Efeitos relacionados:** [EFFECT-049](./EFFECT-049.md), [EFFECT-044](./EFFECT-044.md)

## 1. Descrição visual

Métricas, gráfico, tabela com status e janela de novo projeto.

## 2. Comportamento e funcionamento

Alterna período, adiciona/conclui/reabre projetos na sessão; pills de status (emerald/amber).

## 3. Tecnologia e bibliotecas

- Técnicas: React state, Radix Dialog
- Bibliotecas (além de React): recharts, @radix-ui/react-dialog

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/saas/dashboard-demo.tsx`
- `src/design-system/styles/saas.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/saas-demos.tsx`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `compact` | `boolean` | `false` | Esconde o gráfico. |

## 6. Configurações de animação (valores lidos do código)

- `base.css: transition: none;`
- `base.css: animation: none !important;`
- `base.css: transition: none !important;`
- `buttons.css: transition: transform 0.3s;`
- `buttons.css: transition:`
- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`
- `saas.css: transition: background 0.3s;`
- `saas.css: transition:`

## 7. Código-fonte completo

### `src/design-system/components/saas/dashboard-demo.tsx`

```tsx
/* FX: DashboardDemo — métricas, gráfico, tabela com status e janela de novo projeto (dados só da sessão).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, FolderOpen, Plus } from "lucide-react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DsButton } from "../ds-button";
import { RevenueChart } from "./revenue-chart";

export function DashboardDemo({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState("30 dias"),
    [creating, setCreating] = useState(false),
    [name, setName] = useState("");
  const [projects, setProjects] = useState([
    {
      id: 1,
      name: "Redesign da plataforma",
      type: "Design system",
      status: "Em andamento",
      owner: "JA",
    },
    { id: 2, name: "Dashboard analytics", type: "Interface", status: "Concluído", owner: "LC" },
    {
      id: 3,
      name: "Experiência de onboarding",
      type: "Motion design",
      status: "Em andamento",
      owner: "MR",
    },
  ]);
  const addProject = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    setProjects((items) => [
      ...items,
      { id: Date.now(), name: name.trim(), type: "Interface", status: "Em andamento", owner: "JA" },
    ]);
    setName("");
    setCreating(false);
    toast.success("Projeto adicionado ao workspace de demonstração");
  };
  return (
    <div className="ds-dashboard-demo">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <span className="ds-status-dot" />
          <span className="ds-eyebrow !text-[8px]">WORKSPACE / ANALYTICS</span>
        </div>
        <div className="ds-segmented">
          {["7 dias", "30 dias"].map((value) => (
            <DsButton
              variant="ghost"
              key={value}
              className={period === value ? "ds-active" : ""}
              onClick={() => setPeriod(value)}
            >
              {value}
            </DsButton>
          ))}
        </div>
      </div>
      <div className="ds-metrics-row">
        {[
          {
            label: "Receita total",
            value: period === "30 dias" ? "R$ 24.580" : "R$ 8.720",
            change: "+12,8%",
          },
          {
            label: "Usuários ativos",
            value: period === "30 dias" ? "1.284" : "426",
            change: "+8,2%",
          },
          {
            label: "Taxa de conversão",
            value: period === "30 dias" ? "4,86%" : "5,12%",
            change: "+2,4%",
          },
        ].map((metric) => (
          <div className="ds-metric" key={metric.label}>
            <div className="flex justify-between">
              <small>{metric.label}</small>
              <ArrowUpRight className="ds-text-muted" size={12} />
            </div>
            <strong>{metric.value}</strong>
            <span className="ds-metric-change">
              <ArrowUpRight size={10} />
              {metric.change}
              <span className="ds-text-muted">vs. período anterior</span>
            </span>
          </div>
        ))}
      </div>
      {!compact && <RevenueChart period={period} />}
      <div className="flex items-center justify-between mt-6">
        <h3 className="text-xs font-medium">
          Projetos recentes
          <span className="ds-text-muted ml-2 ds-font-mono text-[9px]">
            {String(projects.length).padStart(2, "0")}
          </span>
        </h3>
        <DsButton variant="glass" size="sm" onClick={() => setCreating(true)}>
          <Plus size={12} />
          Novo projeto
        </DsButton>
      </div>
      <div className="overflow-x-auto">
        <table className="ds-demo-table">
          <thead>
            <tr>
              <th>PROJETO</th>
              <th className="ds-desktop-cell">CATEGORIA</th>
              <th>STATUS</th>
              <th className="ds-desktop-cell">RESPONSÁVEL</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <span className="flex items-center gap-2">
                    <FolderOpen className="ds-text-primary shrink-0" size={13} />
                    {project.name}
                  </span>
                </td>
                <td className="ds-text-muted ds-desktop-cell">{project.type}</td>
                <td>
                  <span
                    className={`ds-status-pill ${project.status === "Em andamento" ? "ds-pending" : ""}`}
                  >
                    {project.status}
                  </span>
                </td>
                <td className="ds-desktop-cell">
                  <span className="ds-avatar !size-6 !text-[7px]">{project.owner}</span>
                </td>
                <td>
                  <DsButton
                    variant="ghost"
                    size="icon"
                    className="ds-icon-control size-6"
                    title={project.status === "Concluído" ? "Reabrir projeto" : "Concluir projeto"}
                    onClick={() => {
                      setProjects((items) =>
                        items.map((item) =>
                          item.id === project.id
                            ? {
                                ...item,
                                status: item.status === "Concluído" ? "Em andamento" : "Concluído",
                              }
                            : item,
                        ),
                      );
                    }}
                  >
                    <Check size={12} />
                  </DsButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="ds-root">
          <DialogHeader>
            <DialogTitle>Novo projeto</DialogTitle>
            <DialogDescription>Workspace de demonstração · dados desta sessão</DialogDescription>
          </DialogHeader>
          <form onSubmit={addProject} className="space-y-5">
            <div>
              <label htmlFor="project-name" className="block text-xs mb-2">
                Nome do projeto
              </label>
              <input
                id="project-name"
                className="ds-input"
                required
                maxLength={80}
                placeholder="Ex.: Design system v2"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <DsButton variant="neon" type="submit" disabled={!name.trim()}>
              <Plus />
              Criar projeto
            </DsButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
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

.ds-root button svg,
.ds-root a svg {
  transition: transform 0.3s;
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

.ds-text-primary { color: var(--ds-primary); }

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

.ds-dashboard-demo {
  border-top: 1px solid var(--ds-border);
  border-bottom: 1px solid var(--ds-border);
  padding: 22px 0;
}

.ds-metrics-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.ds-metric {
  padding: 18px;
  border: 1px solid var(--ds-border);
  border-radius: 8px;
  background: linear-gradient(
    130deg,
    var(--ds-card),
    color-mix(in oklch, var(--ds-deep-teal) 30%, var(--ds-card))
  );
}

.ds-metric small {
  color: var(--ds-muted-foreground);
  font-size: 10px;
}

.ds-metric strong {
  display: block;
  font-size: 25px;
  font-family: var(--ds-font-display);
  margin-top: 9px;
}

.ds-metric-change {
  color: var(--ds-emerald);
  font-size: 9px;
  display: flex;
  gap: 4px;
  align-items: center;
  margin-top: 7px;
}

.ds-demo-table {
  width: 100%;
  margin-top: 22px;
  border-collapse: collapse;
  text-align: left;
  font-size: 11px;
}

.ds-demo-table th {
  color: var(--ds-muted-foreground);
  font-weight: 400;
  font-family: var(--ds-font-mono);
  font-size: 8px;
  padding: 12px;
  border-bottom: 1px solid var(--ds-border);
}

.ds-demo-table td {
  padding: 13px 12px;
  border-bottom: 1px solid var(--ds-border);
}

.ds-demo-table tr:last-child td {
  border: 0;
}

.ds-status-pill {
  color: var(--ds-emerald);
  background: color-mix(in oklch, var(--ds-emerald) 9%, transparent);
  border: 1px solid color-mix(in oklch, var(--ds-emerald) 17%, transparent);
  border-radius: 4px;
  padding: 4px 7px;
  font-size: 8px;
}

.ds-status-pill.ds-pending {
  color: var(--ds-amber);
  background: color-mix(in oklch, var(--ds-amber) 9%, transparent);
  border-color: color-mix(in oklch, var(--ds-amber) 17%, transparent);
}

@media (max-width: 520px) {
  .ds-topbar-actions .ds-avatar {
      display: none;
    }
  .ds-metrics-row {
      gap: 8px;
    }
  .ds-metric {
      padding: 12px 9px;
    }
  .ds-metric small {
      font-size: 8px;
    }
  .ds-metric strong {
      font-size: 18px;
    }
  .ds-metric-change {
      font-size: 7px;
    }
  .ds-demo-table th,
    .ds-demo-table td {
      padding: 12px 5px;
      font-size: 9px;
    }
  .ds-demo-table th {
      font-size: 7px;
    }
  .ds-demo-table .ds-desktop-cell {
      display: none;
    }
}

.ds-demo-table tbody tr {
  transition: background 0.3s;
}

.ds-demo-table tbody tr:hover {
  background: color-mix(in oklch, var(--ds-violet) 6%, transparent);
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
<DashboardDemo compact />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Dados só da sessão.

## 11. Teste

Resultado registrado: renderização ✓; alterna período ✓ (2026-12-03)
