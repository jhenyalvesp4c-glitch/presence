/* Gravar tela e aprender: captura a aba do vídeo (áudio + imagem), transcreve a fala em trechos e guarda alguns prints.
 * O vídeo NÃO é guardado. Controles flutuantes (Picture-in-Picture) para marcar ⭐ sem sair da aula. */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Monitor, Pause, Play, Square, Star } from "lucide-react";
import { LiveDot } from "@/components/finance/fx";
import { transcribeAudio } from "@/lib/audio.functions";
import { pickFrames, stamp, type Frame } from "@/lib/learn-capture";
import type { LocalFile } from "@/components/inbox/files";

export type Captured = { notes: string; frames: LocalFile[] };
const SEG_MS = 6 * 60 * 1000, SHOT_MS = 20 * 1000;
type PipWin = Window & { document: Document };
type Phase = "idle" | "rec" | "paused" | "wrap";

const b64 = (blob: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = () => rej(new Error("leitura")); r.readAsDataURL(blob); });
const mime = () => ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";

export function ScreenRecorder({ onDone, onCancel }: { onDone: (c: Captured) => void; onCancel: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [mic, setMic] = useState(false);
  const [sec, setSec] = useState(0);
  const [stars, setStars] = useState(0);
  const [parts, setParts] = useState(0);
  const [last, setLast] = useState("");
  const [pip, setPip] = useState<PipWin | null>(null);
  const r = useRef({ disp: null as MediaStream | null, micS: null as MediaStream | null, ctx: null as AudioContext | null, dest: null as MediaStreamAudioDestinationNode | null,
    rec: null as MediaRecorder | null, video: null as HTMLVideoElement | null, frames: [] as Frame[], texts: [] as string[], queue: Promise.resolve(), t0: 0, acc: 0,
    segT: 0, shotT: 0, tickT: 0, phase: "idle" as Phase, segStart: 0 });
  const set = (p: Phase) => { r.current.phase = p; setPhase(p); };
  const elapsed = () => r.current.acc + (r.current.phase === "rec" ? Date.now() - r.current.t0 : 0);

  const shot = useCallback((star: boolean) => {
    const v = r.current.video; if (!v || !v.videoWidth) return;
    const k = Math.min(1, 1280 / v.videoWidth), c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob((blob) => {
      if (!blob) return;
      const f = r.current.frames; f.push({ blob, t: elapsed() / 1000, star });
      if (f.length > 90) { const i = f.findIndex((x) => !x.star); if (i >= 0) f.splice(i, 1); }
    }, "image/jpeg", 0.72);
    if (star) { setStars((n) => n + 1); }
  }, []);

  const endSegment = useCallback((): Promise<void> => new Promise((done) => {
    const rec = r.current.rec; r.current.rec = null;
    if (!rec || rec.state === "inactive") { done(); return; }
    const chunks: Blob[] = [], from = r.current.segStart, type = rec.mimeType || "audio/webm";
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type });
      if (blob.size > 2000) {
        const at = stamp(from / 1000);
        r.current.queue = r.current.queue.then(async () => {
          try {
            const t = await transcribeAudio({ data: { data: await b64(blob), mime: type, prompt: "Treinamento de um CRM de atendimento por WhatsApp. Português do Brasil." } });
            if (t.ok) { r.current.texts.push(`[${at}] ${t.text}`); setParts((n) => n + 1); setLast(t.text.slice(0, 160)); }
          } catch (e) { toast.error(`Trecho ${at} sem transcrição: ${(e as Error).message}`); }
        });
      }
      done();
    };
    rec.stop();
  }), []);

  const startSegment = useCallback(() => {
    const dest = r.current.dest; if (!dest) return;
    const m = mime(), rec = new MediaRecorder(dest.stream, { ...(m ? { mimeType: m } : {}), audioBitsPerSecond: 32000 });
    r.current.rec = rec; r.current.segStart = elapsed(); rec.start();
    r.current.segT = window.setTimeout(() => { if (r.current.phase === "rec") void endSegment().then(startSegment); }, SEG_MS);
  }, [endSegment]);

  const teardown = useCallback(() => {
    const c = r.current;
    window.clearTimeout(c.segT); window.clearInterval(c.shotT); window.clearInterval(c.tickT);
    c.disp?.getTracks().forEach((t) => t.stop()); c.micS?.getTracks().forEach((t) => t.stop());
    void c.ctx?.close().catch(() => undefined); c.disp = c.micS = c.ctx = c.dest = null;
    if (c.video) { c.video.srcObject = null; c.video = null; }
  }, []);

  const finish = useCallback(async () => {
    if (r.current.phase === "wrap" || r.current.phase === "idle") return;
    if (r.current.phase === "rec") r.current.acc += Date.now() - r.current.t0;
    set("wrap");
    shot(false);
    await endSegment(); await r.current.queue;
    const frames = pickFrames(r.current.frames, 8);
    const out: LocalFile[] = await Promise.all(frames.map(async (f, i) => ({ name: `aula-${stamp(f.t).replace(":", "m")}s${f.star ? "-destaque" : ""}-${i + 1}.jpg`, mime: "image/jpeg", size: f.blob.size, data: await b64(f.blob), preview: URL.createObjectURL(f.blob) })));
    teardown(); setPip((p) => { p?.close(); return null; });
    const notes = r.current.texts.join("\n\n").slice(0, 58000);
    r.current.frames = []; r.current.texts = [];
    if (!notes && !out.length) { toast.error("Nada foi capturado. Confira se escolheu a aba certa."); set("idle"); return; }
    onDone({ notes, frames: out });
  }, [endSegment, onDone, shot, teardown]);

  const start = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") { toast.error("Este navegador não grava a tela. Use o Chrome no computador."); return; }
    let win: PipWin | null = null;
    try { const d = (window as unknown as { documentPictureInPicture?: { requestWindow: (o: object) => Promise<PipWin> } }).documentPictureInPicture; if (d) win = await d.requestWindow({ width: 300, height: 120 }); } catch { /* sem janela flutuante: segue com os controles da página */ }
    try {
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: true });
      const c = r.current; c.disp = disp;
      const ctx = new AudioContext(), dest = ctx.createMediaStreamDestination(); c.ctx = ctx; c.dest = dest;
      if (disp.getAudioTracks().length) ctx.createMediaStreamSource(new MediaStream(disp.getAudioTracks())).connect(dest);
      else toast.warning("A aba não está compartilhando áudio. Na próxima vez marque “Compartilhar áudio da guia”.");
      if (mic) { try { c.micS = await navigator.mediaDevices.getUserMedia({ audio: true }); ctx.createMediaStreamSource(c.micS).connect(dest); } catch { toast.warning("Sem acesso ao microfone; gravando só o áudio da aba."); } }
      const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = new MediaStream(disp.getVideoTracks()); await v.play().catch(() => undefined); c.video = v;
      disp.getVideoTracks()[0]?.addEventListener("ended", () => void finish());
      c.frames = []; c.texts = []; c.acc = 0; c.t0 = Date.now(); setSec(0); setStars(0); setParts(0); setLast("");
      set("rec"); startSegment();
      c.shotT = window.setInterval(() => { if (c.phase === "rec") shot(false); }, SHOT_MS);
      c.tickT = window.setInterval(() => setSec(Math.floor(elapsed() / 1000)), 500);
      window.setTimeout(() => shot(false), 1500);
      if (win) { setPip(win); win.addEventListener("pagehide", () => setPip(null)); }
    } catch (e) { win?.close(); teardown(); set("idle"); if ((e as Error).name !== "NotAllowedError") toast.error((e as Error).message); }
  };
  const pause = () => { const c = r.current; if (c.phase === "rec") { c.acc += Date.now() - c.t0; set("paused"); window.clearTimeout(c.segT); void endSegment(); } else if (c.phase === "paused") { c.t0 = Date.now(); set("rec"); startSegment(); } };
  useEffect(() => () => { teardown(); }, [teardown]);

  const ctrl = <Controls phase={phase} sec={sec} stars={stars} onStar={() => shot(true)} onPause={pause} onStop={() => void finish()} />;
  const active = phase === "rec" || phase === "paused";

  return (
    <div className="lc-view" data-testid="aprender-gravador">
      <div className="flex items-center gap-2"><p className="mono-caps flex-1"><Monitor size={12} className="inline" /> Gravar tela e aprender</p>{!active && phase !== "wrap" && <button type="button" className="lc-ghost" onClick={onCancel}>Fechar</button>}</div>
      {phase === "idle" && (
        <>
          <ol className="lc-steps">
            {["Abra o vídeo do Drive em outra aba do Chrome.", "Clique em Iniciar, escolha a aba do vídeo e marque “Compartilhar áudio da guia”.", "Assista normalmente. Toque em ⭐ (janelinha flutuante) nos momentos importantes.", "Pare ao fim de cada assunto: o Orion transcreve, escolhe os prints e monta a aula para você revisar."].map((t, i) => <li key={i}><span className="lc-n">{i + 1}</span><p className="text-xs">{t}</p></li>)}
          </ol>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={mic} onChange={(e) => setMic(e.target.checked)} /> Incluir meu microfone (para eu falar comentários enquanto assisto)</label>
          <p className="text-[0.7rem] text-muted-foreground">O vídeo não é guardado: só o texto da fala e alguns prints. Evite deixar senhas à vista, elas podem aparecer nos prints. Para vídeos longos, grave um assunto por vez (cada aula pode ter ~1 hora de fala).</p>
          <div className="flex gap-2"><button type="button" className="lc-new" onClick={() => void start()} data-testid="aprender-iniciar"><Monitor size={14} /> Iniciar gravação</button><button type="button" className="lc-ghost" onClick={onCancel}>Cancelar</button></div>
        </>
      )}
      {active && (
        <div className="lc-rec">
          <LiveDot color="var(--magenta)" label={phase === "rec" ? "Gravando" : "Em pausa"} />
          <p className="lc-clock font-display tabular-nums">{stamp(sec)}</p>
          <p className="mono-caps">{stars} ⭐ · {parts} trecho{parts === 1 ? "" : "s"} transcrito{parts === 1 ? "" : "s"}</p>
          {last && <p className="text-xs text-muted-foreground">“{last}…”</p>}
          {!pip && ctrl}
          {pip && <p className="text-xs text-muted-foreground">Use a janelinha flutuante para ⭐, pausar e parar. Ela fica sobre a aula.</p>}
        </div>
      )}
      {phase === "wrap" && <p className="text-sm">Finalizando transcrição e escolhendo os prints…</p>}
      {pip && createPortal(ctrl, pip.document.body)}
    </div>
  );
}

function Controls({ phase, sec, stars, onStar, onPause, onStop }: { phase: Phase; sec: number; stars: number; onStar: () => void; onPause: () => void; onStop: () => void }) {
  const b = (bg: string): React.CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 999, border: "1px solid rgba(255,255,255,.18)", background: bg, color: "#fff", font: "600 13px system-ui", cursor: "pointer" });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 10, background: "#0b0b1a", color: "#fff", font: "13px system-ui" }}>
      <b style={{ fontVariantNumeric: "tabular-nums", minWidth: 48 }}>{stamp(sec)}</b>
      <button type="button" style={b("#7c3aed")} onClick={onStar} aria-label="Marcar momento importante"><Star size={14} /> {stars}</button>
      <button type="button" style={b("#334155")} onClick={onPause} aria-label={phase === "paused" ? "Continuar" : "Pausar"}>{phase === "paused" ? <Play size={14} /> : <Pause size={14} />}</button>
      <button type="button" style={b("#be123c")} onClick={onStop} aria-label="Parar e montar aula"><Square size={14} /> Parar</button>
    </div>
  );
}
