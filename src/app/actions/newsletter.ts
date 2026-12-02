'use server'

import { Resend } from 'resend';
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
    buildVipAlertsOptInBlock,
    generateReferenceCode,
    normalizeLang,
    PCI_CLIENT_FROM,
    PCI_TEAM_FROM,
    resolveExecutionPolicy,
    wrapBrandedHtml,
} from '@/lib/formEmails';
import {
    evaluateFormAntispam,
    extractAntispamFromFormData,
} from '@/lib/formSecurity';

function escapeHtml(val: string): string {
    return String(val || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let _resendClient: Resend | null = null;
function getResend(): Resend {
    if (!_resendClient) {
        _resendClient = new Resend(process.env.RESEND_API_KEY);
    }
    return _resendClient;
}

function buildNewsletterEmails(params: {
    email: string;
    source: string;
    lang: 'es' | 'en' | 'fr';
    isOffMarket: boolean;
    referenceCode: string;
}) {
    const safeEmail = escapeHtml(params.email);
    const safeSource = escapeHtml(params.source);
    const safeRef = escapeHtml(params.referenceCode);

    const adminTitle = params.isOffMarket
        ? 'Nuevo Miembro · Club Off-Market'
        : 'Nuevo Suscriptor · Boletín VIP';
    const adminBody = `
        <p style="font-size:14px;color:#e5e5e5;"><strong>Referencia CRM:</strong> ${safeRef}</p>
        <p style="font-size:14px;color:#e5e5e5;"><strong>Origen:</strong> ${safeSource}</p>
        <p style="font-size:14px;color:#e5e5e5;"><strong>Correo:</strong> ${safeEmail}</p>
        <p style="font-size:14px;color:#e5e5e5;"><strong>Idioma:</strong> ${params.lang.toUpperCase()}</p>
    `;

    let clientSubject = '';
    let clientTitle = '';
    let clientBody = '';

    if (params.isOffMarket) {
        clientSubject =
            params.lang === 'en'
                ? 'Exclusive Access: Off-Market Portfolio | Punta Cana Investments'
                : params.lang === 'fr'
                ? 'Accès Exclusif : Portefeuille Off-Market | Punta Cana Investments'
                : 'Acceso Exclusivo: Portafolio Off-Market | Punta Cana Investments';
        clientTitle =
            params.lang === 'en'
                ? 'Private Access Approved'
                : params.lang === 'fr'
                ? 'Accès Privé Approuvé'
                : 'Acceso Privado Aprobado';
        clientBody =
            params.lang === 'en'
                ? `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Dear Investor,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Your request to join our <strong>Elite Investors Circle</strong> has been registered under reference <strong style="color:#c9ae5d;">${safeRef}</strong>.</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Due to the confidential nature of our Off-Market portfolio, our Investment Directors present these opportunities privately 1-on-1.</p>
                   <div style="background:#1a1a1a;padding:22px;border-left:4px solid #c9ae5d;margin:24px 0;border-radius:4px;">
                     <p style="margin:0 0 12px 0;color:#fff;font-size:14px;"><strong>Schedule your confidential session:</strong></p>
                     <a href="https://calendly.com/ulisespp9/30min" style="display:inline-block;background:#c9ae5d;color:#000;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold;font-size:13px;text-transform:uppercase;">Book VIP Call</a>
                   </div>`
                : params.lang === 'fr'
                ? `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Cher Investisseur,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Votre demande d'accès à notre <strong>Cercle d'Investisseurs Élite</strong> a été enregistrée sous la référence <strong style="color:#c9ae5d;">${safeRef}</strong>.</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">En raison du caractère confidentiel de notre portefeuille Off-Market, nos Directeurs d'Investissement présentent ces opportunités en entretien privé.</p>
                   <div style="background:#1a1a1a;padding:22px;border-left:4px solid #c9ae5d;margin:24px 0;border-radius:4px;">
                     <p style="margin:0 0 12px 0;color:#fff;font-size:14px;"><strong>Planifiez votre session confidentielle :</strong></p>
                     <a href="https://calendly.com/ulisespp9/30min" style="display:inline-block;background:#c9ae5d;color:#000;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold;font-size:13px;text-transform:uppercase;">Réserver un Appel VIP</a>
                   </div>`
                : `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Estimado Inversor,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Su solicitud para ingresar a nuestro <strong>Círculo de Inversionistas Elite</strong> fue registrada con la referencia <strong style="color:#c9ae5d;">${safeRef}</strong>.</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Debido a la naturaleza confidencial de nuestras propiedades Off-Market, realizamos presentaciones privadas 1-a-1 con nuestros Directores de Inversión.</p>
                   <div style="background:#1a1a1a;padding:22px;border-left:4px solid #c9ae5d;margin:24px 0;border-radius:4px;">
                     <p style="margin:0 0 12px 0;color:#fff;font-size:14px;"><strong>Agende su sesión confidencial:</strong></p>
                     <a href="https://calendly.com/ulisespp9/30min" style="display:inline-block;background:#c9ae5d;color:#000;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold;font-size:13px;text-transform:uppercase;">Programar Videollamada VIP</a>
                   </div>`;
    } else {
        clientSubject =
            params.lang === 'en'
                ? 'Welcome to the Investors Club | Punta Cana Investments'
                : params.lang === 'fr'
                ? 'Bienvenue au Club des Investisseurs | Punta Cana Investments'
                : 'Bienvenido al Club de Inversionistas | Punta Cana Investments';
        clientTitle =
            params.lang === 'en'
                ? 'Welcome to the Club'
                : params.lang === 'fr'
                ? 'Bienvenue au Club'
                : 'Bienvenido al Club';
        clientBody =
            params.lang === 'en'
                ? `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Dear Investor,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Thank you for subscribing to Punta Cana Investments (${safeRef}). You will receive our private market reports, new luxury launches, and CONFOTUR investment opportunities.</p>`
                : params.lang === 'fr'
                ? `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Cher Investisseur,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Merci pour votre inscription à Punta Cana Investments (${safeRef}). Vous recevrez nos analyses privées, lancements de luxe et opportunités d'investissement CONFOTUR.</p>`
                : `<p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Estimado Inversor,</p>
                   <p style="font-size:15px;line-height:1.6;color:#e0e0e0;">Gracias por suscribirte a Punta Cana Investments (${safeRef}). Recibirás nuestros reportes privados del mercado, nuevos lanzamientos de lujo y oportunidades de inversión con Ley CONFOTUR.</p>`;
    }

    return {
        adminEmail: {
            from: PCI_TEAM_FROM,
            subject: `[${params.referenceCode}] Nuevo Suscriptor (${params.source}): ${params.email}`,
            html: wrapBrandedHtml(adminTitle, adminBody, 'Centro de Mando · Punta Cana Investments'),
        },
        clientEmail: {
            from: PCI_CLIENT_FROM,
            subject: clientSubject,
            html: wrapBrandedHtml(
                clientTitle,
                clientBody +
                    buildVipAlertsOptInBlock({
                        email: params.email,
                        lang: params.lang,
                        source: 'newsletter',
                        profile: 'all',
                    }),
                'Punta Cana Investments · Luxury Real Estate'
            ),
        },
    };
}

export async function submitNewsletter(prevState: any, formData: FormData) {
    const email = String(formData.get('email') || '').trim();
    const source = String(formData.get('source') || 'Footer Newsletter').trim();
    const lang = normalizeLang(formData.get('lang'), 'es');

    if (!email) {
        return {
            success: false,
            message:
                lang === 'es'
                    ? 'Por favor ingrese un correo válido.'
                    : lang === 'fr'
                    ? 'Veuillez saisir une adresse e-mail valide.'
                    : 'Please enter a valid email.',
        };
    }

    const { honeypot, formLoadedAt } = extractAntispamFromFormData(formData);
    const antispam = evaluateFormAntispam({
        email,
        honeypot,
        formLoadedAt,
        lang,
        sourceLabel: 'NewsletterForm',
    });
    if (antispam.action === 'silent_drop') {
        console.warn(antispam.logMessage);
        return {
            success: true,
            message:
                lang === 'es'
                    ? '¡Suscripción confirmada!'
                    : lang === 'fr'
                    ? 'Inscription confirmée !'
                    : 'Subscribed successfully!',
        };
    }
    if (antispam.action === 'reject') {
        console.warn(antispam.logMessage);
        return {
            success: false,
            message: antispam.errorMessage,
        };
    }

    const isOffMarket = String(source).toLowerCase().includes('off market');

    if (isLocalFileSandbox()) {
        appendSandboxTestInboxEntry({
            form_type: 'newsletter',
            form_label: 'Suscripción Newsletter',
            lang,
            configured_from: PCI_CLIENT_FROM,
            configured_pci_recipient: 'info@puntacanainvestmentsrd.com',
            client_autoresponder_to: email,
            admin_subject: `Nuevo Suscriptor Newsletter (${String(source)}): ${email}`,
            client_subject: 'Bienvenido a Punta Cana Investments',
            property_reference: { title: String(source), type: 'newsletter' },
            lead: { name: email.split('@')[0], email, phone: '', message: String(source) },
            deduplication_note: '1 suscripción = 1 aviso PCI + 1 bienvenida (buzón local)',
        });
        return {
            success: true,
            message: 'Suscripción registrada en el Buzón Local de Pruebas (sin enviar correos reales).',
        };
    }

    // Modern CRM V2 Remote Backend path (Cloud Staging + Production)
    if (isCrmV2RemoteBackend()) {
        const backendBase = getPhase4BackendBaseUrl();
        const apiKey = getServerStagingApiKey();
        let crmInquiryCode = '';
        if (backendBase && apiKey) {
            try {
                const ingestRes = await fetch(`${backendBase}/api/crm-v2/lead-inquiries/ingest/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-API-KEY': apiKey,
                    },
                    body: JSON.stringify({
                        name: email.split('@')[0] || (isOffMarket ? 'Inversor Elite' : 'Suscriptor'),
                        email,
                        phone: '',
                        lang,
                        channel: isOffMarket ? 'off_market_club' : 'newsletter',
                        origin_label: isOffMarket ? 'Club Off-Market' : 'Suscripción Boletín VIP',
                        company_code: 'PCI-RE',
                        subject: `${isOffMarket ? 'Club Off-Market' : 'Boletín VIP'} · ${source}`,
                        message: isOffMarket
                            ? `Solicitud de acceso al Club Off-Market desde: ${source}`
                            : `Suscripción al boletín VIP registrada desde: ${source}`,
                        source_page: `/${lang}`,
                        metadata: { source, is_off_market: isOffMarket },
                    }),
                    cache: 'no-store',
                });
                if (ingestRes.ok) {
                    const ingestJson = await ingestRes.json().catch(() => ({}));
                    crmInquiryCode = String(ingestJson?.inquiry?.inquiry_code || '');
                }
            } catch (err) {
                console.warn('Newsletter CRM V2 ingest error:', err);
            }
        }

        const finalRef = crmInquiryCode || generateReferenceCode('CNT');

        if (isCloudStagingSimulatedMode()) {
            await recordCloudStagingOutboxEvent({
                flow: 'newsletter',
                provider: 'resend',
                target_url: 'https://api.resend.com/emails',
                blocked: true,
                simulated: true,
                reference_code: finalRef,
                crm_inquiry_code: crmInquiryCode,
                subject: `Newsletter (${source}): ${email}`,
                reason: 'RESEND_SIMULATED_STAGING_STAGE1',
            });
            return {
                success: true,
                email_sent: false,
                reference_code: finalRef,
                message: 'Suscripción registrada en Staging (Etapa A simulada: 0 correos externos enviados).',
            };
        }

        if (isCrmV2RealEmailDeliveryMode()) {
            const policy = resolveExecutionPolicy(email);
            if (!policy.allowed) {
                return { success: false, message: policy.error };
            }
            const built = buildNewsletterEmails({
                email: policy.clientRecipient,
                source,
                lang,
                isOffMarket,
                referenceCode: finalRef,
            });
            const sent = await dispatchCloudStagingStage2Emails({
                flow: 'newsletter',
                referenceCode: finalRef,
                crmInquiryCode,
                lang,
                teamRecipients: policy.teamRecipients,
                clientRecipient: policy.clientRecipient,
                adminEmail: built.adminEmail,
                clientEmail: built.clientEmail,
            });
            return {
                success: true,
                email_sent: sent.clientAccepted,
                reference_code: finalRef,
                message:
                    lang === 'en'
                        ? `Subscribed successfully! (${finalRef})`
                        : lang === 'fr'
                        ? `Inscription confirmée ! (${finalRef})`
                        : `¡Suscripción confirmada con éxito! (${finalRef})`,
            };
        }
    }

    const policy = resolveExecutionPolicy(email);
    if (!policy.allowed) {
        console.error(`[FormEmails:${policy.code}] ${policy.error}`);
        return {
            success: false,
            message: policy.error,
        };
    }

    if (policy.mode === 'local_dry_run') {
        return {
            success: true,
            message: 'Subscribed successfully!',
        };
    }

    try {
        const refCode = generateReferenceCode('CNT');
        const built = buildNewsletterEmails({
            email: policy.clientRecipient,
            source,
            lang,
            isOffMarket,
            referenceCode: refCode,
        });
        await getResend().emails.send({
            from: built.adminEmail.from,
            to: policy.teamRecipients,
            subject: built.adminEmail.subject,
            html: built.adminEmail.html,
        });
        const welcomeMailObj = await getResend().emails.send({
            from: built.clientEmail.from,
            to: [policy.clientRecipient],
            subject: built.clientEmail.subject,
            html: built.clientEmail.html,
        });

        if (welcomeMailObj.error) {
            console.error('Resend VIP Client Mail Error:', welcomeMailObj.error);
            return {
                success: false,
                message: `Hubo un error del servidor confirmando tu correo institucional: ${welcomeMailObj.error.message}`,
            };
        }

        return {
            success: true,
            message:
                lang === 'en'
                    ? 'Subscribed successfully!'
                    : lang === 'fr'
                    ? 'Inscription confirmée !'
                    : '¡Suscripción confirmada con éxito!',
        };
    } catch (error) {
        console.error('Newsletter Error:', error);
        return {
            success: false,
            message:
                lang === 'en'
                    ? 'Something went wrong. Please try again.'
                    : lang === 'fr'
                    ? 'Une erreur est survenue. Veuillez réessayer.'
                    : 'Ocurrió un error. Por favor intenta nuevamente.',
        };
    }
}
