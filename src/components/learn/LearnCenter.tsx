/* Centro de Aprendizado (Documentação → Aprender). Skill visual-intelligence.
 * Efeitos: LivingAtmosphere (001), PointerSurface (007), TiltSurface (012), borda viva (015), MagneticButton (019),
 * segmentado deslizante (028), entrada em sequência (035), status que respira (042), contador animado + Ring/OrbitArt/LiveDot do Orion. */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { AlertTriangle, BookOpenCheck, Camera, CheckCircle2, Film, ChevronRight, Circle, ImagePlus, Lightbulb, ListChecks, Layers, Mic, Monitor, NotebookPen, Pencil, Plus, ScrollText, Search, Sparkles, Trash2, Wand2, X } from "lucide-react";
import "@/design-system/styles/index.css";
import { DsRoot } from "@/design-system/ds-root";
import { LivingAtmosphere } from "@/design-system/effects/living-atmosphere";
import { PointerSurface } from "@/design-system/effects/pointer-surface";
import { TiltSurface } from "@/design-system/effects/tilt-surface";
import { MagneticButton } from "@/design-system/effects/magnetic-button";
import { StaggeredEntrance, StaggerItem } from "@/design-system/effects/staggered-entrance";
import { useAnimatedCounter } from "@/design-system/effects/animated-counter";
import { LiveDot, OrbitArt } from "@/components/finance/fx";
import { Ring } from "@/components/finance/charts";
import { OrionPanel } from "@/components/orion/OrionPanel";
import { readFiles, type LocalFile } from "@/components/inbox/files";
import { signedUrls } from "@/lib/data/brain";
import { useLessons, uploadPrints } from "@/lib/data/learn";
import { generateLesson } from "@/lib/learn.functions";
import { transcribeAudio } from "@/lib/audio.functions";
import { cleanTranscript } from "@/lib/learn-capture";
import { allModules, customModuleId, moduleOf, progress, type Lesson } from "@/lib/learn";
import { ScreenRecorder, type Captured } from "./ScreenRecorder";
import { VideoImporter } from "./VideoImporter";
import { CheatSheet, Flashcards } from "./StudyViews";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as React.CSSProperties;
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const newId = () => `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const toBlob = (f: LocalFile) => new Blob([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], { type: f.mime });
type Tab = "resumo" | "passos" | "prints" | "notas";
const TABS: [Tab, string][] = [["resumo", "Resumo por IA"], ["passos", "Como funciona"], ["prints", "Prints e evidências"], ["notas", "Anotações"]];

export function LearnCenter({ projectId, projectName }: { projectId: string; projectName?: string | undefined }) {
  const { lessons, err, upsert, remove } = useLessons(projectId);
  const list = lessons ?? [];
  const [mod, setMod] = useState<string>("todos");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | null>(null);
  const [building, setBuilding] = useState<{ audio?: boolean; rec?: boolean; video?: boolean; pre?: Captured; edit?: Lesson } | null>(null);
  const [study, setStudy] = useState<"cola" | "cards" | null>(null);
  const [seed, setSeed] = useState<{ q: string; n: number } | undefined>();
  const [tab, setTab] = useState<Tab>("resumo");
  const [ask, setAsk] = useState(false);
  const p = progress(list);
  const pct = useAnimatedCounter(p.pct, 1, 1.2);
  const shown = list.filter((l) => (mod === "todos" || l.module === mod) && (!q.trim() || `${l.title} ${l.summary} ${l.topics.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase())));
  const sel = list.find((l) => l.id === selId) ?? shown[0] ?? null;
  const mods = useMemo(() => allModules(list), [list]);
  const counts = useMemo(() => Object.fromEntries(mods.map((m) => [m.id, list.filter((l) => l.module === m.id).length])), [list, mods]);

  const kpis = [
    { icon: BookOpenCheck, label: "Aulas concluídas", v: `${p.done}/${p.total}`, c: "cyan" },
    { icon: ListChecks, label: "Ações importantes", v: `${p.actDone}/${p.actions}`, c: "emerald" },
    { icon: Camera, label: "Prints guardados", v: `${p.prints}`, c: "violet" },
    { icon: Sparkles, label: "Módulos com aula", v: `${mods.filter((m) => counts[m.id]).length}/${mods.length}`, c: "amber" },
  ];

  return (
    <DsRoot className="lc-root">
      <section className="lc-hero glass" data-testid="aprender-hero">
        <div className="lc-atmo"><LivingAtmosphere hero /></div>
        <div className="lc-hero-body">
          <div className="min-w-0">
            <p className="mono-caps lc-eyebrow"><Sparkles size={11} /> Centro de Aprendizado{projectName ? ` · ${projectName}` : ""}</p>
            <h2 className="lc-title font-display"><span className="text-gradient">Aprenda. Registre. Domine.</span></h2>
            <p className="lc-sub">Prints e anotações viram aulas organizadas por módulo, ficam no Segundo Cérebro e você consulta quando precisar.</p>
            <div className="mt-3 flex flex-wrap gap-2"><LiveDot label={`${p.total} aula${p.total === 1 ? "" : "s"}`} /><LiveDot color="var(--amber)" label={`${p.total - p.done} para revisar`} /></div>
          </div>
          <div className="lc-ring"><Ring pct={p.pct} size={112} thickness={9}><span className="font-display text-xl tabular-nums">{pct}%</span></Ring><span className="mono-caps">Progresso</span></div>
        </div>
        <StaggeredEntrance className="lc-kpis">
          {kpis.map((k) => (
            <StaggerItem key={k.label}>
              <TiltSurface className="lc-kpi-t"><PointerSurface className="lc-kpi glass" ><span className="icon-tile" style={tint(k.c)}><k.icon size={16} /></span><div><p className="lc-kpi-v font-display">{k.v}</p><p className="mono-caps">{k.label}</p></div></PointerSurface></TiltSurface>
            </StaggerItem>
          ))}
        </StaggeredEntrance>
      </section>

      {err && <p className="lc-err" role="alert">Não consegui carregar as aulas: {err}</p>}

      <div className="lc-grid">
        {/* trilha */}
        <aside className="lc-col glass" data-testid="aprender-trilha">
          <div className="flex items-center justify-between"><p className="mono-caps">Trilha de aprendizado</p>
            <MagneticButton className="lc-new" onClick={() => { setStudy(null); setBuilding({}); }} data-testid="aprender-nova"><Plus size={14} /> Nova aula</MagneticButton></div>
          <label className="lc-search"><Search size={13} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar aula…" aria-label="Buscar aula" /></label>
          <div className="lc-mods">
            {[{ id: "todos", name: "Todos os módulos", color: "cyan" as const }, ...mods].map((m) => {
              const n = m.id === "todos" ? list.length : counts[m.id] ?? 0, on = mod === m.id;
              return (
                <button key={m.id} type="button" onClick={() => setMod(m.id)} className={`lc-mod ${on ? "is-on" : ""} ${n ? "" : "is-empty"}`} style={tint(m.color)}>
                  {on && <motion.span layoutId="lc-mod-pill" className="lc-mod-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="ds-status-dot" data-s={n ? "ativo" : "pausado"} /><span className="relative min-w-0 flex-1 truncate text-left">{m.name}</span><span className="relative mono-caps">{n}</span>
                </button>
              );
            })}
          </div>
          <div className="lc-lessons">
            {shown.map((l) => (
              <button key={l.id} type="button" onClick={() => { setSelId(l.id); setBuilding(null); setStudy(null); }} className={`lc-lesson ${sel?.id === l.id && !building && !study ? "is-on" : ""}`} style={tint(moduleOf(l.module).color)}>
                {l.done ? <CheckCircle2 size={15} className="text-emerald" /> : <Circle size={15} className="opacity-50" />}
                <span className="min-w-0 flex-1 text-left"><span className="lc-lesson-t">{l.title}</span><span className="mono-caps block">{moduleOf(l.module).name}</span></span><ChevronRight size={13} className="opacity-40" />
              </button>
            ))}
            {lessons && !shown.length && <p className="text-xs text-muted-foreground">{list.length ? "Nenhuma aula neste filtro." : "Nenhuma aula ainda. Clique em Nova aula e envie seus prints."}</p>}
          </div>
        </aside>

        {/* aula / construtor */}
        <main className="lc-main glass">
          {building?.video ? (
            <VideoImporter projectId={projectId} modules={mods} position={list.length} onCancel={() => setBuilding(null)} onSave={async (l) => { await upsert(l); setSelId(l.id); setTab("resumo"); }} />
          ) : building?.rec ? (
            <ScreenRecorder onCancel={() => setBuilding(null)} onDone={(c) => setBuilding({ pre: c })} />
          ) : building ? (
            <LessonBuilder key={`${building.audio}${building.pre ? "p" : ""}${building.edit?.id ?? ""}`} projectId={projectId} startAudio={!!building.audio} pre={building.pre} edit={building.edit} modules={mods} onCancel={() => setBuilding(null)}
              onSaved={async (l) => { await upsert(l); setSelId(l.id); setBuilding(null); setTab("resumo"); toast.success(building.edit ? "Aula atualizada" : "Aula salva no Orion e no Segundo Cérebro"); }} position={list.length} />
          ) : study === "cola" ? <CheatSheet lessons={list} /> : study === "cards" ? <Flashcards lessons={list} /> : sel ? (
            <LessonView key={sel.id} lesson={sel} tab={tab} setTab={setTab} onChange={(l) => void upsert(l).catch((e: Error) => toast.error(e.message))}
              onEdit={() => setBuilding({ edit: sel })} onDelete={() => { if (window.confirm(`Apagar a aula "${sel.title}" e seus prints?`)) void remove(sel).then(() => setSelId(null)).catch((e: Error) => toast.error(e.message)); }} />
          ) : (
            <div className="lc-empty"><OrbitArt size={150}><BookOpenCheck className="text-cyan" size={26} /></OrbitArt>
              <p className="font-display text-base">{lessons ? "Sua primeira aula começa com um print" : "Carregando…"}</p>
              <p className="text-xs text-muted-foreground">Tire prints das telas do CRM, anote o que importa e deixe o Orion montar o passo a passo.</p></div>
          )}
        </main>

        {/* assistente */}
        <aside className="lc-col lc-orion">
          <div className="ds-edge-sample"><PointerSurface className="ds-edge-content lc-orion-in">
            <p className="mono-caps"><Sparkles size={11} className="inline" /> Orion — Assistente de aprendizado</p>
            <div className="lc-acts">
              <button type="button" className="lc-act" style={tint("magenta")} onClick={() => { setStudy(null); setBuilding({ rec: true }); }} data-testid="aprender-gravar"><Monitor size={17} /><span><b>Gravar tela e aprender</b><i>Aba do vídeo → transcrição + prints</i></span></button>
              <button type="button" className="lc-act" style={tint("pink")} onClick={() => { setStudy(null); setBuilding({ video: true }); }} data-testid="aprender-video-btn"><Film size={17} /><span><b>Enviar vídeo</b><i>O Orion assiste, aprende e cria as aulas</i></span></button>
              <button type="button" className="lc-act" style={tint("emerald")} onClick={() => { setStudy(null); setBuilding({ audio: true }); }}><Mic size={17} /><span><b>Enviar áudio</b><i>Transcreve e vira aula</i></span></button>
              <button type="button" className="lc-act" style={tint("cyan")} onClick={() => { setStudy(null); setBuilding({}); }}><ImagePlus size={17} /><span><b>Enviar prints</b><i>Prints + anotação → aula</i></span></button>
              <button type="button" className="lc-act" style={tint("amber")} onClick={() => { setBuilding(null); setStudy("cola"); }} data-testid="aprender-cola-btn"><ScrollText size={17} /><span><b>Cola rápida</b><i>Ações, cuidados e termos por módulo</i></span></button>
              <button type="button" className="lc-act" style={tint("violet")} onClick={() => { setBuilding(null); setStudy("cards"); }} data-testid="aprender-cards-btn"><Layers size={17} /><span><b>Flashcards</b><i>Cartas para fixar o que aprendeu</i></span></button>
            </div>
          </PointerSurface></div>
          <div className="lc-brain glass">
            <p className="mono-caps">Conhecimento no Segundo Cérebro</p>
            <p className="text-xs text-muted-foreground">As aulas salvas ficam pesquisáveis. Pergunte, por exemplo:</p>
            <ul className="lc-asks">{["Como criar uma automação de boas-vindas?", "Quais cuidados ao transferir um atendimento?", "Onde configuro o horário de atendimento?"].map((q) => <li key={q}><button type="button" className="w-full text-left" onClick={() => { setAsk(true); setSeed((o) => ({ q, n: (o?.n ?? 0) + 1 })); }}>{q}</button></li>)}</ul>
            <MagneticButton className="lc-new w-full justify-center" onClick={() => setAsk((v) => !v)}><Lightbulb size={14} /> {ask ? "Fechar" : "Perguntar ao Orion"}</MagneticButton>
            {ask && <div className="mt-3"><OrionPanel seed={seed} /></div>}
          </div>
        </aside>
      </div>
    </DsRoot>
  );
}

/* ───────── aula ───────── */
function LessonView({ lesson: l, tab, setTab, onChange, onEdit, onDelete }: { onEdit: () => void; lesson: Lesson; tab: Tab; setTab: (t: Tab) => void; onChange: (l: Lesson) => void; onDelete: () => void }) {
  const [urls, setUrls] = useState<Record<string, { view: string }>>({});
  const [img, setImg] = useState(0);
  const m = moduleOf(l.module);
  useEffect(() => { if (l.images.length) signedUrls(l.images.map((a) => a.path)).then(setUrls).catch(() => undefined); }, [l.images]);
  const cur = l.images[img];
  const stage = cur && urls[cur.path]?.view;
  return (
    <div className="lc-view" style={tint(m.color)}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1"><p className="mono-caps lc-mod-tag">{m.name}</p><h3 className="lc-lt font-display">{l.title}</h3>{l.sourceUrl && <p className="text-[0.7rem] text-muted-foreground">Origem: {l.sourceUrl}</p>}</div>
        <button type="button" onClick={() => onChange({ ...l, done: !l.done })} className={`lc-done ${l.done ? "is-on" : ""}`} aria-pressed={l.done}><CheckCircle2 size={15} /> {l.done ? "Concluída" : "Marcar como concluída"}</button>
        <button type="button" onClick={onEdit} className="lc-icon-btn" aria-label="Editar aula"><Pencil size={14} /></button>
        <button type="button" onClick={onDelete} className="lc-icon-btn" aria-label="Apagar aula"><Trash2 size={14} /></button>
      </div>
      {cur && (
        <div className="lc-stage">
          {stage ? <img src={stage} alt={cur.caption || cur.name} /> : <div className="lc-stage-ph" />}
          {cur.caption && <p className="lc-cap">{cur.caption}</p>}
          {l.images.length > 1 && <div className="lc-thumbs">{l.images.map((a, i) => <button key={a.path} type="button" onClick={() => setImg(i)} className={i === img ? "is-on" : ""} aria-label={`Print ${i + 1}`}>{urls[a.path] && <img src={urls[a.path]!.view} alt="" />}</button>)}</div>}
        </div>
      )}
      <div className="ds-segmented lc-seg" role="tablist">
        {TABS.map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "ds-active" : ""} onClick={() => setTab(k)}>
            {tab === k && <motion.span layoutId="lc-tab-pill" className="lc-tab-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}<span className="relative">{t}</span>
          </button>
        ))}
      </div>
      {tab === "resumo" && (
        <div className="lc-body">
          <p className="lc-sum">{l.summary || "Sem resumo."}</p>
          {!!l.topics.length && <div className="flex flex-wrap gap-1.5">{l.topics.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
          {!!l.cautions.length && <div className="lc-box is-warn"><p className="mono-caps"><AlertTriangle size={12} className="inline" /> Cuidados</p><ul>{l.cautions.map((c) => <li key={c}>{c}</li>)}</ul></div>}
          {!!l.glossary.length && <div className="lc-box"><p className="mono-caps">Glossário</p><dl>{l.glossary.map((g) => <div key={g.term}><dt>{g.term}</dt><dd>{g.meaning}</dd></div>)}</dl></div>}
        </div>
      )}
      {tab === "passos" && (
        <div className="lc-body">
          {l.concepts.map((c, i) => <section key={i} className="lc-box"><p className="font-display text-sm" style={{ color: "var(--glow)" }}>{c.title}</p><p className="text-sm leading-relaxed">{c.text}</p></section>)}
          {!!l.steps.length && <p className="mono-caps">Passo a passo</p>}
          <ol className="lc-steps">{l.steps.map((s, i) => (
            <li key={i}><span className="lc-n">{i + 1}</span><div><p className="font-display text-sm">{s.title}</p><p className="text-xs text-muted-foreground">{s.text}</p>
              {s.image && l.images[s.image - 1] && <button type="button" className="lc-link" onClick={() => { setImg(s.image! - 1); setTab("prints"); }}>Ver print {s.image}</button>}</div></li>
          ))}</ol>
          {!l.concepts.length && !l.steps.length && <p className="text-xs text-muted-foreground">Nada registrado aqui. Use o lápis para acrescentar.</p>}
        </div>
      )}
      {tab === "prints" && (
        <div className="lc-gallery">{l.images.length ? l.images.map((a, i) => <figure key={a.path}>{urls[a.path] && <img src={urls[a.path]!.view} alt={a.caption || a.name} onClick={() => setImg(i)} />}<figcaption>{a.caption || a.name}</figcaption></figure>) : <p className="text-xs text-muted-foreground">Sem prints.</p>}</div>
      )}
      {tab === "notas" && <textarea className="lc-notes" defaultValue={l.notes} placeholder="Suas anotações…" onBlur={(e) => { if (e.target.value !== l.notes) onChange({ ...l, notes: e.target.value }); }} aria-label="Anotações" />}
      <div className="lc-box">
        <p className="mono-caps"><ListChecks size={12} className="inline" /> Ações importantes</p>
        {l.actions.length ? <ul className="lc-checks">{l.actions.map((a, i) => (
          <li key={i}><button type="button" onClick={() => onChange({ ...l, actions: l.actions.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) })} className={a.done ? "is-on" : ""} aria-pressed={a.done}>
            {a.done ? <CheckCircle2 size={15} /> : <Circle size={15} />}<span>{a.text}</span></button></li>
        ))}</ul> : <p className="text-xs text-muted-foreground">Nenhuma ação registrada.</p>}
      </div>
    </div>
  );
}

/* ───────── construtor: prints/áudio/gravação + anotação → rascunho da IA → revisão → salvar (ou editar uma aula) ───────── */
type Form = { modulo: string; titulo: string; resumo: string; topicos: string; conceitosT: string; passosT: string; acoes: string; cuidados: string; glossT: string; legT: string };
const stepLine = (s: Lesson["steps"][number]) => `${s.title} | ${s.text}${s.image ? ` | img ${s.image}` : ""}`;
const formOf = (l: Lesson): Form => ({ modulo: l.module, titulo: l.title, resumo: l.summary, topicos: l.topics.join("\n"), conceitosT: l.concepts.map((c) => `${c.title} | ${c.text}`).join("\n"), passosT: l.steps.map(stepLine).join("\n"), acoes: l.actions.map((a) => a.text).join("\n"), cuidados: l.cautions.join("\n"), glossT: l.glossary.map((g) => `${g.term} | ${g.meaning}`).join("\n"), legT: l.images.map((a) => a.caption).join("\n") });

function LessonBuilder({ modules, projectId, startAudio, pre, edit, onCancel, onSaved, position }: { modules: ReturnType<typeof allModules>; projectId: string; startAudio: boolean; pre: Captured | undefined; edit: Lesson | undefined; onCancel: () => void; onSaved: (l: Lesson) => Promise<void>; position: number }) {
  const [files, setFiles] = useState<LocalFile[]>(pre?.frames ?? []);
  const [notes, setNotes] = useState(pre?.notes ?? edit?.notes ?? "");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState("");
  const [draft, setDraft] = useState<Form | null>(edit ? formOf(edit) : null);
  const prints = useRef<HTMLInputElement>(null), aud = useRef<HTMLInputElement>(null);
  const auto = useRef(false);
  useEffect(() => { if (startAudio) aud.current?.click(); }, [startAudio]);
  useEffect(() => { if (pre && !auto.current && (pre.frames.length || pre.notes.trim().length >= 10)) { auto.current = true; void generate(); } }); // eslint-disable-line react-hooks/exhaustive-deps

  const addImgs = async (fl: FileList | null) => {
    if (!fl?.length) return;
    const r = await readFiles([...fl].filter((f) => f.type.startsWith("image/")), files);
    setFiles((o) => [...o, ...r.added]); r.rejected.forEach((m) => toast.error(m));
  };
  const addAudio = async (fl: FileList | null) => {
    const f = fl?.[0]; if (!f) return;
    if (f.size > 3 * 1024 * 1024) { toast.error("Áudio maior que ~3 MB. Envie um trecho curto ou use Gravar tela e aprender."); return; }
    setBusy("Transcrevendo áudio…");
    try {
      const data: string = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = () => rej(new Error("leitura")); r.readAsDataURL(f); });
      const t = await transcribeAudio({ data: { data, mime: f.type || "audio/mpeg" } });
      if (t.ok) { setNotes((n) => `${n}${n ? "\n\n" : ""}${cleanTranscript(t.text)}`); toast.success("Áudio transcrito"); } else toast.error(t.error);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(""); }
  };
  const generate = async () => {
    setBusy("O Orion está montando a aula…");
    try {
      const r = await generateLesson({ data: { notes: notes.slice(0, 58000), titleHint: title || undefined, files: files.filter((f) => f.mime.startsWith("image/")).map(({ name, mime, data }) => ({ name, mime, data })) } });
      if (!r.ok) { toast.error(r.error); return; }
      const d = r.draft;
      setDraft({ modulo: d.modulo, titulo: d.titulo, resumo: d.resumo, topicos: d.topicos.join("\n"), conceitosT: d.conceitos.map((c) => `${c.titulo} | ${c.texto}`).join("\n"), passosT: d.passos.map((s) => `${s.titulo} | ${s.texto}${s.imagem ? ` | img ${s.imagem}` : ""}`).join("\n"), acoes: d.acoes.join("\n"), cuidados: d.cuidados.join("\n"), glossT: d.glossario.map((g) => `${g.termo} | ${g.significado}`).join("\n"), legT: d.legendas.join("\n") });
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(""); }
  };
  const save = async () => {
    if (!draft) return;
    setBusy("Guardando…");
    try {
      const imgs = files.filter((f) => f.mime.startsWith("image/"));
      const up = edit ? edit.images : imgs.length ? await uploadPrints(projectId, imgs.map((f) => ({ name: f.name, mime: f.mime, blob: toBlob(f) }))) : [];
      const caps = draft.legT.split("\n").map((x) => x.trim());
      const steps = lines(draft.passosT).map((ln) => { const [t = "", x = "", im = ""] = ln.split("|").map((v) => v.trim()); const n = Number(im.replace(/\D/g, "")); return { title: t, text: x, ...(n ? { image: n } : {}) }; });
      const concepts = lines(draft.conceitosT).map((ln) => { const [t = "", ...x] = ln.split("|"); return { title: t.trim(), text: x.join("|").trim() }; }).filter((c) => c.title || c.text);
      const glossary = lines(draft.glossT).map((ln) => { const [term = "", ...m] = ln.split("|"); return { term: term.trim(), meaning: m.join("|").trim() }; }).filter((g) => g.term);
      const was = new Map((edit?.actions ?? []).map((a) => [a.text, a.done]));
      await onSaved({
        id: edit?.id ?? newId(), projectId, module: draft.modulo, title: draft.titulo.trim() || "Aula sem título", summary: draft.resumo, topics: lines(draft.topicos), concepts, steps,
        actions: lines(draft.acoes).map((text) => ({ text, done: was.get(text) ?? false })), cautions: lines(draft.cuidados), glossary,
        images: up.map((a, i) => ({ ...a, caption: caps[i] ?? ("caption" in a ? String(a.caption) : "") })), notes, sourceUrl: edit?.sourceUrl ?? "", sourceKind: edit?.sourceKind ?? (pre?.frames.length ? "audio" : imgs.length ? "prints" : "texto"),
        done: edit?.done ?? false, position: edit?.position ?? position, createdAt: edit?.createdAt ?? new Date().toISOString(),
      });
    } catch (e) { toast.error((e as Error).message); setBusy(""); }
  };

  return (
    <div className="lc-view">
      <div className="flex items-center gap-2"><p className="mono-caps flex-1"><Wand2 size={12} className="inline" /> {edit ? "Editar aula" : draft ? "Revise antes de salvar" : pre ? "Montando sua aula" : "Nova aula"}</p><button type="button" className="lc-icon-btn" onClick={onCancel} aria-label="Cancelar"><X size={14} /></button></div>
      {!draft ? (
        <>
          <input className="lc-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título (opcional — a IA sugere)" maxLength={160} />
          <div className="lc-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void addImgs(e.dataTransfer.files); }}>
            <button type="button" onClick={() => prints.current?.click()} className="lc-drop-btn"><ImagePlus size={20} /><b>Adicionar prints</b><i>Arraste ou cole aqui · até 6 por vez</i></button>
            <input ref={prints} type="file" accept="image/*" multiple hidden onChange={(e) => { void addImgs(e.target.files); e.target.value = ""; }} />
            <input ref={aud} type="file" accept="audio/*" hidden onChange={(e) => { void addAudio(e.target.files); e.target.value = ""; }} />
            {!!files.length && <div className="lc-thumbs">{files.map((f, i) => <span key={i} className="lc-th">{f.preview && <img src={f.preview} alt="" />}<button type="button" onClick={() => setFiles((o) => o.filter((_, j) => j !== i))} aria-label="Remover print"><X size={11} /></button></span>)}</div>}
          </div>
          <textarea className="lc-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="O que esse print mostra? O que o treinador explicou? (anotações, ou transcrição de áudio)" onPaste={(e) => { const f = [...e.clipboardData.files]; if (f.length) { e.preventDefault(); void addImgs(e.clipboardData.files); } }} />
          <p className="text-[0.7rem] text-muted-foreground">Senhas e chaves nunca vão para a IA nem para o banco: o Orion oculta trechos como “senha: …”. Nada é salvo sem sua revisão.</p>
          <div className="flex gap-2"><MagneticButton className="lc-new" disabled={!!busy || (!files.length && notes.trim().length < 10)} onClick={() => void generate()} data-testid="aprender-gerar"><Wand2 size={14} /> {busy || "Montar aula com IA"}</MagneticButton>
            <button type="button" className="lc-ghost" onClick={() => void aud.current?.click()} disabled={!!busy}><Mic size={14} /> Enviar áudio</button></div>
        </>
      ) : (
        <>
          <input className="lc-input" value={draft.titulo} onChange={(e) => setDraft({ ...draft, titulo: e.target.value })} aria-label="Título" />
          <select className="lc-input" value={draft.modulo} aria-label="Módulo" onChange={(e) => {
            if (e.target.value !== "__novo") { setDraft({ ...draft, modulo: e.target.value }); return; }
            const n = window.prompt("Nome do novo módulo (ex.: Financeiro, Atendimento ao cliente):")?.trim();
            if (n) setDraft({ ...draft, modulo: customModuleId(n) });
          }}>{allModules(modules.map((m) => ({ module: m.id })), [draft.modulo]).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}<option value="__novo">＋ Novo módulo…</option></select>
          {([["resumo", "Resumo", 4], ["topicos", "Tópicos (um por linha)", 3], ["conceitosT", "Como funciona: conceitos (título | texto)", 8], ["passosT", "Passo a passo, se houver (título | texto | img N)", 5], ["acoes", "Ações importantes (uma por linha)", 3], ["cuidados", "Cuidados (um por linha)", 3], ["glossT", "Glossário (termo | significado)", 3], ["legT", "Legendas dos prints (uma por linha, na ordem)", 3]] as const).map(([k, l, r]) => (
            <label key={k} className="lc-lab">{l}<textarea className="lc-notes" rows={r} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>
          ))}
          <div className="flex gap-2"><MagneticButton className="lc-new" disabled={!!busy} onClick={() => void save()} data-testid="aprender-salvar"><NotebookPen size={14} /> {busy || (edit ? "Salvar alterações" : "Salvar aula")}</MagneticButton>{!edit && <button type="button" className="lc-ghost" onClick={() => setDraft(null)}>Voltar</button>}</div>
        </>
      )}
    </div>
  );
}
