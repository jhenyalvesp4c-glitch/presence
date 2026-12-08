/** Modo foco: o Orion não FALA os avisos (lembretes, WhatsApp). Eles continuam aparecendo na tela. Guarda até quando fica em silêncio. */
import { useEffect, useSyncExternalStore } from "react";

const KEY = "presence.voz.foco";
/** Valor para "até eu desligar". */
export const FOREVER = 8_640_000_000_000_000;
const listeners = new Set<() => void>();
const read = (): number => { try { const n = Number(localStorage.getItem(KEY)); return Number.isFinite(n) && n > 0 ? n : 0; } catch { return 0; } };

/** Em silêncio agora? */
export const isQuiet = (now = Date.now()): boolean => read() > now;
/** Até quando (0 = desligado). */
export const quietUntil = (): number => { const u = read(); return u > Date.now() ? u : 0; };
/** `minutes`: minutos de silêncio; "sempre": até desligar; 0: volta a falar. */
export function setQuiet(minutes: number | "sempre"): void {
  const until = minutes === "sempre" ? FOREVER : minutes > 0 ? Date.now() + minutes * 60_000 : 0;
  try { if (until) localStorage.setItem(KEY, String(until)); else localStorage.removeItem(KEY); } catch { /* sem armazenamento: vale só até recarregar */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); window.addEventListener("storage", f); return () => { listeners.delete(f); window.removeEventListener("storage", f); }; };

/** Para a interface: `until` (0 = falando normalmente) e atualiza sozinho quando o tempo acaba. */
export function useQuiet(): { quiet: boolean; until: number; forever: boolean } {
  const until = useSyncExternalStore(subscribe, quietUntil, () => 0);
  useEffect(() => {
    if (!until || until === FOREVER) return;
    const t = setTimeout(() => listeners.forEach((f) => f()), Math.min(until - Date.now() + 200, 2_000_000_000));
    return () => clearTimeout(t);
  }, [until]);
  return { quiet: until > 0, until, forever: until === FOREVER };
}
