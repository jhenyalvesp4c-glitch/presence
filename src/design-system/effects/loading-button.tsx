/* FX: LoadingButton — botão com estados: pronto → carregando (spinner, desabilitado) → concluído (check). `delay` simula a operação (1,8 s no original).
 * Origem: Premium UI Lab, category-demos.tsx (ButtonsDemos → "Estados de carregamento"). */
import { useEffect, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

import { DsButton } from "../components/ds-button";

export function LoadingButton({ idle = "Publicar experiência", busy = "Publicando...", done = "Publicado · testar novamente", delay = 1800, onDone }: { idle?: string; busy?: string; done?: string; delay?: number; onDone?: () => void }) {
  const [loading, setLoading] = useState(false),
    [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setFinished(true);
      onDone?.();
    }, delay);
    return () => clearTimeout(timer);
  }, [loading, delay, onDone]);
  return (
    <DsButton variant="neon" disabled={loading} onClick={() => { setFinished(false); setLoading(true); }}>
      {loading ? <LoaderCircle className="animate-spin" /> : finished ? <Check /> : <ArrowRight />}
      {loading ? busy : finished ? done : idle}
    </DsButton>
  );
}
