import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  getPhase4BackendBaseUrl,
  getServerStagingApiKey,
  isCrmV2RemoteBackend,
  isLocalFileSandbox,
} from "@/lib/localSandbox";

export const dynamic = "force-dynamic";

const TOKEN_TTL_SECONDS = 25 * 60; // 25 minutes

function signKycUploadToken(secret: string, ttlSeconds = TOKEN_TTL_SECONDS) {
  const expTs = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `kyc_stage_v1:${expTs}:${nonce}`;
  const sig = crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
  return {
    token: `${expTs}.${nonce}.${sig}`,
    expiresAt: expTs * 1000,
  };
}

/**
 * Issues a short-lived HMAC-SHA256 upload token so the browser can upload heavy PDFs
 * and iPhone .HEIC photos (up to 50 MB) directly to Railway for server-side compression
 * & AES-256-GCM encryption, bypassing Vercel's 4.5 MB serverless body cap without ever
 * exposing API_SHARED_SECRET to the client.
 */
export async function POST() {
  try {
    if (isLocalFileSandbox()) {
      return NextResponse.json(
        {
          directUploadEnabled: false,
          reason: "local_file_sandbox",
        },
        { status: 200 }
      );
    }

    if (!isCrmV2RemoteBackend()) {
      return NextResponse.json(
        {
          directUploadEnabled: false,
          reason: "remote_backend_inactive",
        },
        { status: 200 }
      );
    }

    const backendBase = getPhase4BackendBaseUrl();
    const secret = getServerStagingApiKey();
    if (!backendBase || !secret) {
      return NextResponse.json(
        {
          directUploadEnabled: false,
          reason: "backend_or_secret_missing",
        },
        { status: 200 }
      );
    }

    const { token, expiresAt } = signKycUploadToken(secret);
    return NextResponse.json(
      {
        directUploadEnabled: true,
        uploadUrl: `${backendBase}/api/phase7-sandbox/due-diligence/stage-file/`,
        token,
        expiresAt,
        maxFileMb: 50,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("[KYC Upload Token Error]:", err?.message || err);
    return NextResponse.json(
      { directUploadEnabled: false, error: "No se pudo preparar la carga directa." },
      { status: 500 }
    );
  }
}
