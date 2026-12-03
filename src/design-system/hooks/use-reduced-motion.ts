/* Lê "reduzir movimento" do sistema de forma reativa, só depois da hidratação.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, useState } from "react";

// Reactively read the preference after hydration; avoid motion's module-level
// singleton being initialized without a browser during SSR.
export function useDsReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}
