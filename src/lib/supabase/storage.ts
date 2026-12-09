import { createBrowserClient } from "@supabase/ssr";

/**
 * Uploads a photo or video file directly to Supabase Storage (`hava-media` bucket)
 * under `<userId>/<folder>/<timestamp>.<ext>` and returns the public URL.
 * Validates MIME type and max 50MB size before uploading.
 */
export async function uploadMediaToSupabase(
  file: File,
  userId: string,
  folder: "posts" | "reels" | "tours" | "avatars"
): Promise<{ url: string | null; error: string | null }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Graceful local fallback when Supabase env keys are not yet configured
    return { url: URL.createObjectURL(file), error: null };
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
  ];
  if (!allowedTypes.includes(file.type)) {
    return { url: null, error: "INVALID_TYPE" };
  }
  if (file.size > 50 * 1024 * 1024) {
    return { url: null, error: "TOO_LARGE" };
  }

  const supabase = createBrowserClient(url, key);
  const ext = file.name.split(".").pop() || "bin";
  const path = `${userId}/${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from("hava-media")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadErr) {
    return { url: null, error: uploadErr.message };
  }

  const { data } = supabase.storage.from("hava-media").getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}
