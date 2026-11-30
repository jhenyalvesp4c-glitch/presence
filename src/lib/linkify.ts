/** Separa um texto em pedaços comuns e endereços (http/https), para os endereços virarem links clicáveis. */
export type Piece = { text: string; url?: string };

export function splitLinks(text: string): Piece[] {
  const out: Piece[] = [];
  const re = /https?:\/\/[^\s<>"']+/gi;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    // pontuação colada no fim do endereço não faz parte dele
    const url = m[0].replace(/[.,;:!?)\]}]+$/, "");
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: url, url });
    last = m.index + url.length;
    re.lastIndex = last;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
