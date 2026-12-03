/* Demonstrações ao vivo do Showcase: UMA por efeito do catálogo (registry/effects-meta.ts), todas usando os componentes reais da biblioteca.
 * Cada demo recebe os valores dos controles; `combined` indica que a demonstração é compartilhada com outro efeito (ex.: parte de uma atmosfera maior). */
import { useState, type ComponentType, type ReactNode } from "react";
import { Code2, Component, Layers3, Orbit, Star, Zap } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { CodeDialog } from "../components/code-dialog";
import { CollectionPreview } from "../components/collection-preview";
import { DsButton } from "../components/ds-button";
import { GlassSample } from "../components/glass-sample";
import { LibraryGrid } from "../components/library-grid";
import { MiniChart } from "../components/mini-chart";
import { DashboardDemo } from "../components/saas/dashboard-demo";
import { ChatDemo } from "../components/saas/chat-demo";
import { FormDemo } from "../components/saas/form-demo";
import { KanbanDemo } from "../components/saas/kanban-demo";
import { RevenueChart } from "../components/saas/revenue-chart";
import { DsShell } from "../components/shell/ds-shell";
import { NavRail } from "../components/shell/nav-rail";
import { StatStrip } from "../components/stat-strip";
import { TokenExplorer } from "../components/token-explorer";
import { categories, type Category } from "../data/lab-data";
import { AmbientBackground } from "../effects/ambient-background";
import { EdgeCard } from "../effects/edge-card";
import { FlipCard } from "../effects/flip-card";
import { EnergyPortalInteraction } from "../effects/energy-portal";
import { DigitalRebuildInteraction } from "../effects/digital-rebuild";
import { FloatingSquare } from "../effects/floating-square";
import { GlowToggleButton } from "../effects/glow-toggle-button";
import { KineticText } from "../effects/kinetic-text";
import { LivingAtmosphere } from "../effects/living-atmosphere";
import { LoadingButton } from "../effects/loading-button";
import { MagneticButton } from "../effects/magnetic-button";
import { PageTransition } from "../effects/page-transition";
import { PerspectiveTile } from "../effects/perspective-tile";
import { PointerSurface } from "../effects/pointer-surface";
import { Reveal } from "../effects/reveal";
import { RippleButton } from "../effects/ripple-button";
import { ScrollParallax } from "../effects/scroll-parallax";
import { SculptureScene } from "../effects/sculpture-scene";
import { SpectrumText } from "../effects/spectrum-text";
import { StaggerItem, StaggeredEntrance } from "../effects/staggered-entrance";
import { StateTransition } from "../effects/state-transition";
import { TiltSurface } from "../effects/tilt-surface";
import { useAnimatedCounter } from "../effects/animated-counter";
import { DsProvider, useDs } from "../hooks/ds-provider";

export type ControlSpec =
  | { key: string; label: string; type: "range"; min: number; max: number; step?: number; default: number }
  | { key: string; label: string; type: "toggle"; default: boolean }
  | { key: string; label: string; type: "choice"; options: string[]; default: string };
export type ControlValues = Record<string, number | boolean | string>;
export interface DemoProps { values: ControlValues; /** Lado da comparação: "A" é o principal, "B" a variação. */ side: "A" | "B"; replay: number }
export interface DemoDef {
  Component: ComponentType<DemoProps>;
  /** Controles específicos do efeito (além de intensidade/velocidade/matiz globais do Showcase). */
  controls?: ControlSpec[];
  /** Altura mínima do palco. */
  height?: number;
  /** Quando a demonstração é compartilhada com outro efeito. */
  combined?: string;
  /** Valores da variação "B" da comparação (padrão: mesmo efeito sem movimento). */
  variantB?: ControlValues;
  /** Quais dos controles globais fazem sentido (padrão: todos os três). */
  global?: { intensity?: boolean; speed?: boolean; hue?: boolean };
  hint?: string;
}

const Stage = ({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) => (
  <div className={`ds-demo-stage ${className}`} style={{ minHeight: 220, ...style }}>{children}</div>
);
const num = (v: ControlValues, k: string, d: number) => (typeof v[k] === "number" ? (v[k] as number) : d);
const bool = (v: ControlValues, k: string, d: boolean) => (typeof v[k] === "boolean" ? (v[k] as boolean) : d);
const str = (v: ControlValues, k: string, d: string) => (typeof v[k] === "string" ? (v[k] as string) : d);

/* ───── Backgrounds, luz e partículas ───── */
const Atmosphere = ({ values }: DemoProps) => (
  <Stage className="ds-preview-grid"><div className="absolute inset-0"><LivingAtmosphere hero /></div>
    <p className="ds-font-mono ds-text-muted relative text-xs" style={{ opacity: 0.85 }}>{bool(values, "fixed", false) ? "" : "Mova o mouse: as ondas e a luz acompanham."}</p></Stage>
);
const Ambient = (variant: "aurora" | "mesh" | "particles", label: string) => function AmbientDemo(_: DemoProps) {
  return <Stage className="tall"><AmbientBackground variant={variant} /><h3 className="relative z-10 text-xl pointer-events-none">{label}</h3></Stage>;
};
const CursorLight = (_: DemoProps) => (
  <PointerSurface className="ds-demo-stage ds-preview-grid" ><h3 className="relative z-10 text-xl pointer-events-none">A luz acompanha você.</h3></PointerSurface>
);
const AmbientBox = (_: DemoProps) => <Stage className="ds-ambient-preview"><span className="ds-font-mono ds-text-muted text-xs">.ds-ambient-preview</span></Stage>;
const GridBox = (_: DemoProps) => <Stage className="ds-preview-grid"><span className="ds-font-mono ds-text-muted text-xs">.ds-preview-grid</span></Stage>;

/* ───── Vidro, cards e bordas ───── */
const Glass = ({ values }: DemoProps) => <Stage className="ds-ambient-preview"><GlassSample holographic={bool(values, "holographic", false)} /></Stage>;
const Holo = (_: DemoProps) => <Stage className="ds-preview-grid"><GlassSample holographic /></Stage>;
const Tilt = ({ values }: DemoProps) => (
  <Stage className="ds-preview-grid"><TiltSurface enabled={bool(values, "tilt", true)} className="ds-glass-sample"><Layers3 className="ds-text-primary mb-4" size={22} /><h3 className="text-sm">Uma nova perspectiva.</h3><p className="text-[10px] mt-2 ds-text-muted">Aproxime o mouse.</p></TiltSurface></Stage>
);
const LibraryCardDemo = ({ values }: DemoProps) => (
  <Stage className="ds-ambient-preview" style={{ perspective: 1200 }}>
    <TiltSurface enabled={bool(values, "tilt", true)} className={`ds-card ds-collection-${str(values, "accent", "aurora")}`}>
      <div className="ds-card-preview ds-preview-grid" style={{ width: 300 }}><CollectionPreview id="perspective" /></div>
      <div className="ds-card-info"><h3>Passe o mouse</h3><p>Borda de gradiente, holofote do cursor e prévia que sobe.</p><div className="ds-card-meta"><span className="ds-card-tag">HOVER · LIGHT</span></div></div>
    </TiltSurface>
  </Stage>
);
const Edge = (_: DemoProps) => (
  <Stage className="ds-preview-grid"><EdgeCard><Zap className="ds-text-primary mb-3" size={23} /><h3 className="text-sm">Energia em movimento.</h3><span className="ds-card-tag mt-4 inline-block">LIVE SURFACE</span></EdgeCard></Stage>
);
const Perspective = ({ values }: DemoProps) => (
  <Stage className="ds-ambient-preview" style={{ perspective: 900 }}><TiltSurface enabled={bool(values, "tilt", true)}><PerspectiveTile layers /></TiltSurface></Stage>
);
const Flip = (_: DemoProps) => {
  const [flipped, setFlipped] = useState(false);
  const face = (tag: string, t: string, p: string) => (<><div className="flex justify-between"><span className="ds-card-tag">{tag}</span></div><h3 className="text-base mt-4">{t}</h3><p className="text-[9px] ds-text-muted mt-2">{p}</p></>);
  return (
    <Stage className="ds-ambient-preview"><div className="flex flex-col items-center gap-5">
      <FlipCard flipped={flipped} front={face("FRONT", "Além da superfície.", "Design que revela possibilidades.")} back={face("BACK", "Outra dimensão.", "Novas ideias em cada camada.")} />
      <DsButton variant="glass" size="sm" onClick={() => setFlipped((v) => !v)}>Virar card</DsButton>
    </div></Stage>
  );
};

const Portal = (_: DemoProps) => <Stage className="ds-preview-grid"><EnergyPortalInteraction /></Stage>;
const Rebuild = (_: DemoProps) => <Stage className="ds-ambient-preview"><DigitalRebuildInteraction /></Stage>;

/* ───── Botões e microinterações ───── */
const Magnetic = (_: DemoProps) => <Stage className="ds-preview-grid"><MagneticButton>Explorar possibilidades</MagneticButton></Stage>;
const Ripple = (_: DemoProps) => <Stage className="ds-ambient-preview"><RippleButton><Zap />Sinta a interação</RippleButton></Stage>;
const ButtonVariant = (variant: "neon" | "glass" | "violet", label: string) => function VariantDemo({ side }: DemoProps) {
  return <Stage className="ds-ambient-preview"><DsButton variant={side === "B" && variant === "neon" ? "glass" : variant}>{label}</DsButton></Stage>;
};
const Loading = (_: DemoProps) => <Stage className="ds-preview-grid"><LoadingButton /></Stage>;
const GlowToggle = (_: DemoProps) => <Stage className="ds-ambient-preview"><GlowToggleButton /></Stage>;
const Icons = (_: DemoProps) => (
  <Stage className="ds-preview-grid"><div className="flex gap-3">
    {[Star, Code2, Orbit, Component].map((I, i) => <DsButton key={i} variant="ghost" size="icon" className="ds-icon-control" aria-label={`Ícone ${i + 1}`}><I /></DsButton>)}
    <DsButton variant="glass"><Zap />Seta que desliza</DsButton>
  </div></Stage>
);
const Segmented = (_: DemoProps) => {
  const [v, setV] = useState("30 dias");
  return <Stage className="ds-ambient-preview"><div className="ds-segmented">{["7 dias", "30 dias", "90 dias"].map((x) => <DsButton key={x} variant="ghost" className={v === x ? "ds-active" : ""} aria-pressed={v === x} onClick={() => setV(x)}>{x}</DsButton>)}</div></Stage>;
};

/* ───── Motion, tipografia e transições ───── */
const Floating = ({ values }: DemoProps) => <Stage className="ds-preview-grid"><FloatingSquare playing={bool(values, "playing", true)} duration={num(values, "duration", 4)} distance={num(values, "distance", 24)} satellite={bool(values, "satellite", false)} /></Stage>;
const Kinetic = ({ values, replay }: DemoProps) => <Stage className="ds-ambient-preview"><KineticText replayKey={replay} text={str(values, "text", "Make it move.")} /></Stage>;
const Counter = ({ replay }: DemoProps) => {
  const n = useAnimatedCounter(1284, replay);
  return <Stage className="ds-preview-grid"><div className="text-center"><span className="ds-eyebrow ds-text-primary">USUÁRIOS ATIVOS</span><div className="text-5xl ds-font-display font-semibold my-5" aria-live="polite">{n.toLocaleString("pt-BR")}</div><p className="text-[10px] ds-text-muted">Use “Repetir” para contar de novo.</p></div></Stage>;
};
const StateSwap = (_: DemoProps) => {
  const [on, setOn] = useState(false);
  return <Stage className="ds-ambient-preview"><div className="flex flex-col gap-7 items-center"><StateTransition state={on}><h3 className="text-sm">{on ? "Tudo em sincronia." : "Ideias em movimento."}</h3></StateTransition><div className="flex items-center gap-3"><label htmlFor="sc-state" className="text-xs ds-text-muted">Estado ativo</label><Switch id="sc-state" checked={on} onCheckedChange={setOn} /></div></div></Stage>;
};
const RevealDemo = ({ replay }: DemoProps) => (
  <Stage className="ds-preview-grid"><div key={replay} className="flex gap-3">{[0, 1, 2].map((i) => <Reveal key={i} delay={i * 0.12}><div className="ds-glass-sample" style={{ width: 110, minHeight: 80 }}><label>ITEM {i + 1}</label></div></Reveal>)}</div></Stage>
);
const Stagger = ({ replay }: DemoProps) => (
  <Stage className="ds-ambient-preview"><StaggeredEntrance replayKey={replay} className="flex flex-col items-start gap-3">
    <StaggerItem><span className="ds-eyebrow ds-text-violet">PREMIUM UI LAB</span></StaggerItem>
    <StaggerItem><h2 className="ds-font-display text-3xl font-bold">Além da interface.</h2></StaggerItem>
    <StaggerItem><p className="ds-text-muted text-sm">Cada linha entra depois da outra.</p></StaggerItem>
    <StaggerItem><DsButton variant="neon" size="sm">Explorar</DsButton></StaggerItem>
  </StaggeredEntrance></Stage>
);
const Parallax = ({ values }: DemoProps) => (
  <Stage className="ds-preview-grid" style={{ minHeight: 420, alignItems: "flex-start" }}><ScrollParallax distance={num(values, "distance", 45)}><div className="ds-glass-sample" style={{ width: 240 }}><label>PARALLAX</label><strong>Role a página</strong><div className="ds-trend">o bloco anda mais devagar</div></div></ScrollParallax></Stage>
);
const PageTrans = (_: DemoProps) => {
  const [k, setK] = useState("A");
  return <Stage className="ds-ambient-preview"><div className="flex flex-col items-center gap-5"><div className="flex gap-2">{["A", "B", "C"].map((x) => <DsButton key={x} size="sm" variant={k === x ? "neon" : "glass"} onClick={() => setK(x)}>Página {x}</DsButton>)}</div><PageTransition routeKey={k}><div className="ds-glass-sample" style={{ width: 220 }}><h3 className="text-sm">Página {k}</h3></div></PageTransition></div></Stage>;
};
const Nav = (_: DemoProps) => {
  const [id, setId] = useState("cards");
  return <Stage className="ds-preview-grid"><NavRail items={categories.slice(0, 6).map((c) => ({ id: c.id, label: c.title, icon: c.icon, count: c.count }))} activeId={id} onSelect={setId} /></Stage>;
};
const Spectrum = (_: DemoProps) => <Stage className="ds-ambient-preview"><h2 className="ds-font-display text-4xl font-bold">Dentro da <SpectrumText>experiência.</SpectrumText></h2></Stage>;
const Status = (_: DemoProps) => <Stage className="ds-preview-grid"><div className="flex items-center gap-4"><span className="ds-status-dot" /><span className="ds-eyebrow">TODOS OS SISTEMAS ONLINE</span><span className="ds-version-badge"><span className="ds-status-dot" />V1.0</span></div></Stage>;
const MiniChartDemo = (_: DemoProps) => <Stage className="ds-ambient-preview"><MiniChart /></Stage>;
const HoverLift = (_: DemoProps) => (
  <Stage className="ds-preview-grid"><div className="ds-metrics-row" style={{ width: "100%" }}>{[["Receita", "R$ 24.580"], ["Usuários", "1.284"], ["Conversão", "4,86%"]].map(([l, v]) => <div className="ds-metric" key={l}><small>{l}</small><strong>{v}</strong></div>)}</div></Stage>
);

/* ───── SaaS, dados, shell e tokens ───── */
const Sculpture = ({ values }: DemoProps) => <Stage className="ds-preview-grid" style={{ minHeight: 320, padding: 0 }}><SculptureScene enabled={bool(values, "rotating", true)} centered={str(values, "modo", "torus knot") === "torus knot"} /></Stage>;
const Revenue = ({ values }: DemoProps) => <Stage className="ds-ambient-preview" style={{ alignItems: "stretch" }}><div style={{ width: "100%" }}><RevenueChart period={str(values, "periodo", "30 dias")} /></div></Stage>;
const Wrap = (node: ReactNode, minHeight = 300) => <div className="ds-demo-stage" style={{ minHeight, display: "block", padding: 20 }}>{node}</div>;
const Embed = ({ id, shortcut }: { id: string; shortcut: boolean }) => {
  const [active, setActive] = useState(id);
  return <div className="ds-demo-stage" style={{ display: "block", padding: 0, height: 480, contain: "layout paint", overflow: "auto" }}><DsShell activeId={active} onNavigate={setActive} shortcut={shortcut}><div className="p-6"><h2 className="ds-font-display text-xl">{categories.find((c) => c.id === active)?.title ?? "Visão geral"}</h2><p className="ds-text-muted mt-2 text-sm">Clique em “Buscar no laboratório…” para abrir a paleta; o botão ☰ recolhe a barra; troque de item para ver a transição.</p></div></DsShell></div>;
};
const Tokens = (_: DemoProps) => Wrap(<TokenExplorer />, 400);
/** Demonstração do próprio interruptor: usa um DsProvider independente (o da moldura é controlado de fora pelo botão “Desligar”). */
const ReducedMotion = (_: DemoProps) => (
  <DsProvider><ReducedMotionInner /></DsProvider>
);
function ReducedMotionInner() {
  const { motionEnabled, setMotionEnabled } = useDs();
  return (
    <div className="ds-root" data-ds-motion={motionEnabled ? "on" : "off"} style={{ background: "transparent" }}>
      <Stage className="ds-ambient-preview"><div className="flex flex-col items-center gap-4"><div className="relative grid h-32 w-72 place-items-center"><FloatingSquare satellite /></div><div className="flex items-center gap-3"><label htmlFor="sc-motion" className="text-xs">Animações ambientes</label><Switch id="sc-motion" checked={motionEnabled} onCheckedChange={setMotionEnabled} /></div><p className="text-[10px] ds-text-muted">A preferência do sistema (“reduzir movimento”) tem prioridade.</p></div></Stage>
    </div>
  );
}
const CodeButton = (_: DemoProps) => {
  const [open, setOpen] = useState(false), [cat, setCat] = useState<Category>("cards");
  return <Stage className="ds-preview-grid"><div className="flex flex-wrap gap-2">{categories.slice(0, 7).map((c) => <DsButton key={c.id} variant="glass" size="sm" onClick={() => { setCat(c.id); setOpen(true); }}><Code2 />{c.title}</DsButton>)}</div><CodeDialog category={cat} open={open} onOpenChange={setOpen} /></Stage>;
};
const Typography = (_: DemoProps) => (
  <Stage className="ds-ambient-preview"><div className="flex flex-wrap gap-x-16 gap-y-6"><div><span className="ds-eyebrow">DISPLAY / MANROPE</span><p className="ds-font-display mt-3 text-3xl">Precisão. Presença.</p></div><div><span className="ds-eyebrow">BODY / DM SANS</span><p className="mt-3 text-lg">Design em cada detalhe.</p></div><div><span className="ds-eyebrow">MONO / IBM PLEX</span><p className="ds-font-mono mt-3 text-sm ds-text-turquoise">--ds-font-mono</p></div></div></Stage>
);
const Rhythm = (_: DemoProps) => <Stage className="ds-preview-grid"><div className="flex flex-wrap gap-3">{["Espaçamento · 4 / 8 / 16 / 24 / 32", "Radius · 4 / 6 / 8", "Easing · [0.22, 1, 0.36, 1]", "Spring · 180 / 22"].map((x) => <span className="ds-card-tag !text-[10px] !p-3" key={x}>{x}</span>)}</div></Stage>;

const D = (Component: ComponentType<DemoProps>, extra: Omit<DemoDef, "Component"> = {}): DemoDef => ({ Component, ...extra });
export const DEMO_COMPONENTS: Record<string, DemoDef> = {
  "EFFECT-001": D(Atmosphere, { height: 260, hint: "Canvas com ondas e partículas; mova o mouse." }),
  "EFFECT-002": D(Atmosphere, { height: 260, combined: "EFFECT-001", hint: "A luz violeta de 380 px segue o ponteiro (parte da atmosfera)." }),
  "EFFECT-003": D(Ambient("aurora", "Desenhado pela luz."), { height: 300 }),
  "EFFECT-004": D(Ambient("mesh", "Cor em outra dimensão."), { height: 300 }),
  "EFFECT-005": D(Ambient("particles", "Um universo de detalhes."), { height: 300 }),
  "EFFECT-006": D(Atmosphere, { height: 260, combined: "EFFECT-001", hint: "As partículas e cruzes de mira fazem parte do desenho da atmosfera." }),
  "EFFECT-007": D(CursorLight, { height: 300 }),
  "EFFECT-008": D(AmbientBox), "EFFECT-009": D(GridBox),
  "EFFECT-010": D(Glass, { controls: [{ key: "holographic", label: "Holográfico", type: "toggle", default: false }] }),
  "EFFECT-011": D(Holo),
  "EFFECT-012": D(Tilt, { controls: [{ key: "tilt", label: "Inclinação", type: "toggle", default: true }], variantB: { tilt: false } }),
  "EFFECT-013": D(LibraryCardDemo, { combined: "EFFECT-014", height: 330, hint: "Passe o mouse: o holofote ciano aparece sob o cursor." }),
  "EFFECT-014": D(LibraryCardDemo, { height: 330, controls: [{ key: "accent", label: "Acento da borda", type: "choice", options: ["glass", "buttons", "aurora"], default: "aurora" }, { key: "tilt", label: "Inclinação", type: "toggle", default: true }] }),
  "EFFECT-015": D(Edge), "EFFECT-016": D(Perspective, { controls: [{ key: "tilt", label: "Inclinação", type: "toggle", default: true }] }),
  "EFFECT-017": D(Flip),
  "EFFECT-060": D(Portal, { height: 300, hint: "Clique no card para abrir e fechar o portal." }),
  "EFFECT-061": D(Rebuild, { height: 300, hint: "Clique: o card se fragmenta e se reconstrói." }),
  "EFFECT-018": D(LibraryCardDemo, { combined: "EFFECT-014", height: 330, hint: "A prévia do card sobe 5 px no hover." }),
  "EFFECT-019": D(Magnetic), "EFFECT-020": D(Ripple),
  "EFFECT-021": D(ButtonVariant("neon", "Publicar experiência")),
  "EFFECT-022": D(ButtonVariant("glass", "Virar card")), "EFFECT-023": D(ButtonVariant("violet", "Sinta a interação")),
  "EFFECT-024": D(ButtonVariant("neon", "Passe o mouse"), { combined: "EFFECT-021", hint: "A faixa de luz atravessa o botão no hover." }),
  "EFFECT-025": D(Loading), "EFFECT-026": D(GlowToggle), "EFFECT-027": D(Icons), "EFFECT-028": D(Segmented),
  "EFFECT-029": D(Floating, { controls: [{ key: "playing", label: "Reproduzir", type: "toggle", default: true }, { key: "duration", label: "Duração (s)", type: "range", min: 1, max: 8, step: 0.5, default: 4 }, { key: "distance", label: "Altura (px)", type: "range", min: 8, max: 48, step: 2, default: 24 }] }),
  "EFFECT-030": D(Floating, { controls: [{ key: "satellite", label: "Satélite", type: "toggle", default: true }, { key: "duration", label: "Duração (s)", type: "range", min: 1, max: 8, step: 0.5, default: 4 }] }),
  "EFFECT-031": D(Kinetic, { controls: [{ key: "text", label: "Texto", type: "choice", options: ["Make it move.", "Design em movimento", "Precisão. Presença."], default: "Make it move." }] }),
  "EFFECT-032": D(Counter), "EFFECT-033": D(StateSwap), "EFFECT-034": D(RevealDemo), "EFFECT-035": D(Stagger),
  "EFFECT-036": D(Parallax, { height: 420, controls: [{ key: "distance", label: "Distância (px)", type: "range", min: 0, max: 120, step: 5, default: 45 }] }),
  "EFFECT-037": D(PageTrans), "EFFECT-038": D(Nav, { height: 340 }), "EFFECT-039": D(Nav, { height: 340, combined: "EFFECT-038", hint: "O reflexo cruza o item ativo a cada 7 s." }),
  "EFFECT-040": D(Spectrum), "EFFECT-041": D(Nav, { height: 340, combined: "EFFECT-038", hint: "O ícone da marca balança (brand-hover)." }),
  "EFFECT-042": D(Status), "EFFECT-043": D(MiniChartDemo), "EFFECT-044": D(HoverLift),
  "EFFECT-045": D((_: DemoProps) => Wrap(<KanbanDemo />, 420), { height: 420 }),
  "EFFECT-046": D((_: DemoProps) => Wrap(<ChatDemo />, 420), { height: 420 }),
  "EFFECT-047": D((_: DemoProps) => Wrap(<FormDemo />, 380), { height: 380 }),
  "EFFECT-048": D(Sculpture, { height: 320, controls: [{ key: "rotating", label: "Animar", type: "toggle", default: true }, { key: "modo", label: "Forma", type: "choice", options: ["torus knot", "cubo holográfico"], default: "torus knot" }] }),
  "EFFECT-049": D(Revenue, { height: 300, controls: [{ key: "periodo", label: "Período", type: "choice", options: ["7 dias", "30 dias"], default: "30 dias" }] }),
  "EFFECT-050": D((_: DemoProps) => Wrap(<DashboardDemo compact />, 420), { height: 420 }),
  "EFFECT-051": D((_: DemoProps) => <Embed id="cards" shortcut={false} />, { height: 480 }),
  "EFFECT-052": D((_: DemoProps) => <Embed id="overview" shortcut={false} />, { height: 480, combined: "EFFECT-051", hint: "Clique em “Buscar no laboratório…” (o atalho Ctrl/⌘ K fica desligado aqui: no Orion ele abre o painel do Orion)." }),
  "EFFECT-053": D((_: DemoProps) => Wrap(<StatStrip />, 160), { height: 160 }),
  "EFFECT-054": D((_: DemoProps) => Wrap(<LibraryGrid />, 600), { height: 600 }),
  "EFFECT-055": D(Tokens, { height: 400 }), "EFFECT-056": D(Typography), "EFFECT-057": D(Rhythm),
  "EFFECT-058": D(ReducedMotion), "EFFECT-059": D(CodeButton),
};
