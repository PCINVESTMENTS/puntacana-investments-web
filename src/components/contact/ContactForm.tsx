'use client';

import { useActionState, useRef, useEffect, useState } from 'react';
import { submitContactForm } from '@/app/actions/contact';
import { FormAntispamFields } from '@/components/forms/FormAntispamFields';
import { motion } from 'framer-motion';
import { FaPaperPlane, FaSpinner, FaCheckCircle } from 'react-icons/fa';

interface ContactFormProps {
    dict: {
        name: string;
        phone: string;
        email: string;
        message: string;
        send: string;
        sending: string;
        success: string;
        successText: string;
        placeholders: {
            name: string;
            email: string;
            message: string;
        };
    };
    subject?: string;
    className?: string; // Allow custom styling
    lang?: string;
    propertyData?: string;
    ctaLabel?: string;
    messagePlaceholder?: string;
    intentChips?: Array<{ label: string; message: string }>;
}

const initialState = {
    success: false,
    message: '',
};

export default function ContactForm({
    dict,
    subject,
    className,
    lang = 'en',
    propertyData,
    ctaLabel,
    messagePlaceholder,
    intentChips,
}: ContactFormProps) {
    const [state, formAction, isPending] = useActionState(submitContactForm, initialState);
    const formRef = useRef<HTMLFormElement>(null);
    const messageRef = useRef<HTMLTextAreaElement>(null);
    const [messageValue, setMessageValue] = useState('');
    const [selectedChip, setSelectedChip] = useState('');
    const [utmParams, setUtmParams] = useState({
        utm_source: '',
        utm_medium: '',
        utm_campaign: '',
        utm_content: '',
        utm_term: '',
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const params = new URLSearchParams(window.location.search || '');
            const fromUrl = {
                utm_source: (params.get('utm_source') || '').trim().slice(0, 100),
                utm_medium: (params.get('utm_medium') || '').trim().slice(0, 100),
                utm_campaign: (params.get('utm_campaign') || '').trim().slice(0, 150),
                utm_content: (params.get('utm_content') || '').trim().slice(0, 150),
                utm_term: (params.get('utm_term') || '').trim().slice(0, 150),
            };
            const hasUrlUtm = Object.values(fromUrl).some(Boolean);
            if (hasUrlUtm) {
                window.sessionStorage.setItem('pci_utm_attribution', JSON.stringify(fromUrl));
                setUtmParams(fromUrl);
            } else {
                const rawStored = window.sessionStorage.getItem('pci_utm_attribution');
                if (rawStored) {
                    const parsed = JSON.parse(rawStored);
                    if (parsed && typeof parsed === 'object') {
                        setUtmParams({
                            utm_source: String(parsed.utm_source || '').slice(0, 100),
                            utm_medium: String(parsed.utm_medium || '').slice(0, 100),
                            utm_campaign: String(parsed.utm_campaign || '').slice(0, 150),
                            utm_content: String(parsed.utm_content || '').slice(0, 150),
                            utm_term: String(parsed.utm_term || '').slice(0, 150),
                        });
                    }
                }
            }
        } catch {
            // Non-blocking attribution lookup
        }
    }, []);

    useEffect(() => {
        if (state.success && typeof window !== 'undefined') {
            try {
                // Meta Pixel Conversion
                if ((window as any).fbq) {
                    (window as any).fbq('track', 'Lead');
                }
                // Google Ads / Analytics Conversion
                if ((window as any).gtag) {
                    (window as any).gtag('event', 'generate_lead', {
                        currency: 'USD',
                        value: 500
                    });
                }
            } catch (e) {
                console.error("Tracking error:", e);
            }
        }
    }, [state.success]);

    // No client-side handleSubmit needed, formAction handles it

    if (state.success) {
        const refCode = (state as any).reference_code as string | undefined;
        const isSandbox = Boolean((state as any).sandbox_isolated);
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                data-contact-confirmation="true"
                className="bg-zinc-900 border border-luxury-gold/30 p-8 rounded-xl text-center shadow-2xl"
            >
                <div className="flex justify-center mb-4 text-luxury-gold">
                    <FaCheckCircle aria-hidden="true" size={48} />
                </div>
                <h3 className="text-2xl font-playfair text-white mb-2">{dict.success}</h3>
                {refCode && (
                    <div
                        data-contact-ref-code={refCode}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold font-mono text-xs font-bold mb-3"
                    >
                        <span>{lang === 'es' ? 'Referencia:' : lang === 'fr' ? 'Référence :' : 'Reference:'}</span>
                        <span>{refCode}</span>
                    </div>
                )}
                <p className="text-gray-300">
                    {state.message ? state.message : dict.successText}
                </p>
                {isSandbox ? (
                    <p className="text-sm text-gray-400 mt-4 italic">
                        {lang === 'es'
                            ? 'Entorno Staging simulado: visible de inmediato en M04 Leads del Dashboard (0 correos externos enviados).'
                            : lang === 'fr'
                            ? 'Environnement Staging simulé : visible immédiatement dans M04 Leads du Dashboard (0 e-mail externe envoyé).'
                            : 'Simulated Staging environment: visible immediately in Dashboard M04 Leads (0 external emails sent).'}
                    </p>
                ) : (state as any).email_sent === true ? (
                    <p data-contact-spam-notice="true" className="text-sm text-gray-400 mt-4 italic">
                        {lang === 'es'
                            ? 'Por favor, revise también su bandeja de correo no deseado (Spam).'
                            : lang === 'fr'
                            ? 'Veuillez également vérifier votre dossier de courrier indésirable (Spam).'
                            : 'Please also check your junk or spam folder.'}
                    </p>
                ) : null}
                <button
                    onClick={() => window.location.reload()}
                    className="mt-6 px-6 py-2 bg-transparent border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black transition-colors rounded-full"
                >
                    {lang === 'es' ? 'Enviar otro mensaje' : lang === 'fr' ? 'Envoyer un autre message' : 'Send another message'}
                </button>
            </motion.div>
        );
    }

    return (
        <form action={formAction} ref={formRef} className={`space-y-6 ${className || ''}`}>
            {subject && <input type="hidden" name="subject" value={subject} />}
            <input type="hidden" name="lang" value={lang} />
            {propertyData && <input type="hidden" name="propertyData" value={propertyData} />}
            <input type="hidden" name="utm_source" value={utmParams.utm_source} />
            <input type="hidden" name="utm_medium" value={utmParams.utm_medium} />
            <input type="hidden" name="utm_campaign" value={utmParams.utm_campaign} />
            <input type="hidden" name="utm_content" value={utmParams.utm_content} />
            <input type="hidden" name="utm_term" value={utmParams.utm_term} />
            <FormAntispamFields />

            {state.message && !state.success && (
                <div className="p-4 bg-red-900/20 border border-red-500/50 text-red-200 rounded-lg text-sm">
                    {state.message}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm uppercase tracking-wider text-luxury-gold">
                        {dict.name}
                    </label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        placeholder={dict.placeholders.name}
                        required
                        autoComplete="name"
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="phone" className="text-sm uppercase tracking-wider text-luxury-gold">
                        {dict.phone}
                    </label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        placeholder="+1 (555) 000-0000"
                        autoComplete="tel"
                        required
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label htmlFor="email" className="text-sm uppercase tracking-wider text-luxury-gold">
                    {dict.email}
                </label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder={dict.placeholders.email}
                    required
                    autoComplete="email"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-600 outline-none transition-colors"
                />
            </div>

            {Array.isArray(intentChips) && intentChips.length > 0 && (
                <div className="space-y-2" data-contact-intent-chips="true">
                    <span className="block text-[11px] uppercase tracking-wider text-gray-300 font-semibold">
                        {lang === 'en'
                            ? 'Quick select your request:'
                            : lang === 'fr'
                            ? 'Sélection rapide de votre demande :'
                            : 'Elige rápido qué deseas recibir:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        {intentChips.map((chip) => {
                            const active = selectedChip === chip.label;
                            return (
                                <button
                                    key={chip.label}
                                    type="button"
                                    onClick={() => {
                                        setSelectedChip(chip.label);
                                        setMessageValue(chip.message);
                                        messageRef.current?.focus();
                                    }}
                                    className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all cursor-pointer text-left ${
                                        active
                                            ? 'bg-luxury-gold text-black border-luxury-gold font-bold'
                                            : 'bg-zinc-900/90 border-luxury-gold/35 text-gray-200 hover:border-luxury-gold hover:text-luxury-gold'
                                    }`}
                                >
                                    {chip.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="space-y-2">
                <label htmlFor="message" className="text-sm uppercase tracking-wider text-luxury-gold">
                    {dict.message}
                </label>
                <textarea
                    ref={messageRef}
                    id="message"
                    name="message"
                    rows={4}
                    value={messageValue}
                    onChange={(e) => setMessageValue(e.target.value)}
                    placeholder={messagePlaceholder || dict.placeholders.message}
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors resize-none"
                />
            </div>

            <button
                type="submit"
                disabled={isPending}
                data-contact-submit-cta="true"
                className="w-full bg-luxury-gold text-black font-bold py-4 px-5 rounded-lg hover:bg-white transition-all shadow-lg shadow-luxury-gold/15 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer uppercase tracking-wider text-xs sm:text-sm"
            >
                {isPending ? (
                    <>
                        <FaSpinner aria-hidden="true" className="animate-spin" />
                        {dict.sending}
                    </>
                ) : (
                    <>
                        <FaPaperPlane aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
                        {ctaLabel || dict.send}
                    </>
                )}
            </button>
        </form>
    );
}
