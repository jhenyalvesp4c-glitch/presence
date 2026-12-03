/* FX: NavRail — marca flutuante + itens de navegação com indicador de layout compartilhado (spring 380/32) e brilho que cruza.
 * Origem: Premium UI Lab, lab-shell.tsx (.lab-brand e .lab-nav). Recorte do shell para usar a navegação sozinha, sem a barra fixa. */
import { motion } from "motion/react";
import { Hexagon, type LucideIcon } from "lucide-react";

import { useDs } from "../../hooks/ds-provider";

export interface NavRailItem { id: string; label: string; icon: LucideIcon; count?: number }

export function NavRail({ items, activeId, onSelect, title = "Premium UI", accent = "Lab", subtitle = "DESIGN. MOTION. EXPERIENCE." }: { items: NavRailItem[]; activeId: string; onSelect: (id: string) => void; title?: string; accent?: string; subtitle?: string }) {
  const { motionEnabled } = useDs();
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3" style={{ background: "var(--ds-sidebar)", width: 236, maxWidth: "100%" }}>
      <div className="ds-brand" style={{ height: 72, padding: "0 10px" }}>
        <span className="ds-brand-icon">
          <Hexagon size={22} strokeWidth={1.7} />
        </span>
        <span className="ds-brand-text">
          <strong>
            {title} <span className="ds-text-primary">{accent}</span>
          </strong>
          <small>{subtitle}</small>
        </span>
      </div>
      <nav className="ds-nav">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                onSelect(item.id);
              }}
              className={`ds-nav-item ${active ? "ds-is-active" : ""}`}
              title={item.label}
            >
              {active && <motion.span className="ds-nav-active-light" layoutId="ds-nav-rail-indicator" transition={motionEnabled ? { type: "spring", stiffness: 380, damping: 32 } : { duration: 0 }} />}
              <item.icon size={16} />
              <span className="ds-nav-text">{item.label}</span>
              {item.count !== undefined && <span className="ds-nav-count">{String(item.count).padStart(2, "0")}</span>}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
