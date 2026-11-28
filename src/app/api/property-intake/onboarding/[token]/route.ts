import { NextResponse } from "next/server";
import {
  dispatchCloudStagingStage2Emails,
  getPhase4BackendBaseUrl,
  getServerStagingApiKey,
  isCrmV2RealEmailDeliveryMode,
  isCloudStagingSimulatedMode,
  recordCloudStagingOutboxEvent,
} from "@/lib/localSandbox";
import {
  PCI_CLIENT_FROM,
  PCI_TEAM_FROM,
  normalizeLang,
  resolveExecutionPolicy,
} from "@/lib/formEmails";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const backendBase = getPhase4BackendBaseUrl();
  const apiKey = getServerStagingApiKey();
  if (!backendBase) {
    return NextResponse.json({ error: "Backend no configurado.", valid: false }, { status: 503 });
  }
  try {
    const res = await fetch(
      `${backendBase}/api/property-intake/onboarding/${encodeURIComponent(token)}/`,
      {
        headers: apiKey ? { "X-API-KEY": apiKey } : {},
        cache: "no-store",
      }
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

    // Read lightweight summary fields for rich notification email before forwarding FormData
    let authSummary: any = {};
    let propSummary: any = {};
    try {
      const rawAuth = incoming.get("authorization_data");
      if (typeof rawAuth === "string") authSummary = JSON.parse(rawAuth);
    } catch {}
    try {
      const rawProp = incoming.get("property_details");
      if (typeof rawProp === "string") propSummary = JSON.parse(rawProp);
    } catch {}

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
    const lang = normalizeLang(String(incoming.get("lang") || intake.lang || "es"));
    const mandateLabelEs = authSummary.mandate_type === "exclusive" ? "Con Exclusividad" : "Sin Exclusividad";
    const mandateLabelEn = authSummary.mandate_type === "exclusive" ? "Exclusive" : "Non-Exclusive";
    const mandateLabelFr = authSummary.mandate_type === "exclusive" ? "Avec Exclusivité" : "Sans Exclusivité";
    const commPct = String(authSummary.commission_percent || "5");
    const durationMo = String(authSummary.duration_months || "6");
    const propTitle = String(propSummary.title || intake.location_label || "Propiedad");
    const dashboardUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.includes("staging")
        ? "https://pci-dashboard-staging.vercel.app/dashboard/captaciones"
        : "https://dashboard.puntacanainvestmentsrd.com/dashboard/captaciones";

    const clientSubject =
      lang === "en"
        ? `Property Onboarding, KYC & Authorization Completed (${code}) — Punta Cana Investments`
        : lang === "fr"
        ? `Dossier Propriété, KYC & Autorisation Reçus (${code}) — Punta Cana Investments`
        : `Confirmación: Expediente, KYC y Autorización Recibidos (${code}) — Punta Cana Investments`;

    const clientHtml =
      lang === "en"
        ? `
      <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#fff;padding:28px;max-width:600px;margin:0 auto;border:1px solid #c9ae5d;">
        <h2 style="color:#c9ae5d;margin-top:0;">Punta Cana Investments (PCI)</h2>
        <p>Hello <strong>${ownerName}</strong>,</p>
        <p>We confirm the encrypted receipt (<strong>AES-256-GCM</strong>) of your complete property profile (<strong>${propTitle}</strong>), KYC due diligence documents (Law 155-17), and signed Commercialization Authorization under reference <strong>${code}</strong>.</p>
        <p style="background:#14120c;padding:12px;border-left:3px solid #c9ae5d;font-size:13px;">
          <strong>Mandate:</strong> ${mandateLabelEn} &middot; <strong>Commission:</strong> ${commPct}% &middot; <strong>Term:</strong> ${durationMo} months<br/>
          <strong>Encrypted vault files:</strong> ${data.encrypted_documents_count ?? 0} (including official signed PDF)
        </p>
        <p>Our legal and acquisitions team will review your dossier to prepare your official catalog listing.</p>
      </div>`
        : lang === "fr"
        ? `
      <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#fff;padding:28px;max-width:600px;margin:0 auto;border:1px solid #c9ae5d;">
        <h2 style="color:#c9ae5d;margin-top:0;">Punta Cana Investments (PCI)</h2>
        <p>Bonjour <strong>${ownerName}</strong>,</p>
        <p>Nous confirmons la réception chiffrée (<strong>AES-256-GCM</strong>) de votre fiche complète (<strong>${propTitle}</strong>), de vos documents KYC (Loi 155-17) et de l'autorisation de commercialisation sous la référence <strong>${code}</strong>.</p>
        <p style="background:#14120c;padding:12px;border-left:3px solid #c9ae5d;font-size:13px;">
          <strong>Mandat :</strong> ${mandateLabelFr} &middot; <strong>Commission :</strong> ${commPct}% &middot; <strong>Durée :</strong> ${durationMo} mois<br/>
          <strong>Documents chiffrés :</strong> ${data.encrypted_documents_count ?? 0} (incluant le PDF officiel signé)
        </p>
        <p>Notre équipe juridique et commerciale examinera votre dossier afin de préparer la publication dans notre catalogue.</p>
      </div>`
        : `
      <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#fff;padding:28px;max-width:600px;margin:0 auto;border:1px solid #c9ae5d;">
        <h2 style="color:#c9ae5d;margin-top:0;">Punta Cana Investments (PCI)</h2>
        <p>Hola <strong>${ownerName}</strong>,</p>
        <p>Confirmamos la recepción segura y cifrada (<strong>AES-256-GCM</strong>) de la ficha completa de tu propiedad (<strong>${propTitle}</strong>), tus documentos de debida diligencia (KYC Ley 155-17) y la Autorización Oficial de Comercialización bajo el código <strong>${code}</strong>.</p>
        <p style="background:#14120c;padding:12px;border-left:3px solid #c9ae5d;font-size:13px;">
          <strong>Modalidad:</strong> ${mandateLabelEs} &middot; <strong>Comisión elegida:</strong> ${commPct}% &middot; <strong>Vigencia:</strong> ${durationMo} meses<br/>
          <strong>Documentos cifrados en bóveda:</strong> ${data.encrypted_documents_count ?? 0} (incluye PDF oficial firmado)
        </p>
        <p>Nuestro equipo legal y comercial revisará tu expediente para preparar el borrador oficial en nuestro catálogo de ventas y rentas.</p>
      </div>`;

    const teamHtml = `
      <div style="font-family:Arial,sans-serif;background:#111;color:#fff;padding:24px;max-width:600px;margin:0 auto;border-top:3px solid #c9ae5d;">
        <h3 style="color:#c9ae5d;margin-top:0;">Expediente Completo + KYC + PDF Firmado · ${code}</h3>
        <p><strong>Propietario:</strong> ${ownerName} (${ownerEmail}${intake.owner_phone ? ` · ${intake.owner_phone}` : ""})</p>
        <p><strong>Propiedad:</strong> ${propTitle} (${intake.property_type || ""} · ${intake.location_label || ""})</p>
        <p><strong>Mandato y Comisión:</strong> ${mandateLabelEs} · <strong>${commPct}%</strong> · Vigencia ${durationMo} meses</p>
        <p><strong>Documentos cifrados (AES-256-GCM):</strong> ${data.encrypted_documents_count ?? 0} (PDF oficial con firma + KYC + título/asamblea)</p>
        <div style="margin:20px 0;">
          <a href="${dashboardUrl}" style="display:inline-block;padding:12px 22px;background:#c9ae5d;color:#000;font-weight:bold;text-decoration:none;text-transform:uppercase;font-size:12px;">
            Abrir en Centro de Mando · Captaciones
          </a>
        </div>
      </div>`;

    let emailSent = false;
    if (isCrmV2RealEmailDeliveryMode() && !data.already_submitted) {
      const policy = resolveExecutionPolicy(ownerEmail);
      if (policy.allowed) {
        const dispatch = await dispatchCloudStagingStage2Emails({
          flow: "property_intake_stage2",
          referenceCode: code,
          crmInquiryCode: String(intake.crm_inquiry_code || ""),
          lang,
          teamRecipients: policy.teamRecipients,
          clientRecipient: policy.clientRecipient,
          adminEmail: {
            from: PCI_TEAM_FROM,
            subject: `[Captación Fase 2 Completa · ${code}] ${propTitle} (${mandateLabelEs} · ${commPct}%)`,
            html: teamHtml,
          },
          clientEmail: {
            from: PCI_CLIENT_FROM,
            subject: clientSubject,
            html: clientHtml,
          },
        });
        emailSent = Boolean(dispatch?.clientAccepted);
      }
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
