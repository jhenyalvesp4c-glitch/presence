/**
 * Gravação rápida de reunião, de qualquer lugar do app (ex.: ficha do cliente). Começa a gravar na hora, sem abrir a página de Reuniões;
 * a barra de gravação fica à vista em qualquer tela. Ao parar, o texto vai para a página de Reuniões, que monta a ata já ligada ao cliente.
 */
import { useNavigate } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { KIND_LABEL, type MeetingKind } from "./meetings";
import { useLiveRecorder } from "./use-live-recorder";

export const PENDING_KEY = "orion:gravacao-pendente";
/** Cópia de segurança da última gravação (fica no navegador até a ata ser salva): se algo falhar depois de parar, o texto não se perde. */
export const BACKUP_KEY = "orion:gravacao-backup";
export const saveBackup = (p: PendingRecording): void => { try { localStorage.setItem(BACKUP_KEY, JSON.stringify(p)); } catch { /* sem armazenamento */ } };
export const clearBackup = (): void => { try { localStorage.removeItem(BACKUP_KEY); } catch { /* sem armazenamento */ } };
export const loadBackup = (): PendingRecording | null => { try { const p = JSON.parse(localStorage.getItem(BACKUP_KEY) ?? "null") as PendingRecording | null; return p && typeof p.text === "string" && p.text.trim() ? p : null; } catch { return null; } };
export type PendingRecording = { text: string; tipo: MeetingKind; clientId: string | null; clientName: string | null; agendada: string | null; at: number };
export type RecordingMeta = { tipo: MeetingKind; clientId: string | null; clientName: string | null; agendada?: string | null | undefined };

type Ctx = { active: boolean; busy: boolean; meta: RecordingMeta | null; seconds: number; live: string; lastText: string; supported: boolean; start: (m: RecordingMeta) => Promise<void>; stop: () => Promise<void>; cancel: () => void };
const RecordingContext = createContext<Ctx | null>(null);

export const useQuickRecording = (): Ctx => {
  const c = useContext(RecordingContext);
  if (!c) throw new Error("useQuickRecording precisa do QuickRecordingProvider");
  return c;
};

export function QuickRecordingProvider({ children }: { children: ReactNode }) {
  const rec = useLiveRecorder(), navigate = useNavigate(), [meta, setMeta] = useState<RecordingMeta | null>(null), [busy, setBusy] = useState(false);

  const start = useCallback(async (m: RecordingMeta) => {
    if (rec.recording || busy) { toast.message("Já tem uma gravação em andamento."); return; }
    try { await rec.start(); setMeta(m); toast.success("Gravando…", { description: m.clientName ? `${KIND_LABEL[m.tipo]} · ${m.clientName}` : KIND_LABEL[m.tipo] }); }
    catch (e) { toast.error((e as Error).message); }
  }, [rec, busy]);

  const stop = useCallback(async () => {
    if (!meta || busy) return;
    setBusy(true);
    try {
      const { text, failed } = await rec.finish();
      if (!text.trim()) { toast.error(failed ? "Não consegui transcrever o áudio. Veja a conexão e tente de novo." : "Não ouvi nada na gravação."); setMeta(null); return; }
      if (failed) toast.error(`${failed} trecho(s) não foram transcritos e ficaram de fora.`);
      const pending: PendingRecording = { text, tipo: meta.tipo, clientId: meta.clientId, clientName: meta.clientName, agendada: meta.agendada ?? null, at: Date.now() };
      saveBackup(pending);
      try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending)); } catch { toast.error("Não consegui guardar a gravação para montar a ata."); return; }
      const m = meta; setMeta(null);
      void navigate({ to: "/reunioes", search: { finalizar: "1", tipo: m.tipo, ...(m.clientId ? { cliente: m.clientId } : {}), ...(m.agendada ? { agendada: m.agendada } : {}) } });
    } finally { setBusy(false); }
  }, [meta, busy, rec, navigate]);

  const cancel = useCallback(() => { rec.cancel(); setMeta(null); }, [rec]);
  const lastText = useMemo(() => rec.text.slice(-140), [rec.text]);
  const value = useMemo<Ctx>(() => ({ active: rec.recording || busy, busy: busy || rec.finishing, meta, seconds: rec.seconds, live: rec.live, lastText, supported: rec.supported, start, stop, cancel }), [rec.recording, rec.finishing, rec.seconds, rec.live, rec.supported, busy, meta, lastText, start, stop, cancel]);
  return <RecordingContext.Provider value={value}>{children}</RecordingContext.Provider>;
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Barra fixa de gravação: sempre à vista enquanto grava, em qualquer tela. */
export function QuickRecordingBar() {
  const q = useQuickRecording();
  if (!q.active || !q.meta) return null;
  const said = (q.live || q.lastText).trim().slice(-90);
  return (
    <div className="fixed inset-x-3 bottom-[calc(var(--sab,0px)+5.25rem)] z-[70] mx-auto max-w-xl md:bottom-6" role="status" aria-live="polite" data-testid="barra-gravacao">
      <div className="fin-frame glass relative flex items-center gap-3 rounded-2xl px-4 py-3 shadow-[0_20px_60px_-20px_var(--violet)]">
        <span className="relative grid h-9 w-9 shrink-0 place-items-center"><span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-rose-400/40" /><span className="relative h-3.5 w-3.5 rounded-full bg-rose-400 shadow-[0_0_14px_var(--destructive)]" /></span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-medium"><span className="truncate">{q.busy ? "Finalizando e transcrevendo…" : `Gravando · ${KIND_LABEL[q.meta.tipo]}${q.meta.clientName ? ` · ${q.meta.clientName}` : ""}`}</span><span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{mmss(q.seconds)}</span></p>
          <p className="truncate text-[0.7rem] text-muted-foreground">{said ? `…${said}` : "O texto aparece aqui enquanto você fala."}</p>
        </div>
        <button onClick={() => void q.stop()} disabled={q.busy} data-testid="gravacao-parar" className="shrink-0 rounded-full border border-emerald/60 bg-emerald/15 px-4 py-2 text-xs font-semibold text-emerald transition hover:bg-emerald/25 disabled:opacity-50">{q.busy ? "Aguarde…" : "Parar e ver a ata"}</button>
        {!q.busy && <button onClick={() => { if (window.confirm("Cancelar e descartar esta gravação?")) q.cancel(); }} aria-label="Cancelar gravação" data-testid="gravacao-cancelar" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-white/10 hover:text-destructive">✕</button>}
      </div>
    </div>
  );
}
