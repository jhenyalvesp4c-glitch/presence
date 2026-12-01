/** Lê um parâmetro da URL. O roteador grava textos como "1" com aspas (finalizar=%221%22); aqui as aspas são tiradas para comparar certo. */
export function qparam(name: string, search: string = typeof location !== "undefined" ? location.search : ""): string | null {
  const v = new URLSearchParams(search).get(name);
  return v === null ? null : v.replace(/^"(.*)"$/s, "$1");
}
