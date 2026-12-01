/** Link do grupo do WhatsApp de um cliente. Só aceita endereços do próprio WhatsApp (convite de grupo ou wa.me); devolve "" se não for um. */
export function normWhatsappUrl(input: string): string {
  const s = input.trim().replace(/\s+/g, "");
  if (!s) return "";
  const raw = /^whatsapp:\/\/(?:chat\?code=[A-Za-z0-9]{10,40}|send\?[A-Za-z0-9=&%+._-]{1,200})$/i.exec(s)?.[0]; if (raw) return raw;
  if (/^[A-Za-z0-9]{20,26}$/.test(s)) return `https://chat.whatsapp.com/${s}`;
  const m = /^(?:https?:\/\/)?((?:chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com)\/[^\s<>"']+)$/i.exec(s);
  return m ? `https://${m[1]}`.slice(0, 300) : "";
}

/** Código do convite de grupo (a parte final de chat.whatsapp.com/CÓDIGO ou whatsapp://chat?code=CÓDIGO). */
export const inviteCode = (url: string): string => /chat\.whatsapp\.com\/([A-Za-z0-9]+)/i.exec(url)?.[1] ?? /^whatsapp:\/\/chat\?code=([A-Za-z0-9]+)/i.exec(url)?.[1] ?? "";

/** Endereço que abre o aplicativo do WhatsApp instalado no computador (não o WhatsApp Web). Sem aplicativo, cai no link normal. */
export function whatsappAppUrl(url: string): string {
  const u = normWhatsappUrl(url); if (!u) return "";
  if (/^whatsapp:\/\//i.test(u)) return u; // já é o endereço do aplicativo: usa do jeito que foi colado
  const code = inviteCode(u); if (code) return `whatsapp://chat?code=${code}`;
  const phone = /wa\.me\/(\+?\d{6,20})/i.exec(u)?.[1]?.replace("+", ""); if (phone) return `whatsapp://send?phone=${phone}`;
  return u;
}

export type WaGroup = { jid: string; nome: string; code: string | null; admin: boolean };
export type GroupMatch = { clientId: string; clientName: string; group: WaGroup | null; reason: "ok" | "sem-grupo" | "varios" | "sem-link" };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "p4c", "crm", "grupo", "suporte", "treinamento", "implantacao", "ltda", "me", "sa"]);
const toks = (s: string) => norm(s).split(" ").filter((t) => t.length > 1 && !STOP.has(t));

/** Casa cada cliente com o grupo cujo nome contém o nome do cliente (ou quase todas as suas palavras). Se mais de um grupo serve, não decide. */
export function matchGroups(clients: { id: string; name: string }[], groups: WaGroup[]): GroupMatch[] {
  return clients.map((c) => {
    const key = norm(c.name), ct = toks(c.name);
    if (!ct.length) return { clientId: c.id, clientName: c.name, group: null, reason: "sem-grupo" as const };
    const hits = groups.filter((g) => { const gn = norm(g.nome); if (!gn) return false; if (gn.includes(key)) return true; const gt = new Set(toks(g.nome)); return ct.every((t) => gt.has(t)); });
    if (!hits.length) return { clientId: c.id, clientName: c.name, group: null, reason: "sem-grupo" as const };
    if (hits.length > 1) return { clientId: c.id, clientName: c.name, group: null, reason: "varios" as const };
    const g = hits[0]!;
    return { clientId: c.id, clientName: c.name, group: g, reason: g.code ? ("ok" as const) : ("sem-link" as const) };
  });
}
