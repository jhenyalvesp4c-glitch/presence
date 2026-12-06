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

/** Cores de papel dos post-its (todas claras, com tinta escura). */
export const NOTE_COLORS = {
  amarelo: { label: "Amarelo", from: "#fff3a3", to: "#ffe978", ink: "#3d3208", fold: "#e9d25a" },
  rosa: { label: "Rosa", from: "#ffd3e2", to: "#ffb3cd", ink: "#4a1230", fold: "#e69bb6" },
  azul: { label: "Azul", from: "#cfe9ff", to: "#a9d6ff", ink: "#0f2c47", fold: "#8fbde8" },
  verde: { label: "Verde", from: "#d6f5c9", to: "#b5eca2", ink: "#16340d", fold: "#98d487" },
  laranja: { label: "Laranja", from: "#ffddb8", to: "#ffc78a", ink: "#43240a", fold: "#e8aa68" },
  lilas: { label: "Lilás", from: "#e6d9ff", to: "#d0bcff", ink: "#2a1650", fold: "#b8a2ef" },
} as const;
export type NoteColor = keyof typeof NOTE_COLORS;
export const COLOR_KEYS = Object.keys(NOTE_COLORS) as NoteColor[];
export const asColor = (c: unknown): NoteColor => (typeof c === "string" && c in NOTE_COLORS ? (c as NoteColor) : "amarelo");
export const MAX_NOTES = 8;

export type StickyNote = { noteId: string; color: NoteColor; title: string; items: StickyItem[] };
export const newNoteId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
/** Cor do próximo post-it: a primeira que ainda não está em uso. */
export const nextColor = (notes: StickyNote[]): NoteColor => COLOR_KEYS.find((c) => !notes.some((n) => n.color === c)) ?? COLOR_KEYS[notes.length % COLOR_KEYS.length]!;
