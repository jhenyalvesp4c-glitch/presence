/** Foto de cada cliente (aparece no lugar das iniciais no card e na ficha): Storage privado, `<conta>/clientes/<id>/foto.jpg`, um caminho fixo por cliente. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { BUCKET } from "./brain";
import { ownerId, supabase } from "./db";
import { squareJpeg } from "./profile-photo";

const KEY = ["client-photos"] as const;
const path = (id: string) => `${ownerId()}/clientes/${id}/foto.jpg`;

/** Endereços temporários das fotos que existem (uma única chamada para todos os clientes). */
export function useClientPhotos(ids: string[]) {
  const key = [...ids].sort().join(",");
  return useQuery({
    queryKey: [...KEY, key], enabled: ids.length > 0, staleTime: 30 * 60_000,
    queryFn: async (): Promise<Record<string, string>> => {
      const out: Record<string, string> = {}, byPath = new Map(ids.map((id) => [path(id), id]));
      const r = await supabase.storage.from(BUCKET).createSignedUrls([...byPath.keys()], 3600);
      for (const x of r.data ?? []) { const id = x.path ? byPath.get(x.path) : undefined; if (id && x.signedUrl && !x.error) out[id] = `${x.signedUrl}${x.signedUrl.includes("?") ? "&" : "?"}t=${Date.now()}`; }
      return out;
    },
  });
}

export function useClientPhotoActions() {
  const qc = useQueryClient(), refresh = () => qc.invalidateQueries({ queryKey: KEY });
  const save = useMutation({
    mutationFn: async (v: { id: string; file: File }) => {
      if (!v.file.type.startsWith("image/")) throw new Error("Escolha uma imagem (JPG, PNG…).");
      const up = await supabase.storage.from(BUCKET).upload(path(v.id), await squareJpeg(v.file, 384), { contentType: "image/jpeg", upsert: true, cacheControl: "60" });
      if (up.error) throw new Error(`Não consegui guardar a foto: ${up.error.message}`);
    },
    onSuccess: () => void refresh(),
  });
  const remove = useMutation({ mutationFn: async (id: string) => { const r = await supabase.storage.from(BUCKET).remove([path(id)]); if (r.error) throw new Error(r.error.message); }, onSuccess: () => void refresh() });
  return { save, remove };
}
