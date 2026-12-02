"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheckCircle, FaDownload, FaFilePdf, FaTimes, FaWhatsapp } from "react-icons/fa";
import { useOfficialWhatsApp } from "@/components/layout/SiteConfigContext";

interface BrochureVipDownloadButtonProps {
  propertySlug: string;
  propertyTitle: string;
  propertyCode?: string;
  lang: string;
  variant?: "sidebar" | "hero" | "gallery" | "card";
}

const COPY: Record<
  string,
  {
    trigger: string;
    badge: string;
    modalTitle: string;
    modalSub: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    submit: string;
    submitting: string;
    privacyNote: string;
    doneTitle: string;
    doneSub: string;
    emailSentNote: string;
    vipAlertCta: string;
    manualBtn: string;
    waBtn: string;
    closeBtn: string;
  }
> = {
  es: {
    trigger: "Descargar Brochure VIP (PDF)",
    badge: "DOSSIER PRIVADO · DESCARGA INSTANTÁNEA",
    modalTitle: "Recibe tu Brochure VIP al instante",
    modalSub: "Solo déjanos tus datos rápidos para confirmar y descargar tu dossier PDF completo con fotos HD y ficha verificada.",
    nameLabel: "Tu nombre completo *",
    namePlaceholder: "Ej. María Gómez",
    emailLabel: "Correo electrónico *",
    emailPlaceholder: "maria@ejemplo.com",
    phoneLabel: "WhatsApp o teléfono (opcional)",
    phonePlaceholder: "Ej. +1 809-555-0123",
    submit: "Confirmar y Descargar PDF",
    submitting: "Preparando tu Brochure VIP...",
    privacyNote: "Sin spam. Descarga directa en segundos y envío del PDF a tu correo.",
    doneTitle: "¡Listo! Brochure PDF descargado y enviado a tu correo",
    doneSub: "También enviamos una copia con el Brochure PDF a tu correo electrónico. Por favor revisa tu bandeja de entrada y verifica tu carpeta de Spam / Correo no deseado.",
    emailSentNote: "PDF enviado a tu correo. Si no aparece en 1 minuto, revisa tu carpeta de Spam o Correo no deseado.",
    vipAlertCta: "Recibir nuevas propiedades compatibles (1 clic) →",
    manualBtn: "Abrir / Descargar PDF ahora",
    waBtn: "Consultar por WhatsApp con un Asesor",
    closeBtn: "Cerrar",
  },
  en: {
    trigger: "Download VIP Brochure (PDF)",
    badge: "PRIVATE DOSSIER · INSTANT DOWNLOAD",
    modalTitle: "Get your VIP Brochure instantly",
    modalSub: "Enter 2 quick details to confirm and immediately download the full HD PDF dossier with verified property specs.",
    nameLabel: "Full name *",
    namePlaceholder: "e.g. Sarah Johnson",
    emailLabel: "Email address *",
    emailPlaceholder: "sarah@example.com",
    phoneLabel: "WhatsApp or phone (optional)",
    phonePlaceholder: "e.g. +1 305-555-0199",
    submit: "Confirm & Download PDF",
    submitting: "Preparing your VIP Brochure...",
    privacyNote: "No spam. Instant direct PDF download plus the PDF emailed to your inbox.",
    doneTitle: "Done! PDF Brochure downloaded & emailed to you",
    doneSub: "We also sent a copy with the PDF Brochure to your email address. Please check your inbox as well as your Spam / Junk folder.",
    emailSentNote: "PDF sent to your email. If you don't see it within 1 minute, please check your Spam / Junk folder.",
    vipAlertCta: "Get matching new properties in 1 click →",
    manualBtn: "Open / Download PDF now",
    waBtn: "Chat on WhatsApp with an Advisor",
    closeBtn: "Close",
  },
  fr: {
    trigger: "Télécharger la Brochure VIP (PDF)",
    badge: "DOSSIER PRIVÉ · TÉLÉCHARGEMENT INSTANTANÉ",
    modalTitle: "Recevez votre Brochure VIP immédiatement",
    modalSub: "Indiquez simplement vos coordonnées pour confirmer et télécharger le dossier PDF complet avec photos HD.",
    nameLabel: "Nom complet *",
    namePlaceholder: "Ex. Jean Laurent",
    emailLabel: "Adresse e-mail *",
    emailPlaceholder: "jean@exemple.com",
    phoneLabel: "WhatsApp ou téléphone (optionnel)",
    phonePlaceholder: "Ex. +33 6 12 34 56 78",
    submit: "Confirmer et Télécharger le PDF",
    submitting: "Préparation de votre Brochure VIP...",
    privacyNote: "Sans spam. Téléchargement immédiat et envoi du PDF par e-mail.",
    doneTitle: "C'est prêt ! Brochure PDF téléchargée et envoyée",
    doneSub: "Nous avons également envoyé le PDF à votre adresse e-mail. Veuillez vérifier votre boîte de réception ainsi que votre dossier Spam / Indésirables.",
    emailSentNote: "PDF envoyé par e-mail. Si vous ne le voyez pas sous 1 minute, vérifiez votre dossier Spam / Indésirables.",
    vipAlertCta: "Recevoir les nouvelles propriétés compatibles (1 clic) →",
    manualBtn: "Ouvrir / Télécharger le PDF",
    waBtn: "Discuter sur WhatsApp avec un Conseiller",
    closeBtn: "Fermer",
  },
};

const STORAGE_KEY = "pci_vip_brochure_contact_v1";

export default function BrochureVipDownloadButton({
  propertySlug,
  propertyTitle,
  propertyCode,
  lang,
  variant = "sidebar",
}: BrochureVipDownloadButtonProps) {
  const lg = lang === "en" || lang === "fr" ? lang : "es";
  const T = COPY[lg];
  const officialWa = useOfficialWhatsApp();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<{
    downloadUrl: string;
    filename: string;
    crmCode?: string;
    subscribeUrl?: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.name && !name) setName(String(parsed.name));
        if (parsed?.email && !email) setEmail(String(parsed.email));
        if (parsed?.phone && !phone) setPhone(String(parsed.phone));
      }
    } catch {
      // non-blocking
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function triggerDownload(url: string, filename: string) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      let utmSource = "web_brochure_modal";
      let utmMedium = `brochure_${variant}`;
      let utmCampaign = "pci_vip_dossier";
      let utmContent = propertyCode || propertySlug;
      try {
        const sp = new URLSearchParams(window.location.search || "");
        if (sp.get("utm_source")) utmSource = sp.get("utm_source") || utmSource;
        if (sp.get("utm_medium")) utmMedium = sp.get("utm_medium") || utmMedium;
        if (sp.get("utm_campaign")) utmCampaign = sp.get("utm_campaign") || utmCampaign;
        if (sp.get("utm_content")) utmContent = sp.get("utm_content") || utmContent;
      } catch {
        // non-blocking
      }

      const res = await fetch("/api/brochure-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_slug: propertySlug,
          lang: lg,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
          utm_content: utmContent,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.download_url) {
        throw new Error(data.error || "No pudimos confirmar la descarga. Intenta nuevamente.");
      }

      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() })
        );
      } catch {
        // non-blocking
      }

      setConfirmed({
        downloadUrl: data.download_url,
        filename: data.filename || `PCI-Brochure-VIP-${propertyCode || propertySlug}-${lg.toUpperCase()}.pdf`,
        crmCode: data.crm_inquiry_code || "",
        subscribeUrl: data.email_delivery?.subscribe_url || "",
      });
      // Slight delay so the user sees the confirmation & spam-folder notice cleanly before/while PDF downloads
      setTimeout(() => {
        triggerDownload(data.download_url, data.filename || "PCI-Brochure-VIP.pdf");
      }, 650);
    } catch (err: any) {
      setErrorMsg(err?.message || "Ocurrió un error al preparar el Brochure.");
    } finally {
      setSubmitting(false);
    }
  }

  const triggerClass =
    variant === "hero"
      ? "w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-luxury-gold text-black hover:bg-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-xl transition-colors min-h-[46px] cursor-pointer"
      : variant === "gallery"
      ? "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#141418] border border-luxury-gold/55 text-luxury-gold hover:bg-luxury-gold hover:text-black font-semibold text-xs uppercase tracking-wider transition-colors min-h-[38px] cursor-pointer shrink-0"
      : variant === "card"
      ? "inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-black/60 border border-luxury-gold/45 text-luxury-gold hover:bg-luxury-gold hover:text-black text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
      : "w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-lg bg-[#141418] border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold hover:text-black font-semibold text-sm tracking-wide transition-colors min-h-[48px] cursor-pointer";

  const triggerText = variant === "card" ? "Brochure PDF" : T.trigger;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setConfirmed(null);
          setErrorMsg("");
          setOpen(true);
        }}
        data-web-brochure-vip-btn="true"
        data-brochure-variant={variant}
        className={triggerClass}
      >
        <FaFilePdf aria-hidden="true" className={variant === "card" ? "text-xs" : "text-base"} />
        {triggerText}
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          data-brochure-vip-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="relative w-full max-w-md rounded-2xl bg-[#111216] border border-luxury-gold/50 shadow-2xl p-6 text-left">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={T.closeBtn}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <FaTimes />
            </button>

            <div className="space-y-1.5 pr-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-[10px] font-bold tracking-wider text-luxury-gold">
                <FaFilePdf aria-hidden="true" /> {T.badge}
              </div>
              <h3 className="text-xl font-bold text-white leading-snug">
                {confirmed ? T.doneTitle : T.modalTitle}
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                {confirmed ? T.doneSub : T.modalSub}
              </p>
              <div className="text-[11px] text-luxury-gold/90 font-semibold pt-0.5 truncate">
                {propertyCode ? `${propertyCode} · ` : ""}
                {propertyTitle}
              </div>
            </div>

            {!confirmed ? (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" data-brochure-vip-form="true">
                {errorMsg && (
                  <div
                    data-brochure-modal-error="true"
                    className="rounded-lg bg-red-950/60 border border-red-400/40 px-3 py-2 text-xs text-red-200"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-200">{T.nameLabel}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    data-brochure-input-name="true"
                    onChange={(e) => setName(e.target.value)}
                    placeholder={T.namePlaceholder}
                    autoComplete="name"
                    className="w-full h-11 rounded-xl bg-black/80 border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white placeholder:text-gray-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-200">{T.emailLabel}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    data-brochure-input-email="true"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={T.emailPlaceholder}
                    autoComplete="email"
                    className="w-full h-11 rounded-xl bg-black/80 border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white placeholder:text-gray-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-200">{T.phoneLabel}</label>
                  <input
                    type="tel"
                    value={phone}
                    data-brochure-input-phone="true"
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={T.phonePlaceholder}
                    autoComplete="tel"
                    className="w-full h-11 rounded-xl bg-black/80 border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white placeholder:text-gray-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  data-brochure-submit-btn="true"
                  className="w-full h-12 rounded-xl bg-luxury-gold hover:bg-yellow-500 text-black font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
                >
                  <FaDownload aria-hidden="true" />
                  {submitting ? T.submitting : T.submit}
                </button>

                <p className="text-[11px] text-gray-400 text-center">{T.privacyNote}</p>
              </form>
            ) : (
              <div className="mt-5 space-y-3" data-brochure-confirmed-box="true">
                <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 p-3.5 flex items-center gap-3 text-emerald-200 text-xs">
                  <FaCheckCircle className="text-xl text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{confirmed.filename}</div>
                    <div className="text-[11px] text-emerald-200/95 mt-1 leading-relaxed" data-brochure-spam-notice="true">
                      <span className="font-semibold text-white">{email.trim()}</span> — {T.emailSentNote}
                    </div>
                  </div>
                </div>

                <a
                  href={confirmed.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-brochure-direct-link="true"
                  className="w-full h-11 rounded-xl bg-luxury-gold hover:bg-yellow-500 text-black font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <FaDownload aria-hidden="true" /> {T.manualBtn}
                </a>

                {confirmed.subscribeUrl && (
                  <a
                    href={confirmed.subscribeUrl}
                    data-brochure-vip-alerts-cta="true"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#161410] border border-luxury-gold/55 text-luxury-gold hover:bg-luxury-gold hover:text-black font-semibold text-xs flex items-center justify-center text-center transition"
                  >
                    {T.vipAlertCta}
                  </a>
                )}

                <a
                  href={`https://wa.me/${officialWa.digits}?text=${encodeURIComponent(
                    lg === "en"
                      ? `Hello, I just downloaded the VIP Brochure for ${propertyTitle}${propertyCode ? ` (${propertyCode})` : ""} and would like more details.`
                      : lg === "fr"
                      ? `Bonjour, je viens de télécharger la Brochure VIP pour ${propertyTitle}${propertyCode ? ` (${propertyCode})` : ""} et j'aimerais plus d'informations.`
                      : `Hola, acabo de descargar el Brochure VIP de ${propertyTitle}${propertyCode ? ` (${propertyCode})` : ""} y me gustaría más información.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 rounded-xl bg-emerald-950/60 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-600 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
                >
                  <FaWhatsapp aria-hidden="true" className="text-base" /> {T.waBtn}
                </a>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full py-2 text-xs text-gray-400 hover:text-white cursor-pointer"
                >
                  {T.closeBtn}
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
