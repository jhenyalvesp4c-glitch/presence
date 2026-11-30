/** Agrupa etapas escritas de jeitos diferentes que são o mesmo caso ("Aguardando horário de funcionamento" e "Solicitei o horário de funcionamento"). Sem IA: compara as palavras que importam. */
export type EtapaEntry = { clientId: string; title: string };
export type EtapaGroup = { label: string; count: number; clientIds: string[]; titles: string[] };

const STOP = new Set(["de", "do", "da", "dos", "das", "para", "pra", "pro", "o", "a", "os", "as", "e", "com", "em", "no", "na", "nos", "nas", "um", "uma", "que", "ao", "aos", "por", "se", "ja", "ainda", "mais", "ou"]);
// palavras de "estado" (pedi, estou esperando…) não dizem qual é o assunto
const STATE = new Set(["aguardando", "aguardar", "aguardo", "aguardei", "esperando", "espero", "solicitar", "solicitei", "solicitado", "solicitando", "pedir", "pedi", "pedido", "pedindo", "retorno", "resposta", "responder", "estou", "estamos", "foi", "ser", "falta", "faltando"]);

const strip = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const stem = (w: string) => w.replace(/s$/, "").slice(0, 7);

/** As palavras que identificam o assunto da etapa. */
export function etapaTokens(title: string): string[] {
  const out = new Set<string>();
  for (const w of strip(title).split(/[^a-z0-9]+/)) { if (w.length < 3 || STOP.has(w) || STATE.has(w)) continue; out.add(stem(w)); }
  return [...out];
}

/** Mesmo caso: as mesmas palavras de assunto, ou muitas em comum (no mínimo 2, 2/3 da menor). */
export function sameEtapa(a: string[], b: string[]): boolean {
  if (!a.length || !b.length) return false;
  const bs = new Set(b), inter = a.filter((x) => bs.has(x)).length, min = Math.min(a.length, b.length);
  if (inter === a.length && inter === b.length) return true;
  return inter >= 2 && inter / min >= 2 / 3;
}

export function groupEtapas(entries: EtapaEntry[]): EtapaGroup[] {
  const freq = new Map<string, number>();
  for (const e of entries) freq.set(e.title.trim(), (freq.get(e.title.trim()) ?? 0) + 1);
  const titles = [...freq.keys()].sort((a, b) => freq.get(b)! - freq.get(a)! || a.localeCompare(b, "pt-BR"));
  const groups: { rep: string[]; titles: string[] }[] = [];
  for (const t of titles) {
    const tok = etapaTokens(t), g = groups.find((x) => sameEtapa(x.rep, tok) || (!tok.length && x.titles[0] === t));
    if (g) g.titles.push(t); else groups.push({ rep: tok, titles: [t] });
  }
  return groups.map((g) => {
    const set = new Set(g.titles), clientIds = [...new Set(entries.filter((e) => set.has(e.title.trim())).map((e) => e.clientId))];
    return { label: g.titles[0]!, count: clientIds.length, clientIds, titles: g.titles };
  }).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR"));
}
