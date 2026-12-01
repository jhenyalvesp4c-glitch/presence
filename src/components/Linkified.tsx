import { ExternalAnchor } from "@/components/ExternalLink";
import { splitLinks } from "@/lib/linkify";

/** Texto em que os endereços (https://…) viram links que abrem em outra aba. */
export function Linkified({ text, className = "" }: { text: string; className?: string }) {
  return <span className={className}>{splitLinks(text).map((p, i) => p.url ? <ExternalAnchor key={i} href={p.url} className="break-all text-cyan underline decoration-cyan/40 underline-offset-2 transition hover:decoration-cyan">{p.text}</ExternalAnchor> : <span key={i}>{p.text}</span>)}</span>;
}
