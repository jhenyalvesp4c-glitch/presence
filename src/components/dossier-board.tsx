/* Cadastro de dossiês — versão premium (skill visual-intelligence).
 * Efeitos da biblioteca: LivingAtmosphere (001), PointerSurface (007), TiltSurface (012), borda viva (015),
 * FlipCard (017, o card vira ao clicar para editar), MagneticButton (019), segmentado deslizante (028),
 * status que respira (042) + HeroPanel/OrbitArt/LiveDot do Orion. */
import { useMemo, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { Check, Folder, FolderOpen, Pencil, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import "@/design-system/styles/index.css";
import { DsRoot } from "@/design-system/ds-root";
import { LivingAtmosphere } from "@/design-system/effects/living-atmosphere";
import { PointerSurface } from "@/design-system/effects/pointer-surface";
import { TiltSurface } from "@/design-system/effects/tilt-surface";
import { FlipCard } from "@/design-system/effects/flip-card";
import { MagneticButton } from "@/design-system/effects/magnetic-button";
import { useAnimatedCounter } from "@/design-system/effects/animated-counter";
import { LiveDot, OrbitArt } from "@/components/finance/fx";
import { DEFAULT_LABEL, LABEL_PRESETS, dossierColor, gender, type Dossier, type DossierState } from "@/lib/dossiers";

export type DossierEditorApi = {
  name: string; setName: (v: string) => void; desc: string; setDesc: (v: string) => void;
  err: string; setErr: (v: string) => void;
  edit: { id: string; name: string; desc: string } | null;
  setEdit: (v: { id: string; name: string; desc: string } | null) => void;
  add: () => void; save: () => void; del: (d: Dossier) => void;
};

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;

export function DossierBoard({ state, onChange, usage, ed }: {
  state: DossierState; onChange: (s: DossierState) => void; usage: (name: string) => number; ed: DossierEditorApi;
}) {
  const L = state.label;
  const { name, setName, desc, setDesc, err, setErr, edit, setEdit, add, save, del } = ed;
  const [q, setQ] = useState("");
  const names = useMemo(() => state.dossiers.map((d) => d.name), [state.dossiers]);
  const counts = useMemo(() => state.dossiers.map((d) => usage(d.name)), [state.dossiers, usage]);
  const total = state.dossiers.length;
  const inUse = counts.filter((n) => n > 0).length;
  const maxUse = Math.max(1, ...counts);
  const big = useAnimatedCounter(total, 1, 1.2);
  const shown = state.dossiers.filter((d) => !q.trim() || `${d.name} ${d.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
  const preset = LABEL_PRESETS.some((p) => p.plural === L.plural && p.singular === L.singular);
  const g = gender(L);

  return (
    <DsRoot className="db-root">
      {/* ---------- destaque de topo ---------- */}
      <section className="db-hero glass" data-testid="dossie-hero">
        <div className="db-atmo"><LivingAtmosphere hero /></div>
        <div className="db-hero-body">
          <div className="min-w-0">
            <p className="mono-caps db-eyebrow"><Sparkles size={11} /> Cadastro do projeto</p>
            <h2 className="db-big">
              <span className="text-gradient font-display">{big}</span>
              <span className="db-big-label font-display">{L.plural}</span>
              <span className="sr-only">({total})</span>
            </h2>
            <p className="db-sub">Cadastro de {L.plural.toLowerCase()} deste projeto. Eles aparecem ao criar uma demanda.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <LiveDot label={`${inUse} em uso`} />
              <LiveDot color="var(--amber)" label={`${total - inUse} sem demandas`} />
            </div>
          </div>
          <div className="db-orbit" aria-hidden="true"><OrbitArt size={150}><Folder className="text-cyan" size={26} /></OrbitArt></div>
        </div>
      </section>

      {/* ---------- nomenclatura + adicionar ---------- */}
      <div className="db-two">
        <PointerSurface className="db-panel glass" >
          <p className="mono-caps">Como chamar os dossiês neste projeto</p>
          <div className="ds-segmented db-seg" role="radiogroup" aria-label="Como chamar os dossiês">
            {LABEL_PRESETS.map((p) => {
              const on = L.plural === p.plural && L.singular === p.singular;
              return (
                <button key={p.plural} type="button" role="radio" aria-checked={on} className={on ? "ds-active" : ""} onClick={() => onChange({ ...state, label: p })}>
                  {on && <motion.span layoutId="db-seg-pill" className="db-seg-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{p.plural}</span>
                </button>
              );
            })}
          </div>
          <div className="db-two-inputs">
            <label className="db-label">Singular
              <input value={L.singular} onChange={(e) => onChange({ ...state, label: { ...L, singular: e.target.value } })} className="db-input" />
            </label>
            <label className="db-label">Plural
              <input value={L.plural} onChange={(e) => onChange({ ...state, label: { ...L, plural: e.target.value } })} className="db-input" />
            </label>
          </div>
          <p className="db-preview" aria-live="polite">
            <span className="ds-status-dot" data-s="ativo" /> Aparece como <b>{g.um.toLowerCase()} {L.singular || DEFAULT_LABEL.singular}</b> · <b>{L.plural || DEFAULT_LABEL.plural}</b>{!preset && <em> · personalizado</em>}
          </p>
        </PointerSurface>

        <div className="ds-edge-sample db-edge">
          <PointerSurface className="ds-edge-content db-panel-in">
            <form onSubmit={(e) => { e.preventDefault(); add(); }}>
              <p className="mono-caps">Adicionar {L.singular.toLowerCase()}</p>
              <div className="db-add">
                <input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder="Nome" data-testid="dossie-nome" className="db-input" maxLength={120} />
                <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descrição (opcional)" className="db-input" />
                <MagneticButton type="submit" disabled={!name.trim()} data-testid="dossie-add" className="db-add-btn"><Plus size={15} /> Adicionar</MagneticButton>
              </div>
              {err && <p className="db-err" role="alert">{err}</p>}
            </form>
          </PointerSurface>
        </div>
      </div>

      {/* ---------- lista de cards ---------- */}
      <div className="db-toolbar">
        <label className="db-search">
          <Search size={14} aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar ${L.singular.toLowerCase()}…`} aria-label={`Buscar ${L.singular.toLowerCase()}`} />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Limpar busca"><X size={13} /></button>}
        </label>
        <span className="mono-caps">{q ? `${shown.length} de ${total}` : `${total} cadastrados`} · clique num card para editar</span>
      </div>

      {total === 0 ? (
        <div className="db-empty glass">
          <OrbitArt size={150}><FolderOpen className="text-cyan" size={26} /></OrbitArt>
          <p className="font-display text-base">Nenhum cadastrado ainda</p>
          <p className="text-xs text-muted-foreground">Adicione {g.um.toLowerCase()} {L.singular.toLowerCase()} acima para começar.</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="db-empty glass text-sm text-muted-foreground">Nada encontrado para “{q}”.</p>
      ) : (
        <div className="db-grid">
          {shown.map((x, i) => {
            const n = usage(x.name);
            const editing = edit?.id === x.id;
            const color = dossierColor(names, x.name);
            return (
              <div key={x.id} className="db-cell" style={{ ...tint(color), animationDelay: `${Math.min(i, 14) * 45}ms` }} data-testid="dossie-card">
                <TiltSurface className="db-tilt" enabled={!editing}>
                  <FlipCard
                    flipped={editing}
                    className="db-face"
                    front={
                      <div className="db-front" role="button" tabIndex={0} aria-label={`Abrir ${x.name} para editar`}
                        onClick={() => setEdit({ id: x.id, name: x.name, desc: x.desc })}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setEdit({ id: x.id, name: x.name, desc: x.desc }); } }}>
                        <span className="db-sheen" aria-hidden="true" />
                        <div className="db-front-top">
                          <span className="icon-tile db-tile"><FolderOpen size={17} /></span>
                          <div className="min-w-0 flex-1">
                            <p className="db-name font-display">{x.name}</p>
                            <p className="db-desc">{x.desc || "Sem descrição"}</p>
                          </div>
                          <div className="db-acts">
                            <button type="button" aria-label={`Editar ${x.name}`} onClick={(e) => { e.stopPropagation(); setEdit({ id: x.id, name: x.name, desc: x.desc }); }}><Pencil size={14} /></button>
                            <button type="button" aria-label={`Excluir ${x.name}`} className="db-danger" onClick={(e) => { e.stopPropagation(); del(x); }}><Trash2 size={14} /></button>
                          </div>
                        </div>
                        <div className="db-meter" aria-hidden="true"><span style={{ width: `${n ? Math.max(8, (n / maxUse) * 100) : 0}%` }} /></div>
                        <p className="db-count mono-caps"><span className="ds-status-dot" data-s={n ? "ativo" : "pausado"} />{n} demanda{n === 1 ? "" : "s"}</p>
                      </div>
                    }
                    back={edit && editing ? (
                      <div className="db-back" onKeyDown={(e) => { if (e.key === "Escape") { setEdit(null); setErr(""); } if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); save(); } }}>
                        <p className="mono-caps">Editar {L.singular.toLowerCase()}</p>
                        <input autoFocus value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="db-input" aria-label="Nome" />
                        <input value={edit.desc} onChange={(e) => setEdit({ ...edit, desc: e.target.value })} placeholder="Descrição" className="db-input" aria-label="Descrição" />
                        {err && <p className="db-err" role="alert">{err}</p>}
                        <div className="db-back-actions">
                          <button type="button" className="db-ok" onClick={save} aria-label="Salvar"><Check size={14} /> Salvar</button>
                          <button type="button" className="db-cancel" onClick={() => { setEdit(null); setErr(""); }} aria-label="Cancelar"><X size={14} /></button>
                          <button type="button" className="db-del" onClick={() => del(x)} aria-label={`Excluir ${x.name}`}><Trash2 size={14} /></button>
                        </div>
                      </div>
                    ) : null}
                  />
                </TiltSurface>
              </div>
            );
          })}
        </div>
      )}
    </DsRoot>
  );
}
