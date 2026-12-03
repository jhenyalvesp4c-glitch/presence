/* Visual Effects Showcase: laboratório permanente com TODOS os efeitos extraídos do Premium UI Lab.
 * Busca, filtros por categoria e biblioteca, demonstração ao vivo com controles (intensidade, velocidade, matiz, ligar/desligar),
 * comparação entre variações, código-fonte real, dependências e navegação entre efeitos relacionados.
 * A conferência de cobertura (catálogo × demonstrações × inventário) aparece no topo e é testada em src/test/design-system.test.ts. */
import "../styles/index.css";
import "./showcase.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CheckCircle2, ChevronDown, Code2, Columns2, Pause, Play, RotateCcw, Search, ShieldAlert, Sparkles } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { DsButton } from "../components/ds-button";
import { DsRoot } from "../ds-root";
import { DsProvider } from "../hooks/ds-provider";
import { CATEGORY_LABEL, DEMOS, EFFECTS, type EffectCategory, type EffectMeta } from "../registry/effects-meta";
import { CodeViewer } from "./code-viewer";
import { DEMO_COMPONENTS, type ControlSpec, type ControlValues, type DemoDef } from "./demos";

/** Efeitos sem demonstração (deve ser sempre vazio). */
export const missingDemos = (): string[] => EFFECTS.filter((e) => !DEMO_COMPONENTS[e.id]).map((e) => e.id);

function useInView(ref: React.RefObject<HTMLElement | null>, margin = "300px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    let timer: number | undefined;
    const io = new IntersectionObserver((entries) => {
      const inside = entries[0]?.isIntersecting ?? false;
      window.clearTimeout(timer);
      if (inside) { setSeen(true); return; }
      // sai da tela: espera um pouco e NÃO desmonta se houver uma janela (dialog) aberta — abrir uma janela trava a rolagem e pode mover a página
      timer = window.setTimeout(() => { if (!document.querySelector('[role="dialog"]')) setSeen(false); }, 1200);
    }, { rootMargin: margin });
    io.observe(el);
    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, [ref, margin]);
  return seen;
}

const defaultsOf = (controls: ControlSpec[] = []): ControlValues => Object.fromEntries(controls.map((c) => [c.key, c.default]));

/** Moldura de uma demonstração: aplica intensidade/matiz (filter), velocidade (playbackRate das animações) e o interruptor de movimento. */
function Frame({ def, values, global, enabled, side, replay, label }: { def: DemoDef; values: ControlValues; global: { intensity: number; speed: number; hue: number }; enabled: boolean; side: "A" | "B"; replay: number; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  useEffect(() => {
    const el = ref.current;
    if (!el || global.speed === 1) { el?.getAnimations({ subtree: true }).forEach((a) => { a.playbackRate = 1; }); return; }
    const apply = () => el.getAnimations({ subtree: true }).forEach((a) => { a.playbackRate = global.speed; });
    apply();
    const timer = window.setInterval(apply, 700);
    return () => window.clearInterval(timer);
  }, [global.speed, visible]);
  const filter = global.intensity !== 100 || global.hue !== 0 ? `brightness(${global.intensity / 100}) saturate(${global.intensity / 100}) hue-rotate(${global.hue}deg)` : undefined;
  const Demo = def.Component;
  return (
    <div className="min-w-0 flex-1">
      {label && <p className="ds-eyebrow mb-1.5 px-1">{label}</p>}
      <div ref={ref} style={{ minHeight: def.height ?? 220, ...(filter ? { filter } : {}) }} data-testid="demo-palco">
        {visible ? (
          <DsProvider enabled={enabled}>
            <div className="ds-root" data-ds-motion={enabled ? "on" : "off"} style={{ background: "transparent" }}>
              <Demo values={values} side={side} replay={replay} />
            </div>
          </DsProvider>
        ) : (
          <div className="ds-demo-stage" style={{ minHeight: def.height ?? 220 }}><span className="ds-font-mono ds-text-muted text-xs">carrega ao rolar até aqui…</span></div>
        )}
      </div>
    </div>
  );
}

function ControlInput({ spec, value, onChange }: { spec: ControlSpec; value: number | boolean | string; onChange: (v: number | boolean | string) => void }) {
  if (spec.type === "range")
    return <label>{spec.label}<input aria-label={spec.label} type="range" min={spec.min} max={spec.max} step={spec.step ?? 1} value={Number(value)} onChange={(e) => onChange(Number(e.target.value))} /><span className="ds-font-mono w-8">{String(value)}</span></label>;
  if (spec.type === "toggle")
    return <label>{spec.label}<Switch aria-label={spec.label} checked={Boolean(value)} onCheckedChange={onChange} /></label>;
  return <label>{spec.label}<select aria-label={spec.label} value={String(value)} onChange={(e) => onChange(e.target.value)}>{spec.options.map((o) => <option key={o}>{o}</option>)}</select></label>;
}

function EffectCard({ effect, def, focus, onFocusRelated, globalMotion }: { effect: EffectMeta; def: DemoDef; focus: boolean; onFocusRelated: (id: string) => void; globalMotion: boolean }) {
  const [values, setValues] = useState<ControlValues>(() => defaultsOf(def.controls));
  const [intensity, setIntensity] = useState(100), [speed, setSpeed] = useState(1), [hue, setHue] = useState(0);
  const [on, setOn] = useState(true), [compare, setCompare] = useState(false), [details, setDetails] = useState(false), [code, setCode] = useState(false), [replay, setReplay] = useState(1);
  const g = def.global ?? {};
  const set = (k: string, v: number | boolean | string) => setValues((cur) => ({ ...cur, [k]: v }));
  const global = { intensity, speed, hue };
  const enabled = on && globalMotion;
  const combinedWith = def.combined ? EFFECTS.find((e) => e.id === def.combined) : undefined;
  return (
    <article id={effect.id} className={`sc-card ${focus ? "sc-focus" : ""}`} data-testid="efeito-card" data-effect-id={effect.id} data-category={effect.category}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2"><span className="ds-card-tag">{effect.id}</span><span className="ds-new-pill">{CATEGORY_LABEL[effect.category]}</span>
            {combinedWith && <span className="sc-chip" title={`Demonstração compartilhada com ${combinedWith.id}`}>parte de {combinedWith.id}</span>}</div>
          <h3 className="text-sm font-semibold">{effect.name}</h3>
          <p className="ds-text-muted mt-1 max-w-3xl text-xs leading-relaxed">{effect.description}</p>
          {def.hint && <p className="mt-1 text-[10px] ds-text-turquoise">{def.hint}</p>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <DsButton variant="ghost" size="sm" onClick={() => setOn((v) => !v)} aria-pressed={on} title="Liga/desliga o movimento deste efeito">{on ? <Pause /> : <Play />}{on ? "Desligar" : "Ativar"}</DsButton>
          <DsButton variant="ghost" size="sm" onClick={() => setReplay((n) => n + 1)} title="Repetir a animação"><RotateCcw />Repetir</DsButton>
          <DsButton variant="ghost" size="sm" onClick={() => setCompare((v) => !v)} aria-pressed={compare} title="Comparar duas variações lado a lado"><Columns2 />Comparar</DsButton>
          <DsButton variant="glass" size="sm" onClick={() => setCode((v) => !v)} aria-pressed={code}><Code2 />Código</DsButton>
        </div>
      </header>
      <div className="mt-3 flex flex-col gap-3 px-4 md:flex-row">
        <Frame def={def} values={values} global={global} enabled={enabled} side="A" replay={replay} {...(compare ? { label: "A · atual" } : {})} />
        {compare && <Frame def={def} values={{ ...values, ...(def.variantB ?? {}) }} global={global} enabled={def.variantB ? enabled : false} side="B" replay={replay} label={def.variantB ? "B · variação" : "B · sem movimento"} />}
      </div>
      <div className="sc-controls mt-3" data-testid="controles">
        {(def.controls ?? []).map((c) => <ControlInput key={c.key} spec={c} value={values[c.key] ?? c.default} onChange={(v) => set(c.key, v)} />)}
        {g.intensity !== false && <label>Intensidade<input aria-label="Intensidade" type="range" min={40} max={160} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} /><span className="ds-font-mono w-9">{intensity}%</span></label>}
        {g.speed !== false && <label>Velocidade<input aria-label="Velocidade" type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><span className="ds-font-mono w-9">{speed}×</span></label>}
        {g.hue !== false && <label>Matiz<input aria-label="Matiz" type="range" min={0} max={360} step={5} value={hue} onChange={(e) => setHue(Number(e.target.value))} /><span className="ds-font-mono w-9">{hue}°</span></label>}
        <button type="button" className="sc-chip" onClick={() => { setIntensity(100); setSpeed(1); setHue(0); setValues(defaultsOf(def.controls)); }}>redefinir</button>
        <span className="ml-auto text-[9px]">Intensidade = brilho/saturação · Velocidade = animações CSS · Matiz = hue-rotate</span>
      </div>
      <div className="border-t px-4 py-2.5">
        <button type="button" className="flex items-center gap-2 text-[11px] ds-text-muted hover:text-[var(--ds-foreground)]" onClick={() => setDetails((v) => !v)} aria-expanded={details}><ChevronDown size={13} className={details ? "rotate-180 transition" : "transition"} />Como funciona, parâmetros, dependências e arquivos</button>
        {details && (
          <div className="mt-3 grid gap-4 text-xs md:grid-cols-2" data-testid="detalhes">
            <div className="space-y-3">
              <div><p className="ds-eyebrow mb-1">COMPORTAMENTO</p><p className="ds-text-muted leading-relaxed">{effect.behavior}</p></div>
              <div><p className="ds-eyebrow mb-1">TECNOLOGIA</p><div className="flex flex-wrap gap-1.5">{effect.tech.map((t) => <span key={t} className="sc-chip">{t}</span>)}</div></div>
              <div><p className="ds-eyebrow mb-1">BIBLIOTECAS</p><div className="flex flex-wrap gap-1.5">{effect.libraries.length ? effect.libraries.map((t) => <span key={t} className="sc-chip">{t}</span>) : <span className="ds-text-muted">nenhuma (só CSS/React)</span>}</div></div>
              <div><p className="ds-eyebrow mb-1">PERFORMANCE</p><p className="ds-text-muted">{effect.performance}</p></div>
              <div><p className="ds-eyebrow mb-1">LIMITAÇÕES</p><p className="ds-text-muted">{effect.limitations}</p></div>
            </div>
            <div className="space-y-3">
              <div><p className="ds-eyebrow mb-1">PARÂMETROS</p>{effect.params.length ? <table className="sc-table"><thead><tr><th>NOME</th><th>TIPO</th><th>PADRÃO</th><th>O QUE FAZ</th></tr></thead><tbody>{effect.params.map((p) => <tr key={p.name}><td className="ds-font-mono">{p.name}</td><td className="ds-font-mono">{p.type}</td><td className="ds-font-mono">{p.default}</td><td>{p.description}</td></tr>)}</tbody></table> : <p className="ds-text-muted">Sem parâmetros: já vem pronto no CSS/componente.</p>}</div>
              <div><p className="ds-eyebrow mb-1">ARQUIVOS EXTRAÍDOS</p><ul className="ds-font-mono text-[10px] ds-text-turquoise">{effect.files.map((f) => <li key={f}>src/design-system/{f}</li>)}</ul></div>
              <div><p className="ds-eyebrow mb-1">ORIGEM (PREMIUM UI LAB)</p><ul className="ds-font-mono text-[10px] ds-text-muted">{effect.origin.map((f) => <li key={f}>{f}</li>)}</ul></div>
              <div><p className="ds-eyebrow mb-1">COMO USAR</p><pre className="ds-code-block" style={{ padding: 12, lineHeight: 1.6 }}>{effect.usage}</pre></div>
              <div><p className="ds-eyebrow mb-1">EFEITOS RELACIONADOS</p><div className="flex flex-wrap gap-1.5">{effect.related.map((id) => <button key={id} className="sc-chip" onClick={() => onFocusRelated(id)} title={EFFECTS.find((e) => e.id === id)?.name}>{id} · {EFFECTS.find((e) => e.id === id)?.name.slice(0, 26)}</button>)}</div></div>
              <div><p className="ds-eyebrow mb-1">DEMONSTRAÇÕES ORIGINAIS</p><div className="flex flex-wrap gap-1.5">{effect.demos.map((d) => <span key={d} className="sc-chip" title={DEMOS.find((x) => x.id === d)?.name}>{d}</span>)}</div></div>
            </div>
          </div>
        )}
        {code && <div className="mt-3"><CodeViewer files={effect.files} /></div>}
      </div>
    </article>
  );
}

function ShowcaseBody() {
  const [query, setQuery] = useState(""), [category, setCategory] = useState<EffectCategory | "todas">("todas"), [lib, setLib] = useState("todas"), [focusId, setFocusId] = useState<string | null>(null);
  const [globalMotion, setGlobalMotion] = useState(true), [inv, setInv] = useState(false);
  const missing = missingDemos();
  const categories = useMemo(() => [...new Set(EFFECTS.map((e) => e.category))] as EffectCategory[], []);
  const libs = useMemo(() => ["todas", ...new Set(EFFECTS.flatMap((e) => e.libraries))], []);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EFFECTS.filter((e) => (category === "todas" || e.category === category) && (lib === "todas" || e.libraries.includes(lib)) && (!q || `${e.id} ${e.name} ${CATEGORY_LABEL[e.category]} ${e.description} ${e.tech.join(" ")} ${e.libraries.join(" ")}`.toLowerCase().includes(q)));
  }, [query, category, lib]);
  const goto = (id: string) => {
    setQuery(""); setCategory("todas"); setLib("todas"); setFocusId(id);
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  };
  return (
    <div className="relative mx-auto max-w-[1500px] px-4 pb-40 pt-6 md:py-10" data-testid="efeitos-showcase">
      <header className="mb-6">
        <p className="ds-eyebrow ds-text-primary mb-2">PREMIUM UI LAB / BIBLIOTECA PERMANENTE</p>
        <h1 className="ds-font-display text-3xl font-semibold md:text-5xl">Visual Effects <SpectrumTextInline>Showcase</SpectrumTextInline></h1>
        <p className="ds-text-muted mt-2 max-w-2xl text-sm">Todos os efeitos extraídos do Premium UI Lab, funcionando ao vivo: experimente, compare variações, ajuste intensidade, velocidade e matiz, e copie o código real. O manual completo está em <code className="ds-text-turquoise">VISUAL_EFFECTS_LIBRARY.md</code>.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs" data-testid="cobertura">
          <span className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 ${missing.length ? "text-[var(--ds-amber)]" : "text-[var(--ds-emerald)]"}`}>{missing.length ? <ShieldAlert size={14} /> : <CheckCircle2 size={14} />}
            {missing.length ? `${missing.length} efeito(s) sem demonstração: ${missing.join(", ")}` : `Cobertura: ${EFFECTS.length} efeitos catalogados = ${EFFECTS.length} representados · ${DEMOS.length} demonstrações originais`}</span>
          <label className="inline-flex items-center gap-2 ds-text-muted">Movimento global<Switch aria-label="Movimento global" checked={globalMotion} onCheckedChange={setGlobalMotion} /></label>
          <button className="sc-chip" onClick={() => setInv((v) => !v)} aria-expanded={inv}><BookOpen size={11} className="mr-1 inline" />inventário das {DEMOS.length} demonstrações</button>
        </div>
        {inv && (
          <div className="sc-card mt-3 max-h-[360px] overflow-auto p-3" data-testid="inventario-demos">
            <table className="sc-table"><thead><tr><th>ID</th><th>DEMONSTRAÇÃO ORIGINAL</th><th>COLEÇÃO</th><th>EFEITOS</th></tr></thead><tbody>
              {DEMOS.map((d) => <tr key={d.id}><td className="ds-font-mono">{d.id}</td><td>{d.name}</td><td className="ds-text-muted">{d.collection}</td><td><div className="flex flex-wrap gap-1">{d.effects.map((id) => <button key={id} className="sc-chip" onClick={() => goto(id)}>{id.replace("EFFECT-", "E")}</button>)}</div></td></tr>)}
            </tbody></table>
          </div>
        )}
      </header>

      <div className="sticky top-0 z-20 -mx-4 mb-5 border-b px-4 py-3 backdrop-blur-md md:-mx-0 md:rounded-lg md:border" style={{ background: "color-mix(in oklch, var(--ds-background) 82%, transparent)" }}>
        <div className="relative"><Search size={15} className="ds-text-muted absolute left-3.5 top-3" /><input className="sc-search" aria-label="Buscar efeito" placeholder="Buscar por nome, categoria, ID, tecnologia ou biblioteca…" value={query} onChange={(e) => setQuery(e.target.value)} data-testid="busca-efeito" /></div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por categoria">
          <button className="sc-chip" aria-pressed={category === "todas"} onClick={() => setCategory("todas")}>Todas · {EFFECTS.length}</button>
          {categories.map((c) => <button key={c} className="sc-chip" aria-pressed={category === c} onClick={() => setCategory(c)} data-testid={`filtro-${c}`}>{CATEGORY_LABEL[c]} · {EFFECTS.filter((e) => e.category === c).length}</button>)}
          <label className="ml-auto inline-flex items-center gap-2 text-[10px] ds-text-muted">Biblioteca<select className="sc-chip" aria-label="Filtrar por biblioteca" value={lib} onChange={(e) => setLib(e.target.value)}>{libs.map((l) => <option key={l}>{l}</option>)}</select></label>
        </div>
        <p className="mt-2 text-[10px] ds-text-muted" aria-live="polite" data-testid="contagem">{shown.length} de {EFFECTS.length} efeitos</p>
      </div>

      <div className="grid gap-5" data-testid="lista-efeitos">
        {shown.map((e) => {
          const def = DEMO_COMPONENTS[e.id];
          return def ? <EffectCard key={e.id} effect={e} def={def} focus={focusId === e.id} onFocusRelated={goto} globalMotion={globalMotion} /> : null;
        })}
        {!shown.length && <div className="ds-demo-stage"><p className="ds-text-muted text-sm">Nenhum efeito encontrado. Limpe a busca ou os filtros.</p></div>}
      </div>
    </div>
  );
}

const SpectrumTextInline = ({ children }: { children: React.ReactNode }) => <span className="ds-spectrum-text">{children}</span>;

export function ShowcasePage() {
  return (
    <DsRoot className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-0" aria-hidden="true" style={{ background: "radial-gradient(ellipse at 15% 0%, color-mix(in oklch, var(--ds-violet) 22%, transparent), transparent 55%), radial-gradient(ellipse at 90% 30%, color-mix(in oklch, var(--ds-turquoise) 14%, transparent), transparent 60%)" }} />
      <ShowcaseBody />
    </DsRoot>
  );
}
