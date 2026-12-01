/** O campo "local" do compromisso aceita até 200 caracteres. Se colarem o convite inteiro (texto longo com o link do Meet), o link fica no local e o texto vai para os detalhes. */
export const PLACE_MAX = 200, NOTES_MAX = 2000;
export function splitPlace(place: string, notes: string): { place: string; notes: string } {
  const p = place.trim(), n = notes.trim();
  if (p.length <= PLACE_MAX) return { place: p, notes: n.slice(0, NOTES_MAX) };
  const url = /https?:\/\/[^\s<>"')]+/i.exec(p)?.[0] ?? "";
  const short = url && url.length <= PLACE_MAX ? url : `${p.slice(0, PLACE_MAX - 1).trimEnd()}…`;
  const rest = p === short ? "" : p;
  return { place: short, notes: [n, rest].filter(Boolean).join("\n\n").slice(0, NOTES_MAX) };
}
