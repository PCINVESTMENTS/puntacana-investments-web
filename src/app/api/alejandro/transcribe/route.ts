import { NextRequest, NextResponse } from "next/server";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

export async function POST(request: NextRequest) {
  try {
    const backendBase = (
      getPhase4BackendBaseUrl() ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://puntacana-fortress-production.up.railway.app"
    )
      .trim()
      .replace(/\/+$/, "");

    const contentType = request.headers.get("content-type") || "";
    let upstreamRes: Response;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      upstreamRes = await fetch(`${backendBase}/api/marketing/public/alejandro/transcribe/`, {
        method: "POST",
        body: formData,
        cache: "no-store",
      });
    } else {
      const body = await request.json().catch(() => ({}));
      upstreamRes = await fetch(`${backendBase}/api/marketing/public/alejandro/transcribe/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
    }

    const data = await upstreamRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstreamRes.status });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Error transcribiendo voz para Alejandro." },
      { status: 502 }
    );
  }
}
