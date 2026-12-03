/* Janela com o exemplo de código de uma coleção, com botão de copiar.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { Check, Copy, Code2 } from "lucide-react";
import { toast } from "sonner";
import { DsButton } from "../components/ds-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { codeExamples, getCategory, type Category } from "../data/lab-data";
export function CodeDialog({
  category,
  open,
  onOpenChange,
}: {
  category: Category;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const code = codeExamples[category];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ds-root max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code2 className="size-4 ds-text-primary" />
            {getCategory(category)?.title}
          </DialogTitle>
          <DialogDescription>React · TypeScript</DialogDescription>
        </DialogHeader>
        <pre className="ds-code-block">{code}</pre>
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs ds-text-muted">Exemplo de implementação</span>
          <DsButton
            variant="neon"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                toast.success("Código copiado");
              } catch {
                toast.error("Não foi possível copiar. Selecione o código manualmente.");
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copiado" : "Copiar código"}
          </DsButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
