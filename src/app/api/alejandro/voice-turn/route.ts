import { NextRequest, NextResponse } from "next/server";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

export async function POST(request: NextRequest) {
  try {
    const webOrigin = request.nextUrl?.origin || "";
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
      const incoming = await request.formData();
      const outgoing = new FormData();
      const audio = incoming.get("audio");
      if (audio) outgoing.append("audio", audio);
      const rawCtx = incoming.get("context");
      let ctxObj: Record<string, any> = {};
      if (typeof rawCtx === "string" && rawCtx.trim()) {
        try {
          ctxObj = JSON.parse(rawCtx);
        } catch {
          ctxObj = {};
        }
      }
      if (webOrigin && !ctxObj.web_origin) {
        ctxObj.web_origin = webOrigin;
      }
      outgoing.append("context", JSON.stringify(ctxObj));
      upstreamRes = await fetch(`${backendBase}/api/marketing/public/alejandro/voice-turn/`, {
        method: "POST",
        body: outgoing,
        cache: "no-store",
      });
    } else {
      const body = await request.json().catch(() => ({}));
      upstreamRes = await fetch(`${backendBase}/api/marketing/public/alejandro/voice-turn/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...body,
          ...(webOrigin && !body?.web_origin ? { web_origin: webOrigin } : {}),
        }),
        cache: "no-store",
      });
    }

    const data = await upstreamRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstreamRes.status });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Error procesando conversación por voz con Alejandro." },
      { status: 502 }
    );
  }
}
