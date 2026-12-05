/* Enviar vídeo: o arquivo NÃO sobe para a internet. O navegador toca o vídeo (mais rápido que o normal, sem som),
 * grava o áudio em partes de ~10 min, tira alguns prints e o Orion transcreve e monta uma aula por parte.
 * Nada é salvo antes de a pessoa escolher quais aulas ficam. */
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Film, Loader2, RotateCcw, Square, Upload, X } from "lucide-react";
import { MagneticButton } from "@/design-system/effects/magnetic-button";
import { Ring } from "@/components/finance/charts";
import { transcribeAudio } from "@/lib/audio.functions";
import { generateLesson } from "@/lib/learn.functions";
import { uploadPrints } from "@/lib/data/learn";
import { stamp } from "@/lib/learn-capture";
import { moduleOf, type Lesson, type LessonDraft, type ModuleDef } from "@/lib/learn";
import type { LocalFile } from "@/components/inbox/files";

type Status = "espera" | "ouvindo" | "transcrevendo" | "montando" | "pronta" | "pulada" | "erro";
type Part = { k: number; t0: number; t1: number; status: Status; notes: string; frames: LocalFile[]; audio?: Blob | undefined; draft?: LessonDraft | undefined; title: string; module: string; pick: boolean; error?: string | undefined };
const MAX_B64 = 4_100_000;
const LABEL: Record<Status, string> = { espera: "Na fila", ouvindo: "Assistindo…", transcrevendo: "Transcrevendo…", montando: "Montando a aula…", pronta: "Pronta", pulada: "Sem fala (pulada)", erro: "Erro" };

const b64 = (blob: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = () => rej(new Error("leitura")); r.readAsDataURL(blob); });
const recMime = () => ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
const newId = () => `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function VideoImporter({ projectId, modules, position, onSave, onCancel }: { projectId: string; modules: ModuleDef[]; position: number; onSave: (l: Lesson) => Promise<void>; onCancel: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [dur, setDur] = useState(0);
  const [rate, setRate] = useState(1.5);
  const [partMin, setPartMin] = useState(10);
  const [phase, setPhase] = useState<"idle" | "run" | "done" | "saving">("idle");
  const [parts, setParts] = useState<Part[]>([]);
  const [at, setAt] = useState(0); // segundos do vídeo já vistos
  const stop = useRef(false);
  const video = useRef<HTMLVideoElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const urlRef = useRef("");
  const picker = useRef<HTMLInputElement>(null);
  const patch = (k: number, v: Partial<Part>) => setParts((l) => l.map((p) => (p.k === k ? { ...p, ...v } : p)));

  useEffect(() => () => { stop.current = true; video.current?.pause(); void ctxRef.current?.close().catch(() => undefined); if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const choose = (f: File | undefined) => {
    if (!f) return;
    if (!/^video\//.test(f.type) && !/\.(mp4|webm|mov|m4v|mkv)$/i.test(f.name)) { toast.error("Escolha um arquivo de vídeo (mp4 ou webm)."); return; }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const v = document.createElement("video"); v.preload = "metadata"; v.playsInline = true;
    urlRef.current = URL.createObjectURL(f); v.src = urlRef.current;
    v.onloadedmetadata = () => { setDur(v.duration || 0); video.current = v; setFile(f); };
    v.onerror = () => toast.error("O Chrome não conseguiu abrir este vídeo. Tente mp4 (H.264) ou webm.");
  };

  const shot = (v: HTMLVideoElement, t: number): Promise<LocalFile | null> => new Promise((res) => {
    if (!v.videoWidth) { res(null); return; }
    const k = Math.min(1, 1280 / v.videoWidth), c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob(async (blob) => { if (!blob) { res(null); return; } res({ name: `video-${stamp(t).replace(":", "m")}s.jpg`, mime: "image/jpeg", size: blob.size, data: await b64(blob), preview: URL.createObjectURL(blob) }); }, "image/jpeg", 0.72);
  });

  const build = async (k: number, notes: string, frames: LocalFile[], t0: number) => {
    patch(k, { status: "montando" });
    try {
      const r = await generateLesson({ data: { notes: `[${stamp(t0)}] ${notes}`.slice(0, 58000), files: frames.map(({ name, mime, data }) => ({ name, mime, data })) } });
      if (!r.ok) { patch(k, { status: "erro", error: r.error }); return; }
      patch(k, { status: "pronta", draft: r.draft, title: r.draft.titulo, module: r.draft.modulo, pick: true, audio: undefined });
    } catch (e) { patch(k, { status: "erro", error: (e as Error).message }); }
  };
  const process = async (k: number, audio: Blob, frames: LocalFile[], t0: number) => {
    patch(k, { status: "transcrevendo", frames });
    try {
      const data = await b64(audio);
      if (data.length > MAX_B64) { patch(k, { status: "erro", error: "O áudio desta parte ficou grande demais. Use partes mais curtas.", audio }); return; }
      const t = await transcribeAudio({ data: { data, mime: audio.type || "audio/webm", prompt: "Treinamento de um CRM de atendimento por WhatsApp. Português do Brasil." } });
      if (!t.ok) { patch(k, { status: /ouvir nada/i.test(t.error) ? "pulada" : "erro", error: t.error, audio }); return; }
      if (t.text.trim().length < 40) { patch(k, { status: "pulada" }); return; }
      patch(k, { notes: t.text, audio: undefined });
      await build(k, t.text, frames, t0);
    } catch (e) { patch(k, { status: "erro", error: (e as Error).message, audio }); }
  };

  const run = async () => {
    const v = video.current; if (!v || !file || typeof MediaRecorder === "undefined") { toast.error("Este navegador não faz isso. Use o Chrome no computador."); return; }
    stop.current = false;
    const len = partMin * 60, n = Math.max(1, Math.ceil(dur / len));
    const list: Part[] = Array.from({ length: n }, (_, i) => ({ k: i, t0: i * len, t1: Math.min(dur, (i + 1) * len), status: "espera", notes: "", frames: [], title: "", module: "geral", pick: false }));
    setParts(list); setPhase("run"); setAt(0);
    const jobs: Promise<void>[] = [];
    try {
      const ctx = new AudioContext(); ctxRef.current = ctx;
      const dest = ctx.createMediaStreamDestination(); ctx.createMediaElementSource(v).connect(dest); // sem ligar ao alto-falante: roda em silêncio
      for (const p of list) {
        if (stop.current) break;
        patch(p.k, { status: "ouvindo" });
        await new Promise<void>((ok) => { v.onseeked = () => ok(); v.currentTime = p.t0; });
        v.playbackRate = rate;
        const m = recMime(), rec = new MediaRecorder(dest.stream, { ...(m ? { mimeType: m } : {}), audioBitsPerSecond: 32000 }), chunks: Blob[] = [];
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        const stopped = new Promise<Blob>((ok) => { rec.onstop = () => ok(new Blob(chunks, { type: rec.mimeType || "audio/webm" })); });
        const marks = Array.from({ length: 6 }, (_, i) => p.t0 + ((i + 0.5) * (p.t1 - p.t0)) / 6);
        const shots: Promise<LocalFile | null>[] = [];
        let next = 0;
        rec.start(); await v.play();
        await new Promise<void>((ok) => {
          const iv = window.setInterval(() => {
            const t = v.currentTime; setAt(t);
            while (next < marks.length && t >= marks[next]!) shots.push(shot(v, marks[next++]!));
            if (t >= p.t1 - 0.2 || v.ended || stop.current) { window.clearInterval(iv); ok(); }
          }, 300);
        });
        v.pause(); rec.stop();
        const audio = await stopped;
        const frames = (await Promise.all(shots)).filter((f): f is LocalFile => !!f);
        if (stop.current) { patch(p.k, { status: "espera" }); break; }
        jobs.push(process(p.k, audio, frames, p.t0));
      }
      await Promise.all(jobs);
    } catch (e) { toast.error((e as Error).message); }
    void ctxRef.current?.close().catch(() => undefined); ctxRef.current = null;
    setPhase("done");
  };

  const save = async () => {
    const chosen = parts.filter((p) => p.pick && p.draft);
    if (!chosen.length) return;
    setPhase("saving");
    let ok = 0;
    for (const p of chosen) {
      const d = p.draft!;
      try {
        const up = p.frames.length ? await uploadPrints(projectId, p.frames.map((f) => ({ name: f.name, mime: f.mime, blob: new Blob([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], { type: f.mime }) }))) : [];
        const mod = p.module;
        await onSave({
          id: newId(), projectId, module: mod, title: p.title.trim() || d.titulo, summary: d.resumo, topics: d.topicos, concepts: d.conceitos.map((c) => ({ title: c.titulo, text: c.texto })),
          steps: d.passos.map((s) => ({ title: s.titulo, text: s.texto, ...(s.imagem ? { image: s.imagem } : {}) })), actions: d.acoes.map((text) => ({ text, done: false })), cautions: d.cuidados,
          glossary: d.glossario.map((g) => ({ term: g.termo, meaning: g.significado })), images: up.map((a, i) => ({ ...a, caption: d.legendas[i] ?? "" })),
          notes: p.notes.slice(0, 20000), sourceUrl: `Vídeo “${file?.name ?? ""}” (${stamp(p.t0)}–${stamp(p.t1)})`, sourceKind: "audio", done: false, position: position + ok, createdAt: new Date().toISOString(),
        });
        ok++;
      } catch (e) { toast.error(`Parte ${p.k + 1}: ${(e as Error).message}`); }
    }
    toast.success(`${ok} aula${ok === 1 ? "" : "s"} salva${ok === 1 ? "" : "s"} no Orion e no Segundo Cérebro`);
    if (ok === chosen.length) onCancel(); else setPhase("done");
  };

  const finished = parts.filter((p) => ["pronta", "pulada", "erro"].includes(p.status)).length;
  const remain = Math.max(0, Math.round((dur - at) / rate));
  const running = phase === "run";

  return (
    <div className="lc-view" data-testid="aprender-video">
      <div className="flex items-center gap-2"><p className="mono-caps flex-1"><Film size={12} className="inline" /> Enviar vídeo</p>{!running && <button type="button" className="lc-icon-btn" onClick={onCancel} aria-label="Fechar"><X size={14} /></button>}</div>
      {phase === "idle" && (
        <>
          <ol className="lc-steps">
            {["Baixe o vídeo do Drive para este computador (••• → Fazer download).", "Escolha o arquivo aqui. Ele NÃO sobe para a internet: o Chrome assiste a ele, sem som, e só o texto da fala e alguns prints seguem para o Orion.", "O Orion cria uma aula a cada ~10 minutos de vídeo. Você escolhe quais ficam no Segundo Cérebro."].map((t, i) => <li key={i}><span className="lc-n">{i + 1}</span><p className="text-xs">{t}</p></li>)}
          </ol>
          <input ref={picker} type="file" accept="video/*,.mkv" hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" className="lc-drop-btn lc-drop" onClick={() => picker.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); choose(e.dataTransfer.files[0]); }}>
            <Upload size={20} /><b>{file ? file.name : "Escolher vídeo"}</b><i>{file ? `${stamp(dur)} de duração` : "mp4 ou webm · arraste para cá"}</i>
          </button>
          {file && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="lc-lab">Velocidade de análise
                  <select className="lc-input" value={rate} onChange={(e) => setRate(Number(e.target.value))}><option value={1}>1× (mais fiel)</option><option value={1.5}>1,5× (recomendado)</option><option value={2}>2× (mais rápido)</option></select></label>
                <label className="lc-lab">Uma aula a cada
                  <select className="lc-input" value={partMin} onChange={(e) => setPartMin(Number(e.target.value))}>{[5, 10, 12].map((m) => <option key={m} value={m}>{m} minutos</option>)}</select></label>
              </div>
              <p className="text-[0.72rem] text-muted-foreground">Vai levar cerca de <b>{stamp(dur / rate)}</b> ({Math.ceil(dur / (partMin * 60))} partes). <b>Deixe esta aba aberta e visível</b> até terminar; você pode parar e aproveitar o que já ficou pronto. Evite vídeos que mostrem senhas.</p>
              <MagneticButton className="lc-new" onClick={() => void run()} data-testid="aprender-video-iniciar"><Film size={14} /> Analisar vídeo</MagneticButton>
            </>
          )}
        </>
      )}
      {phase !== "idle" && (
        <>
          {running && (
            <div className="lc-rec">
              <div className="flex items-center gap-3"><Ring pct={dur ? (at / dur) * 100 : 0} size={64} thickness={6} /><div><p className="font-display text-base">{stamp(at)} de {stamp(dur)}</p><p className="mono-caps">faltam ~{stamp(remain)} · {finished}/{parts.length} partes prontas</p></div></div>
              <button type="button" className="lc-ghost" onClick={() => { stop.current = true; }}><Square size={13} /> Parar e usar o que já está pronto</button>
            </div>
          )}
          <ul className="grid gap-2">
            {parts.map((p) => (
              <li key={p.k} className="lc-box" style={{ gap: ".4rem" }}>
                <div className="flex flex-wrap items-center gap-2">
                  {p.status === "pronta" ? <input type="checkbox" checked={p.pick} onChange={(e) => patch(p.k, { pick: e.target.checked })} aria-label={`Salvar parte ${p.k + 1}`} /> : p.status === "erro" ? <AlertTriangle size={14} className="text-amber" /> : ["ouvindo", "transcrevendo", "montando"].includes(p.status) ? <Loader2 size={14} className="animate-spin text-cyan" /> : <CheckCircle2 size={14} className="opacity-30" />}
                  <span className="mono-caps">{stamp(p.t0)}–{stamp(p.t1)}</span><span className="mono-caps flex-1" style={{ color: p.status === "erro" ? "var(--amber)" : undefined }}>{LABEL[p.status]}</span>
                  {p.status === "erro" && (p.notes || p.audio) && <button type="button" className="lc-ghost" onClick={() => void (p.notes ? build(p.k, p.notes, p.frames, p.t0) : p.audio ? process(p.k, p.audio, p.frames, p.t0) : Promise.resolve())}><RotateCcw size={12} /> Tentar de novo</button>}
                </div>
                {p.status === "erro" && p.error && <p className="text-xs text-muted-foreground">{p.error}</p>}
                {p.status === "pronta" && p.draft && (
                  <>
                    <input className="lc-input" value={p.title} onChange={(e) => patch(p.k, { title: e.target.value })} aria-label={`Título da parte ${p.k + 1}`} />
                    <div className="flex flex-wrap items-center gap-2"><select className="lc-input" style={{ width: "auto" }} value={p.module} onChange={(e) => patch(p.k, { module: e.target.value })} aria-label="Módulo">{[...modules, ...(modules.some((m) => m.id === p.module) ? [] : [moduleOf(p.module)])].map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
                      <span className="mono-caps">{p.draft.conceitos.length} conceitos · {p.draft.passos.length} passos · {p.draft.acoes.length} ações · {p.frames.length} prints</span></div>
                    <p className="text-xs text-muted-foreground">{p.draft.resumo}</p>
                  </>
                )}
              </li>
            ))}
          </ul>
          {!running && (
            <div className="flex flex-wrap gap-2">
              <MagneticButton className="lc-new" disabled={phase === "saving" || !parts.some((p) => p.pick && p.draft)} onClick={() => void save()} data-testid="aprender-video-salvar">{phase === "saving" ? "Guardando…" : `Salvar ${parts.filter((p) => p.pick && p.draft).length} aula(s)`}</MagneticButton>
              <button type="button" className="lc-ghost" onClick={onCancel} disabled={phase === "saving"}>Descartar</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
