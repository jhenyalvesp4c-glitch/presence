/* FX: PointerSurface — luz radial que acompanha o cursor (variáveis CSS, sem re-render).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useDs } from "../hooks/ds-provider";

export function PointerSurface({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionEnabled } = useDs();
  return (
    <div
      ref={ref}
      className={cn("relative pointer-surface", className)}
      onPointerMove={(event) => {
        if (!motionEnabled || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        ref.current?.style.setProperty("--ds-cursor-x", `${event.clientX - rect.left}px`);
        ref.current?.style.setProperty("--ds-cursor-y", `${event.clientY - rect.top}px`);
      }}
    >
      <div className="ds-cursor-light" />
      {children}
    </div>
  );
}
