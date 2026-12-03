/* FX: MiniChart — mini gráfico SVG com a linha que se desenha (chart-draw).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
export function MiniChart() {
  return (
    <div className="ds-mini-chart">
      <div className="ds-chart-head">
        <div>
          Receita mensal
          <strong>
            R$ 24.580<span className="ds-text-emerald text-[8px] ml-3">↗ 12,8%</span>
          </strong>
        </div>
        <span className="ds-card-tag">30 DIAS</span>
      </div>
      <svg
        viewBox="0 0 230 65"
        className="ds-chart-svg"
        role="img"
        aria-label="Receita mensal em crescimento"
      >
        <path className="ds-chart-grid" d="M0 10H230M0 30H230M0 50H230" />
        <path
          className="ds-chart-area"
          d="M0 55L14 53L28 56L40 43L54 47L69 39L80 42L96 25L107 31L124 27L138 34L153 18L166 20L179 12L192 16L205 8L219 12L230 4V65H0Z"
        />
        <path
          className="ds-chart-line"
          d="M0 55L14 53L28 56L40 43L54 47L69 39L80 42L96 25L107 31L124 27L138 34L153 18L166 20L179 12L192 16L205 8L219 12L230 4"
        />
      </svg>
      <div className="flex justify-between text-[7px] ds-text-muted ds-font-mono">
        <span>01 NOV</span>
        <span>15 NOV</span>
        <span>30 NOV</span>
      </div>
    </div>
  );
}
