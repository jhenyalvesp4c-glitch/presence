/* Raiz da biblioteca: aplica os tokens/tipografia (classe ds-root) e o interruptor de movimento (data-ds-motion) só à sua árvore.
 * Use ao redor de qualquer tela que use os efeitos: <DsRoot>…</DsRoot> (e importe "@/design-system/styles/index.css" uma vez). */
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { DsProvider, useDs } from "./hooks/ds-provider";

function Inner({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  const { motionEnabled } = useDs();
  return (
    <div {...rest} className={cn("ds-root", className)} data-ds-motion={motionEnabled ? "on" : "off"}>
      {children}
    </div>
  );
}
export function DsRoot({ motion, ...props }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; /** Controla o movimento de fora (opcional). */ motion?: boolean }) {
  return (
    <DsProvider {...(motion === undefined ? {} : { enabled: motion })}>
      <Inner {...props} />
    </DsProvider>
  );
}
