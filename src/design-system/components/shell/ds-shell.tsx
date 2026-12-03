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
