import { NextRequest, NextResponse } from "next/server";
import { PostLocationIntegration } from "@/services/location/PostLocationIntegration";
import { LocationSource } from "@/services/location/types";

const rateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 40;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: "Juda ko‘p so‘rov yuborildi. Biroz kuting." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      destinationSlug?: string;
      latitude?: unknown;
      longitude?: unknown;
      placeName?: unknown;
      address?: unknown;
      locationSource?: unknown;
    };

    const result = PostLocationIntegration.buildPayload({
      destinationSlug:
        typeof body.destinationSlug === "string" ? body.destinationSlug : "",
      latitude: Number(body.latitude),
      longitude: Number(body.longitude),
      placeName: typeof body.placeName === "string" ? body.placeName : "",
      address: typeof body.address === "string" ? body.address : undefined,
      locationSource:
        body.locationSource === "catalog" ||
        body.locationSource === "search" ||
        body.locationSource === "map_pick"
          ? (body.locationSource as LocationSource)
          : "map_pick",
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, data: result.data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Joylashuvni tekshirishda xatolik." },
      { status: 400 }
    );
  }
}
