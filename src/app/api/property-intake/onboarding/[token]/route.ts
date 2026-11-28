import { NextResponse } from "next/server";
import {
  dispatchCloudStagingStage2Emails,
  getPhase4BackendBaseUrl,
  getServerStagingApiKey,
  isCrmV2RealEmailDeliveryMode,
  isCloudStagingSimulatedMode,
  recordCloudStagingOutboxEvent,
} from "@/lib/localSandbox";
import { normalizeLang } from "@/lib/formEmails";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const backendBase = getPhase4BackendBaseUrl();
  if (!backendBase) {
    return NextResponse.json({ error: "Backend no configurado.", valid: false }, { status: 503 });
  }
  try {
    const res = await fetch(
      `${backendBase}/api/property-intake/onboarding/${encodeURIComponent(token)}/`,
      { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error consultando enlace.", valid: false }, { status: 503 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const incoming = await request.formData();
    const backendBase = getPhase4BackendBaseUrl();
    const apiKey = getServerStagingApiKey();
    if (!backendBase) {
      return NextResponse.json({ error: "Backend no configurado." }, { status: 503 });
    }

    const res = await fetch(
      `${backendBase}/api/property-intake/onboarding/${encodeURIComponent(token)}/submit/`,
      {
        method: "POST",
        headers: apiKey ? { "X-API-KEY": apiKey } : {},
        body: incoming,
        cache: "no-store",
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error || `No se pudo completar el expediente (HTTP ${res.status}).` },
        { status: res.status }
      );
    }

    const intake = data.intake || {};
    const code = String(intake.intake_code || "");
    const ownerName = String(intake.owner_name || "");
    const ownerEmail = String(intake.owner_email || "");
    const lang = normalizeLang(String(intake.lang || "es"));

    const clientSubject =
      lang === "en"
        ? `Property Onboarding & KYC Completed (${code}) — Punta Cana Investments`
        : lang === "fr"
        ? `Dossier Propriété & KYC Reçu (${code}) — Punta Cana Investments`
        : `Expediente de Propiedad, KYC y Autorización Recibidos (${code}) — PCI`;

    const clientHtml = `
      <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#fff;padding:28px;max-width:600px;margin:0 auto;border:1px solid #c9ae5d;">
        <h2 style="color:#c9ae5d;margin-top:0;">Punta Cana Investments (PCI)</h2>
        <p>Hola ${ownerName},</p>
        <p>Confirmamos la recepción segura y cifrada (<strong>AES-256-GCM</strong>) de la ficha completa de tu propiedad, tus documentos de debida diligencia (KYC) y la autorización de comercialización bajo el código <strong>${code}</strong>.</p>
        <p>Nuestro equipo legal y comercial revisará tu expediente para preparar la publicación oficial en nuestro catálogo.</p>
      </div>`;

    const teamHtml = `
      <div style="font-family:Arial,sans-serif;background:#111;color:#fff;padding:24px;max-width:600px;margin:0 auto;border-top:3px solid #c9ae5d;">
        <h3 style="color:#c9ae5d;margin-top:0;">Expediente Completo + KYC Recibido · ${code}</h3>
        <p><strong>Propietario:</strong> ${ownerName} (${ownerEmail})</p>
        <p><strong>Ubicación / Tipología:</strong> ${intake.location_label || ""} · ${intake.property_type || ""}</p>
        <p><strong>Documentos cifrados (AES-256-GCM):</strong> ${data.encrypted_documents_count ?? 0}</p>
        <p>Ingresa al Dashboard -> <strong>Captaciones</strong> para revisar los documentos y crear el borrador en Propiedades con 1 clic.</p>
      </div>`;

    let emailSent = false;
    if (isCrmV2RealEmailDeliveryMode() && !data.already_submitted) {
      const dispatch = await dispatchCloudStagingStage2Emails({
        flow: "property_intake_stage2",
        referenceCode: code,
        crmInquiryCode: String(intake.crm_inquiry_code || ""),
        clientEmail: ownerEmail,
        teamSubject: `[Captación Fase 2 Completa · ${code}] ${ownerName}`,
        teamHtml,
        clientSubject,
        clientHtml,
      });
      emailSent = Boolean(dispatch?.sent);
    } else if (isCloudStagingSimulatedMode() && !data.already_submitted) {
      await recordCloudStagingOutboxEvent({
        flow: "property_intake_stage2",
        reference_code: code,
        crm_inquiry_code: String(intake.crm_inquiry_code || ""),
        to: [ownerEmail, "info@puntacanainvestmentsrd.com"],
        subject: clientSubject,
        simulated: true,
      });
    }

    return NextResponse.json({ ...data, email_sent: emailSent }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Error guardando expediente completo." },
      { status: 500 }
    );
  }
}
