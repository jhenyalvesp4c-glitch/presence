/* FX: AmbientBackground — aurora | mesh | particles | cursor.
 * Nota: no original a variante "particles" usava a classe `particles-art`, que não existia no CSS (o estilo é `.particle-art`); aqui o nome foi corrigido.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { PointerSurface } from "./pointer-surface";

export function AmbientBackground({
  variant = "aurora",
}: {
  variant?: "aurora" | "mesh" | "particles" | "cursor";
}) {
  if (variant !== "cursor") return <div aria-hidden="true" className={`ds-${variant === "particles" ? "particle" : variant}-art`} />;
  return <PointerSurface className="absolute inset-0" />;
}
