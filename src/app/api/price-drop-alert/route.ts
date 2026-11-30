import { NextResponse } from 'next/server';
import {
    appendSandboxTestInboxEntry,
    dispatchCloudStagingStage2Emails,
    getPhase4BackendBaseUrl,
    getServerStagingApiKey,
    isCloudStagingSimulatedMode,
    isCrmV2RealEmailDeliveryMode,
    isCrmV2RemoteBackend,
    isLocalFileSandbox,
    recordCloudStagingOutboxEvent,
} from '@/lib/localSandbox';
import {
    generateReferenceCode,
    normalizeLang,
    PCI_CLIENT_FROM,
    PCI_TEAM_FROM,
    resolveExecutionPolicy,
    wrapBrandedHtml,
} from '@/lib/formEmails';
import { evaluateFormAntispam } from '@/lib/formSecurity';

function escapeHtml(val: string): string {
    return String(val || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: Request) {
    try {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || '').trim();
        const propertyTitle = String(body.propertyTitle || '').trim() || 'Propiedad Punta Cana';
        const propertyPath = String(body.propertyPath || '').trim();
        const lang = normalizeLang(body.lang, 'es');
        const honeypot = String(body.honeypot || '').trim();
        const formLoadedAt = String(body.formLoadedAt || '').trim();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        lang === 'en'
                            ? 'Please enter a valid email address.'
                            : lang === 'fr'
                            ? 'Veuillez saisir une adresse e-mail valide.'
                            : 'Por favor ingresa un correo electrónico válido.',
                },
                { status: 400 }
            );
        }

        const antispam = evaluateFormAntispam({
            email,
            honeypot,
            formLoadedAt,
            lang,
            sourceLabel: 'PriceDropNotify',
        });
        if (antispam.action === 'silent_drop') {
            return NextResponse.json({ success: true, reference_code: 'PDA-OK' }, { status: 200 });
        }
        if (antispam.action === 'reject') {
            return NextResponse.json({ success: false, message: antispam.errorMessage }, { status: 400 });
        }

        const fallbackRef = generateReferenceCode('INQ');
        const displayName = email.split('@')[0] || 'Inversor';
        const safePropTitle = escapeHtml(propertyTitle);
        const safeEmail = escapeHtml(email);

        if (isLocalFileSandbox()) {
            const saved = appendSandboxTestInboxEntry({
                form_type: 'price_drop_alert',
                form_label: 'Alerta de Baja de Precio',
                lang,
                configured_from: PCI_CLIENT_FROM,
                configured_pci_recipient: 'info@puntacanainvestmentsrd.com',
                client_autoresponder_to: email,
                admin_subject: `Alerta Baja de Precio: ${propertyTitle} (${email})`,
                client_subject: `Alerta de Precio Activada — ${propertyTitle}`,
                property_reference: { title: propertyTitle, path: propertyPath, type: 'price_drop_alert' },
                lead: { name: displayName, email, phone: '', message: `Alerta de baja de precio para: ${propertyTitle}` },
                deduplication_note: '1 alerta = 1 registro buzón local (sin correos reales)',
            });
            return NextResponse.json({
                success: true,
                sandbox_isolated: true,
                reference_code: saved?.reference_code || fallbackRef,
                message:
                    lang === 'en'
                        ? 'Price drop alert saved (local sandbox mode).'
                        : lang === 'fr'
                        ? "Alerte de baisse de prix enregistrée (mode local)."
                        : 'Alerta de baja de precio registrada (modo local).',
            });
        }

        let crmInquiryId: number | null = null;
        let crmInquiryCode = '';

        if (isCrmV2RemoteBackend()) {
            const backendBase = getPhase4BackendBaseUrl();
            const apiKey = getServerStagingApiKey();
            if (backendBase && apiKey) {
                try {
                    const ingestRes = await fetch(`${backendBase}/api/crm-v2/lead-inquiries/ingest/`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-API-KEY': apiKey,
                        },
                        body: JSON.stringify({
                            name: displayName,
                            email,
                            phone: '',
                            lang,
                            channel: 'price_drop_alert',
                            origin_label: 'Alerta de Baja de Precio',
                            company_code: 'PCI-RE',
                            subject: `Alerta de Baja de Precio · ${propertyTitle}`,
                            message: `El comprador solicitó alerta VIP inmediata si baja el precio de: ${propertyTitle}${propertyPath ? ` (${propertyPath})` : ''}.`,
                            source_page: propertyPath || `/${lang}/properties`,
                            metadata: {
                                property_title: propertyTitle,
                                property_path: propertyPath,
                                alert_type: 'price_drop',
                            },
                        }),
                        cache: 'no-store',
                    });
                    if (ingestRes.ok) {
                        const ingestJson = await ingestRes.json().catch(() => ({}));
                        crmInquiryId = ingestJson?.inquiry?.id || null;
                        crmInquiryCode = String(ingestJson?.inquiry?.inquiry_code || '');
                    }
                } catch (err) {
                    console.warn('PriceDropNotify CRM V2 ingest error:', err);
                }
            }

            const finalRef = crmInquiryCode || fallbackRef;

            if (isCloudStagingSimulatedMode()) {
                await recordCloudStagingOutboxEvent({
                    flow: 'price_drop_alert',
                    provider: 'resend',
                    target_url: 'https://api.resend.com/emails',
                    blocked: true,
                    simulated: true,
                    reference_code: finalRef,
                    crm_inquiry_code: crmInquiryCode,
                    subject: `Alerta Baja de Precio: ${propertyTitle} (${email})`,
                    reason: 'RESEND_SIMULATED_STAGING_STAGE1',
                });
                return NextResponse.json({
                    success: true,
                    sandbox_isolated: true,
                    reference_code: finalRef,
                    crm_inquiry_id: crmInquiryId,
                    email_sent: false,
                    message:
                        lang === 'en'
                            ? `Alert registered under ${finalRef} (Staging Stage 1: 0 external emails).`
                            : lang === 'fr'
                            ? `Alerte enregistrée sous ${finalRef} (Staging Étape 1 : 0 e-mail externe).`
                            : `Alerta registrada bajo ${finalRef} en CRM (Staging simulado).`,
                });
            }

            if (isCrmV2RealEmailDeliveryMode()) {
                const policy = resolveExecutionPolicy(email);
                if (!policy.allowed) {
                    return NextResponse.json(
                        { success: false, code: policy.code, message: policy.error },
                        { status: 403 }
                    );
                }

                const clientTitle =
                    lang === 'en'
                        ? 'VIP Price Drop Alert Activated'
                        : lang === 'fr'
                        ? 'Alerte VIP de Baisse de Prix Activée'
                        : 'Alerta VIP de Baja de Precio Activada';

                const clientBody =
                    lang === 'en'
                        ? `<p style="font-size:15px;line-height:1.6;color:#e5e5e5;">Your private price drop alert for <strong>${safePropTitle}</strong> is now active under reference <strong style="color:#c9ae5d;">${escapeHtml(finalRef)}</strong>.</p><p style="font-size:14px;line-height:1.6;color:#cccccc;">Our investment desk will notify you immediately if the price or terms of this property change.</p>`
                        : lang === 'fr'
                        ? `<p style="font-size:15px;line-height:1.6;color:#e5e5e5;">Votre alerte privée de baisse de prix pour <strong>${safePropTitle}</strong> est active sous la référence <strong style="color:#c9ae5d;">${escapeHtml(finalRef)}</strong>.</p><p style="font-size:14px;line-height:1.6;color:#cccccc;">Notre équipe d'investissement vous préviendra immédiatement en cas d'ajustement du prix ou des conditions.</p>`
                        : `<p style="font-size:15px;line-height:1.6;color:#e5e5e5;">Tu alerta privada de baja de precio para <strong>${safePropTitle}</strong> ya está activa bajo la referencia <strong style="color:#c9ae5d;">${escapeHtml(finalRef)}</strong>.</p><p style="font-size:14px;line-height:1.6;color:#cccccc;">Nuestro equipo de inversión te avisará de inmediato ante cualquier reducción de precio o condición preferencial en esta propiedad.</p>`;

                const adminBody = `<p style="font-size:14px;color:#e5e5e5;"><strong>Referencia CRM:</strong> ${escapeHtml(finalRef)}</p><p style="font-size:14px;color:#e5e5e5;"><strong>Propiedad:</strong> ${safePropTitle}</p><p style="font-size:14px;color:#e5e5e5;"><strong>Correo del Interesado:</strong> ${safeEmail}</p>${propertyPath ? `<p style="font-size:13px;color:#aaaaaa;"><strong>Ruta:</strong> ${escapeHtml(propertyPath)}</p>` : ''}`;

                const sent = await dispatchCloudStagingStage2Emails({
                    flow: 'price_drop_alert',
                    referenceCode: finalRef,
                    crmInquiryCode,
                    lang,
                    teamRecipients: policy.teamRecipients,
                    clientRecipient: policy.clientRecipient,
                    adminEmail: {
                        from: PCI_TEAM_FROM,
                        subject: `[${finalRef}] Alerta Baja de Precio: ${propertyTitle}`,
                        html: wrapBrandedHtml('Nueva Alerta de Baja de Precio', adminBody, 'Centro de Mando · Punta Cana Investments'),
                    },
                    clientEmail: {
                        from: PCI_CLIENT_FROM,
                        subject: `[${finalRef}] ${clientTitle} | Punta Cana Investments`,
                        html: wrapBrandedHtml(clientTitle, clientBody, 'Punta Cana Investments · Luxury Real Estate'),
                    },
                });

                return NextResponse.json({
                    success: true,
                    reference_code: finalRef,
                    crm_inquiry_id: crmInquiryId,
                    email_sent: sent.clientAccepted,
                    message:
                        lang === 'en'
                            ? `Price drop alert activated (${finalRef}).`
                            : lang === 'fr'
                            ? `Alerte activée (${finalRef}).`
                            : `Alerta activada (${finalRef}).`,
                });
            }
        }

        return NextResponse.json({
            success: true,
            reference_code: fallbackRef,
            message:
                lang === 'en'
                    ? 'Price drop alert activated.'
                    : lang === 'fr'
                    ? 'Alerte activée.'
                    : 'Alerta activada.',
        });
    } catch (err: any) {
        console.error('PriceDropNotify API error:', err);
        return NextResponse.json(
            { success: false, message: 'No se pudo activar la alerta en este momento.' },
            { status: 500 }
        );
    }
}
