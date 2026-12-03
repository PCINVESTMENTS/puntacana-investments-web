import { NextRequest, NextResponse } from "next/server";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const backendBase = (
      getPhase4BackendBaseUrl() ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://puntacana-fortress-production.up.railway.app"
    )
      .trim()
      .replace(/\/+$/, "");

    const res = await fetch(`${backendBase}/api/marketing/public/alejandro/live-sync/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Error sincronizando conversación en vivo." },
      { status: 502 }
    );
  }
}
