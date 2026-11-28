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

    const clientHtml = `
      <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#fff;padding:28px;max-width:600px;margin:0 auto;border:1px solid #c9ae5d;">
        <h2 style="color:#c9ae5d;margin-top:0;">Punta Cana Investments (PCI)</h2>
        <p>${lang === "en" ? `Hello ${ownerName},` : lang === "fr" ? `Bonjour ${ownerName},` : `Hola ${ownerName},`}</p>
        <p>${
          lang === "en"
            ? `We have received your property evaluation request under reference <strong>${code}</strong> (${locationLabel}). Our team will review your property and photos and contact you shortly.`
            : lang === "fr"
            ? `Nous avons bien reçu votre demande de mise en vente/location sous la référence <strong>${code}</strong> (${locationLabel}). Notre équipe étudiera votre dossier et vous contactera sous peu.`
            : `Hemos recibido tu solicitud de captación de propiedad bajo la referencia <strong>${code}</strong> (${locationLabel} · ${opLabel}). Nuestro equipo evaluará las fotos y datos enviados y te contactaremos muy pronto.`
        }</p>
        ${crmCode ? `<p style="font-size:12px;color:#aaa;">CRM Ref: ${crmCode}</p>` : ""}
      </div>`;

    const teamHtml = `
      <div style="font-family:Arial,sans-serif;background:#111;color:#fff;padding:24px;max-width:600px;margin:0 auto;border-top:3px solid #c9ae5d;">
        <h3 style="color:#c9ae5d;margin-top:0;">Nueva Solicitud de Captación · ${code}</h3>
        <p><strong>Propietario:</strong> ${ownerName} (${ownerEmail} · ${intake.owner_phone || "Sin teléfono"})</p>
        <p><strong>Operación / Tipología:</strong> ${opLabel} · ${intake.property_type}</p>
        <p><strong>Ubicación:</strong> ${locationLabel}</p>
        <p><strong>Precio estimado:</strong> ${intake.currency || "USD"} ${intake.estimated_price || "A evaluar"}</p>
        <p><strong>Fotos adjuntas:</strong> ${(intake.stage1_photos || []).length}</p>
        <p><strong>CRM M04:</strong> ${crmCode || "Registrado"}</p>
        <p>Revisa las fotos y envía el enlace de Fase 2 (KYC + Autorización) desde el Dashboard -> <strong>Captaciones</strong>.</p>
      </div>`;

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
