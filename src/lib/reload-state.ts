/** Guarda onde você estava e devolve isso só quando a página é ATUALIZADA (F5): voltar para a mesma tela, aba e cliente. Navegar normalmente pelo menu não restaura nada. */
const PREFIX = "orion.recarga.";
/** Primeira leitura de cada chave: quando e o que foi devolvido (o React pode montar duas vezes seguidas em desenvolvimento). */
const first = new Map<string, { at: number; value: unknown }>();

export function wasReload(): boolean {
  try { const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined; return n?.type === "reload"; } catch { return false; }
}

/** Salva (ou apaga, com null) a posição atual. */
export function keepPlace(key: string, value: unknown): void {
  try { if (value === null || value === undefined) sessionStorage.removeItem(PREFIX + key); else sessionStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* sem armazenamento */ }
}

/** Posição guardada, só na primeira leitura depois de uma atualização da página; fora disso, null. */
export function restorePlace<T>(key: string, valid: (v: unknown) => v is T): T | null {
  const seen = first.get(key);
  if (seen) return Date.now() - seen.at < 3000 ? (seen.value as T | null) : null;
  let value: T | null = null;
  if (wasReload()) { try { const raw = sessionStorage.getItem(PREFIX + key); const v: unknown = raw ? JSON.parse(raw) : null; if (valid(v)) value = v; } catch { value = null; } }
  first.set(key, { at: Date.now(), value });
  return value;
}
