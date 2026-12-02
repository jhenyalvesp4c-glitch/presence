/** Foto de perfil (aparece no topo das Demandas): fica no Storage privado, na pasta da própria pessoa, sempre no mesmo caminho. */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { BUCKET } from "./brain";
import { ownerId, supabase } from "./db";

const KEY = ["profile-photo"] as const;
const path = () => `${ownerId()}/perfil/foto.jpg`;

/** Reduz e recorta ao centro em quadrado (512 px) e devolve JPEG leve; a foto original do celular pesa vários MB. */
export async function squareJpeg(file: Blob, size = 512): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height), c = document.createElement("canvas");
  c.width = c.height = Math.min(size, side);
  const ctx = c.getContext("2d"); if (!ctx) throw new Error("Este navegador não consegue preparar a imagem.");
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, c.width, c.height);
  bmp.close();
  return await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("Não consegui preparar a imagem."))), "image/jpeg", 0.88));
}

export function useProfilePhoto() {
  return useQuery({
    queryKey: KEY, staleTime: 30 * 60_000,
    queryFn: async (): Promise<string | null> => {
      const r = await supabase.storage.from(BUCKET).createSignedUrl(path(), 3600);
      return r.error || !r.data?.signedUrl ? null : `${r.data.signedUrl}${r.data.signedUrl.includes("?") ? "&" : "?"}t=${Date.now()}`;
    },
  });
}

export function useProfilePhotoActions() {
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async (file: File) => {
      if (!file.type.startsWith("image/")) throw new Error("Escolha uma imagem (JPG, PNG…).");
      const blob = await squareJpeg(file), up = await supabase.storage.from(BUCKET).upload(path(), blob, { contentType: "image/jpeg", upsert: true, cacheControl: "60" });
      if (up.error) throw new Error(`Não consegui guardar a foto: ${up.error.message}`);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }),
  });
  const remove = useMutation({
    mutationFn: async () => { const r = await supabase.storage.from(BUCKET).remove([path()]); if (r.error) throw new Error(r.error.message); },
    onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }),
  });
  return { save, remove };
}
