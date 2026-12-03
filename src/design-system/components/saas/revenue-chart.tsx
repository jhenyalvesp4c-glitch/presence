/* FX: RevenueChart — gráfico de linha (Recharts) com tema da biblioteca e animação ligada ao interruptor de movimento.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

import { useDs } from "../../hooks/ds-provider";

const chartData = [
  { day: "01", revenue: 3200 },
  { day: "05", revenue: 4800 },
  { day: "10", revenue: 4100 },
  { day: "15", revenue: 7200 },
  { day: "20", revenue: 6400 },
  { day: "25", revenue: 9100 },
  { day: "30", revenue: 11200 },
];
export function RevenueChart({ period }: { period: string }) {
  const { motionEnabled } = useDs();
  const data = period === "7 dias" ? chartData.slice(-4) : chartData;
  return (
    <div
      className="h-56 w-full mt-6"
      role="img"
      aria-label={`Evolução da receita nos últimos ${period}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 12, top: 12, bottom: 0 }}>
          <CartesianGrid stroke="var(--ds-grid)" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="var(--ds-muted-foreground)"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 9 }}
          />
          <YAxis
            stroke="var(--ds-muted-foreground)"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 9 }}
            width={40}
            tickFormatter={(value) => `${Number(value) / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              background: "var(--ds-popover)",
              border: "1px solid var(--ds-border)",
              borderRadius: 6,
              color: "var(--ds-foreground)",
              fontSize: 11,
            }}
            labelFormatter={(label) => `Dia ${label}`}
            formatter={(value) => [`R$ ${Number(value).toLocaleString("pt-BR")}`, "Receita"]}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="var(--ds-primary)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "var(--ds-primary)" }}
            isAnimationActive={motionEnabled}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
