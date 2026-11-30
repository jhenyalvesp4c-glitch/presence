/** "Hoje", "Amanhã", "Em 3 dias"… para destacar o que vem aí (datas no formato AAAA-MM-DD). */
export type RelDay = { label: string; tone: "hoje" | "amanha" | "semana" | "depois"; days: number };

const MS = 86400000;
const at = (iso: string) => new Date(`${iso}T12:00:00`).getTime();

export function relDay(iso: string, todayIso: string): RelDay {
  const days = Math.round((at(iso) - at(todayIso)) / MS);
  if (days <= 0) return { label: days === 0 ? "Hoje" : days === -1 ? "Ontem" : `há ${-days} dias`, tone: "hoje", days };
  if (days === 1) return { label: "Amanhã", tone: "amanha", days };
  if (days <= 7) return { label: `Em ${days} dias`, tone: "semana", days };
  return { label: days < 30 ? `Em ${days} dias` : `${Math.round(days / 30)} ${Math.round(days / 30) === 1 ? "mês" : "meses"}`, tone: "depois", days };
}
