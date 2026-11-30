import { useMemo, type CSSProperties } from "react";

const PALETTE = ["--cyan", "--violet", "--emerald", "--amber", "--pink"] as const;
const chipStyle = (c: string): CSSProperties => ({ color: `var(${c})`, borderColor: `color-mix(in oklab, var(${c}) 55%, transparent)`, background: `color-mix(in oklab, var(${c}) 14%, transparent)`, boxShadow: `0 0 22px -8px var(${c})` });

/** Uma lista de tags escrita assim: "[Pedagogia] [Administração] …" vira etiquetas coloridas (cada uma de uma cor). */
export function parseLeadingTags(text: string): { tags: string[]; rest: string } | null {
  const m = /^\s*((?:\[[^\]\n]{1,40}\]\s*){2,})/.exec(text);
  if (!m) return null;
  const tags = [...m[1]!.matchAll(/\[([^\]\n]{1,40})\]/g)].map((x) => x[1]!.trim());
  return { tags, rest: text.slice(m[0].length).replace(/^[.:;,\s]+/, "") };
}

/** Trechos entre colchetes dentro de uma frase ([seu nome], [cidade]) são campos para trocar: aparecem destacados, sem os colchetes. */
function inline(text: string) {
  return text.split(/(\[[^\]\n]{1,40}\])/g).map((part, i) => /^\[[^\]\n]+\]$/.test(part)
    ? <span key={i} title="Troque pelo seu" className="rounded-md border border-dashed border-violet/60 bg-violet/10 px-1.5 font-medium text-violet">{part.slice(1, -1)}</span>
    : <span key={i}>{part}</span>);
}

export function BracketText({ text }: { text: string }) {
  const lead = useMemo(() => parseLeadingTags(text), [text]);
  if (!lead) return <div className="whitespace-pre-wrap">{inline(text)}</div>;
  return (
    <div data-testid="tags-do-exemplo">
      <div className="flex flex-wrap gap-2.5">
        {lead.tags.map((t, i) => <span key={`${t}-${i}`} className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[0.82em] font-semibold tracking-wide" style={chipStyle(PALETTE[i % PALETTE.length]!)}><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />{t}</span>)}
      </div>
      {lead.rest && <p className="mt-4 text-[0.85em] leading-snug text-foreground/85">{inline(lead.rest)}</p>}
    </div>
  );
}
