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

export async function POST(request: Request) {
  try {
    const incoming = await request.formData();
    const hp = String(incoming.get("website_url_confirm") || "").trim();
    if (hp) {
      return NextResponse.json({ success: true, intake: { intake_code: "CAP-IGNORED" } }, { status: 200 });
    }

    const backendBase = getPhase4BackendBaseUrl();
    const apiKey = getServerStagingApiKey();
    if (!backendBase) {
      return NextResponse.json({ error: "Backend de captación no configurado en el servidor." }, { status: 503 });
    }

    const res = await fetch(`${backendBase}/api/property-intake/stage1/`, {
      method: "POST",
      headers: apiKey ? { "X-API-KEY": apiKey } : {},
      body: incoming,
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error || `No se pudo procesar la solicitud (HTTP ${res.status}).` },
        { status: res.status }
      );
    }

    const intake = data.intake || {};
    const lang = normalizeLang(String(intake.lang || incoming.get("lang") || "es"));
    const ownerName = String(intake.owner_name || "");
    const ownerEmail = String(intake.owner_email || "");
    const code = String(intake.intake_code || "");
    const crmCode = String(intake.crm_inquiry_code || "");
    const locationLabel = String(intake.location_label || "");
    const opLabel =
      intake.operation_type === "rent"
        ? "Renta"
        : intake.operation_type === "both"
        ? "Venta y Renta"
        : "Venta";

    const clientSubject =
      lang === "en"
        ? `Property Evaluation Received (${code}) — Punta Cana Investments`
        : lang === "fr"
        ? `Demande d'évaluation reçue (${code}) — Punta Cana Investments`
        : `Solicitud de Captación Recibida (${code}) — Punta Cana Investments`;

    const clientHeading =
      lang === "en"
        ? "Property Evaluation Received"
        : lang === "fr"
        ? "Demande d'Évaluation Reçue"
        : "Solicitud de Captación Recibida";

    const footerSlogan =
      lang === "en"
        ? "Luxury Real Estate & Investment Advisory · Punta Cana, Dominican Republic"
        : lang === "fr"
        ? "Immobilier de Luxe & Conseil en Investissement · Punta Cana, République Dominicaine"
        : "Bienes Raíces de Lujo & Asesoría de Inversión · Punta Cana, República Dominicana";

    const clientHtml = wrapBrandedHtml(
      clientHeading,
      `
        <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6;">
          ${lang === "en" ? `Hello <strong>${ownerName}</strong>,` : lang === "fr" ? `Bonjour <strong>${ownerName}</strong>,` : `Estimado/a <strong>${ownerName}</strong>,`}
        </p>
        <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6;">
          ${
            lang === "en"
              ? `We have received your property evaluation request under reference <strong style="color:#c9ae5d;">${code}</strong> (${locationLabel}). Our acquisitions team will review your property and photos and contact you shortly.`
              : lang === "fr"
              ? `Nous avons bien reçu votre demande de mise en vente/location sous la référence <strong style="color:#c9ae5d;">${code}</strong> (${locationLabel}). Notre équipe étudiera votre dossier et vous contactera sous peu.`
              : `Hemos recibido tu solicitud de captación de propiedad bajo la referencia <strong style="color:#c9ae5d;">${code}</strong> (${locationLabel} · ${opLabel}). Nuestro equipo evaluará las fotos y datos enviados y te contactaremos muy pronto.`
          }
        </p>
        <div style="background-color: #1a1a1a; padding: 16px 20px; border-left: 4px solid #c9ae5d; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 4px 0; font-size: 13px; color: #e0e0e0;"><strong style="color:#ffffff;">${lang === "en" ? "Reference" : lang === "fr" ? "Référence" : "Referencia"}:</strong> ${code}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #e0e0e0;"><strong style="color:#ffffff;">${lang === "en" ? "Location" : lang === "fr" ? "Emplacement" : "Ubicación"}:</strong> ${locationLabel}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #e0e0e0;"><strong style="color:#ffffff;">${lang === "en" ? "Photos Received" : lang === "fr" ? "Photos Reçues" : "Fotos Recibidas"}:</strong> ${(intake.stage1_photos || []).length}</p>
          ${crmCode ? `<p style="margin: 4px 0; font-size: 12px; color: #999999;">CRM Ref: ${crmCode}</p>` : ""}
        </div>
      `,
      footerSlogan
    );

    const teamHtml = wrapBrandedHtml(
      `Nueva Solicitud de Captación · ${code}`,
      `
        <div style="background-color: #1a1a1a; padding: 18px 20px; border-left: 4px solid #c9ae5d; margin: 16px 0; border-radius: 4px;">
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">Propietario:</strong> ${ownerName} (${ownerEmail} · ${intake.owner_phone || "Sin teléfono"})</p>
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">Operación / Tipología:</strong> ${opLabel} · ${intake.property_type}</p>
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">Ubicación:</strong> ${locationLabel}</p>
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">Precio estimado:</strong> ${intake.currency || "USD"} ${intake.estimated_price || "A evaluar"}</p>
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">Fotos adjuntas:</strong> ${(intake.stage1_photos || []).length}</p>
          <p style="margin: 6px 0; font-size: 14px; color: #e0e0e0;"><strong style="color:#ffffff;">CRM M04:</strong> ${crmCode || "Registrado"}</p>
        </div>
        <p style="font-size: 14px; color: #cccccc; line-height: 1.6;">
          Revisa las fotos y envía el enlace de Fase 2 (KYC + Autorización) desde el Centro de Mando → <strong style="color:#c9ae5d;">Captaciones</strong>.
        </p>
      `,
      "Centro de Mando · Punta Cana Investments"
    );

    let emailSent = false;
    if (isCrmV2RealEmailDeliveryMode()) {
      const policy = resolveExecutionPolicy(ownerEmail);
      if (policy.allowed) {
        const dispatch = await dispatchCloudStagingStage2Emails({
          flow: "property_intake_stage1",
          referenceCode: code,
          crmInquiryCode: crmCode,
          lang,
          teamRecipients: policy.teamRecipients,
          clientRecipient: policy.clientRecipient,
          adminEmail: {
            from: PCI_TEAM_FROM,
            subject: `[Captación ${code}] ${ownerName} · ${locationLabel}`,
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
    } else if (isCloudStagingSimulatedMode()) {
      await recordCloudStagingOutboxEvent({
        flow: "property_intake_stage1",
        reference_code: code,
        crm_inquiry_code: crmCode,
        to: [ownerEmail, "info@puntacanainvestmentsrd.com"],
        subject: clientSubject,
        simulated: true,
      });
    }

    return NextResponse.json(
      {
        success: true,
        intake,
        email_sent: emailSent,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Error procesando solicitud de captación." },
      { status: 500 }
    );
  }
}
