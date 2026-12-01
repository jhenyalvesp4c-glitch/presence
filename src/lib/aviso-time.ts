/** "01/12 · 15:35" (horário de Brasília) para mostrar quando um aviso foi escrito; vazio se não há data. */
export function avisoWhen(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p["day"]}/${p["month"]} · ${p["hour"]}:${p["minute"]}`;
}
