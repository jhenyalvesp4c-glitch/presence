/** Post-it flutuante: lista de lembretes rápidos (sem React, para testar). */
export type StickyItem = { id: string; text: string; done: boolean };
export const MAX_ITEMS = 60;
export const MAX_TEXT = 200;

export function sanitizeItems(raw: unknown): StickyItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x): StickyItem[] => {
    const o = x as Partial<StickyItem> | null;
    return o && typeof o.id === "string" && typeof o.text === "string" && o.text.trim() ? [{ id: o.id, text: o.text.trim().slice(0, MAX_TEXT), done: !!o.done }] : [];
  }).slice(0, MAX_ITEMS);
}
const uid = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
/** Novos lembretes entram no topo. */
export const addItem = (items: StickyItem[], text: string): StickyItem[] => (text.trim() ? sanitizeItems([{ id: uid(), text, done: false }, ...items]) : items);
export const toggleItem = (items: StickyItem[], id: string): StickyItem[] => items.map((i) => (i.id === id ? { ...i, done: !i.done } : i));
export const removeItem = (items: StickyItem[], id: string): StickyItem[] => items.filter((i) => i.id !== id);
export const clearDone = (items: StickyItem[]): StickyItem[] => items.filter((i) => !i.done);
export const editItem = (items: StickyItem[], id: string, text: string): StickyItem[] => (text.trim() ? items.map((i) => (i.id === id ? { ...i, text: text.trim().slice(0, MAX_TEXT) } : i)) : removeItem(items, id));
