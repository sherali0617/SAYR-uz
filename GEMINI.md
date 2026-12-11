# SAYR.UZ — Senior Engineering & Architecture Rules

## 1. Platform & Stack
- **Product:** SAYR.UZ — Travel & leisure discovery platform (`https://sayr-uz.vercel.app`, repo `sherali0617/SAYR-uz`).
- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Leaflet + OpenStreetMap, Supabase (Auth, PostgreSQL, Storage, Realtime).
- **Default UI Language:** Uzbek (`uz`), with `ru` and `en` dictionary parity in `src/i18n/dictionaries.ts`.

## 2. Core Engineering Standards
- **Preserve working features:** Never rewrite unrelated modules or break existing flows (`Home`, `Search`, `Map`, `Videos/Reels`, `Profile`, `Chat`, `Tours`, `Dashboard`, `Admin`).
- **Real data only:** Never invent destinations, addresses, opening hours, prices, phone numbers, reviews, ratings, or fake live weather/telemetry. Mark unverified values clearly (`Tasdiqlanmagan` / `Hali baholanmagan`).
- **Database & Security:** Keep Supabase RLS strict (`supabase/migrations/001..006_*.sql`), sanitize user inputs (`src/lib/security.ts`), validate upload magic bytes before Storage upload, and keep CSP in `next.config.ts` accurate.
- **Media safety:** Validate `isVideoMediaUrl` before rendering `<video>` tags and always provide `poster` + `onError` image fallback so photo-reels or failed streams never render black boxes.
- **Responsive UI:** Every screen must pass both desktop (`1280x800`) and mobile (`390x844`) with zero horizontal overflow (`min-w-0` on flex/grid containers, `overflow-x-clip`).
- **Design system:** Midnight navy (`#0b1622`), crisp white/alabaster, subtle pine green (`#1f5c47` / `#6fb399`), editorial Manrope + Inter typography, Day & Night theme support.

## 3. Mandatory Verification Before Reporting Done
1. Run `npm.cmd run lint` (0 errors) and `npm.cmd run build` (exit code 0).
2. Verify modified screens in a real browser (`desktop 1280x800` + `mobile 390x844`), checking console/runtime errors and network failures.
3. State only verified commands, file paths, and observed test results. Keep Uzbek replies concise and direct (`qisqa lo'nda`).
