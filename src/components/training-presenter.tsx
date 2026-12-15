import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Copy, Eye, GraduationCap, Grid3x3, Kanban, Lightbulb, Maximize, MessageCircleQuestion,
  Minimize, MousePointerClick, Mic, Pencil, Sparkles, StickyNote, Tag, Target, ThumbsUp, Users, X, Zap, Image as ImageIcon,
} from "lucide-react";

import { createPortal } from "react-dom";
import { groupExamples, hubExamples, mediaOf, setGroupWhy, type ExampleGroup, type ExampleHub, type ExampleItem, type Block, type Example, type Faq, type MediaFile, type Panel, type Script, type Table, type Visual } from "@/lib/training-library";
import { BracketText } from "./BracketText";
import { ExampleEditor } from "./training-editors";
import { MediaViewer } from "./media-viewer";
import { BlockEditInline } from "./training-block-edit";
import { mediaUrl, primePaths, visualSrc } from "./training-images";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;

type Slide = { k: "title" } | { k: "block"; bi: number; block: Block } | { k: "end" };

const KIND_LABEL: Record<Slide["k"], string> = { title: "Abertura", block: "Bloco", end: "Encerramento" };

/** Abertura, um slide COMPLETO por bloco (tudo do bloco numa página só, com rolagem) e o encerramento. */
export function buildSlides(script: Script, _examples: Example[]): Slide[] {
  return [{ k: "title" }, ...script.blocks.map((block, bi): Slide => ({ k: "block", bi, block })), { k: "end" }];
}

export const slideTitle = (s: Slide, script: Script): string => (s.k === "title" ? script.title : s.k === "block" ? s.block.title : "Encerramento");

const delay = (i: number) => ({ animationDelay: `${120 + i * 90}ms` }) as CSSProperties;
const rise = "animate-rise [animation-fill-mode:both]";

function Pins({ v, active, setActive }: { v: Visual; active: number | null; setActive: (n: number | null) => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--glow)_50%,transparent)] shadow-[0_0_60px_-18px_var(--glow)]">
      <img src={visualSrc(v)} alt={v.caption} className="block w-full" />
      <span aria-hidden className="scanline pointer-events-none absolute inset-0 opacity-30" />
      {v.pins.map((p, i) => (
        <button key={i} type="button" onMouseEnter={() => setActive(i + 1)} onMouseLeave={() => setActive(null)} onClick={() => setActive(active === i + 1 ? null : i + 1)} aria-label={`${i + 1}. ${p.label}`}
          style={{ left: `${p.x}%`, top: `${p.y}%`, animation: `pres-pop .5s ${300 + i * 140}ms both` }}
          className={`absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-brand text-sm font-bold text-primary-foreground ring-2 ring-background transition ${active === i + 1 ? "scale-125 shadow-[0_0_28px_4px_var(--cyan)]" : "shadow-[0_0_16px_-2px_var(--cyan)]"}`}>
          {active === i + 1 && <span className="absolute inset-0 animate-ping rounded-full bg-cyan/40" />}
          <span className="relative">{i + 1}</span>
        </button>
      ))}
    </div>
  );
}

function Legend({ v, active, setActive }: { v: Visual; active: number | null; setActive: (n: number | null) => void }) {
  return (
    <ol className="space-y-2.5">
      {v.pins.map((p, i) => (
        <li key={i} onMouseEnter={() => setActive(i + 1)} onMouseLeave={() => setActive(null)} onClick={() => setActive(active === i + 1 ? null : i + 1)} style={delay(i)}
          className={`${rise} flex cursor-pointer gap-3 rounded-2xl border p-3.5 transition duration-300 ${active === i + 1 ? "border-cyan/70 bg-cyan/10 shadow-[0_0_30px_-10px_var(--cyan)]" : "border-border bg-secondary/20 hover:border-cyan/40"}`}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-brand text-sm font-bold text-primary-foreground">{i + 1}</span>
          <span className="text-[clamp(.9rem,1.3vw,1.15rem)] leading-snug"><b>{p.label}.</b> <span className="text-muted-foreground">{p.text}</span></span>
        </li>
      ))}
    </ol>
  );
}

function Section({ icon: Icon, title, color = "cyan", i = 0, className = "", children }: { icon: typeof Eye; title: string; color?: string; i?: number; className?: string; children: React.ReactNode }) {
  return (
    <section style={{ ...tint(color), ...delay(i) }} className={`${rise} relative overflow-hidden rounded-3xl border border-[color-mix(in_oklab,var(--glow)_35%,transparent)] bg-[linear-gradient(150deg,color-mix(in_oklab,var(--glow)_8%,transparent),transparent_65%)] p-5 ${className}`}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--glow)] to-transparent opacity-70" />
      <h3 className="mono-caps mb-4 flex items-center gap-2 !text-[clamp(.68rem,.95vw,.85rem)] text-[var(--glow)]"><Icon size={15} /> {title}</h3>
      {children}
    </section>
  );
}

const big = "text-[clamp(1rem,1.65vw,1.45rem)] leading-snug";

function VisualPanel({ v, i }: { v: Visual; i: number }) {
  const [pin, setPin] = useState<number | null>(null);
  return (
    <Section icon={Eye} title={`Imagem · ${v.title}`} color="cyan" i={i} className="lg:col-span-2">
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div><Pins v={v} active={pin} setActive={setPin} /><p className="mt-2 text-center text-sm italic text-muted-foreground">{v.caption}</p></div>
        <Legend v={v} active={pin} setActive={setPin} />
      </div>
    </Section>
  );
}

function ExamplePanel({ e, i }: { e: Example; i: number }) {
  const [pin, setPin] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  return (
    <Section icon={Sparkles} title={`Exemplo · ${e.title}`} color={e.color || "violet"} i={i} className={e.visual ? "lg:col-span-2" : ""}>
      <div className={`grid items-start gap-5 ${e.visual ? "xl:grid-cols-[1fr_1fr]" : ""}`}>
        <div className={e.visual ? "" : "grid items-start gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"}>
          <p className="rounded-2xl border border-border bg-secondary/25 p-3 text-[clamp(.9rem,1.35vw,1.2rem)] leading-snug"><b className="mono-caps mr-2 !text-[0.7em]">Situação</b>{e.situation}</p>
          <blockquote className={`relative ${e.visual ? "mt-3" : ""} rounded-2xl border border-[color-mix(in_oklab,var(--glow)_50%,transparent)] bg-[color-mix(in_oklab,var(--glow)_8%,transparent)] p-4 ${big}`}>
            <BracketText text={e.text} />
            <button onClick={() => { navigator.clipboard?.writeText(e.text).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
              className="mt-3 flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:border-[var(--glow)] hover:text-[var(--glow)]">{copied ? <><Check size={12} /> Copiado</> : <><Copy size={12} /> Copiar exemplo</>}</button>
          </blockquote>
        </div>
        {e.visual && <div><Pins v={e.visual} active={pin} setActive={setPin} /><div className="mt-3"><Legend v={e.visual} active={pin} setActive={setPin} /></div></div>}
      </div>
    </Section>
  );
}

/** Um bloco inteiro numa página só: o que mostrar, por que ajuda, imagens, situação, exemplos e perguntas. */
const PANEL_STYLE: Record<NonNullable<Panel["kind"]>, string> = {
  config: "border-cyan/40 bg-cyan/5", result: "border-emerald/50 bg-emerald/10", variation: "border-violet/40 bg-violet/5", attention: "border-amber/60 bg-amber/10",
};
/** Quadro de apoio (configuração, resultado, variação, atenção) dentro do bloco. */
export function PanelBox({ p }: { p: Panel }) {
  return (
    <div className={`rounded-2xl border p-4 ${PANEL_STYLE[p.kind ?? "config"]}`} data-testid="quadro-bloco">
      <p className="mono-caps mb-2 !text-[clamp(.65rem,.9vw,.85rem)]">{p.title}</p>
      <ul className="space-y-1.5">{p.lines.map((l, i) => <li key={i} className={`whitespace-pre-wrap ${big}`}>{l}</li>)}</ul>
    </div>
  );
}
/** Tabela do bloco, em largura total. */
export function TableBox({ t }: { t: Table }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-secondary/20 p-3 lg:col-span-2" data-testid="tabela-bloco">
      {t.title && <p className="mono-caps mb-2 !text-[clamp(.65rem,.9vw,.85rem)]">{t.title}</p>}
      <table className="w-full border-collapse text-left text-[clamp(.85rem,1.3vw,1.15rem)]">
        <thead><tr>{t.head.map((h, i) => <th key={i} className="border-b border-border px-3 py-2 font-semibold text-[var(--glow)]">{h}</th>)}</tr></thead>
        <tbody>{t.rows.map((r, ri) => <tr key={ri} className="border-b border-border/50 last:border-0">{r.map((c, ci) => <td key={ci} className="px-3 py-2 align-top">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Edição dentro da apresentação (exemplos e "para que serve"): só existe quando quem abriu a apresentação permite salvar. */
type EditCtx = { saveExample?: ((e: Example) => void) | undefined; deleteExample?: ((e: Example) => void) | undefined; saveBlock?: ((b: Block) => void) | undefined; categories: string[] };
const EditContext = createContext<EditCtx | null>(null);

/** Onde as janelas flutuantes entram: dentro do elemento em tela cheia (senão ficariam escondidas) ou no corpo da página. */
const portalTarget = (): HTMLElement => (typeof document === "undefined" ? (undefined as unknown as HTMLElement) : ((document.fullscreenElement as HTMLElement | null) ?? document.body));

/** Um cartão de exemplos (Tags, Kanban…) que dá para abrir de qualquer slide pela barra de acesso rápido. */
type TopicOpen = { block: Block; item: ExampleItem; items: ExampleItem[] };
type Topic = TopicOpen & { key: string; label: string; color: string };
const TopicCtx = createContext<{ open: (t: TopicOpen) => void } | null>(null);
function useTopics(script: Script, examples: Example[]): Topic[] {
  return useMemo(() => script.blocks.flatMap((b): Topic[] => {
    const exs = b.examples.map((id) => examples.find((e) => e.id === id)).filter((e): e is Example => !!e);
    const grp = groupExamples(exs, b.why);
    if (!(grp.groups.length >= 2 || (grp.groups.length === 1 && grp.groups[0]!.why.length > 0))) return [];
    const items = hubExamples(grp.groups);
    return items.map((item) => ({ key: `${b.id}:${item.kind === "hub" ? item.hub : item.g.cat}`, label: item.kind === "hub" ? item.hub : item.g.cat, color: item.kind === "hub" ? item.color : item.g.color, block: b, item, items }));
  }), [script, examples]);
}

const groupIcon = (cat: string) => (/kanban/i.test(cat) ? Kanban : /tag|etiqueta/i.test(cat) ? Tag : /anota/i.test(cat) ? StickyNote : /resposta|r[aá]pid/i.test(cat) ? Zap : Sparkles);

/** Página de exemplos enxuta: um cartão grande por assunto (Tags, Anotações, Respostas rápidas…). Tocar abre tudo daquele assunto. */
function ExampleGroups({ items, onOpen }: { items: ExampleItem[]; onOpen: (it: ExampleItem) => void }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 xl:grid-cols-3" data-testid="grupos-exemplos">
      {items.map((it, i) => { const g = it.kind === "hub" ? { cat: it.hub, color: it.color, examples: it.children.flatMap((c) => c.examples), why: [] as string[] } : it.g; const Icon = groupIcon(g.cat); return (
        <button key={g.cat} onClick={() => onOpen(it)} data-testid="grupo-exemplo" style={{ ...tint(g.color), ...delay(i) }}
          className={`${rise} card-sheen group relative flex min-h-[clamp(9rem,22vh,15rem)] flex-col justify-between overflow-hidden rounded-3xl border border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-[linear-gradient(150deg,color-mix(in_oklab,var(--glow)_14%,transparent),transparent_70%)] p-6 text-left shadow-[0_30px_80px_-40px_var(--glow)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_80px_-24px_var(--glow)] active:scale-[0.99]`}>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--glow)] to-transparent" />
          <Icon aria-hidden size={150} strokeWidth={1} className="pointer-events-none absolute -bottom-6 -right-4 text-[var(--glow)] opacity-[0.09] transition duration-500 group-hover:scale-110 group-hover:opacity-[0.16]" />
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[color-mix(in_oklab,var(--glow)_50%,transparent)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] text-[var(--glow)] shadow-[0_0_30px_-8px_var(--glow)]"><Icon size={26} /></span>
          <span>
            <span className="block font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-none tracking-tight">{g.cat}</span>
            <span className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>{it.kind === "hub" ? `${it.children.length} assuntos · ${g.examples.length} exemplos` : <>{g.examples.length} exemplo{g.examples.length === 1 ? "" : "s"}{g.why.length ? " · para que serve" : ""}</>}</span><span className="flex items-center gap-1 text-[var(--glow)] transition group-hover:translate-x-1">Abrir <ChevronRight size={16} /></span></span>
          </span>
        </button>); })}
    </div>
  );
}

/** Cartão-pai aberto (ex.: Kanban): mostra os assuntos de dentro como cartões. Esc fecha; quando um assunto está aberto por cima, as teclas ficam com ele. */
function GroupHub({ hub, viewerOpen, onOpenChild, onClose }: { hub: ExampleHub; viewerOpen: boolean; onOpenChild: (g: ExampleGroup) => void; onClose: () => void }) {
  useEffect(() => {
    if (viewerOpen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); }
      else if (["ArrowRight", "ArrowLeft", "PageDown", "PageUp", " "].includes(e.key) && !(e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) e.stopPropagation();
    };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [onClose, viewerOpen]);
  const Icon = groupIcon(hub.hub), items = hub.children.map((g): ExampleItem => ({ kind: "cat", g }));
  return createPortal(
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[oklch(0.09_0.03_265)]" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-label={hub.hub} data-testid="grupo-pai-aberto" style={tint(hub.color)}>
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <span className="absolute -left-40 -top-32 h-[36rem] w-[36rem] rounded-full bg-[var(--glow)] opacity-[0.2] blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} />
        <span className="absolute -right-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[var(--violet)] opacity-[0.16] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} />
        <div className="fin-dots absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_70%)]" />
      </div>
      <div className="relative mx-auto max-w-6xl space-y-8 px-4 pb-20 pt-6 sm:px-8 sm:pt-8" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className={`${rise} flex items-center gap-5`}>
          <span className="relative grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-3xl border border-[color-mix(in_oklab,var(--glow)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] text-[var(--glow)] shadow-[0_0_44px_-8px_var(--glow)]">
            <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-3xl border border-[var(--glow)] opacity-40" /><Icon size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="mono-caps flex items-center gap-2 text-[var(--glow)]"><span className="h-px w-8 bg-[var(--glow)]" />{hub.children.length} assuntos</p>
            <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-bold leading-[0.95] tracking-tight"><span className="text-gradient">{hub.hub}</span></h2>
          </div>
          <button onClick={onClose} aria-label="Fechar" data-testid="fechar-grupo-pai" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.03] text-muted-foreground transition hover:scale-105 hover:text-foreground"><X size={22} /></button>
        </div>
        <ExampleGroups items={items} onOpen={(it) => { if (it.kind === "cat") onOpenChild(it.g); }} />
      </div>
    </div>, portalTarget());
}

/** Acesso rápido: os outros cards do treinamento (Tags, Anotações, Kanban…) sempre à mão, em qualquer página e por cima de qualquer janela aberta. */
function QuickDock({ topics, activeKey, onOpen }: { topics: Topic[]; activeKey: string | null; onOpen: (t: Topic) => void }) {
  if (topics.length === 0) return null;
  return createPortal(
    <nav aria-label="Acesso rápido" data-testid="acesso-rapido" className="pointer-events-none fixed inset-x-0 bottom-7 z-[95] flex justify-center px-3">
      <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-[oklch(0.13_0.03_265/0.92)] p-1.5 shadow-[0_14px_40px_-14px_#000] scroll-thin">
        <span className="mono-caps hidden shrink-0 px-3 !text-[0.55rem] text-muted-foreground sm:block">Acesso rápido</span>
        {topics.map((tp) => { const Icon = groupIcon(tp.label), on = tp.key === activeKey; return (
          <button key={tp.key} type="button" onClick={() => onOpen(tp)} aria-pressed={on} data-testid="acesso-rapido-item" title={`Abrir ${tp.label}`} style={tint(tp.color)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${on ? "border-[color-mix(in_oklab,var(--glow)_60%,transparent)] bg-[color-mix(in_oklab,var(--glow)_22%,transparent)] text-foreground shadow-[0_0_18px_-6px_var(--glow)]" : "border-transparent text-muted-foreground hover:border-[color-mix(in_oklab,var(--glow)_40%,transparent)] hover:text-foreground"}`}>
            <Icon size={13} style={{ color: "var(--glow)" }} />{tp.label}
          </button>); })}
      </div>
    </nav>, portalTarget());
}

function CopyPill({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return <button onClick={() => { navigator.clipboard?.writeText(text).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1400); }} data-testid="copiar-exemplo"
    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--glow)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow)_12%,transparent)] px-4 py-1.5 text-xs font-medium text-[var(--glow)] transition hover:scale-105 hover:bg-[color-mix(in_oklab,var(--glow)_22%,transparent)] active:scale-95">{copied ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar exemplo</>}</button>;
}

/** Tudo de um assunto: para que serve e todos os exemplos. Esc fecha; ← → trocam de assunto. */
function GroupViewer({ groups, start, block, onClose }: { groups: ExampleGroup[]; start: number; block: Block; onClose: () => void }) {
  const ctx = useContext(EditContext);
  const [idx, setIdx] = useState(start), n = groups.length, g = groups[Math.min(idx, n - 1)] ?? groups[0]!;
  const [editEx, setEditEx] = useState<Example | null>(null), [editWhy, setEditWhy] = useState<string | null>(null);
  const editing = editEx !== null || editWhy !== null;
  useEffect(() => {
    if (editing) return; // com um editor aberto, as teclas ficam com ele
    // as teclas ficam com esta janela (a apresentação usa as mesmas setas)
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); setIdx((i) => (i + (e.key === "ArrowRight" ? 1 : n - 1)) % n); }
      else if (["PageDown", "PageUp", " "].includes(e.key) && !(e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) e.stopPropagation();
    };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [onClose, n, editing]);
  const Icon = groupIcon(g.cat);
  return createPortal(
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[oklch(0.09_0.03_265)]" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-label={g.cat} data-testid="grupo-exemplo-aberto" style={tint(g.color)}>
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <span className="absolute -left-40 -top-32 h-[36rem] w-[36rem] rounded-full bg-[var(--glow)] opacity-[0.2] blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} />
        <span className="absolute -right-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[var(--violet)] opacity-[0.16] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} />
        <div className="fin-dots absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_70%)]" />
        <div className="absolute inset-x-[-20%] bottom-[-12%] h-[42%] opacity-30"><div className="fin-floor h-full w-full" /></div>
      </div>
      <div key={g.cat} className="relative mx-auto max-w-6xl space-y-7 px-4 pb-20 pt-6 sm:px-8 sm:pt-8" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className={`${rise} flex items-center gap-5`}>
          <span className="relative grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-3xl border border-[color-mix(in_oklab,var(--glow)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow)_14%,transparent)] text-[var(--glow)] shadow-[0_0_44px_-8px_var(--glow)]">
            <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-3xl border border-[var(--glow)] opacity-40" /><Icon size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="mono-caps flex items-center gap-2 text-[var(--glow)]"><span className="h-px w-8 bg-[var(--glow)]" />Exemplos · {idx + 1} de {n}</p>
            <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-bold leading-[0.95] tracking-tight"><span className="text-gradient">{g.cat}</span></h2>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.03] text-muted-foreground transition hover:scale-105 hover:text-foreground"><X size={22} /></button>
        </div>
        {n > 1 && <div className={`${rise} flex flex-wrap gap-2`} style={delay(1)} role="tablist" aria-label="Assuntos">{groups.map((x, i) => <button key={x.cat} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)} style={tint(x.color)} className={`rounded-full border px-4 py-1.5 text-sm transition ${i === idx ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_16%,transparent)] text-[var(--glow)] shadow-[0_0_24px_-8px_var(--glow)]" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{x.cat}</button>)}</div>}
        {(g.why.length > 0 || (ctx?.saveBlock && editWhy !== null)) && (
          <section className={`${rise} fin-frame glass relative rounded-[2rem] p-6 sm:p-8`} style={delay(2)}>
            <div className="mb-5 flex items-center justify-between gap-3"><p className="mono-caps flex items-center gap-2 text-[var(--glow)]"><ThumbsUp size={14} /> Para que serve</p>{ctx?.saveBlock && <button onClick={() => setEditWhy(g.why.join("\n"))} aria-label="Editar o para que serve" data-testid="editar-para-que-serve" className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs text-muted-foreground transition hover:border-[var(--glow)] hover:text-[var(--glow)]"><Pencil size={12} /> Editar</button>}</div>
            {editWhy !== null ? (
              <div className="space-y-3" data-testid="para-que-serve-editor">
                <textarea autoFocus value={editWhy} onChange={(e) => setEditWhy(e.target.value)} rows={Math.max(3, g.why.length + 1)} placeholder="Um motivo por linha" aria-label="Para que serve, um por linha" className="w-full resize-y rounded-2xl border border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-black/30 p-4 text-lg leading-snug outline-none focus:border-[var(--glow)]" />
                <div className="flex gap-2"><button onClick={() => { ctx?.saveBlock?.({ ...block, why: setGroupWhy(block.why, g.cat, editWhy.split("\n")) }); setEditWhy(null); }} data-testid="para-que-serve-salvar" className="rounded-full bg-gradient-brand px-5 py-2 text-sm font-semibold text-primary-foreground">Salvar</button><button onClick={() => setEditWhy(null)} className="rounded-full border border-white/15 px-5 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button></div>
              </div>
            ) : null}
            {editWhy === null && <ul className={`grid gap-4 ${g.why.length > 1 ? "md:grid-cols-2" : ""}`}>
              {g.why.map((w, i) => <li key={i} className="flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-emerald/60 bg-emerald/15 text-emerald shadow-[0_0_22px_-4px_var(--emerald)]"><Check size={18} strokeWidth={3} /></span><span className="pt-1 text-[clamp(1.1rem,1.9vw,1.65rem)] font-medium leading-snug">{w}</span></li>)}
            </ul>}
          </section>
        )}
        <div className="flex flex-col gap-5" data-testid="exemplos-do-grupo">
          {g.examples.map((e, i) => e.visual ? <ExamplePanel key={e.id} e={e} i={i + 3} /> : (
            <article key={e.id} className={`${rise} ex-card ex-glass card-sheen grid items-start gap-x-8 gap-y-3 p-5 sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`} style={{ ...delay(i + 3), "--rail": "var(--glow)" } as CSSProperties}>
              <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-[3.4rem] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_color-mix(in_oklab,var(--glow)_45%,transparent)]">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-2 flex items-center gap-2"><span className="mono-caps flex items-center gap-1.5 text-[var(--glow)]"><Sparkles size={13} /> Exemplo</span>{ctx?.saveExample && <button onClick={() => setEditEx(e)} aria-label={`Editar ${e.title}`} data-testid="editar-exemplo" className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:border-[var(--glow)] hover:text-[var(--glow)]"><Pencil size={13} /></button>}</span>
              </div>
              <h3 className="mt-1 font-display text-[clamp(1.4rem,2.4vw,2.1rem)] font-semibold leading-tight">{e.title}</h3>
              {e.situation && <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[clamp(.95rem,1.35vw,1.15rem)] leading-snug text-muted-foreground"><b className="mono-caps mr-2 !text-[0.68em] text-[var(--glow)]">Situação</b>{e.situation}</p>}
              </div>
              <blockquote className="relative min-w-0 rounded-2xl border border-[color-mix(in_oklab,var(--glow)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow)_10%,transparent)] p-5 text-[clamp(1.1rem,1.9vw,1.6rem)] leading-snug shadow-[0_0_48px_-22px_var(--glow)]">
                <span aria-hidden className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[var(--glow)] to-transparent" />
                <BracketText text={e.text} />
                <div><CopyPill text={e.text} /></div>
              </blockquote>
            </article>))}
        </div>
      </div>
      {editEx && ctx?.saveExample && <ExampleEditor initial={editEx} categories={ctx.categories} onClose={() => setEditEx(null)} onSave={(x) => { ctx.saveExample?.(x); setEditEx(null); }} onDelete={ctx.deleteExample ? () => { if (window.confirm(`Excluir o exemplo "${editEx.title}"?`)) { ctx.deleteExample?.(editEx); setEditEx(null); } } : undefined} />}
    </div>, portalTarget());
}

function BlockPage({ s, script, examples, shown, onToggle }: { s: Extract<Slide, { k: "block" }>; script: Script; examples: Example[]; shown: Record<string, boolean>; onToggle: (k: string) => void }) {
  const b = s.block;
  const [viewer, setViewer] = useState<{ title: string; files: MediaFile[] } | null>(null);
  const [, setTick] = useState(0);
  useEffect(() => { primePaths(Object.values(b.media ?? {}).flat().map((f) => f.path)).then((any) => { if (any) setTick((t) => t + 1); }).catch(() => undefined); }, [b.media]);
  const exs = b.examples.map((id) => examples.find((e) => e.id === id)).filter((e): e is Example => !!e);
  const grp = useMemo(() => groupExamples(exs, b.why), [exs, b.why]), grouped = grp.groups.length >= 2 || (grp.groups.length === 1 && grp.groups[0]!.why.length > 0), whyList = grouped ? grp.restWhy : b.why ?? [];
  const items = useMemo(() => hubExamples(grp.groups), [grp.groups]);
  const topics = useContext(TopicCtx);
  // Com os cards de exemplos na tela (Tags, Anotações...), a lista "O que vamos mostrar" só repete os mesmos nomes: some, a menos que algum item tenha imagem/arquivo para abrir.
  const showList = b.show.length > 0 && !(grouped && b.show.every((_, i) => mediaOf(b, i).length === 0));
  let n = 1;
  const next = () => n++;
  return (
    <div data-testid="bloco-completo">
      <div className="relative mb-6">
        <span aria-hidden className={`${rise} pointer-events-none absolute -left-1 -top-6 select-none font-display text-[clamp(4.5rem,10vw,8.5rem)] font-bold leading-none text-transparent [-webkit-text-stroke:2px_color-mix(in_oklab,var(--glow)_30%,transparent)]`}>{String(s.bi + 1).padStart(2, "0")}</span>
        <div className="relative pl-[clamp(5.5rem,13vw,11.5rem)]">
          <p className="mono-caps flex items-center gap-2 !text-[clamp(.65rem,.9vw,.85rem)] text-[var(--glow)]"><span className="h-px w-8 bg-[var(--glow)]" />Bloco {s.bi + 1} de {script.blocks.length}</p>
          <h1 className={`font-display text-[clamp(1.8rem,3.8vw,3.4rem)] font-semibold leading-[1.05] tracking-tight ${rise}`} style={delay(1)}>{b.title}</h1>
          <div className={`${rise} mt-3 flex flex-wrap gap-2`} style={delay(2)}>
            <span className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/30 px-3 py-1 text-sm"><Clock size={14} className="text-[var(--glow)]" /> {b.minutes} min</span>
            {showList && <span className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/30 px-3 py-1 text-sm"><Eye size={14} className="text-[var(--glow)]" /> {b.show.filter((_, i) => shown[`${b.id}:${i}`]).length}/{b.show.length} mostrados</span>}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {showList && (
          <Section icon={Eye} title="O que vamos mostrar" color="cyan" i={next()} className={b.say ? "" : whyList.length ? "" : "lg:col-span-2"}>
            <ul className="space-y-2">
              {b.show.map((t, i) => {
                const k = `${b.id}:${i}`, ok = !!shown[k], files = mediaOf(b, i), has = files.length > 0;
                const images = files.filter((f) => f.mime.startsWith("image/")).length;
                const open = () => { if (!ok) onToggle(k); setViewer({ title: t, files }); };
                return (
                  <li key={k}>
                    <div role="button" tabIndex={0} onClick={() => (has ? open() : onToggle(k))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); has ? open() : onToggle(k); } }} data-testid={has ? "item-com-arquivo" : "item-mostrar"}
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition duration-300 hover:-translate-y-0.5 ${ok ? "border-emerald/60 bg-emerald/10" : has ? "border-cyan/40 bg-cyan/5 hover:border-cyan hover:shadow-[0_0_30px_-12px_var(--cyan)]" : "border-border bg-secondary/25 hover:border-[var(--glow)] hover:shadow-[0_0_26px_-14px_var(--glow)]"}`}>
                      <span role={has ? "button" : undefined} tabIndex={has ? 0 : undefined} aria-label={has ? (ok ? "Desmarcar como mostrado" : "Marcar como mostrado") : undefined} data-testid={has ? "marcar-item" : undefined}
                        onClick={has ? (e) => { e.stopPropagation(); onToggle(k); } : undefined} onKeyDown={has ? (e) => { if (e.key === "Enter") { e.stopPropagation(); onToggle(k); } } : undefined}
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-base font-bold transition ${ok ? "border-emerald bg-emerald/20 text-emerald" : "border-[var(--glow)] text-[var(--glow)]"} ${has ? "hover:scale-110" : ""}`}>{ok ? <Check size={17} style={{ animation: "pres-pop .35s both" }} /> : i + 1}</span>
                      <span className={`min-w-0 flex-1 ${big} transition ${ok ? "text-muted-foreground line-through decoration-emerald/60" : ""}`}>{t}</span>
                      {has && <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-cyan/60 bg-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan shadow-[0_0_18px_-6px_var(--cyan)] transition group-hover:scale-105 group-hover:bg-cyan/20"><ImageIcon size={14} /> {images === files.length ? (files.length > 1 ? `Ver ${files.length} imagens` : "Ver imagem") : files.length > 1 ? `Ver ${files.length} arquivos` : "Abrir arquivo"}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><MousePointerClick size={12} /> Clique num item para marcar como já mostrado. Os com botão azul abrem a imagem ou o arquivo.</p>
          </Section>
        )}

        {b.say ? (
          <Section icon={Mic} title="O que falar" color="violet" i={next()} className={showList ? "" : "lg:col-span-2"}>
            <div className="space-y-3" data-testid="falar-bloco">
              {b.say.split(/\n{2,}/).map((p, i) => <p key={i} className={`whitespace-pre-wrap rounded-2xl border border-violet/30 bg-violet/5 p-3 ${big}`}>{p}</p>)}
            </div>
          </Section>
        ) : null}

        {(b.panels ?? []).map((p, pi) => <PanelBox key={`p${pi}`} p={p} />)}
        {(b.tables ?? []).map((t, ti) => <TableBox key={`t${ti}`} t={t} />)}

        {whyList.length ? (
          <Section icon={ThumbsUp} title="Por que isso ajuda no dia a dia" color="emerald" i={next()} className={showList ? "" : "lg:col-span-2"}>
            <ul className="space-y-2.5">
              {whyList.map((w, i) => <li key={i} className="flex items-start gap-3 rounded-2xl border border-emerald/30 bg-emerald/5 p-3"><CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald" /><span className={big}>{w}</span></li>)}
            </ul>
          </Section>
        ) : null}

        {(b.visuals ?? []).map((v, vi) => <VisualPanel key={vi} v={v} i={next()} />)}

        {b.scenario && (
          <Section icon={Lightbulb} title="Situação para contar" color="amber" i={next()} className="lg:col-span-2">
            <p className="mb-4 text-[clamp(1.1rem,2vw,1.8rem)] font-medium leading-snug">{b.scenario.situation}</p>
            <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
              <div className="rounded-2xl border border-pink/50 bg-pink/5 p-4"><p className="mono-caps mb-1.5 !text-pink">{b.scenario.beforeLabel || "Antes"}</p><p className={big}>{b.scenario.before}</p></div>
              <span className="grid place-items-center text-[var(--glow)]"><ArrowRight size={32} className="hidden animate-pulse md:block" /></span>
              <div className="rounded-2xl border border-emerald/60 bg-emerald/10 p-4 shadow-[0_0_40px_-20px_var(--emerald)]"><p className="mono-caps mb-1.5 !text-emerald">{b.scenario.afterLabel || "Depois"}</p><p className={big}>{b.scenario.after}</p></div>
            </div>
          </Section>
        )}

        {grouped ? <ExampleGroups items={items} onOpen={(it) => topics?.open({ block: b, item: it, items })} /> : exs.map((e) => <ExamplePanel key={e.id} e={e} i={next()} />)}

        {(b.faq ?? []).length > 0 && (
          <Section icon={MessageCircleQuestion} title="Perguntas que podem aparecer" color="cyan" i={next()} className="lg:col-span-2">
            <div className="grid gap-3 md:grid-cols-2">
              {(b.faq ?? []).map((f, i) => (
                <div key={i} className="rounded-2xl border border-border bg-secondary/25 p-4 transition hover:border-cyan/50">
                  <p className="flex gap-2 text-[clamp(1rem,1.6vw,1.4rem)] font-semibold leading-snug"><MessageCircleQuestion size={20} className="mt-0.5 shrink-0 text-cyan" /> {f.q}</p>
                  <p className={`mt-2 pl-7 text-muted-foreground ${big}`}>{f.a}</p>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
      {viewer && <MediaViewer title={viewer.title} files={viewer.files} onClose={() => setViewer(null)} />}
    </div>
  );
}

function SlideBody({ s, script, examples, shown, onToggle, pct, onRestart, onClose }: {
  s: Slide; script: Script; examples: Example[]; shown: Record<string, boolean>; onToggle: (k: string) => void; pct: number; onRestart: () => void; onClose: () => void;
}) {
  const label = (t: string) => <p className="mono-caps mb-3 flex items-center gap-2 !text-[clamp(.65rem,.9vw,.85rem)] text-[var(--glow)]"><span className="h-px w-8 bg-[var(--glow)]" />{t}</p>;
  const h1 = "font-display text-[clamp(1.9rem,4.4vw,4.2rem)] font-semibold leading-[1.05] tracking-tight";

  if (s.k === "block") return <BlockPage s={s} script={script} examples={examples} shown={shown} onToggle={onToggle} />;

  if (s.k === "title") {
    const mins = script.blocks.reduce((a, b) => a + b.minutes, 0);
    return (
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
        <div>
          {label("Treinamento")}
          <h1 className={`${h1} !text-[clamp(2.4rem,6.5vw,6rem)] text-gradient ${rise}`}>{script.title}</h1>
          <p className={`${rise} mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[clamp(.95rem,1.5vw,1.35rem)] text-muted-foreground`} style={delay(2)}>
            <span className="flex items-center gap-2"><Users size={18} className="text-[var(--glow)]" /> {script.audience}</span>
            <span className="flex items-center gap-2"><Clock size={18} className="text-[var(--glow)]" /> {mins} min</span>
            <span className="flex items-center gap-2"><GraduationCap size={18} className="text-[var(--glow)]" /> {script.blocks.length} blocos</span>
          </p>
          {script.goal && (
            <div className={`${rise} mt-8 max-w-3xl rounded-2xl border border-[color-mix(in_oklab,var(--glow)_45%,transparent)] bg-[color-mix(in_oklab,var(--glow)_8%,transparent)] p-5`} style={delay(4)}>
              <p className="mono-caps mb-1 flex items-center gap-2 text-[var(--glow)]"><Target size={13} /> Objetivo</p>
              <p className="text-[clamp(1rem,1.7vw,1.5rem)] leading-snug">{script.goal}</p>
            </div>
          )}
          <ol className={`${rise} mt-6 flex flex-wrap gap-2`} style={delay(5)}>
            {script.blocks.map((b, i) => <li key={b.id} className="rounded-full border border-border bg-secondary/30 px-3 py-1 text-sm"><span className="mr-1.5 font-mono text-[var(--glow)]">{String(i + 1).padStart(2, "0")}</span>{b.title}</li>)}
          </ol>
          <p className={`${rise} mt-8 flex items-center gap-2 text-sm text-muted-foreground`} style={delay(6)}><span className="rounded-md border border-border px-2 py-0.5 font-mono">→</span> para começar · <span className="rounded-md border border-border px-2 py-0.5 font-mono">G</span> ver todos os blocos</p>
        </div>
        <div className="relative hidden h-72 w-72 place-items-center lg:grid" aria-hidden>
          <span className="absolute inset-0 animate-[spin_26s_linear_infinite] rounded-full border border-dashed border-[var(--glow)] opacity-60" />
          <span className="absolute inset-6 animate-[spin_18s_linear_infinite_reverse] rounded-full border border-violet/50" />
          <span className="absolute inset-12 animate-pulse-ring rounded-full bg-[var(--glow)] opacity-10 blur-xl" />
          <span className="relative grid h-28 w-28 animate-float place-items-center rounded-3xl bg-gradient-brand text-primary-foreground shadow-[0_0_80px_-6px_var(--glow)]"><GraduationCap size={52} /></span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid place-items-center text-center">
      <div className="relative grid h-56 w-56 place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="6" /><circle cx="60" cy="60" r="52" fill="none" stroke="var(--glow)" strokeWidth="6" strokeLinecap="round" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={2 * Math.PI * 52 * (1 - pct / 100)} style={{ filter: "drop-shadow(0 0 8px var(--glow))", transition: "stroke-dashoffset 1.2s ease" }} /></svg>
        <span className="font-display text-5xl font-semibold tabular-nums">{pct}%</span>
      </div>
      <h1 className={`${h1} mt-8 text-gradient ${rise}`}>{pct === 100 ? "Tudo mostrado!" : "Fim do roteiro"}</h1>
      <p className="mt-3 text-muted-foreground">{pct === 100 ? "Nada ficou de fora ✦" : `${pct}% dos itens foram marcados como mostrados.`}</p>
      <p className="mt-6 text-2xl">Dúvidas?</p>
      <div className="mt-8 flex gap-3">
        <button onClick={onRestart} className="rounded-xl border border-border px-5 py-2.5 text-sm transition hover:border-[var(--glow)] hover:text-[var(--glow)]">Voltar ao início</button>
        <button onClick={onClose} className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:scale-105">Encerrar apresentação</button>
      </div>
    </div>
  );
}

/** Apresentação em tela cheia do roteiro: um slide por vez, passa com setas, espaço ou deslizando. */
export function TrainingPresenter({ script, examples, shown, onToggle, onClose, onSaveBlock, onSaveExample, onDeleteExample, startAt, onSlide }: {
  startAt?: number | undefined; onSlide?: ((i: number) => void) | undefined;
  script: Script; examples: Example[]; shown: Record<string, boolean>; onToggle: (k: string) => void; onClose: () => void; onSaveBlock?: ((b: Block) => void) | undefined; onSaveExample?: ((e: Example) => void) | undefined; onDeleteExample?: ((e: Example) => void) | undefined;
}) {
  const editCtx = useMemo<EditCtx>(() => ({ saveExample: onSaveExample, deleteExample: onDeleteExample, saveBlock: onSaveBlock, categories: [...new Set(examples.map((x) => x.cat).filter(Boolean))] }), [onSaveExample, onDeleteExample, onSaveBlock, examples]);
  const slides = useMemo(() => buildSlides(script, examples), [script, examples]);
  const [i, setI] = useState(() => Math.max(0, Math.min(startAt ?? 0, slides.length - 1)));
  useEffect(() => { onSlide?.(i); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const [dir, setDir] = useState<1 | -1>(1);
  const [overview, setOverview] = useState(false);
  const [notes, setNotes] = useState(false);
  const [full, setFull] = useState(false);
  const [editing, setEditing] = useState(false);
  const touch = useRef<number | null>(null);
  const topics = useTopics(script, examples);
  const keyN = useRef(0);
  const [overlay, setOverlay] = useState<{ block: Block; hub: (ExampleHub & { k: number }) | null; viewer: { groups: ExampleGroup[]; start: number; k: number } | null } | null>(null);
  const openTopic = useCallback((t: TopicOpen) => {
    keyN.current += 1; const k = keyN.current;
    if (t.item.kind === "hub") { const { kind: _k, ...h } = t.item; setOverlay({ block: t.block, hub: { ...h, k }, viewer: null }); return; }
    const loose = t.items.flatMap((x) => (x.kind === "cat" ? [x.g] : [])); setOverlay({ block: t.block, hub: null, viewer: { groups: loose, start: Math.max(0, loose.indexOf(t.item.g)), k } });
  }, []);
  const topicCtx = useMemo(() => ({ open: openTopic }), [openTopic]);
  const activeKey = overlay?.hub ? `${overlay.block.id}:${overlay.hub.hub}` : overlay?.viewer ? `${overlay.block.id}:${overlay.viewer.groups[overlay.viewer.start]?.cat ?? ""}` : null;
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  useEffect(() => { stage.current?.scrollTo({ top: 0 }); setEditing(false); }, [i]);

  const go = useCallback((n: number) => setI((cur) => { const t = Math.max(0, Math.min(slides.length - 1, n)); if (t !== cur) setDir(t > cur ? 1 : -1); return t; }), [slides.length]);
  const next = useCallback(() => setI((c) => { const t = Math.min(slides.length - 1, c + 1); if (t !== c) setDir(1); return t; }), [slides.length]);
  const prev = useCallback(() => setI((c) => { const t = Math.max(0, c - 1); if (t !== c) setDir(-1); return t; }), []);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.().catch(() => undefined);
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (document.querySelector('[data-testid="grupo-exemplo-aberto"]')) return; // a janela de exemplos cuida das próprias teclas
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (editing || t?.isContentEditable || (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) { if (e.key === "Escape" && editing) setEditing(false); return; }
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(slides.length - 1);
      else if (e.key === "Escape") { if (overview) setOverview(false); else onClose(); }
      else if (e.key.toLowerCase() === "g") setOverview((o) => !o);
      else if (e.key.toLowerCase() === "n") setNotes((n) => !n);
      else if (e.key.toLowerCase() === "f") toggleFull();
    };
    window.addEventListener("keydown", h);
    const fs = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fs);
    const prevOverflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.removeEventListener("fullscreenchange", fs); document.body.style.overflow = prevOverflow; if (document.fullscreenElement) void document.exitFullscreen(); };
  }, [next, prev, go, slides.length, overview, onClose, toggleFull, editing]);

  const s = slides[i]!;
  const items = script.blocks.flatMap((b) => b.show.map((_, k) => `${b.id}:${k}`));
  const pct = items.length ? Math.round((items.filter((k) => shown[k]).length / items.length) * 100) : 0;
  const bi = s.k === "block" ? s.bi : -1;
  const tip = s.k === "block" ? s.block.tip : undefined;
  const slideKey = `${i}`;

  return (
    <EditContext.Provider value={editCtx}>
    <TopicCtx.Provider value={topicCtx}>
    <div ref={root} role="dialog" aria-modal="true" aria-label={`Apresentação: ${script.title}`} data-testid="apresentacao" style={tint(script.color)}
      onTouchStart={(e) => { touch.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => { const x = e.changedTouches[0]?.clientX; if (touch.current != null && x != null) { const d = x - touch.current; if (Math.abs(d) > 60) (d < 0 ? next : prev)(); } touch.current = null; }}
      className="fixed inset-0 z-[80] flex flex-col overflow-hidden bg-[oklch(0.1_0.025_265)] text-foreground">
      {/* fundo vivo */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute -left-1/4 -top-1/4 h-[70vmax] w-[70vmax] rounded-full bg-[var(--glow)] opacity-[0.14] blur-[110px] [animation:pres-aurora_18s_ease-in-out_infinite]" />
        <span className="absolute -bottom-1/3 -right-1/4 h-[60vmax] w-[60vmax] rounded-full bg-violet opacity-[0.16] blur-[120px] [animation:pres-aurora_24s_ease-in-out_infinite_reverse]" />
        <span className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] [background-size:64px_64px] [animation:pres-grid_6s_linear_infinite] [mask-image:radial-gradient(70%_70%_at_50%_45%,black,transparent)]" />
        {Array.from({ length: 26 }).map((_, k) => <span key={k} className="absolute h-0.5 w-0.5 animate-pulse-ring rounded-full bg-[var(--glow)] shadow-[0_0_8px_var(--glow)]" style={{ left: `${(k * 37) % 100}%`, top: `${(k * 53) % 100}%`, animationDelay: `${(k % 9) * 0.35}s` }} />)}
      </div>

      {/* barra superior */}
      <header className="relative z-10 flex items-center gap-3 px-4 py-3 sm:px-6">
        <span className="icon-tile h-9 w-9 shrink-0 !rounded-xl"><GraduationCap size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{script.title}</p>
          <p className="truncate text-[0.68rem] text-muted-foreground">{bi >= 0 && s.k !== "end" ? `Bloco ${bi + 1}/${script.blocks.length} · ${script.blocks[bi]!.title}` : KIND_LABEL[s.k]}</p>
        </div>
        <span className="rounded-full border border-border bg-background/60 px-3 py-1 font-mono text-xs tabular-nums backdrop-blur" data-testid="contador-slide">{String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
        {onSaveBlock && s.k === "block" && (
          <button onClick={() => setEditing((e) => !e)} data-testid="editar-bloco" className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 text-sm transition hover:scale-105 ${editing ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_15%,transparent)] text-[var(--glow)]" : "border-border bg-background/60 text-muted-foreground backdrop-blur hover:border-[var(--glow)] hover:text-[var(--glow)]"}`}><Pencil size={14} /> Editar</button>
        )}
        {([[() => setNotes((n) => !n), StickyNote, "Notas do apresentador (N)", notes], [() => setOverview(true), Grid3x3, "Todos os slides (G)", false], [toggleFull, full ? Minimize : Maximize, "Tela cheia (F)", full], [onClose, X, "Encerrar (Esc)", false]] as const).map(([fn, Icon, label, on], k) => (
          <button key={k} onClick={fn} aria-label={label} title={label} data-testid={k === 3 ? "fechar-apresentacao" : undefined}
            className={`grid h-9 w-9 place-items-center rounded-xl border transition hover:scale-105 ${on ? "border-amber/60 bg-amber/15 text-amber" : "border-border bg-background/60 text-muted-foreground backdrop-blur hover:border-[var(--glow)] hover:text-[var(--glow)]"}`}><Icon size={15} /></button>
        ))}
      </header>

      {/* palco */}
      <main ref={stage} className={`scroll-neon relative z-10 flex flex-1 overflow-y-auto px-4 sm:px-10 lg:px-16 ${topics.length ? "pb-20" : "pb-4"}`}>
        <div key={slideKey} data-testid="slide" data-kind={s.k} className="mx-auto my-auto w-full max-w-7xl py-4" style={{ animation: `${dir === 1 ? "pres-in-r" : "pres-in-l"} .55s cubic-bezier(.2,.7,.2,1) both` }}>
          {editing && s.k === "block" && onSaveBlock ? <BlockEditInline key={s.block.id} block={s.block} onCancel={() => setEditing(false)} onSave={(nb) => { onSaveBlock(nb); setEditing(false); }} /> : <SlideBody s={s} script={script} examples={examples} shown={shown} onToggle={onToggle} pct={pct} onRestart={() => go(0)} onClose={onClose} />}
        </div>
      </main>

      {/* notas do apresentador (só você vê, se ligar) */}
      {notes && (
        <div className="relative z-10 mx-4 mb-2 flex items-start gap-3 rounded-2xl border border-amber/50 bg-amber/10 p-3 text-sm backdrop-blur sm:mx-6" data-testid="notas">
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-amber" />
          <div className="min-w-0 flex-1 space-y-2">
            <p><b className="mono-caps mr-2 !text-amber">Nota do apresentador</b>{s.k === "block" ? tip || "Este bloco não tem dica." : "As notas aparecem aqui nos slides dos blocos."}{s.k === "block" ? <span className="ml-2 text-muted-foreground">· {s.block.minutes} min previstos</span> : null}</p>
            {s.k === "block" && s.block.say && <p className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl border border-violet/40 bg-violet/10 p-3 text-[0.95rem] leading-relaxed" data-testid="nota-falar"><b className="mono-caps mr-2 !text-violet">O que falar</b>{s.block.say}</p>}
          </div>
        </div>
      )}

      {/* setas + progresso */}
      <button onClick={prev} disabled={i === 0} aria-label="Slide anterior" data-testid="slide-anterior" className="absolute left-2 top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/50 text-muted-foreground backdrop-blur transition hover:scale-110 hover:border-[var(--glow)] hover:text-[var(--glow)] hover:shadow-[0_0_24px_-6px_var(--glow)] disabled:opacity-0 sm:left-4"><ChevronLeft size={22} /></button>
      <button onClick={next} disabled={i === slides.length - 1} aria-label="Próximo slide" data-testid="slide-proximo" className="absolute right-2 top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_12%,transparent)] text-[var(--glow)] backdrop-blur transition hover:scale-110 hover:shadow-[0_0_28px_-4px_var(--glow)] disabled:opacity-0 sm:right-4"><ChevronRight size={22} /></button>

      <footer className="relative z-10 flex items-center gap-1.5 px-4 pb-4 sm:px-6" aria-label="Progresso">
        {slides.map((sl, k) => (
          <button key={k} onClick={() => go(k)} aria-label={`Ir para ${k + 1}: ${slideTitle(sl, script)}`} title={slideTitle(sl, script)}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 hover:h-2.5 ${k === i ? "bg-[var(--glow)] shadow-[0_0_12px_var(--glow)]" : k < i ? "bg-[color-mix(in_oklab,var(--glow)_55%,transparent)]" : "bg-secondary"}`} />
        ))}
      </footer>

      {/* todos os slides */}
      {overview && (
        <div className="absolute inset-0 z-30 overflow-y-auto bg-background/92 p-4 backdrop-blur-xl sm:p-8" data-testid="visao-geral" onClick={() => setOverview(false)}>
          <div className="mx-auto max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center gap-3"><h2 className="mr-auto font-display text-2xl font-semibold">Todos os blocos</h2><button onClick={() => setOverview(false)} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-xl border border-border text-muted-foreground hover:text-foreground"><X size={16} /></button></div>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {slides.map((sl, k) => (
                <li key={k}><button onClick={() => { go(k); setOverview(false); }} style={{ animationDelay: `${Math.min(k, 14) * 25}ms` }}
                  className={`${rise} group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition duration-300 hover:-translate-y-1 hover:border-[var(--glow)] hover:shadow-[0_10px_30px_-14px_var(--glow)] ${k === i ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_10%,transparent)]" : "border-border bg-secondary/20"}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary/60 font-mono text-sm tabular-nums transition group-hover:bg-[var(--glow)] group-hover:text-background">{k + 1}</span>
                  <span className="min-w-0"><span className="mono-caps block !text-[0.55rem]">{sl.k === "block" ? `Bloco ${sl.bi + 1}` : KIND_LABEL[sl.k]}{sl.k === "block" ? ` · ${sl.block.minutes} min` : ""}</span><span className="block truncate text-sm font-medium">{slideTitle(sl, script)}</span></span>
                </button></li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {overlay?.hub && <GroupHub key={`h${overlay.hub.k}`} hub={overlay.hub} viewerOpen={overlay.viewer !== null} onOpenChild={(g) => { keyN.current += 1; const k = keyN.current; setOverlay((o) => (o && o.hub ? { ...o, viewer: { groups: o.hub.children, start: Math.max(0, o.hub.children.indexOf(g)), k } } : o)); }} onClose={() => setOverlay(null)} />}
      {overlay?.viewer && <GroupViewer key={`v${overlay.viewer.k}`} groups={overlay.viewer.groups} start={overlay.viewer.start} block={overlay.block} onClose={() => setOverlay((o) => (o && o.hub ? { ...o, viewer: null } : null))} />}
      <QuickDock topics={topics} activeKey={activeKey} onOpen={openTopic} />
    </div>
    </TopicCtx.Provider>
    </EditContext.Provider>
  );
}
