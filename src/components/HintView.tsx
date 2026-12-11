/** Mostra o "Como fazer" de um passo organizado em blocos (O que fazer / Onde / Ligar / Mensagem…), sem mudar o texto salvo.
 *  Formato: linhas "Rótulo: texto"; itens com "- " ou "• " (os do tipo "Campo: valor" viram linhas de formulário); blocos ``` viram caixas com botão Copiar. */
import { copyText } from "@/lib/clipboard";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

const TONES: { re: RegExp; tone: string }[] = [
  { re: /^o que fazer/i, tone: "violet" }, { re: /^onde/i, tone: "cyan" }, { re: /^ligar \/ deixar/i, tone: "amber" }, { re: /^ligar/i, tone: "emerald" },
  { re: /^deixar de fora/i, tone: "pink" }, { re: /^(antes|regra de ouro|aten[cç][ãa]o|importante|cuidado)/i, tone: "amber" },
  { re: /^(mensagem|texto|resposta|pergunta|sem ia|com ia|quando|ent[ãa]o)/i, tone: "pink" }, { re: /^(campos|preencher|criar|configurar)/i, tone: "violet" },
];
const toneOf = (label: string) => TONES.find((t) => t.re.test(label))?.tone ?? "violet";
type Block = { label: string; tone: string; text: string; items: string[]; codes: { title: string; body: string }[] };

function parse(hint: string): Block[] | null {
  const out: Block[] = []; let cur: Block | null = null, any = false, fence: string[] | null = null, fenceTitle = "";
  const ensure = () => cur ?? (cur = out[out.push({ label: "", tone: "violet", text: "", items: [], codes: [] }) - 1]!);
  for (const raw of hint.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      if (fence) { ensure().codes.push({ title: fenceTitle, body: fence.join("\n") }); fence = null; fenceTitle = ""; } else { fence = []; fenceTitle = line.slice(3).trim(); }
      continue;
    }
    if (fence) { fence.push(raw.replace(/\s+$/, "")); continue; }
    if (!line) continue;
    const bullet = /^[•\-]\s+/.test(line), m = !bullet ? line.match(/^([A-ZÀ-Ú][^:\n]{1,32}):\s*(.*)$/) : null;
    if (m) { any = true; const lab = m[1]!.replace(/\s*\(.*\)\s*$/, "").replace(/\s*\/\s*/g, " ou ").trim(); cur = { label: lab, tone: toneOf(m[1]!.trim()), text: m[2]!, items: [], codes: [] }; out.push(cur); continue; }
    if (bullet) { any = true; ensure().items.push(line.replace(/^[•\-]\s+/, "")); continue; }
    const c = ensure(); c.text = `${c.text} ${line}`.trim();
  }
  if (fence && cur) (cur as Block).codes.push({ title: fenceTitle, body: fence.join("\n") });
  return any || out.some((b) => b.codes.length) ? out : null;
}
/** [não verificado] / "a confirmar" vira uma pílula âmbar. */
const flag = (s: string): ReactNode[] => s.split(/(\[não verificado\]|\[a confirmar\])/gi).map((p, i) => /^\[(não verificado|a confirmar)\]$/i.test(p) ? <span key={i} className="mx-0.5 rounded-full border border-amber/40 bg-amber/10 px-1.5 py-px text-[0.6rem] text-amber">a confirmar</span> : <span key={i}>{p}</span>);
/** "A; B; C" com 2 ou mais itens vira lista. */
const split = (t: string) => { const parts = t.split(/;\s+/).map((x) => x.replace(/\.$/, "").trim()).filter(Boolean); return parts.length >= 2 ? parts : null; };
/** Chave liga/desliga (só visual): mostra se o passo pede para ATIVAR ou DESATIVAR algo. */
const ON_RE = /^(sempre |somente |apenas )?(ativad[oa]s?|ativo|ligad[oa]s?|habilitad[oa]s?|marcad[oa]s?)\b/i, OFF_RE = /^(sempre |somente |apenas )?(desativad[oa]s?|desligad[oa]s?|desabilitad[oa]s?|desmarcad[oa]s?|inativo)\b/i;
const ON_KEY = /^(ativar|ligar|habilitar|marcar|deixar (ativad|ligad|habilitad|marcad))/i, OFF_KEY = /^(desativar|desligar|desabilitar|desmarcar|deixar (desativad|desligad|desabilitad|desmarcad))/i;
const toggleOf = (k: string, v: string): boolean | null => OFF_RE.test(v) || OFF_KEY.test(k) ? false : ON_RE.test(v) || ON_KEY.test(k) ? true : null;
function Switch({ on }: { on: boolean }) {
  return (
    <span role="img" aria-label={on ? "Ativado" : "Desativado"} data-testid={on ? "chave-ativada" : "chave-desativada"} className={`relative inline-block h-[15px] w-[27px] shrink-0 rounded-full transition ${on ? "bg-gradient-to-r from-violet to-pink shadow-[0_0_12px_-2px_var(--violet)]" : "bg-white/12 ring-1 ring-white/15"}`}>
      <span className={`absolute top-[2px] h-[11px] w-[11px] rounded-full bg-white shadow transition-all ${on ? "left-[14px]" : "left-[2px] opacity-70"}`} />
    </span>);
}
const kv = (s: string) => { const m = s.match(/^([^:]{1,40}):\s+(.+)$/); return m ? { k: m[1]!, v: m[2]! } : null; };
const dot = (b: Block) => <span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full opacity-70" style={{ background: "var(--glow)" }} data-t={b.tone} />;

function CodeBox({ code }: { code: { title: string; body: string } }) {
  const [done, setDone] = useState(false);
  const copy = () => { void copyText(code.body).then((ok) => { if (ok) { setDone(true); setTimeout(() => setDone(false), 1600); } }); };
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/30" data-testid="como-fazer-texto">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1"><span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">{code.title || "Texto"}</span>
        <button type="button" onClick={copy} aria-label={`Copiar ${code.title || "texto"}`} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] text-violet transition hover:bg-violet/10">{done ? <><Check size={11} /> Copiado</> : <><Copy size={11} /> Copiar</>}</button></div>
      <pre className="whitespace-pre-wrap break-words px-3 py-2.5 font-sans text-xs leading-relaxed text-foreground/85">{code.body}</pre>
    </div>);
}

/** Resumo de um "Como fazer" para mostrar de relance, sem abrir: onde fica, quantos textos para copiar, quantas chaves liga/desliga, se há aviso. */
export function hintFacts(hint: string): { where: string | null; texts: number; toggles: number; warn: boolean; unverified: boolean } {
  const blocks = parse(hint) ?? [];
  const onde = blocks.find((b) => b.label === "Onde");
  const where = onde ? onde.text.replace(/\.$/, "").split(/\s*>\s*/).filter(Boolean).slice(-2).join(" › ") || null : null;
  const texts = blocks.reduce((n, b) => n + b.codes.length, 0);
  const toggles = blocks.reduce((n, b) => n + b.items.map(kv).filter((p) => p && toggleOf(p.k, p.v) !== null).length, 0);
  const warn = blocks.some((b) => b.tone === "amber" && /^(antes|regra de ouro|aten|importante|cuidado)/i.test(b.label));
  return { where, texts, toggles, warn, unverified: /\[(não verificado|a confirmar)\]/i.test(hint) };
}

export function HintView({ hint, toggles = false }: { hint: string; toggles?: boolean }) {
  const blocks = parse(hint);
  if (!blocks) return <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{flag(hint)}</p>;
  return (
    <div className="space-y-3.5" data-testid="como-fazer">
      {blocks.map((b, i) => {
        const trail = b.label === "Onde" && b.text.includes(" > ") ? b.text.replace(/\.$/, "").split(/\s*>\s*/) : null;
        const list = !trail && /^(ligar|deixar de fora)/i.test(b.label) ? split(b.text) : null;
        const pairs = b.items.map(kv), allKv = b.items.length > 0 && pairs.every(Boolean);
        return (
          <div key={i} className="space-y-1.5" style={{ "--glow": `var(--${b.tone})` } as CSSProperties}>
            {b.label && <p className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.18em]" style={{ color: "var(--glow)" }}><span className="h-1 w-1 rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 8px var(--glow)" }} />{b.label}</p>}
            {trail ? <p className="flex flex-wrap items-center gap-1 text-xs">{trail.map((t, k) => <span key={k} className="flex items-center gap-1"><span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-foreground/90">{t}</span>{k < trail.length - 1 && <span className="text-muted-foreground/50">›</span>}</span>)}</p>
              : list ? <ul className="space-y-1">{list.map((x, k) => <li key={k} className="flex gap-2 text-xs leading-relaxed text-foreground/80">{dot(b)}<span>{flag(x)}</span></li>)}</ul>
              : b.text && <p className="text-xs leading-relaxed text-foreground/80">{flag(b.text)}</p>}
            {b.items.length > 0 && (allKv
              ? <dl className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.02]">{pairs.map((p, k) => { const sw = toggles ? toggleOf(p!.k, p!.v) : null; return <div key={k} className="grid grid-cols-[minmax(0,9rem)_1fr] gap-3 px-3 py-1.5 text-xs"><dt className="text-muted-foreground">{p!.k}</dt><dd className="flex min-w-0 items-start gap-2 break-words text-foreground/90">{sw !== null && <span className="mt-px"><Switch on={sw} /></span>}<span className="min-w-0">{flag(p!.v)}</span></dd></div>; })}</dl>
              : <ul className="space-y-1">{b.items.map((x, k) => <li key={k} className="flex gap-2 text-xs leading-relaxed text-foreground/80">{dot(b)}<span>{flag(x)}</span></li>)}</ul>)}
            {b.codes.map((c, k) => <CodeBox key={k} code={c} />)}
          </div>);
      })}
    </div>);
}
