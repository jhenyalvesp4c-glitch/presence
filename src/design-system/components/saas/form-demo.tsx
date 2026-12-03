/* FX: FormDemo — formulário com troca animada para a confirmação.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";

import { DsButton } from "../ds-button";

export function FormDemo() {
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [submitted, setSubmitted] = useState(false);
  return (
    <div className="max-w-md mt-8">
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-12 text-center"
          >
            <span className="ds-stat-icon !text-[var(--ds-emerald)] mx-auto mb-5">
              <Check />
            </span>
            <h3 className="text-lg">Tudo certo, {name}.</h3>
            <p className="text-xs ds-text-muted mt-3">
              Seu convite de demonstração foi confirmado.
            </p>
            <DsButton variant="glass" className="mt-6" onClick={() => setSubmitted(false)}>
              Novo convite
            </DsButton>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-xs mb-2" htmlFor="invite-name">
                Nome
              </label>
              <input
                id="invite-name"
                className="ds-input"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seu nome"
                maxLength={50}
              />
            </div>
            <div>
              <label className="block text-xs mb-2" htmlFor="invite-email">
                E-mail
              </label>
              <input
                id="invite-email"
                className="ds-input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@empresa.com"
              />
            </div>
            <label className="flex items-center gap-3 text-xs ds-text-muted">
              <input required type="checkbox" className="ds-accent size-4" />
              Concordo com o convite de demonstração.
            </label>
            <DsButton type="submit" variant="neon">
              <ArrowUpRight />
              Confirmar convite
            </DsButton>
            <p className="text-[10px] ds-text-muted">
              Demonstração local. Nenhum e-mail será enviado.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
