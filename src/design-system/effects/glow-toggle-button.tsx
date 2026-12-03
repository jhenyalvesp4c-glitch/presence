/* FX: GlowToggleButton — botão que alterna entre vidro e neon (brilho) com aria-pressed.
 * Origem: Premium UI Lab, category-demos.tsx (ButtonsDemos → "Glow & toggle"). */
import { useState } from "react";
import { Zap } from "lucide-react";

import { DsButton } from "../components/ds-button";

export function GlowToggleButton({ off = "Ativar energia", on = "Energia ativada" }: { off?: string; on?: string }) {
  const [glowing, setGlowing] = useState(false);
  return (
    <DsButton variant={glowing ? "neon" : "glass"} aria-pressed={glowing} onClick={() => setGlowing((value) => !value)}>
      <Zap />
      {glowing ? on : off}
    </DsButton>
  );
}
