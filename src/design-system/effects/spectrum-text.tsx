/* FX: SpectrumText — texto com gradiente espectral que corre (violeta→magenta→ciano, 300% de largura, 10 s, alternando).
 * Origem: Premium UI Lab, styles.css (.hero-copy h2 span + @keyframes spectrum-flow). O CSS foi extraído para uma classe própria: .ds-spectrum-text. */
import type { ReactNode } from "react";

export function SpectrumText({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`ds-spectrum-text ${className}`}>{children}</span>;
}
