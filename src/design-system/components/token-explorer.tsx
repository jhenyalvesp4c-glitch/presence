/* FX: TokenExplorer — grade de tokens OKLCH com cópia, tipografia, ritmo/easing/spring e uso semântico.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { codeExamples } from "../data/lab-data";
import { DsButton } from "./ds-button";

const tokens = [
  { id: "background", name: "Digital midnight", value: "oklch(0.125 0.028 290)" },
  { id: "card", name: "Violet glass", value: "oklch(0.185 0.039 292)" },
  { id: "primary", name: "Electric purple", value: "oklch(0.68 0.23 302)" },
  { id: "cyan", name: "Holographic cyan", value: "oklch(0.83 0.14 205)" },
  { id: "magenta", name: "Radiant magenta", value: "oklch(0.67 0.25 325)" },
  { id: "violet", name: "Ambient violet", value: "oklch(0.68 0.23 298)" },
  { id: "emerald", name: "Emerald green", value: "oklch(0.78 0.155 164)" },
  { id: "amber", name: "Amber gold", value: "oklch(0.79 0.13 78)" },
];
export function TokenExplorer() {
  const [copied, setCopied] = useState("");
  return (
    <>
      <div className="ds-token-grid">
        {tokens.map((token) => (
          <div key={token.id} className="ds-card p-4">
            <div className={`ds-token-swatch token-${token.id}`} />
            <h3 className="text-xs font-medium">{token.name}</h3>
            <div className="flex items-center justify-between mt-3">
              <span className="ds-font-mono text-[9px] ds-text-muted">--{token.id}</span>
              <DsButton
                variant="ghost"
                size="icon"
                className="ds-icon-control size-6"
                title={`Copiar token ${token.name}`}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`--${token.id}: ${token.value};`);
                    setCopied(token.id);
                    toast.success(`${token.name} copiado`);
                  } catch {
                    toast.error("Selecione o token para copiar manualmente.");
                  }
                }}
              >
                {copied === token.id ? <Check /> : <Copy />}
              </DsButton>
            </div>
            <p className="ds-font-mono text-[8px] ds-text-muted mt-2 break-all">
              {token.value}
            </p>
          </div>
        ))}
      </div>
      <div className="ds-doc-content">
        <h2>Tipografia</h2>
        <div className="border-y border-[color:var(--ds-border)] py-6 flex flex-wrap gap-x-16 gap-y-6">
          <div>
            <span className="ds-eyebrow">DISPLAY / MANROPE</span>
            <p className="!text-3xl !text-[var(--ds-foreground)] ds-font-display mt-3">Precisão. Presença.</p>
          </div>
          <div>
            <span className="ds-eyebrow">BODY / DM SANS</span>
            <p className="!text-lg !text-[var(--ds-foreground)] mt-3">Design em cada detalhe.</p>
          </div>
        </div>
        <h2>Ritmo & movimento</h2>
        <div className="flex flex-wrap gap-3">
          {[
            "Espaçamento · 4 / 8 / 16 / 24 / 32",
            "Radius · 4 / 6 / 8",
            "Easing · [0.22, 1, 0.36, 1]",
            "Spring · 180 / 22",
          ].map((item) => (
            <span className="ds-card-tag !text-[10px] !p-3" key={item}>
              {item}
            </span>
          ))}
        </div>
        <h2>Uso semântico</h2>
        <pre className="ds-code-block">{codeExamples.tokens}</pre>
      </div>
    </>
  );
}
