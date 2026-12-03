/* Visualizador de código do Showcase: abas com os arquivos reais da biblioteca (lidos do próprio código-fonte, sempre em sincronia). */
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { DsButton } from "../components/ds-button";

const RAW = import.meta.glob("/src/design-system/**/*.{ts,tsx,css}", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

export function CodeViewer({ files }: { files: string[] }) {
  const [active, setActive] = useState(files[0] ?? ""), [code, setCode] = useState<string>("Carregando…"), [copied, setCopied] = useState(false);
  useEffect(() => {
    let alive = true;
    setCopied(false);
    const loader = RAW[`/src/design-system/${active}`];
    if (!loader) { setCode(`// Arquivo não encontrado: src/design-system/${active}`); return; }
    setCode("Carregando…");
    void loader().then((text) => { if (alive) setCode(text); });
    return () => { alive = false; };
  }, [active]);
  return (
    <div data-testid="codigo-fonte">
      <div className="mb-2 flex flex-wrap gap-1" role="tablist" aria-label="Arquivos do efeito">
        {files.map((f) => (
          <button key={f} role="tab" aria-selected={f === active} onClick={() => setActive(f)} className={`rounded-md border px-2.5 py-1 text-[10px] ds-font-mono transition ${f === active ? "border-[var(--ds-violet)] bg-[color-mix(in_oklch,var(--ds-violet)_15%,transparent)] text-[var(--ds-foreground)]" : "text-[var(--ds-muted-foreground)] hover:text-[var(--ds-foreground)]"}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="relative">
        <DsButton variant="glass" size="sm" className="absolute right-2 top-2 z-10" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); toast.success("Código copiado"); } catch { toast.error("Não foi possível copiar. Selecione o código."); } }}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copiado" : "Copiar"}
        </DsButton>
        <pre className="ds-code-block" style={{ maxHeight: 420 }}>{code}</pre>
      </div>
      <p className="mt-1 text-[10px] ds-text-muted">src/design-system/{active}</p>
    </div>
  );
}
