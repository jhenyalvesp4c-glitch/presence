/** Cobranças de um passo da implantação: registrar "cobrei", ver quantas vezes/quando e copiar a mensagem pronta. */
import { Bell, BellRing, Copy, Loader2 } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { toast } from "sonner";

import { agoLabel, chaseInfo } from "@/lib/setup";

export const copyChaseMsg = (msg: string) => {
  if (!msg.trim()) { toast.info("Este passo ainda não tem mensagem de cobrança. Escreva uma em “Configurar cobrança”."); return; }
  void navigator.clipboard?.writeText(msg).then(() => toast.success("Mensagem copiada"), () => toast.error("Não consegui copiar."));
};

/** Linha compacta (usada no card): contador, “cobrar hoje” e os botões. */
export function ChaseLine({ chase, onChase, busy }: { chase: { enabled: boolean; count: number; last: string | null; due: boolean; msg: string }; onChase: () => void; busy?: boolean }) {
  if (!chase.enabled) return null;
  const stop = (e: MouseEvent) => e.stopPropagation(), now = Date.now();
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="cobranca-linha" onClick={stop}>
      {chase.due && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[0.62rem] font-semibold text-amber">Cobrar hoje</span>}
      <span className="text-[0.66rem] text-muted-foreground">{chase.count ? `Cobrado ${chase.count}× · última ${agoLabel(chase.last!, now)}` : "Ainda não cobrado"}</span>
      <button type="button" disabled={busy} onClick={(e) => { stop(e); onChase(); }} data-testid="cobrei" className="ml-auto inline-flex items-center gap-1 rounded-full border border-amber/50 px-2.5 py-0.5 text-[0.66rem] text-amber transition hover:bg-amber/10 disabled:opacity-50">{busy ? <Loader2 size={10} className="animate-spin" /> : <BellRing size={10} />}Cobrei</button>
      <button type="button" onClick={(e) => { stop(e); copyChaseMsg(chase.msg); }} aria-label="Copiar mensagem de cobrança" title="Copiar mensagem de cobrança" data-testid="cobranca-copiar" className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:text-foreground"><Copy size={11} /></button>
    </div>
  );
}

/** Painel completo (modo guiado): resumo, botões e configuração do prazo e da mensagem. */
export function ChasePanel({ chaseDays, chaseMsg, chaseLog, since, onChase, onConfig, busy }: { chaseDays: number | null; chaseMsg: string; chaseLog: string[]; since: string | null; onChase: () => void; onConfig: (days: number | null, msg: string) => void; busy?: boolean }) {
  const info = chaseInfo({ chaseDays, chaseLog }, since, Date.now()), [days, setDays] = useState(String(chaseDays ?? "")), [msg, setMsg] = useState(chaseMsg), [open, setOpen] = useState(false);
  const save = () => { const d = days === "" ? null : Number(days); if (d !== chaseDays || msg !== chaseMsg) onConfig(d, msg); };
  return (
    <div className="rounded-2xl border border-amber/25 bg-amber/[0.05] p-4" data-testid="cobranca-painel">
      <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-2 text-xs font-semibold text-amber"><Bell size={13} /> Cobranças{info.due && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[0.62rem]">cobrar hoje</span>}</p>
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-[0.68rem] text-muted-foreground hover:text-foreground">{open ? "Fechar" : "Configurar cobrança"}</button></div>
      <p className="mt-1.5 text-sm">{info.count ? <>Cobrado <b>{info.count}×</b> · última {agoLabel(info.last!, Date.now())}</> : "Ainda não cobrado neste passo."}{info.enabled && <span className="text-xs text-muted-foreground"> · cobrar de novo a cada {chaseDays} dia{chaseDays === 1 ? "" : "s"}</span>}</p>
      {info.count > 1 && <ul className="mt-1 space-y-0.5 text-[0.68rem] text-muted-foreground">{[...chaseLog].sort().map((x) => <li key={x}>{new Date(x).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</li>)}</ul>}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={onChase} data-testid="cobrei" className="inline-flex items-center gap-1.5 rounded-full bg-amber/90 px-4 py-1.5 text-xs font-semibold text-background transition hover:brightness-110 disabled:opacity-50">{busy ? <Loader2 size={12} className="animate-spin" /> : <BellRing size={12} />}Cobrei agora</button>
        <button type="button" onClick={() => copyChaseMsg(chaseMsg)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"><Copy size={12} />Copiar mensagem</button>
      </div>
      {open && <div className="mt-3 space-y-2" style={{ animation: "fin-rise .3s both" }}>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">Cobrar de novo depois de
          <select value={days} onChange={(e) => setDays(e.target.value)} onBlur={save} aria-label="Dias para cobrar de novo" className="rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs text-foreground"><option value="">não avisar</option>{[1, 2, 3, 5, 7, 14].map((d) => <option key={d} value={d}>{d} dia{d === 1 ? "" : "s"}</option>)}</select></label>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 500))} onBlur={save} rows={3} placeholder="Mensagem pronta para cobrar (ex.: Oi! Conseguiu me enviar os nomes para eu criar os acessos?)" aria-label="Mensagem de cobrança" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs outline-none placeholder:text-muted-foreground/50 focus:border-amber/50" />
      </div>}
    </div>
  );
}
