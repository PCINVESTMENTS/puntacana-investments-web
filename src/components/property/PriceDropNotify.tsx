"use client";

import { useRef, useState } from "react";
import { FaBell, FaCheck, FaTimes } from "react-icons/fa";

export default function PriceDropNotify({ lang, propertyTitle }: { lang: string; propertyTitle: string }) {
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [email, setEmail] = useState("");
    const [honeypot, setHoneypot] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [refCode, setRefCode] = useState("");
    const loadedAtRef = useRef<string>(String(Date.now()));

    const l = lang === "en" || lang === "fr" ? lang : "es";
    const copy =
        l === "en"
            ? {
                  button: "Notify me of price drops",
                  active: "Alert Active",
                  close: "Close",
                  modalTitle: "Price Drop Alert",
                  modalDesc: `We will email you immediately if "${propertyTitle}" has a price reduction.`,
                  placeholder: "your-email@example.com",
                  confirm: "Confirm Alert",
                  sending: "Activating...",
                  footer: "Private VIP Insights • No Spam",
                  errDefault: "Could not activate alert. Please try again.",
              }
            : l === "fr"
            ? {
                  button: "M'alerter si le prix baisse",
                  active: "Alerte Activée",
                  close: "Fermer",
                  modalTitle: "Alerte de Baisse de Prix",
                  modalDesc: `Nous vous informerons immédiatement par e-mail si le prix de « ${propertyTitle} » baisse.`,
                  placeholder: "votre-email@exemple.com",
                  confirm: "Confirmer l'Alerte",
                  sending: "Activation...",
                  footer: "Alertes VIP Privées • Sans Spam",
                  errDefault: "Impossible d'activer l'alerte. Veuillez réessayer.",
              }
            : {
                  button: "Avísame si baja de precio",
                  active: "Alerta Activada",
                  close: "Cerrar",
                  modalTitle: "Alerta de Precio",
                  modalDesc: `Te avisaremos por email de inmediato si "${propertyTitle}" tiene una reducción de precio.`,
                  placeholder: "tu-correo@ejemplo.com",
                  confirm: "Confirmar Alerta",
                  sending: "Activando...",
                  footer: "Alertas VIP Privadas • Sin Spam",
                  errDefault: "No se pudo activar la alerta. Intenta nuevamente.",
              };

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim() || submitting) return;
        setSubmitting(true);
        setErrorMsg("");
        try {
            const res = await fetch("/api/price-drop-alert", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),
                    propertyTitle,
                    propertyPath: typeof window !== "undefined" ? window.location.pathname : "",
                    lang: l,
                    honeypot,
                    formLoadedAt: loadedAtRef.current,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                setErrorMsg(data.message || copy.errDefault);
                return;
            }
            setRefCode(String(data.reference_code || ""));
            setIsSubscribed(true);
            setTimeout(() => setShowModal(false), 1800);
        } catch {
            setErrorMsg(copy.errDefault);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mt-8 border-t border-white/10 pt-8" data-price-drop-notify="true" data-lang={l}>
            {!isSubscribed ? (
                <button
                    type="button"
                    onClick={() => {
                        loadedAtRef.current = String(Date.now());
                        setErrorMsg("");
                        setShowModal(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 text-luxury-gold hover:text-white transition-colors text-sm font-bold uppercase tracking-widest border border-luxury-gold/30 p-4 rounded hover:border-luxury-gold cursor-pointer"
                >
                    <FaBell aria-hidden="true" /> {copy.button}
                </button>
            ) : (
                <div
                    data-price-drop-active="true"
                    className="flex items-center justify-center gap-2 text-emerald-300 text-sm font-bold uppercase tracking-widest bg-emerald-500/15 p-4 rounded border border-emerald-500/30"
                >
                    <FaCheck aria-hidden="true" /> {copy.active}
                    {refCode ? ` · ${refCode}` : ""}
                </div>
            )}

            {showModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={copy.modalTitle}
                    className="fixed inset-0 z-[2000] flex items-center justify-center p-4 animate-fade-in"
                >
                    <div
                        onClick={() => setShowModal(false)}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <div className="relative bg-dark-gray border border-luxury-gold/30 p-8 rounded-2xl w-full max-w-md shadow-2xl animate-scale-up">
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-gray-300 hover:text-white cursor-pointer p-2"
                            title={copy.close}
                            aria-label={copy.close}
                        >
                            <FaTimes aria-hidden="true" />
                        </button>

                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-luxury-gold/20 text-luxury-gold rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                                <FaBell aria-hidden="true" />
                            </div>
                            <h3 className="text-2xl font-serif font-bold text-white mb-2">
                                {copy.modalTitle}
                            </h3>
                            <p className="text-gray-300 text-sm">
                                {copy.modalDesc}
                            </p>
                        </div>

                        <form onSubmit={handleSubscribe} className="space-y-4">
                            <input
                                type="text"
                                name="website"
                                tabIndex={-1}
                                autoComplete="off"
                                value={honeypot}
                                onChange={(e) => setHoneypot(e.target.value)}
                                className="hidden"
                                aria-hidden="true"
                            />
                            <input
                                type="email"
                                required
                                aria-label={copy.placeholder}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={copy.placeholder}
                                className="w-full bg-black border border-white/15 p-4 rounded text-white placeholder-gray-400 focus:border-luxury-gold outline-none"
                            />
                            {errorMsg && (
                                <p className="text-xs text-red-300 text-center">{errorMsg}</p>
                            )}
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-luxury-gold text-black font-bold py-4 uppercase tracking-widest hover:bg-white transition-colors shadow-lg disabled:opacity-60 cursor-pointer"
                            >
                                {submitting ? copy.sending : copy.confirm}
                            </button>
                        </form>

                        <p className="text-xs text-gray-400 uppercase text-center mt-6 tracking-widest font-semibold">
                            {copy.footer}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
