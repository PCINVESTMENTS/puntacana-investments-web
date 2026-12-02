import crypto from "crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";

const VERIFIED_FROM = "Punta Cana Investments <info@puntacanainvestmentsrd.com>";
const ALLOWED_ATTACHMENT_HOSTS = new Set([
  "puntacana-fortress-production.up.railway.app",
  "backend-staging-production-c3ce8182.up.railway.app",
  "www.puntacanainvestmentsrd.com",
  "puntacanainvestmentsrd.com",
]);
const MAX_ATTACHMENT_BYTES = 12 * 1024 * 1024; // 12 MB safety cap

function hasValidSharedKey(req: Request): boolean {
  const expected = String(
    process.env.DASHBOARD_AUTH_API_KEY ||
      process.env.API_SHARED_SECRET ||
      ""
  ).trim();
  const provided = String(req.headers.get("x-api-key") || "").trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface IncomingAttachment {
  filename?: string;
  content_base64?: string;
  url?: string;
}

async function resolveAttachments(rawList: unknown): Promise<{ filename: string; content: Buffer }[]> {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  const out: { filename: string; content: Buffer }[] = [];

  for (const item of rawList.slice(0, 3) as IncomingAttachment[]) {
    if (!item || typeof item !== "object") continue;
    const filename = String(item.filename || "PCI-Brochure-VIP.pdf")
      .replace(/[^A-Za-z0-9._\- ]/g, "_")
      .slice(0, 140);

    if (item.content_base64 && typeof item.content_base64 === "string") {
      try {
        const buf = Buffer.from(item.content_base64, "base64");
        if (buf.length > 0 && buf.length <= MAX_ATTACHMENT_BYTES) {
          out.push({ filename, content: buf });
          continue;
        }
      } catch {
        // ignore invalid base64
      }
    }

    if (item.url && typeof item.url === "string") {
      try {
        const parsed = new URL(item.url);
        if (parsed.protocol !== "https:" || !ALLOWED_ATTACHMENT_HOSTS.has(parsed.hostname)) {
          continue;
        }
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 14000);
        try {
          const resp = await fetch(parsed.toString(), {
            method: "GET",
            signal: ctrl.signal,
            cache: "no-store",
          });
          if (resp.ok) {
            const arr = await resp.arrayBuffer();
            if (arr.byteLength > 1000 && arr.byteLength <= MAX_ATTACHMENT_BYTES) {
              out.push({ filename, content: Buffer.from(arr) });
            }
          }
        } finally {
          clearTimeout(timer);
        }
      } catch {
        // Non-blocking: still send the email with the direct download link
      }
    }
  }
  return out;
}

export async function POST(req: Request) {
  if (!hasValidSharedKey(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const rawTo = Array.isArray(body.to) ? body.to : [body.to];
  const recipients = rawTo
    .map((e) => String(e || "").trim().toLowerCase())
    .filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))
    .slice(0, 5);
  if (recipients.length === 0) {
    return NextResponse.json({ error: "Valid recipient email required" }, { status: 400 });
  }

  const subject = String(body.subject || "").trim().slice(0, 260);
  const html = String(body.html || "").trim();
  const replyTo = String(body.reply_to || "info@puntacanainvestmentsrd.com").trim();
  if (!subject || !html) {
    return NextResponse.json({ error: "subject and html are required" }, { status: 400 });
  }

  const resendKey = String(process.env.RESEND_API_KEY || "").trim();
  if (!resendKey) {
    return NextResponse.json({ error: "RESEND_API_KEY missing on web relay" }, { status: 500 });
  }

  const attachments = await resolveAttachments(body.attachments);

  try {
    const resend = new Resend(resendKey);
    const sendPayload: Record<string, unknown> = {
      from: VERIFIED_FROM,
      to: recipients,
      replyTo,
      subject,
      html,
    };
    if (attachments.length > 0) {
      sendPayload.attachments = attachments;
    }

    const result = await resend.emails.send(sendPayload as any);
    if (result.error) {
      return NextResponse.json(
        { ok: false, error: result.error.message || "Resend error" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: result.data?.id || "",
        attached_count: attachments.length,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Relay email dispatch failed" },
      { status: 502 }
    );
  }
}
