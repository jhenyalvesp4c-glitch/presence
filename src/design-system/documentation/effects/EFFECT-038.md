# EFFECT-038 · Indicador de navegação com layout compartilhado

- **Categoria:** Layout & Navigation
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-038)
- **Demonstrações originais:** DEMO-35
- **Efeitos relacionados:** [EFFECT-039](./EFFECT-039.md), [EFFECT-051](./EFFECT-051.md)

## 1. Descrição visual

A luz do item ativo desliza de um item para outro.

## 2. Comportamento e funcionamento

motion.span com layoutId e spring 380/32; sem movimento a troca é instantânea.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion (layoutId)
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/shell/nav-rail.tsx`
- `src/design-system/components/shell/ds-shell.tsx`
- `src/design-system/styles/shell.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/lab-shell.tsx`
- `src/styles.css (.nav-active-light)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `items/activeId/onSelect` | `NavRailItem[] / string / fn` | `—` | Itens e item ativo. |

## 6. Configurações de animação (valores lidos do código)

- `components/shell/nav-rail.tsx: {active && <motion.span className="ds-nav-active-light" layoutId="ds-nav-rail-indicator" transition={motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }} />}`
- `components/shell/ds-shell.tsx: motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }`
- `components/shell/ds-shell.tsx: ? { type: "spring", stiffness: 380, damping: 32 }`
- `components/shell/ds-shell.tsx: : { duration: 0 }`
- `components/shell/ds-shell.tsx: initial={{ opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 12 : 0 }}`
- `components/shell/ds-shell.tsx: animate={{ opacity: 1, y: 0 }}`
- `components/shell/ds-shell.tsx: transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}`
- `base.css: transition: none;`
- `base.css: animation: none !important;`
- `base.css: transition: none !important;`
- `buttons.css: transition: transform 0.3s;`
- `buttons.css: transition:`
- `motion.css: animation: ds-status-breathe 4s ease-in-out infinite;`
- `shell.css: transition:`
- `shell.css: transition: 0.2s;`
- `shell.css: filter: drop-shadow(0 0 5px color-mix(in oklch, var(--ds-primary) 25%, transparent));`
- `shell.css: transition: margin-left 0.25s;`
- `shell.css: backdrop-filter: blur(16px);`
- `shell.css: backdrop-filter: blur(20px);`
- `shell.css: transition: margin-left 0.45s cubic-bezier(0.22, 1, 0.36, 1);`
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

### `src/design-system/components/shell/ds-shell.tsx`

```tsx
/* FX: DsShell — sidebar de vidro retrátil, indicador de navegação com layout compartilhado e brilho, topbar, paleta de comandos (Ctrl/Cmd+K), preferências, notificações e favoritos.
 * Adaptado: sem roteador (activeId/onNavigate) e sem Toaster próprio (o Orion já tem um).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  PanelLeft,
  Search,
  Bell,
  ChevronRight,
  Command,
  Hexagon,
  LayoutGrid,
  ArrowUpRight,
  Settings2,
  Code2,
  Star,
  X,
  Sparkles,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { categories, getCategory, previews } from "../../data/lab-data";
import { useDs } from "../../hooks/ds-provider";
import { CodeDialog } from "../code-dialog";
import { LivingAtmosphere } from "../../effects/living-atmosphere";
import { DsButton } from "../ds-button";

const NavContext = createContext<((id: string) => void) | undefined>(undefined);
/** Link de navegação sem roteador: renderiza <a href="#id"> e chama onNavigate(id). */
function NavLink({ to, onClick, children, ...rest }: { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const navigate = useContext(NavContext);
  return (
    <a
      {...rest}
      href={`#${to}`}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        onClick?.(event);
        navigate?.(to);
      }}
    >
      {children}
    </a>
  );
}

export interface DsShellProps {
  children: ReactNode;
  /** "overview" ou o id de uma coleção (cards, buttons, motion…). */
  activeId?: string;
  onNavigate?: (id: string) => void;
  /** Liga o atalho Ctrl/⌘ + K da paleta de comandos. No original era sempre ligado; aqui o padrão é DESLIGADO porque, no Orion, Ctrl/⌘ + K já abre o painel do Orion (e com vários shells na página o atalho dispararia todos). A paleta abre também pelo botão de busca. */
  shortcut?: boolean;
}

export function DsShell({ children, activeId = "overview", onNavigate, shortcut = false }: DsShellProps) {
  const pathname = activeId === "overview" ? "/" : `/lab/${activeId}`;
  const selected = getCategory(pathname.split("/").at(-1) ?? "");
  const [collapsed, setCollapsed] = useState(false),
    [mobileOpen, setMobileOpen] = useState(false);
  const [command, setCommand] = useState(false),
    [settings, setSettings] = useState(false),
    [notifications, setNotifications] = useState(false),
    [saved, setSaved] = useState(false),
    [code, setCode] = useState(false);
  const [query, setQuery] = useState("");
  const { motionEnabled, setMotionEnabled, favorites } = useDs();
  useEffect(() => {
    if (!shortcut) return;
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommand((open) => !open);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [shortcut]);
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  const toggleSidebar = () => {
    if (window.innerWidth <= 800) setMobileOpen((open) => !open);
    else setCollapsed((value) => !value);
  };
  return (
    <div
      className={`ds-shell ${collapsed ? "ds-collapsed" : ""} ${mobileOpen ? "ds-mobile-open" : ""}`}
          >
      <LivingAtmosphere />
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-[color-mix(in_oklch,var(--ds-background)_80%,transparent)] backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className="ds-sidebar" aria-label="Navegação principal">
        <NavLink to="overview" className="ds-brand">
          <span className="ds-brand-icon">
            <Hexagon size={22} strokeWidth={1.7} />
          </span>
          <span className="ds-brand-text">
            <strong>
              Premium UI <span className="ds-text-primary">Lab</span>
            </strong>
            <small>DESIGN. MOTION. EXPERIENCE.</small>
          </span>
        </NavLink>
        <nav className="ds-nav">
          <div className="ds-nav-label">Workspace</div>
          <NavLink to="overview"             className={`ds-nav-item ${pathname === "/" ? "ds-is-active" : ""}`}
            title="Visão geral"
          >
            {pathname === "/" && (
              <motion.span
                className="ds-nav-active-light"
                layoutId="lab-navigation"
                transition={
                  motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }
                }
              />
            )}
            <LayoutGrid size={16} />
            <span className="ds-nav-text">Visão geral</span>
          </NavLink>
          <DsButton
            variant="ghost"
            className="ds-nav-item w-full justify-start h-auto"
            onClick={() => setSaved(true)}
            title="Favoritos"
          >
            <Star size={16} />
            <span className="ds-nav-text">Favoritos</span>
            <span className="ds-nav-count">{favorites.length}</span>
          </DsButton>
          <div className="ds-nav-label">Laboratório</div>
          {categories.slice(0, 6).map((category) => (
            <NavLink key={category.id}
              to={category.id}
              className={`ds-nav-item ${selected?.id === category.id ? "ds-is-active" : ""}`}
              title={category.title}
            >
              {selected?.id === category.id && (
                <motion.span
                  className="ds-nav-active-light"
                  layoutId="lab-navigation"
                  transition={
                    motionEnabled
                      ? { type: "spring", stiffness: 380, damping: 32 }
                      : { duration: 0 }
                  }
                />
              )}
              <category.icon size={16} />
              <span className="ds-nav-text">{category.title}</span>
              <span className="ds-nav-count">{String(category.count).padStart(2, "0")}</span>
              {category.id === "experimental" && <span className="ds-status-dot" />}
            </NavLink>
          ))}
          <div className="ds-nav-label">Recursos</div>
          {categories.slice(6).map((category) => (
            <NavLink key={category.id}
              to={category.id}
              className={`ds-nav-item ${selected?.id === category.id ? "ds-is-active" : ""}`}
              title={category.title}
            >
              {selected?.id === category.id && (
                <motion.span
                  className="ds-nav-active-light"
                  layoutId="lab-navigation"
                  transition={
                    motionEnabled
                      ? { type: "spring", stiffness: 380, damping: 32 }
                      : { duration: 0 }
                  }
                />
              )}
              <category.icon size={16} />
              <span className="ds-nav-text">{category.title}</span>
            </NavLink>
          ))}
        </nav>
        <div className="ds-sidebar-footer">
          <div className="flex items-center justify-between">
            <span className="ds-eyebrow !text-[8px]">LAB STATUS</span>
            <span className="flex items-center gap-2 text-[9px] ds-text-emerald">
              <span className="ds-status-dot" />
              Todos os sistemas online
            </span>
          </div>
          <div className="ds-profile">
            <span className="ds-avatar">JA</span>
            <div className="flex-1">
              <strong className="text-[11px] font-medium">Meu workspace</strong>
              <small className="block text-[9px] ds-text-muted mt-1">
                Personal workspace
              </small>
            </div>
            <DsButton
              variant="ghost"
              size="icon"
              className="ds-icon-control size-6"
              title="Preferências"
              onClick={() => setSettings(true)}
            >
              <Settings2 size={14} />
            </DsButton>
          </div>
        </div>
      </aside>
      <div className="ds-main">
        <header className="ds-topbar">
          <div className="ds-breadcrumb">
            <DsButton
              variant="ghost"
              size="icon"
              className="ds-icon-control size-7"
              aria-label={mobileOpen ? "Fechar navegação" : "Alternar navegação"}
              onClick={toggleSidebar}
            >
              <PanelLeft size={15} />
            </DsButton>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{selected?.title ?? "Visão geral"}</strong>
          </div>
          <div className="ds-topbar-actions">
            <DsButton
              variant="ghost"
              className="ds-topbar-search"
              onClick={() => setCommand(true)}
              aria-label="Buscar componentes"
            >
              <Search size={13} />
              <span>Buscar no laboratório...</span>
              <kbd className="ds-key-hint">⌘ K</kbd>
            </DsButton>
            <DsButton
              variant="ghost"
              size="icon"
              className="ds-icon-control size-7"
              title="Ver código"
              onClick={() => setCode(true)}
            >
              <Code2 />
            </DsButton>
            <DsButton
              variant="ghost"
              size="icon"
              className="ds-icon-control size-7 relative"
              title="Notificações"
              onClick={() => setNotifications(true)}
            >
              <Bell />
              <span className="ds-status-dot absolute right-1 top-1" />
            </DsButton>
            <span className="h-5 w-px bg-[var(--ds-border)] mx-1" />
            <DsButton
              variant="ghost"
              size="icon"
              className="ds-icon-control size-7"
              title="Preferências"
              onClick={() => setSettings(true)}
            >
              <Settings2 />
            </DsButton>
            <span className="ds-avatar !size-7 !text-[8px]">JA</span>
          </div>
        </header>
        <main className="ds-content">
          <motion.div
            key={pathname}
            className="page-transition"
            initial={{ opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 12 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
          <footer className="ds-bottom">
            <span className="flex items-center gap-2">
              <Hexagon size={11} /> PREMIUM UI LAB <span className="ds-text-primary">/</span> V1.0
            </span>
            <span className="ds-footer-middle">Crafted for the details.</span>
            <span className="flex items-center gap-2">
              <span className="ds-status-dot" />
              React · TypeScript · Motion
            </span>
          </footer>
        </main>
      </div>
      <Dialog open={command} onOpenChange={setCommand}>
        <DialogContent className="ds-root max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex gap-2 items-center">
              <Command size={18} />
              Explorar o laboratório
            </DialogTitle>
            <DialogDescription>Componentes e recursos</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-3 ds-text-muted" size={16} />
            <input
              autoFocus
              className="ds-input !pl-10"
              aria-label="Buscar categoria"
              placeholder="O que você quer explorar?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="max-h-80 overflow-y-auto">
            {categories
              .filter((item) =>
                `${item.title} ${item.subtitle}`
                  .toLocaleLowerCase()
                  .includes(query.toLocaleLowerCase()),
              )
              .map((item) => (
                <NavLink key={item.id}
                  to={item.id}
                  onClick={() => {
                    setCommand(false);
                    setQuery("");
                  }}
                  className="ds-nav-item"
                >
                  <item.icon size={18} />
                  <span className="flex-1">{item.title}</span>
                  <ArrowUpRight size={14} />
                </NavLink>
              ))}
            {!categories.some((item) =>
              `${item.title} ${item.subtitle}`
                .toLocaleLowerCase()
                .includes(query.toLocaleLowerCase()),
            ) && (
              <p className="py-8 text-center ds-text-muted text-sm">
                Nenhum resultado encontrado.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={settings} onOpenChange={setSettings}>
        <DialogContent className="ds-root">
          <DialogHeader>
            <DialogTitle>Preferências do laboratório</DialogTitle>
            <DialogDescription>Seu workspace, do seu jeito.</DialogDescription>
          </DialogHeader>
          <div className="ds-control-row">
            <div>
              <label htmlFor="motion-enabled">Animações ambientes</label>
              <small>Escultura, partículas e fundos animados</small>
            </div>
            <Switch
              id="motion-enabled"
              checked={motionEnabled}
              onCheckedChange={setMotionEnabled}
            />
          </div>
          <p className="text-xs ds-text-muted">
            A preferência de redução de movimento do seu dispositivo tem prioridade.
          </p>
          <DsButton
            variant="neon"
            onClick={() => {
              setSettings(false);
              toast.success("Preferências aplicadas");
            }}
          >
            <Check />
            Concluir
          </DsButton>
        </DialogContent>
      </Dialog>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent className="ds-root">
          <DialogHeader>
            <DialogTitle>Novidades do Lab</DialogTitle>
            <DialogDescription>Versão 1.0 · Dezembro 2026</DialogDescription>
          </DialogHeader>
          {[
            {
              title: "O laboratório está aberto",
              detail: "6 coleções de componentes prontas para explorar.",
              icon: Hexagon,
            },
            {
              title: "Uma nova dimensão",
              detail: "Escultura 3D e superfícies holográficas na coleção Experimental.",
              icon: Sparkles,
            },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 border-b border-[color:var(--ds-border)] py-4">
              <item.icon className="ds-text-primary shrink-0" size={20} />
              <div>
                <h3 className="text-sm">{item.title}</h3>
                <p className="text-xs ds-text-muted mt-2 leading-relaxed">{item.detail}</p>
              </div>
            </div>
          ))}
        </DialogContent>
      </Dialog>
      <Dialog open={saved} onOpenChange={setSaved}>
        <DialogContent className="ds-root">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star size={18} />
              Favoritos
            </DialogTitle>
            <DialogDescription>Sua seleção nesta sessão.</DialogDescription>
          </DialogHeader>
          {favorites.length === 0 ? (
            <div className="py-8 text-center ds-text-muted">
              <Star className="mx-auto mb-4" size={28} />
              <p className="text-sm">Sua coleção começa com um favorito.</p>
            </div>
          ) : (
            previews
              .filter((item) => favorites.includes(item.id))
              .map((item) => (
                <NavLink key={item.id}
                  to={item.category}
                  className="ds-nav-item"
                  onClick={() => setSaved(false)}
                >
                  <item.icon size={16} />
                  <span className="flex-1">{item.title}</span>
                  <ArrowUpRight size={14} />
                </NavLink>
              ))
          )}
        </DialogContent>
      </Dialog>
      <CodeDialog category={selected?.id ?? "cards"} open={code} onOpenChange={setCode} />
      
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

.ds-text-emerald { color: var(--ds-emerald); }

.ds-text-muted { color: var(--ds-muted-foreground); }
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

@media (max-width: 520px) {
  .ds-topbar-actions .ds-avatar {
      display: none;
    }
}
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-shell {
  min-height: 100vh;
}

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

.ds-nav-label {
  color: var(--ds-muted-foreground);
  font-family: var(--ds-font-mono);
  font-size: 9px;
  padding: 24px 26px 12px;
  text-transform: uppercase;
  letter-spacing: 1.7px;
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

.ds-sidebar-footer {
  margin-top: auto;
  padding: 20px 22px;
}

.ds-sidebar-footer .ds-profile {
  border-top: 1px solid var(--ds-border);
  margin-top: 20px;
  padding-top: 20px;
  display: flex;
  gap: 11px;
  align-items: center;
}

.ds-main {
  margin-left: 236px;
  transition: margin-left 0.25s;
}

.ds-topbar {
  height: 72px;
  border-bottom: 1px solid var(--ds-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 36px;
  gap: 20px;
  background: color-mix(in oklch, var(--ds-background) 85%, transparent);
  backdrop-filter: blur(16px);
  position: sticky;
  top: 0;
  z-index: 20;
}

.ds-breadcrumb {
  display: flex;
  align-items: center;
  gap: 13px;
  color: var(--ds-muted-foreground);
  font-size: 11px;
}

.ds-breadcrumb strong {
  font-weight: 500;
  color: var(--ds-foreground);
}

.ds-topbar-search {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 228px;
  color: var(--ds-muted-foreground);
  font-size: 11px;
  border: 1px solid var(--ds-border);
  background: var(--ds-card);
  height: 33px;
  padding: 0 11px;
  border-radius: 6px;
}

.ds-key-hint {
  font-family: var(--ds-font-mono);
  font-size: 9px;
  padding: 2px 4px;
  border: 1px solid var(--ds-border);
  border-radius: 3px;
  margin-left: auto;
}

.ds-topbar-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.ds-content {
  max-width: 1520px;
  margin: 0 auto;
  padding: 32px 36px 24px;
}

.ds-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px 0 0;
  border-top: 1px solid var(--ds-border);
  margin-top: 28px;
  color: var(--ds-muted-foreground);
  font-family: var(--ds-font-mono);
  font-size: 8px;
}

.ds-control-row {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid var(--ds-border);
}

.ds-control-row label {
  font-size: 12px;
}

.ds-control-row small {
  display: block;
  font-size: 10px;
  color: var(--ds-muted-foreground);
  margin-top: 5px;
}

.ds-collapsed .ds-sidebar {
  width: 76px;
}

.ds-collapsed .ds-main {
  margin-left: 76px;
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

.ds-collapsed .ds-nav-label,
.ds-collapsed .ds-sidebar-footer {
  display: none;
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
  .ds-main {
      margin-left: 205px;
    }
  .ds-brand {
      padding: 0 18px;
    }
  .ds-topbar {
      padding: 0 25px;
    }
  .ds-content {
      padding: 25px;
    }
  .ds-topbar-search {
      width: 180px;
    }
}

@media (max-width: 800px) {
  .ds-sidebar {
      transform: translateX(-100%);
      width: 236px;
      box-shadow: 20px 0 40px var(--ds-shadow);
    }
  .ds-main,
    .ds-collapsed .ds-main {
      margin-left: 0;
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
  .ds-topbar {
      height: 62px;
      padding: 0 20px;
    }
  .ds-content {
      padding: 24px 20px;
    }
  .ds-topbar-search {
      width: 185px;
    }
  .ds-topbar-actions {
      gap: 5px;
    }
}

@media (max-width: 520px) {
  .ds-content {
      padding: 21px 16px;
    }
  .ds-topbar {
      padding: 0 12px;
      gap: 8px;
    }
  .ds-breadcrumb {
      gap: 8px;
    }
  .ds-breadcrumb > span:first-child {
      display: none;
    }
  .ds-topbar-search {
      width: 31px;
      padding: 0;
      justify-content: center;
      background: transparent;
      border: 0;
    }
  .ds-topbar-search span,
    .ds-topbar-search kbd {
      display: none;
    }
  .ds-topbar-actions {
      gap: 3px;
    }
  .ds-bottom {
      font-size: 7px;
      gap: 14px;
    }
  .ds-bottom .ds-footer-middle {
      display: none;
    }
}

.ds-main {
  position: relative;
  z-index: 1;
}

.ds-sidebar {
  background: color-mix(in oklch, var(--ds-sidebar) 94%, transparent);
  backdrop-filter: blur(20px);
  overflow: hidden;
  transition:
    width 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.ds-main {
  transition: margin-left 0.45s cubic-bezier(0.22, 1, 0.36, 1);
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
<NavRail items={itens} activeId={id} onSelect={setId} />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

—

## 11. Teste

Resultado registrado: renderização ✓; indicador muda de item ✓ (2026-12-03)
