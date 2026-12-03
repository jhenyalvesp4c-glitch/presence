/* Estado de movimento da biblioteca (liga/desliga) e favoritos da sessão.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { createContext, useContext, useState, type ReactNode } from "react";

import { useDsReducedMotion } from "./use-reduced-motion";

interface DsState {
  motionEnabled: boolean;
  setMotionEnabled: (value: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
}
const Context = createContext<DsState | null>(null);
/** Valor usado quando um efeito é colocado fora de <DsProvider>: movimento ligado (respeitando "reduzir movimento"), sem favoritos. */
const FALLBACK: DsState = { motionEnabled: true, setMotionEnabled: () => {}, favorites: [], toggleFavorite: () => {} };

/** `enabled` (opcional) controla o movimento de fora; sem ele, o provider guarda o próprio estado (como no original). */
export function DsProvider({ children, enabled }: { children: ReactNode; enabled?: boolean }) {
  const reduced = useDsReducedMotion();
  const [motion, setMotion] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  return (
    <Context.Provider
      value={{
        motionEnabled: (enabled ?? motion) && !reduced,
        setMotionEnabled: setMotion,
        favorites,
        toggleFavorite: (id) =>
          setFavorites((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id])),
      }}
    >
      {children}
    </Context.Provider>
  );
}
/** Diferente do original (que lançava erro sem provider), devolve um padrão seguro para os efeitos funcionarem em qualquer tela do Orion. */
export function useDs(): DsState {
  const reduced = useDsReducedMotion();
  const context = useContext(Context);
  return context ?? { ...FALLBACK, motionEnabled: !reduced };
}
