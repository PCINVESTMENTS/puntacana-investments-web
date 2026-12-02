import { NextRequest, NextResponse } from "next/server";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const webOrigin = request.nextUrl?.origin || "";
    const backendBase = (
      getPhase4BackendBaseUrl() ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://puntacana-fortress-production.up.railway.app"
    )
      .trim()
      .replace(/\/+$/, "");

    const forwardedFor = request.headers.get("x-forwarded-for") || "";
    const userAgent = request.headers.get("user-agent") || "";

    const res = await fetch(`${backendBase}/api/marketing/public/property-brochure/request/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
        ...(userAgent ? { "User-Agent": userAgent } : {}),
      },
      body: JSON.stringify({
        ...body,
        ...(webOrigin && !body?.web_origin ? { web_origin: webOrigin } : {}),
      }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "No se pudo procesar la descarga en este momento." },
      { status: 502 }
    );
  }
}
