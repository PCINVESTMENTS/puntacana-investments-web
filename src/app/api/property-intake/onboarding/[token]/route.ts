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
  wrapBrandedHtml,
} from "@/lib/formEmails";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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

    const clientHeading =
      lang === "en"
        ? "Property Dossier, KYC & Authorization Received"
        : lang === "fr"
        ? "Dossier Propriété, KYC & Autorisation Reçus"
        : "Expediente, KYC y Autorización Recibidos";

    const footerSlogan =
      lang === "en"
        ? "Luxury Real Estate & Investment Advisory · Punta Cana, Dominican Republic"
        : lang === "fr"
        ? "Immobilier de Luxe & Conseil en Investissement · Punta Cana, République Dominicaine"
        : "Bienes Raíces de Lujo & Asesoría de Inversión · Punta Cana, República Dominicana";

    const clientHtml = wrapBrandedHtml(
      clientHeading,
      lang === "en"
        ? `
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">Hello <strong>${ownerName}</strong>,</p>
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">We confirm the encrypted receipt (<strong>AES-256-GCM</strong>) of your complete property profile (<strong>${propTitle}</strong>), KYC due diligence documents (Law 155-17), and signed Commercialization Authorization under reference <strong style="color:#c9ae5d;">${code}</strong>.</p>
          <div style="background-color:#1a1a1a;padding:16px 20px;border-left:4px solid #c9ae5d;margin:20px 0;border-radius:4px;font-size:13px;color:#e0e0e0;line-height:1.6;">
            <strong>Mandate:</strong> ${mandateLabelEn} &middot; <strong>Commission:</strong> ${commPct}% &middot; <strong>Term:</strong> ${durationMo} months<br/>
            <strong>Encrypted vault files:</strong> ${data.encrypted_documents_count ?? 0} (including official signed PDF)
          </div>
          <p style="font-size:14px;color:#cccccc;line-height:1.6;">Our legal and acquisitions team will review your dossier to prepare your official catalog listing.</p>
        `
        : lang === "fr"
        ? `
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">Bonjour <strong>${ownerName}</strong>,</p>
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">Nous confirmons la réception chiffrée (<strong>AES-256-GCM</strong>) de votre fiche complète (<strong>${propTitle}</strong>), de vos documents KYC (Loi 155-17) et de l'autorisation de commercialisation sous la référence <strong style="color:#c9ae5d;">${code}</strong>.</p>
          <div style="background-color:#1a1a1a;padding:16px 20px;border-left:4px solid #c9ae5d;margin:20px 0;border-radius:4px;font-size:13px;color:#e0e0e0;line-height:1.6;">
            <strong>Mandat :</strong> ${mandateLabelFr} &middot; <strong>Commission :</strong> ${commPct}% &middot; <strong>Durée :</strong> ${durationMo} mois<br/>
            <strong>Documents chiffrés :</strong> ${data.encrypted_documents_count ?? 0} (incluant le PDF officiel signé)
          </div>
          <p style="font-size:14px;color:#cccccc;line-height:1.6;">Notre équipe juridique et commerciale examinera votre dossier afin de préparer la publication dans notre catalogue.</p>
        `
        : `
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">Estimado/a <strong>${ownerName}</strong>,</p>
          <p style="font-size:15px;color:#e0e0e0;line-height:1.6;">Confirmamos la recepción segura y cifrada (<strong>AES-256-GCM</strong>) de la ficha completa de tu propiedad (<strong>${propTitle}</strong>), tus documentos de debida diligencia (KYC Ley 155-17) y la Autorización Oficial de Comercialización bajo el código <strong style="color:#c9ae5d;">${code}</strong>.</p>
          <div style="background-color:#1a1a1a;padding:16px 20px;border-left:4px solid #c9ae5d;margin:20px 0;border-radius:4px;font-size:13px;color:#e0e0e0;line-height:1.6;">
            <strong>Modalidad:</strong> ${mandateLabelEs} &middot; <strong>Comisión elegida:</strong> ${commPct}% &middot; <strong>Vigencia:</strong> ${durationMo} meses<br/>
            <strong>Documentos cifrados en bóveda:</strong> ${data.encrypted_documents_count ?? 0} (incluye PDF oficial firmado)
          </div>
          <p style="font-size:14px;color:#cccccc;line-height:1.6;">Nuestro equipo legal y comercial revisará tu expediente para preparar el borrador oficial en nuestro catálogo de ventas y rentas.</p>
        `,
      footerSlogan
    );

    const teamHtml = wrapBrandedHtml(
      `Expediente Completo + KYC + PDF Firmado · ${code}`,
      `
        <div style="background-color:#1a1a1a;padding:18px 20px;border-left:4px solid #c9ae5d;margin:16px 0;border-radius:4px;">
          <p style="margin:6px 0;font-size:14px;color:#e0e0e0;"><strong style="color:#ffffff;">Propietario:</strong> ${ownerName} (${ownerEmail}${intake.owner_phone ? ` · ${intake.owner_phone}` : ""})</p>
          <p style="margin:6px 0;font-size:14px;color:#e0e0e0;"><strong style="color:#ffffff;">Propiedad:</strong> ${propTitle} (${intake.property_type || ""} · ${intake.location_label || ""})</p>
          <p style="margin:6px 0;font-size:14px;color:#e0e0e0;"><strong style="color:#ffffff;">Mandato y Comisión:</strong> ${mandateLabelEs} · <strong>${commPct}%</strong> · Vigencia ${durationMo} meses</p>
          <p style="margin:6px 0;font-size:14px;color:#e0e0e0;"><strong style="color:#ffffff;">Documentos cifrados (AES-256-GCM):</strong> ${data.encrypted_documents_count ?? 0} (PDF oficial con firma + KYC + título/asamblea)</p>
        </div>
        <div style="margin:24px 0;text-align:center;">
          <a href="${dashboardUrl}" style="display:inline-block;padding:12px 24px;background:#c9ae5d;color:#000000;font-weight:bold;text-decoration:none;text-transform:uppercase;font-size:12px;letter-spacing:1px;">
            Abrir en Centro de Mando · Captaciones
          </a>
        </div>
      `,
      "Centro de Mando · Punta Cana Investments"
    );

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
