/** Passo de espera da implantação: "Solicitei" → Aguardando → cobranças ("Cobrei") → "Recebi". Mostra quantas vezes e quando, e copia a mensagem pronta. */
import { copyText } from "@/lib/clipboard";
import { Bell, BellRing, Check, Copy, Hourglass, Loader2, Pencil, Send, Undo2, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { toast } from "sonner";

import { agoLabel, chaseInfo } from "@/lib/setup";

export const copyChaseMsg = (msg: string) => {
  if (!msg.trim()) { toast.info("Este passo ainda não tem mensagem pronta. Escreva uma em “Configurar cobrança”."); return; }
  void copyText(msg).then((ok) => (ok ? toast.success("Mensagem copiada") : toast.error("Não consegui copiar.")));
};

type Chase = { enabled: boolean; requested: boolean; requestedAt: string | null; count: number; last: string | null; due: boolean; msg: string };
const pill = "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.66rem] transition disabled:opacity-50";

/** Bloco compacto (card do cliente): Solicitei → Aguardando (+ Cobrei, copiar, Recebi). */
/** Editor da mensagem pronta só deste cliente (lápis ao lado de copiar). */
function MsgEditor({ msg, onSave }: { msg: string; onSave: (m: string) => void }) {
  const [open, setOpen] = useState(false), [v, setV] = useState(msg);
  const stop = (e: MouseEvent) => e.stopPropagation();
  return (<>
    <button type="button" onClick={(e) => { stop(e); setV(msg); setOpen((o) => !o); }} aria-label="Editar mensagem pronta" title="Editar a mensagem deste cliente" data-testid="cobranca-editar-msg" className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:text-foreground"><Pencil size={11} /></button>
    {open && <div className="basis-full space-y-1.5" onClick={stop} style={{ animation: "fin-rise .25s both" }}>
      <textarea value={v} onChange={(e) => setV(e.target.value.slice(0, 500))} rows={3} autoFocus placeholder="Mensagem pronta (ex.: Oi! Conseguiu me enviar os nomes para eu criar os acessos?)" aria-label="Mensagem pronta deste cliente" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs outline-none placeholder:text-muted-foreground/50 focus:border-cyan/50" />
      <div className="flex items-center gap-2"><button type="button" onClick={(e) => { stop(e); onSave(v); setOpen(false); }} data-testid="cobranca-salvar-msg" className={`${pill} border-cyan/50 text-cyan hover:bg-cyan/10`}><Check size={10} />Salvar</button><button type="button" onClick={(e) => { stop(e); setOpen(false); }} className="text-[0.66rem] text-muted-foreground hover:text-foreground">Cancelar</button><span className="text-[0.6rem] text-muted-foreground">vale só para este cliente</span></div>
    </div>}
  </>);
}

export function ChaseLine({ chase, onRequest, onChase, onReceive, onUndoChase, onUndoRequest, onSaveMsg, busy }: { chase: Chase; onRequest: () => void; onChase: () => void; onReceive: () => void; onUndoChase: () => void; onUndoRequest: () => void; onSaveMsg?: (m: string) => void; busy?: boolean }) {
  if (!chase.enabled) return null;
  const stop = (e: MouseEvent) => e.stopPropagation(), now = Date.now();
  if (!chase.requested) return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="cobranca-linha" onClick={stop}>
      <button type="button" disabled={busy} onClick={(e) => { stop(e); onRequest(); }} data-testid="solicitei" className={`${pill} border-cyan/50 text-cyan hover:bg-cyan/10`}>{busy ? <Loader2 size={10} className="animate-spin" /> : <Send size={10} />}Solicitei</button>
      <button type="button" onClick={(e) => { stop(e); copyChaseMsg(chase.msg); }} aria-label="Copiar mensagem" title="Copiar mensagem pronta" className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:text-foreground"><Copy size={11} /></button>
      {onSaveMsg && <MsgEditor msg={chase.msg} onSave={onSaveMsg} />}
    </div>);
  return (
    <div className="mt-2 space-y-1.5" data-testid="cobranca-linha" onClick={stop}>
      <p className="flex flex-wrap items-center gap-1.5 text-[0.68rem]"><span className="inline-flex items-center gap-1 rounded-full bg-amber/15 px-2 py-0.5 font-semibold text-amber"><Hourglass size={10} />Aguardando</span>{chase.due && <span className="rounded-full bg-amber/25 px-2 py-0.5 font-semibold text-amber">Cobrar hoje</span>}<span className="text-muted-foreground">solicitado {agoLabel(chase.requestedAt!, now)}{chase.count > 0 ? ` · cobrado ${chase.count}× (última ${agoLabel(chase.last!, now)})` : " · ainda não cobrado"}</span></p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" disabled={busy} onClick={(e) => { stop(e); onChase(); }} data-testid="cobrei" className={`${pill} border-amber/50 text-amber hover:bg-amber/10`}><BellRing size={10} />Cobrei</button>
        <button type="button" disabled={busy} onClick={(e) => { stop(e); onReceive(); }} data-testid="recebi" className={`${pill} border-emerald/50 text-emerald hover:bg-emerald/10`}><Check size={10} />Recebi</button>
        <button type="button" onClick={(e) => { stop(e); copyChaseMsg(chase.msg); }} aria-label="Copiar mensagem de cobrança" title="Copiar mensagem pronta" data-testid="cobranca-copiar" className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:text-foreground"><Copy size={11} /></button>
        {onSaveMsg && <MsgEditor msg={chase.msg} onSave={onSaveMsg} />}
      </div>
      <p className="flex flex-wrap items-center gap-x-3 text-[0.62rem] text-muted-foreground">
        {chase.count > 0 && <button type="button" disabled={busy} onClick={(e) => { stop(e); onUndoChase(); }} data-testid="desfazer-cobranca" className="inline-flex items-center gap-1 hover:text-foreground"><Undo2 size={9} />Desfazer última cobrança</button>}
        <button type="button" disabled={busy} onClick={(e) => { stop(e); if (window.confirm("Desfazer a solicitação? O passo volta para “A fazer” e o histórico de cobranças deste passo é apagado.")) onUndoRequest(); }} data-testid="desfazer-solicitacao" className="inline-flex items-center gap-1 hover:text-foreground"><Undo2 size={9} />Desfazer solicitação</button>
      </p>
    </div>);
}

/** Painel completo (modo guiado): estado, botões e configuração do prazo e da mensagem. */
export function ChasePanel({ chaseDays, chaseMsg, chaseLog, since, onRequest, onChase, onReceive, onUndoChase, onUndoRequest, onConfig, busy }: { chaseDays: number | null; chaseMsg: string; chaseLog: string[]; since: string | null; onRequest: () => void; onChase: () => void; onReceive: () => void; onUndoChase: (at: string) => void; onUndoRequest: () => void; onConfig: (days: number | null, msg: string) => void; busy?: boolean }) {
  const now = Date.now(), info = chaseInfo({ chaseDays, chaseLog }, since, now), [days, setDays] = useState(String(chaseDays ?? "")), [msg, setMsg] = useState(chaseMsg), [open, setOpen] = useState(false);
  const save = () => { const d = days === "" ? null : Number(days); if (d !== chaseDays || msg !== chaseMsg) onConfig(d, msg); };
  const sorted = [...chaseLog].sort(), fmt = (x: string) => new Date(x).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const btn = "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition disabled:opacity-50";
  return (
    <div className="rounded-2xl border border-amber/25 bg-amber/[0.05] p-4" data-testid="cobranca-painel">
      <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-2 text-xs font-semibold text-amber"><Bell size={13} /> Solicitação e cobranças{info.due && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[0.62rem]">cobrar hoje</span>}</p>
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-[0.68rem] text-muted-foreground hover:text-foreground">{open ? "Fechar" : "Configurar"}</button></div>
      {info.requested ? <>
        <p className="mt-1.5 text-sm"><b>Aguardando</b> · solicitado {agoLabel(info.requestedAt!, now)}{info.count ? <> · cobrado <b>{info.count}×</b> (última {agoLabel(info.last!, now)})</> : " · ainda não cobrado"}{info.enabled && <span className="text-xs text-muted-foreground"> · cobrar de novo a cada {chaseDays} dia{chaseDays === 1 ? "" : "s"}</span>}</p>
        <ul className="mt-1 space-y-0.5 text-[0.68rem] text-muted-foreground">{sorted.map((x, i) => <li key={x} className="flex items-center gap-1.5">{i === 0 ? "Solicitado" : `Cobrança ${i}`} · {fmt(x)}<button type="button" disabled={busy} onClick={() => { if (i === 0) { if (window.confirm("Desfazer a solicitação? O passo volta para “A fazer” e o histórico de cobranças é apagado.")) onUndoRequest(); } else onUndoChase(x); }} aria-label={i === 0 ? "Desfazer solicitação" : `Desfazer cobrança ${i}`} title={i === 0 ? "Desfazer solicitação" : "Desfazer esta cobrança"} data-testid={i === 0 ? "desfazer-solicitacao" : "desfazer-cobranca"} className="grid h-4 w-4 place-items-center rounded text-muted-foreground transition hover:text-destructive"><X size={10} /></button></li>)}</ul>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={onChase} data-testid="cobrei" className={`${btn} bg-amber/90 text-background hover:brightness-110`}>{busy ? <Loader2 size={12} className="animate-spin" /> : <BellRing size={12} />}Cobrei agora</button>
          <button type="button" disabled={busy} onClick={onReceive} data-testid="recebi" className={`${btn} border border-emerald/50 text-emerald hover:bg-emerald/10`}><Check size={12} />Recebi, concluir</button>
          <button type="button" onClick={() => copyChaseMsg(chaseMsg)} className={`${btn} border border-white/15 font-normal text-muted-foreground hover:text-foreground`}><Copy size={12} />Copiar mensagem</button>
        </div></> : <>
        <p className="mt-1.5 text-sm text-muted-foreground">Ainda não solicitado neste passo.</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={onRequest} data-testid="solicitei" className={`${btn} bg-cyan/90 text-background hover:brightness-110`}>{busy ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}Solicitei</button>
          <button type="button" onClick={() => copyChaseMsg(chaseMsg)} className={`${btn} border border-white/15 font-normal text-muted-foreground hover:text-foreground`}><Copy size={12} />Copiar mensagem</button>
        </div></>}
      {open && <div className="mt-3 space-y-2" style={{ animation: "fin-rise .3s both" }}>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">Cobrar de novo depois de
          <select value={days} onChange={(e) => setDays(e.target.value)} onBlur={save} aria-label="Dias para cobrar de novo" className="rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs text-foreground"><option value="">não avisar</option>{[1, 2, 3, 5, 7, 14].map((d) => <option key={d} value={d}>{d} dia{d === 1 ? "" : "s"}</option>)}</select></label>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 500))} onBlur={save} rows={3} placeholder="Mensagem pronta (ex.: Oi! Conseguiu me enviar os nomes para eu criar os acessos?)" aria-label="Mensagem de cobrança" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs outline-none placeholder:text-muted-foreground/50 focus:border-amber/50" />
      </div>}
    </div>
  );
}
