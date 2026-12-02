import { NextRequest, NextResponse } from "next/server";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

function getBackendBase(): string {
  return (
    getPhase4BackendBaseUrl() ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://puntacana-fortress-production.up.railway.app"
  )
    .trim()
    .replace(/\/+$/, "");
}

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token") || "";
    const res = await fetch(
      `${getBackendBase()}/api/marketing/public/vip-alerts/manage/?token=${encodeURIComponent(token)}`,
      { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error consultando preferencias VIP." }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const res = await fetch(`${getBackendBase()}/api/marketing/public/vip-alerts/manage/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error actualizando preferencias VIP." }, { status: 502 });
  }
}
