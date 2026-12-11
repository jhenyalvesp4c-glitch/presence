/** Passo de espera da implantação: "Solicitei" → Aguardando → cobranças ("Cobrei") → "Recebi". Mostra quantas vezes e quando, e copia a mensagem pronta. */
import { copyText } from "@/lib/clipboard";
import { Bell, BellRing, Check, Copy, Hourglass, Loader2, MoreHorizontal, Pencil, Send, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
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

/** Selo de estado para o topo do bloco de implantação (canto direito): "Aguardando" ou, quando passou o prazo, "Cobrar hoje". */
export function ChaseBadge({ chase }: { chase: Chase }) {
  if (!chase.enabled || !chase.requested) return null;
  const now = Date.now(), title = `Solicitado ${agoLabel(chase.requestedAt!, now)}${chase.count > 0 ? ` · cobrado ${chase.count}×` : " · ainda não cobrado"}`;
  return chase.due
    ? <span title={title} data-testid="cobranca-selo" className="relative inline-flex items-center gap-1 rounded-full border border-rose-400/60 bg-rose-400/15 px-2.5 py-0.5 text-[0.62rem] font-semibold normal-case tracking-normal text-rose-200 shadow-[0_0_14px_-4px_rgb(251_113_133)]"><span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-300" />Cobrar hoje</span>
    : <span title={title} data-testid="cobranca-selo" className="inline-flex items-center gap-1 rounded-full border border-amber/50 bg-amber/10 px-2.5 py-0.5 text-[0.62rem] font-semibold normal-case tracking-normal text-amber"><Hourglass size={10} />Aguardando</span>;
}

const NODE = {
  done: { amber: "border-amber bg-amber text-background", emerald: "border-emerald bg-emerald text-background", cyan: "border-cyan bg-cyan text-background" },
  active: { amber: "border-amber bg-amber/20 text-amber", rose: "border-rose-300 bg-rose-400/25 text-rose-200", emerald: "border-emerald bg-emerald/15 text-emerald" },
} as const;

/** Linha de 3 etapas: Pedido → Cobrança → Recebido. Mostra de relance o que já foi feito e o que falta. */
function ChaseSteps({ chase }: { chase: Chase }) {
  const now = Date.now(), cobrado = chase.count > 0;
  const nodes = [
    { label: "Pedido", sub: agoLabel(chase.requestedAt!, now), dot: NODE.done.cyan, icon: <Check size={10} strokeWidth={3} />, line: true },
    cobrado
      ? { label: "Cobrança", sub: `${chase.count}× · ${agoLabel(chase.last!, now)}`, dot: chase.due ? NODE.active.rose : NODE.done.amber, icon: chase.due ? <BellRing size={10} /> : <Check size={10} strokeWidth={3} />, line: false, pulse: chase.due }
      : { label: "Cobrança", sub: chase.due ? "hora de cobrar" : "ainda não", dot: chase.due ? NODE.active.rose : "border-white/25 text-transparent", icon: chase.due ? <BellRing size={10} /> : null, line: false, pulse: chase.due },
    { label: "Recebido", sub: "aguardando", dot: "border-emerald/40 text-transparent", icon: null, line: false },
  ];
  return (
    <ol className="grid grid-cols-3" data-testid="cobranca-etapas" aria-label="Andamento da solicitação">
      {nodes.map((n, i) => (
        <li key={n.label} className="min-w-0">
          <div className="flex items-center">
            <span className={`relative grid h-5 w-5 shrink-0 place-items-center rounded-full border ${n.dot}`}>
              {"pulse" in n && n.pulse && <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-full border border-rose-300 opacity-60" />}{n.icon}
            </span>
            {i < nodes.length - 1 && <i aria-hidden className={`mx-1 h-px flex-1 ${i === 0 ? (cobrado || chase.due ? "bg-gradient-to-r from-cyan to-amber/70" : "bg-gradient-to-r from-cyan/70 to-white/15") : "bg-gradient-to-r from-amber/50 to-white/10"}`} />}
          </div>
          <p className="mt-1 text-[0.66rem] font-semibold leading-none">{n.label}</p>
          <p className="mt-0.5 truncate text-[0.6rem] text-muted-foreground">{n.sub}</p>
        </li>))}
    </ol>);
}

/** Menu "⋯": ações raras (desfazer) fora do caminho, para a tela ficar limpa. */
function MoreMenu({ items }: { items: { label: string; testid: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", h);
    return () => window.removeEventListener("pointerdown", h);
  }, [open]);
  if (items.length === 0) return null;
  return (
    <div ref={ref} className="relative ml-auto">
      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} aria-label="Mais opções" aria-expanded={open} data-testid="cobranca-mais" className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:border-white/30 hover:text-foreground"><MoreHorizontal size={13} /></button>
      {open && <div role="menu" className="absolute bottom-full right-0 z-20 mb-1 w-52 overflow-hidden rounded-xl border border-white/15 bg-[oklch(0.16_0.04_275)]/95 p-1 shadow-xl backdrop-blur" style={{ animation: "fin-rise .2s both" }}>
        {items.map((it) => <button key={it.testid} type="button" role="menuitem" data-testid={it.testid} onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick(); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[0.7rem] text-muted-foreground transition hover:bg-white/10 hover:text-foreground"><Undo2 size={11} />{it.label}</button>)}
      </div>}
    </div>);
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
    <div className="mt-2.5 space-y-2.5" data-testid="cobranca-linha" onClick={stop}>
      <ChaseSteps chase={chase} />
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={(e) => { stop(e); copyChaseMsg(chase.msg); }} title="Copiar a mensagem pronta para enviar ao cliente" data-testid="cobranca-copiar" className={`${pill} border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/20`}><Copy size={10} />Copiar mensagem</button>
        <button type="button" disabled={busy} onClick={(e) => { stop(e); onChase(); }} title="Registrar que você cobrou o cliente agora" data-testid="cobrei" className={`${pill} ${chase.due ? "border-amber bg-amber text-background hover:brightness-110" : "border-amber/50 text-amber hover:bg-amber/10"}`}><BellRing size={10} />Cobrei</button>
        <button type="button" disabled={busy} onClick={(e) => { stop(e); onReceive(); }} title="O cliente respondeu: conclui esta etapa" data-testid="recebi" className={`${pill} border-emerald/50 text-emerald hover:bg-emerald/10`}><Check size={10} />Recebi</button>
        {onSaveMsg && <MsgEditor msg={chase.msg} onSave={onSaveMsg} />}
        <MoreMenu items={[
          ...(chase.count > 0 ? [{ label: "Desfazer última cobrança", testid: "desfazer-cobranca", onClick: onUndoChase }] : []),
          { label: "Desfazer solicitação", testid: "desfazer-solicitacao", onClick: () => { if (window.confirm("Desfazer a solicitação? O passo volta para “A fazer” e o histórico de cobranças deste passo é apagado.")) onUndoRequest(); } },
        ]} />
      </div>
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
