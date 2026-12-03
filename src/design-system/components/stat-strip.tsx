/* FX: StatStrip — faixa de números: 4 cards de destaque com ícone, gradientes alternados e elevação no hover.
 * Origem: Premium UI Lab, overview.tsx (<Reveal className="stat-strip">…). Markup e classes preservados; os números vêm por props. */
import type { LucideIcon } from "lucide-react";
import { Component, Layers3, Orbit, Zap } from "lucide-react";

import { Reveal } from "../effects/reveal";

export interface StatItem { value: string; label: string; icon: LucideIcon }
export const DEFAULT_STATS: StatItem[] = [
  { value: "24", label: "Componentes interativos", icon: Component },
  { value: "06", label: "Coleções para explorar", icon: Layers3 },
  { value: "100%", label: "Feito para experimentar", icon: Orbit },
  { value: "∞", label: "Possibilidades criativas", icon: Zap },
];

export function StatStrip({ items = DEFAULT_STATS, delay = 0.12 }: { items?: StatItem[]; delay?: number }) {
  return (
    <Reveal className="ds-stat-strip" delay={delay}>
      {items.map((item) => (
        <div className="ds-stat-item" key={item.label}>
          <span className="ds-stat-icon">
            <item.icon size={16} />
          </span>
          <div>
            <strong>{item.value}</strong>
            <small>{item.label}</small>
          </div>
        </div>
      ))}
    </Reveal>
  );
}
