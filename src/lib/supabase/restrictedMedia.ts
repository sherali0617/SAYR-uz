import { verifyMediaMagicBytes } from "@/lib/security";
import { createSupabaseBrowserClient } from "./client";

export const bucket = "sayr-restricted";
export type MediaKind = "private" | "story";

export async function saveRestricted(file: File, kind: MediaKind, caption: string, userId: string) {
  const client = createSupabaseBrowserClient();
  if (!client) throw new Error("Supabase");
  const magic = await verifyMediaMagicBytes(file);
  if (!magic.ok || !magic.safeExt) throw new Error("Invalid media");
  const path = [userId, crypto.randomUUID() + "." + magic.safeExt].join("/");
  const store = client.storage.from(bucket);
  const upload = await store.upload(path, file, { cacheControl: "0", upsert: false });
  if (upload.error) throw upload.error;
  const { error } = await client.from("sayr_media").insert({ kind, object_path: path, caption });
  if (error) {
    await store.remove([path]);
    throw error;
  }
}
