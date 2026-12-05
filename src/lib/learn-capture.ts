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

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
/** Limpa alucinações da transcrição: frases repetidas em sequência (o modelo "trava" em silêncio/ruído) e ecos do prompt. */
export function cleanTranscript(text: string): string {
  const parts = text.replace(/\s+/g, " ").split(/(?<=[.?!…])\s+/);
  const out: string[] = [];
  let last = "", run = 0;
  for (const p of parts) {
    const k = norm(p);
    if (!k || k === "portugues do brasil" || k === "legendas pela comunidade amara org") continue; // ecos conhecidos do modelo
    if (k === last) { if (++run >= 2) continue; } else { last = k; run = 0; }
    out.push(p);
  }
  return out.join(" ").replace(/\s+/g, " ").trim();
}
