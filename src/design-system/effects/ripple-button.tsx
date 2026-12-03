/* FX: RippleButton — onda a partir do ponto do clique (0,65 s).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { DsButton, type DsButtonProps } from "../components/ds-button";
import { useDs } from "../hooks/ds-provider";

export function RippleButton({ children, onClick, className, ...props }: DsButtonProps) {
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(null);
  const { motionEnabled } = useDs();
  return (
    <DsButton
      variant="violet"
      {...props}
      className={cn("ds-ripple-button", className)}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (motionEnabled)
          setRipple({
            x: event.detail === 0 ? rect.width / 2 : event.clientX - rect.left,
            y: event.detail === 0 ? rect.height / 2 : event.clientY - rect.top,
            key: Date.now(),
          });
        onClick?.(event);
      }}
    >
      {ripple && (
        <motion.span
          key={ripple.key}
          className="ds-ripple-wave"
          style={{ left: ripple.x, top: ripple.y }}
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.65 }}
          onAnimationComplete={() =>
            setRipple((current) => (current?.key === ripple.key ? null : current))
          }
        />
      )}
      {children}
    </DsButton>
  );
}
