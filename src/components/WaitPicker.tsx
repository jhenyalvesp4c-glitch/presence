import { Clock, Eye, Send, Users } from "lucide-react";
import type { NewTask } from "@/lib/data/tasks";

/** Ao criar a tarefa: ela já nasce "aguardando o cliente" ou "aguardando a equipe", com motivo e prazo de cobrança. */
export type WaitDraft = { kind: "" | "cliente" | "equipe"; reason: string; days: string; stage?: "" | "verificar" | "enviar" };
export const emptyWait: WaitDraft = { kind: "", reason: "", days: "2", stage: "" };

/** Campos da tarefa nova que vêm da espera (vazio quando é uma tarefa normal). */
export function waitFields(w: WaitDraft, now = new Date()): Partial<NewTask> {
  if (!w.kind) return w.stage ? { stage: w.stage } : {};
  const at = now.toISOString(), note = w.reason.trim().slice(0, 500);
  return { waiting_since: at, waiting_kind: w.kind, waiting_days: w.days ? Number(w.days) : null, waiting_note: note, waiting_log: [{ at, kind: "resposta", text: note }] };
}

const seg = "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] transition";

export function WaitPicker({ value, onChange }: { value: WaitDraft; onChange: (v: WaitDraft) => void }) {
  const set = (kind: WaitDraft["kind"]) => onChange({ ...value, stage: "", kind: value.kind === kind ? "" : kind });
  const setStage = (stage: "verificar" | "enviar") => onChange({ ...value, kind: "", stage: value.stage === stage ? "" : stage });
  return (
    <div className="space-y-1.5" data-testid="espera-na-criacao" onClick={(e) => e.stopPropagation()}>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Esta tarefa fica aguardando alguém?">
        <button type="button" onClick={() => onChange({ ...value, kind: "", stage: "" })} aria-pressed={!value.kind && !value.stage} data-testid="espera-normal" className={`${seg} ${!value.kind ? "border-white/40 bg-white/10 text-foreground" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>Normal</button>
        <button type="button" onClick={() => setStage("verificar")} aria-pressed={value.stage === "verificar"} data-testid="espera-verificar" className={`${seg} ${value.stage === "verificar" ? "border-cyan/60 bg-cyan/15 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><Eye size={11} />Eu verifico</button>
        <button type="button" onClick={() => setStage("enviar")} aria-pressed={value.stage === "enviar"} data-testid="espera-enviar" className={`${seg} ${value.stage === "enviar" ? "border-pink/60 bg-pink/15 text-pink" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><Send size={11} />Enviar à equipe</button>
        <button type="button" onClick={() => set("cliente")} aria-pressed={value.kind === "cliente"} data-testid="espera-cliente" className={`${seg} ${value.kind === "cliente" ? "border-amber/60 bg-amber/15 text-amber" : "border-white/10 text-muted-foreground hover:text-amber"}`}><Clock size={11} />Aguardando cliente</button>
        <button type="button" onClick={() => set("equipe")} aria-pressed={value.kind === "equipe"} data-testid="espera-equipe" className={`${seg} ${value.kind === "equipe" ? "border-violet/60 bg-violet/15 text-violet" : "border-white/10 text-muted-foreground hover:text-violet"}`}><Users size={11} />Aguardando equipe</button>
      </div>
      {value.kind && (
        <div className="flex flex-wrap items-center gap-2" style={{ animation: "fin-rise .25s both" }}>
          <input value={value.reason} onChange={(e) => onChange({ ...value, reason: e.target.value.slice(0, 140) })} aria-label="Motivo da espera (opcional)" data-testid="espera-motivo" placeholder={value.kind === "equipe" ? "Motivo (opcional). Ex.: preciso da liberação" : "O que espero dele? (opcional). Ex.: os nomes"} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1 text-xs outline-none focus:border-violet/50" />
          <label className="flex items-center gap-1.5 text-[0.68rem] text-muted-foreground">Cobrar em
            <select value={value.days} onChange={(e) => onChange({ ...value, days: e.target.value })} aria-label="Cobrar em quantos dias" data-testid="espera-dias" className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 text-[0.68rem] text-foreground"><option value="">não cobrar</option>{[1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{d} dia{d === 1 ? "" : "s"}</option>)}</select></label>
        </div>)}
    </div>);
}
