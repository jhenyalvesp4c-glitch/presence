/** Link do grupo do WhatsApp de um cliente. Só aceita endereços do próprio WhatsApp (convite de grupo ou wa.me); devolve "" se não for um. */
export function normWhatsappUrl(input: string): string {
  const s = input.trim().replace(/\s+/g, "");
  if (!s) return "";
  if (/^[A-Za-z0-9]{20,26}$/.test(s)) return `https://chat.whatsapp.com/${s}`;
  const m = /^(?:https?:\/\/)?((?:chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com)\/[^\s<>"']+)$/i.exec(s);
  return m ? `https://${m[1]}`.slice(0, 300) : "";
}
