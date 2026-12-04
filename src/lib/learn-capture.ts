/** Auxiliares da gravação de tela: escolha dos prints e relógio. */
export type Frame = { blob: Blob; t: number; star: boolean };
export const stamp = (s: number) => { const t = Math.max(0, Math.floor(s)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60; return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(x).padStart(2, "0")}`; };

/** Fica com no máximo `n` imagens: primeiro os ⭐ (espalhados), depois completa com capturas espaçadas. Mantém a ordem do tempo. */
export function pickFrames(frames: Frame[], n: number): Frame[] {
  const spread = <T,>(l: T[], k: number): T[] => (l.length <= k ? l : Array.from({ length: k }, (_, i) => l[Math.round((i * (l.length - 1)) / Math.max(1, k - 1))]!));
  const stars = spread(frames.filter((f) => f.star), Math.min(5, n));
  const rest = spread(frames.filter((f) => !f.star), n - stars.length);
  return [...stars, ...rest].sort((a, b) => a.t - b.t);
}
