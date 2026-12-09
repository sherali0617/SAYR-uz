import { createSupabaseBrowserClient } from "./client";
import { verifyMediaMagicBytes } from "@/lib/security";

/**
 * Validates file magic bytes & uploads a photo or video directly to Supabase Storage (`hava-media` bucket)
 * under `<userId>/<folder>/<timestamp>.<safeExt>` and returns the public URL.
 */
export async function uploadMediaToSupabase(
  file: File,
  userId: string,
  folder: "posts" | "reels" | "tours" | "avatars"
): Promise<{ url: string | null; error: string | null }> {
  const magic = await verifyMediaMagicBytes(file);
  if (!magic.ok || !magic.safeExt) {
    return { url: null, error: magic.error || "INVALID_TYPE" };
  }

  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    // Graceful local fallback when Supabase env keys are not yet configured
    return { url: URL.createObjectURL(file), error: null };
  }

  const safeContentType =
    magic.safeExt === "jpg"
      ? "image/jpeg"
      : magic.safeExt === "png"
      ? "image/png"
      : magic.safeExt === "webp"
      ? "image/webp"
      : magic.safeExt === "webm"
      ? "video/webm"
      : "video/mp4";

  const path = `${userId}/${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${magic.safeExt}`;

  const { error: uploadErr } = await supabase.storage
    .from("hava-media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: safeContentType,
      upsert: false,
    });

  if (uploadErr) {
    return { url: null, error: uploadErr.message };
  }

  const { data } = supabase.storage.from("hava-media").getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}
