import { ExternalLink as OpenIcon, Copy, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

/** O Orion está instalado como aplicativo (janela própria)? Nesse caso, links de fora abrem numa janela do aplicativo, sem as permissões do navegador. */
export const isInstalledApp = (): boolean => {
  try { return matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: minimal-ui)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true; } catch { return false; }
};
const isMac = () => { try { return /mac/i.test(navigator.platform || navigator.userAgent); } catch { return false; } };

/**
 * Link para fora do Orion (ex.: videochamada do Google Meet). No navegador abre normal, em outra aba. No aplicativo instalado, a janela de lá
 * não consegue pedir permissão para compartilhar a tela; então oferece copiar o link para abrir no navegador.
 */
export function ExternalAnchor({ href, className = "", children, testId }: { href: string; className?: string; children: ReactNode; testId?: string }) {
  const [ask, setAsk] = useState(false);
  const copy = () => { void navigator.clipboard?.writeText(href).then(() => toast.success("Link copiado", { description: "Cole no seu navegador (Chrome, Safari…)." }), () => toast.error("Não consegui copiar. Selecione o link e copie.")); setAsk(false); };
  return (
    <>
      <a href={href} target="_blank" rel="noopener noreferrer" data-testid={testId} className={className}
        onClick={(e) => { e.stopPropagation(); if (isInstalledApp()) { e.preventDefault(); setAsk(true); } }}>{children}</a>
      {ask && createPortal(
        <div className="fixed inset-0 z-[95] grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Abrir no navegador" data-testid="abrir-no-navegador" onClick={(e) => { if (e.target === e.currentTarget) setAsk(false); }}>
          <div className="glass w-full max-w-md space-y-3 rounded-3xl p-5 animate-rise">
            <div className="flex items-start gap-3"><span className="icon-tile h-10 w-10 shrink-0 !rounded-2xl" style={{ "--glow": "var(--cyan)" } as React.CSSProperties}><OpenIcon size={18} /></span><div className="mr-auto"><h3 className="font-display text-lg font-semibold">Abrir no navegador</h3><p className="mt-1 text-sm text-muted-foreground">Você está usando o Orion como aplicativo. Para o Meet <b className="text-foreground">compartilhar a tela</b>, ele precisa abrir no navegador (Chrome, Safari…), não aqui dentro.</p></div><button onClick={() => setAsk(false)} aria-label="Fechar" className="rounded-full p-1.5 text-muted-foreground hover:bg-white/10"><X size={16} /></button></div>
            <p className="break-all rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-muted-foreground">{href}</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={copy} data-testid="copiar-link-externo" className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Copy size={14} /> Copiar link</button>
              <button onClick={() => { window.open(href, "_blank", "noopener,noreferrer"); setAsk(false); }} className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-muted-foreground transition hover:text-foreground">Abrir mesmo assim</button>
            </div>
            {isMac() && <p className="text-[0.7rem] leading-snug text-muted-foreground">No Mac, se o Meet disser que falta permissão: Ajustes do Sistema → Privacidade e Segurança → <b>Gravação de Tela</b> → ative o Chrome (ou o navegador que você usa) e reabra o navegador.</p>}
          </div>
        </div>, document.body)}
    </>
  );
}
