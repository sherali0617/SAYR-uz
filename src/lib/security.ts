export type ModerationReason = "xss" | "inappropriate" | "spam" | "too_long";

export interface ModerationResult {
  ok: boolean;
  sanitized: string;
  reason?: ModerationReason;
  messageUz?: string;
}

const XSS_PATTERNS: RegExp[] = [
  /<\s*script\b/i,
  /<\/\s*script\s*>/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
  /\bon(error|load|click|mouseover|focus|submit)\s*=/i,
  /<\s*(iframe|object|embed|svg|meta|link)\b/i,
];

// Word/stem safety patterns across UZ / RU / EN for explicit, abusive, or scam content
const BLOCKED_TERMS: RegExp[] = [
  // Explicit / NSFW (EN / RU / UZ stems)
  /\b(porn|xxx|nsfw|onlyfans|sexvideo|nude|nudity|hentai|escort)\b/i,
  /(порно|сексвидео|интим|эскорт|нюдс|шлюх|бляд|пизд|хуй|ебат)/iu,
  /\b(porno|seks|behayo|fohisha|jalab|qo'toq|qotoq|sikish|ambosh)\b/iu,
  // Severe abuse / violence / drugs
  /\b(cocaine|heroin|methamphetamine|suicide|kill\s+yourself)\b/i,
  /(наркотик|мефедрон|героин|суицид)/iu,
  /\b(narkotik|gashish|qoradori)\b/iu,
  // Phishing / casino / crypto-scam spam
  /\b(1xbet|mostbet|melbet|pin-?up\s*casino|free\s*crypto|airdrop\s*claim)\b/i,
];

const SPAM_LINK_PATTERN = /(https?:\/\/|t\.me\/|bit\.ly\/|tinyurl\.com\/)/i;

/**
 * Strips control characters, zero-width obfuscation, and dangerous angle brackets.
 */
export function sanitizePlainText(input: string, maxLength = 800): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Checks user text for XSS payloads, profanity/NSFW content, and phishing spam links.
 */
export function moderateText(
  raw: string,
  options: { maxLength?: number; allowLinks?: boolean } = {}
): ModerationResult {
  const maxLength = options.maxLength ?? 800;

  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(raw)) {
      return {
        ok: false,
        sanitized: "",
        reason: "xss",
        messageUz: "Xavfsizlik: taqiqlangan kod yoki skript belgilari aniqlandi.",
      };
    }
  }

  const sanitized = sanitizePlainText(raw, maxLength);

  if (raw.trim().length > maxLength) {
    return {
      ok: false,
      sanitized,
      reason: "too_long",
      messageUz: `Matn juda uzun (maksimal ${maxLength} ta belgi).`,
    };
  }

  // Normalize common leetspeak/spaced obfuscation before checking blocked stems
  const normalized = sanitized
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/@/g, "a")
    .replace(/\$/g, "s");

  for (const term of BLOCKED_TERMS) {
    if (term.test(normalized) || term.test(sanitized)) {
      return {
        ok: false,
        sanitized,
        reason: "inappropriate",
        messageUz:
          "SAYR qoidalari: behayo, haqoratli yoki taqiqlangan kontent joylash mumkin emas.",
      };
    }
  }

  if (!options.allowLinks && SPAM_LINK_PATTERN.test(sanitized)) {
    return {
      ok: false,
      sanitized,
      reason: "spam",
      messageUz: "Xavfsizlik: izoh va chatlarda tashqi havola yuborish taqiqlangan.",
    };
  }

  return { ok: true, sanitized };
}

export interface MagicByteCheck {
  ok: boolean;
  kind?: "image" | "video";
  safeExt?: "jpg" | "png" | "webp" | "mp4" | "webm";
  error?: string;
}

/**
 * Validates real binary magic bytes from the file header so spoofed extensions/MIME types are rejected.
 */
export async function verifyMediaMagicBytes(file: File): Promise<MagicByteCheck> {
  if (file.size === 0) {
    return { ok: false, error: "Bo'sh fayl yuklab bo'lmaydi." };
  }
  if (file.size > 50 * 1024 * 1024) {
    return { ok: false, error: "Fayl hajmi 50MB dan oshmasligi kerak." };
  }

  const buffer = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ok: true, kind: "image", safeExt: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { ok: true, kind: "image", safeExt: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ok: true, kind: "image", safeExt: "webp" };
  }

  // MP4 / MOV (ISO Base Media): ....ftyp
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return { ok: true, kind: "video", safeExt: "mp4" };
  }

  // WebM / Matroska: 1A 45 DF A3
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return { ok: true, kind: "video", safeExt: "webm" };
  }

  return {
    ok: false,
    error: "Faqat haqiqiy JPG, PNG, WEBP rasm yoki MP4, WEBM video ruxsat etiladi.",
  };
}

const lastActionMap = new Map<string, number>();

/**
 * Simple sliding cooldown to protect against rapid automated spam flooding.
 */
export function checkActionCooldown(key: string, minIntervalMs = 1500): boolean {
  const now = Date.now();
  const prev = lastActionMap.get(key) ?? 0;
  if (now - prev < minIntervalMs) {
    return false;
  }
  lastActionMap.set(key, now);
  return true;
}
