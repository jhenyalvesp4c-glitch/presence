/* FX: EdgeCard — borda viva: gradiente cônico girando (6 s) atrás de um conteúdo de 1 px de margem.
 * Origem: Premium UI Lab, category-demos.tsx (CardsDemos → "Borda viva") + styles.css (.edge-sample, .edge-content, @keyframes edge-spin). Markup e CSS preservados. */
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EdgeCard({ children, className, contentClassName }: { children: ReactNode; className?: string; contentClassName?: string }) {
  return (
    <div className={cn("ds-edge-sample", className)}>
      <div className={cn("ds-edge-content", contentClassName)}>{children}</div>
    </div>
  );
}
