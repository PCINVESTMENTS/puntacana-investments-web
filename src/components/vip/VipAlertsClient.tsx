"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaBell, FaCheckCircle, FaFilePdf, FaPauseCircle, FaPlayCircle, FaWhatsapp } from "react-icons/fa";
import { useOfficialWhatsApp } from "@/components/layout/SiteConfigContext";

interface VipSubscriber {
  id: string;
  email: string;
  name: string;
  phone: string;
  language: string;
  status: "subscribed" | "unsubscribed";
  source_form: string;
  source_form_label: string;
  investment_profile: string;
  investment_profile_label: string;
  preferred_property_types: string[];
  preferred_listing_type: string;
  preferred_stages: string[];
  preferred_locations: string[];
  crm_inquiry_code?: string;
}

const PROPERTY_TYPE_OPTIONS = [
  { key: "condo", es: "Apartamentos / Condos", en: "Condos / Apartments", fr: "Appartements / Condos" },
  { key: "villa", es: "Villas de Lujo", en: "Luxury Villas", fr: "Villas de Luxe" },
  { key: "land", es: "Terrenos / Solares", en: "Land / Lots", fr: "Terrains" },
  { key: "commercial", es: "Hoteles / Comercial", en: "Hotels / Commercial", fr: "Hôtels / Commercial" },
];

const PROFILE_OPTIONS = [
  { key: "all", es: "Todas las oportunidades", en: "All opportunities", fr: "Toutes les opportunités" },
  { key: "investment", es: "Inversión / Alta Plusvalía", en: "Investment / High ROI", fr: "Investissement / Plus-value" },
  { key: "pre_construction", es: "Pre-Construcción / En Plano", en: "Pre-Construction / Off-Plan", fr: "Pré-Construction / Sur Plan" },
  { key: "luxury_villa", es: "Villas de Lujo", en: "Luxury Villas", fr: "Villas de Luxe" },
  { key: "residential", es: "Residencial / Vacacional", en: "Residential / Lifestyle", fr: "Résidentiel / Style de vie" },
  { key: "commercial_hotel", es: "Hoteles / Comercial", en: "Hotels / Commercial", fr: "Hôtels / Commercial" },
  { key: "rental", es: "Rentas", en: "Rentals", fr: "Locations" },
];

const LOCATION_OPTIONS = ["Punta Cana", "Cap Cana", "Bávaro", "Vista Cana", "Miches"];

interface VipAlertsInitialQuery {
  token?: string;
  email?: string;
  action?: string;
  name?: string;
  phone?: string;
  source?: string;
  profile?: string;
  ptype?: string;
  listing?: string;
  stage?: string;
  loc?: string;
  prop?: string;
}

export default function VipAlertsClient({
  lang,
  initialQuery = {},
}: {
  lang: string;
  initialQuery?: VipAlertsInitialQuery;
}) {
  const lg = lang === "en" || lang === "fr" ? lang : "es";
  const officialWa = useOfficialWhatsApp();
  const qTokenInit = (initialQuery.token || "").trim();
  const qEmailInit = (initialQuery.email || "").trim();
  const qActionInit = (initialQuery.action || "").trim().toLowerCase();
  const needsAsyncInit = Boolean(qTokenInit || (qEmailInit && (qActionInit === "subscribe" || !qActionInit)));

  const [loading, setLoading] = useState(needsAsyncInit);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [token, setToken] = useState("");
  const [subscriber, setSubscriber] = useState<VipSubscriber | null>(null);

  // Direct signup form state (when opened without email/token)
  const [directName, setDirectName] = useState("");
  const [directEmail, setDirectEmail] = useState("");
  const [directPhone, setDirectPhone] = useState("");

  // Editable preferences state
  const [prefProfile, setPrefProfile] = useState("all");
  const [prefTypes, setPrefTypes] = useState<string[]>([]);
  const [prefLocations, setPrefLocations] = useState<string[]>([]);
  const [prefLang, setPrefLang] = useState<string>(lg);

  const T =
    lg === "en"
      ? {
          eyebrow: "VIP EARLY ACCESS · NEW PROPERTIES & BROCHURES",
          confirmedTitle: "You're on the VIP New Launches List!",
          pausedTitle: "Your VIP alerts are currently paused",
          joinTitle: "Receive new Punta Cana properties & VIP Brochures first",
          confirmedSub:
            "Every time we publish a property matching your profile, we'll send you a friendly personalized email with its ready-to-download VIP PDF Brochure.",
          pausedSub: "You won't receive new property alert emails while paused. You can reactivate anytime in 1 click.",
          joinSub:
            "Enter your name and email to get priority access to new villas, condos, and pre-construction launches with ready VIP PDF Brochures.",
          prefsHeading: "Optional: customize what you'd like to receive",
          profileLabel: "Investment / Search Focus",
          typeLabel: "Property Types (leave empty to receive all)",
          locLabel: "Preferred Areas (leave empty for all Punta Cana / RD)",
          langLabel: "Email & PDF Brochure Language",
          saveBtn: "Save Preferences",
          savingBtn: "Saving...",
          savedOk: "✓ Your VIP alert preferences were saved!",
          pauseBtn: "Pause / Unsubscribe",
          resumeBtn: "Reactivate VIP Alerts",
          exploreBtn: "Explore Current Properties",
          waBtn: "Chat with a Senior Advisor on WhatsApp",
          joinBtn: "Activate VIP Alerts",
        }
      : lg === "fr"
      ? {
          eyebrow: "ACCÈS VIP PRIORITAIRE · NOUVELLES PROPRIÉTÉS",
          confirmedTitle: "Vous êtes inscrit(e) sur la Liste VIP !",
          pausedTitle: "Vos alertes VIP sont en pause",
          joinTitle: "Recevez en avant-première nos nouvelles propriétés et Brochures VIP",
          confirmedSub:
            "Chaque fois que nous publions une propriété adaptée à votre profil, vous recevrez un e-mail personnalisé avec sa Brochure PDF VIP prête à télécharger.",
          pausedSub: "Vous ne recevrez aucun e-mail d'alerte tant que c'est en pause. Réactivez en 1 clic à tout moment.",
          joinSub:
            "Indiquez votre nom et votre e-mail pour recevoir en priorité nos villas, appartements et pré-constructions avec Brochures PDF VIP.",
          prefsHeading: "Optionnel : personnalisez vos préférences",
          profileLabel: "Profil d'investissement / recherche",
          typeLabel: "Types de biens (laisser vide pour tout recevoir)",
          locLabel: "Zones préférées (laisser vide pour toute la région)",
          langLabel: "Langue des e-mails et de la Brochure PDF",
          saveBtn: "Enregistrer mes préférences",
          savingBtn: "Enregistrement...",
          savedOk: "✓ Vos préférences VIP ont été enregistrées !",
          pauseBtn: "Mettre en pause / Me désinscrire",
          resumeBtn: "Réactiver les alertes VIP",
          exploreBtn: "Explorer les Propriétés Actuelles",
          waBtn: "Discuter sur WhatsApp avec un Conseiller",
          joinBtn: "Activer les Alertes VIP",
        }
      : {
          eyebrow: "ACCESO VIP ANTICIPADO · NUEVAS PROPIEDADES Y BROCHURES",
          confirmedTitle: "¡Listo! Ya formas parte de nuestra Lista VIP",
          pausedTitle: "Tus alertas VIP están pausadas",
          joinTitle: "Recibe primero nuestras nuevas propiedades y Brochures VIP",
          confirmedSub:
            "Cada vez que publiquemos una propiedad compatible con tu perfil, te enviaremos un correo amigable y personalizado con su Brochure PDF VIP listo para descargar.",
          pausedSub: "No recibirás correos de nuevas propiedades mientras estén pausadas. Puedes reactivarlas en 1 clic cuando quieras.",
          joinSub:
            "Déjanos tu nombre y correo para recibir en primicia villas, apartamentos y preventas exclusivas con su Brochure PDF VIP.",
          prefsHeading: "Opcional: personaliza exactamente qué quieres recibir",
          profileLabel: "Enfoque de búsqueda o inversión",
          typeLabel: "Tipo de propiedad (déjalo vacío para recibir todas)",
          locLabel: "Zonas preferidas (déjalo vacío para toda Punta Cana / RD)",
          langLabel: "Idioma del correo y del Brochure PDF",
          saveBtn: "Guardar Preferencias",
          savingBtn: "Guardando...",
          savedOk: "✓ ¡Tus preferencias VIP quedaron guardadas!",
          pauseBtn: "Pausar / Darme de baja",
          resumeBtn: "Reactivar Alertas VIP",
          exploreBtn: "Explorar Propiedades Actuales",
          waBtn: "Hablar por WhatsApp con un Asesor",
          joinBtn: "Activar Alertas VIP",
        };

  function hydrateFromSubscriber(sub: VipSubscriber, tok?: string) {
    setSubscriber(sub);
    if (tok) setToken(tok);
    setPrefProfile(sub.investment_profile || "all");
    setPrefTypes(Array.isArray(sub.preferred_property_types) ? sub.preferred_property_types : []);
    setPrefLocations(Array.isArray(sub.preferred_locations) ? sub.preferred_locations : []);
    setPrefLang(sub.language || lg);
  }

  useEffect(() => {
    if (!needsAsyncInit) return;
    let cancelled = false;
    async function init() {
      const qToken = qTokenInit;
      const qEmail = qEmailInit;
      const qAction = qActionInit;

      if (qToken) {
        try {
          const res = await fetch(`/api/vip-alerts/manage?token=${encodeURIComponent(qToken)}`, {
            cache: "no-store",
          });
          const data = await res.json().catch(() => ({}));
          if (!cancelled && res.ok && data.subscriber) {
            hydrateFromSubscriber(data.subscriber, qToken);
          } else if (!cancelled) {
            setErrorMsg(data.error || "No pudimos cargar tu suscripción VIP.");
          }
        } catch (err: any) {
          if (!cancelled) setErrorMsg(err?.message || "Error de conexión.");
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }

      if (qEmail && (qAction === "subscribe" || !qAction)) {
        try {
          const res = await fetch("/api/vip-alerts/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: qEmail,
              name: initialQuery.name || "",
              phone: initialQuery.phone || "",
              lang: lg,
              source: initialQuery.source || "brochure_vip",
              profile: initialQuery.profile || "all",
              ptype: initialQuery.ptype || "",
              listing: initialQuery.listing || "all",
              stage: initialQuery.stage || "",
              loc: initialQuery.loc || "",
              prop: initialQuery.prop || "",
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!cancelled && res.ok && data.subscriber) {
            hydrateFromSubscriber(data.subscriber, data.manage_token || "");
          } else if (!cancelled) {
            setErrorMsg(data.error || "No pudimos confirmar tu suscripción VIP.");
          }
        } catch (err: any) {
          if (!cancelled) setErrorMsg(err?.message || "Error activando tus alertas VIP.");
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }

      if (!cancelled) setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDirectSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSaving(true);
    try {
      const res = await fetch("/api/vip-alerts/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: directEmail.trim(),
          name: directName.trim(),
          phone: directPhone.trim(),
          lang: lg,
          source: "newsletter",
          profile: prefProfile,
          preferred_property_types: prefTypes,
          preferred_locations: prefLocations,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.subscriber) {
        throw new Error(data.error || "No pudimos activar tus alertas VIP.");
      }
      hydrateFromSubscriber(data.subscriber, data.manage_token || "");
    } catch (err: any) {
      setErrorMsg(err?.message || "Ocurrió un error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePreferences(nextStatus?: "subscribed" | "unsubscribed") {
    if (!token) return;
    setSaving(true);
    setErrorMsg("");
    setSavedNotice("");
    try {
      const res = await fetch("/api/vip-alerts/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          language: prefLang,
          investment_profile: prefProfile,
          preferred_property_types: prefTypes,
          preferred_locations: prefLocations,
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.subscriber) {
        throw new Error(data.error || "No se pudieron guardar tus preferencias.");
      }
      hydrateFromSubscriber(data.subscriber, token);
      setSavedNotice(T.savedOk);
    } catch (err: any) {
      setErrorMsg(err?.message || "Error guardando preferencias.");
    } finally {
      setSaving(false);
    }
  }

  function toggleList(list: string[], val: string, setter: (next: string[]) => void) {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-28 sm:py-32" data-vip-alerts-page="true">
      <div className="rounded-2xl bg-[#111216] border border-luxury-gold/45 shadow-2xl p-6 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-luxury-gold/15 border border-luxury-gold/45 text-[10px] font-bold tracking-widest uppercase text-luxury-gold">
            <FaBell aria-hidden="true" /> {T.eyebrow}
          </div>

          {loading ? (
            <div className="py-10 text-sm text-gray-300">Activando tu acceso VIP...</div>
          ) : subscriber ? (
            <>
              <div className="flex justify-center pt-1">
                {subscriber.status === "subscribed" ? (
                  <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center">
                    <FaCheckCircle className="text-3xl text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-400/50 flex items-center justify-center">
                    <FaPauseCircle className="text-3xl text-amber-300" />
                  </div>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white" data-vip-alerts-heading="true">
                {subscriber.status === "subscribed" ? T.confirmedTitle : T.pausedTitle}
              </h1>
              <p className="text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">
                {subscriber.status === "subscribed" ? T.confirmedSub : T.pausedSub}
              </p>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl bg-black/60 border border-white/10 px-4 py-2 text-xs text-gray-200">
                <span className="font-semibold text-white">{subscriber.name || subscriber.email}</span>
                <span className="text-gray-500">·</span>
                <span className="text-luxury-gold">{subscriber.email}</span>
                <span className="text-gray-500">·</span>
                <span className="text-emerald-300">{subscriber.source_form_label}</span>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">{T.joinTitle}</h1>
              <p className="text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">{T.joinSub}</p>
            </>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-950/60 border border-red-400/40 px-4 py-3 text-xs text-red-200 text-center">
            {errorMsg}
          </div>
        )}

        {savedNotice && (
          <div
            data-vip-prefs-saved="true"
            className="rounded-xl bg-emerald-950/50 border border-emerald-400/45 px-4 py-3 text-xs text-emerald-200 text-center font-semibold"
          >
            {savedNotice}
          </div>
        )}

        {!loading && !subscriber && (
          <form onSubmit={handleDirectSubscribe} className="space-y-4 border-t border-white/10 pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={directName}
                onChange={(e) => setDirectName(e.target.value)}
                placeholder={lg === "en" ? "Full name *" : lg === "fr" ? "Nom complet *" : "Tu nombre completo *"}
                className="h-11 rounded-xl bg-black border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white outline-none"
              />
              <input
                type="email"
                required
                value={directEmail}
                onChange={(e) => setDirectEmail(e.target.value)}
                placeholder={lg === "en" ? "Email address *" : lg === "fr" ? "Adresse e-mail *" : "Correo electrónico *"}
                className="h-11 rounded-xl bg-black border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white outline-none"
              />
            </div>
            <input
              type="tel"
              value={directPhone}
              onChange={(e) => setDirectPhone(e.target.value)}
              placeholder={lg === "en" ? "WhatsApp (optional)" : lg === "fr" ? "WhatsApp (optionnel)" : "WhatsApp (opcional)"}
              className="w-full h-11 rounded-xl bg-black border border-white/20 focus:border-luxury-gold px-3.5 text-sm text-white outline-none"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-xl bg-luxury-gold hover:bg-yellow-500 text-black font-bold text-sm uppercase tracking-wider cursor-pointer transition"
            >
              {saving ? T.savingBtn : T.joinBtn}
            </button>
          </form>
        )}

        {!loading && subscriber && (
          <div className="border-t border-white/10 pt-6 space-y-5" data-vip-preferences-panel="true">
            <h2 className="text-xs font-bold uppercase tracking-widest text-luxury-gold flex items-center gap-2">
              <FaFilePdf aria-hidden="true" /> {T.prefsHeading}
            </h2>

            {/* Profile */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 block">{T.profileLabel}</label>
              <div className="flex flex-wrap gap-2">
                {PROFILE_OPTIONS.map((opt) => {
                  const active = prefProfile === opt.key;
                  const lbl = lg === "en" ? opt.en : lg === "fr" ? opt.fr : opt.es;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-vip-profile-pill={opt.key}
                      onClick={() => setPrefProfile(opt.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-luxury-gold text-black border-luxury-gold"
                          : "bg-black/70 text-gray-300 border-white/15 hover:border-luxury-gold/50"
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Property Types */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 block">{T.typeLabel}</label>
              <div className="flex flex-wrap gap-2">
                {PROPERTY_TYPE_OPTIONS.map((opt) => {
                  const active = prefTypes.includes(opt.key);
                  const lbl = lg === "en" ? opt.en : lg === "fr" ? opt.fr : opt.es;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-vip-type-pill={opt.key}
                      onClick={() => toggleList(prefTypes, opt.key, setPrefTypes)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-luxury-gold text-black border-luxury-gold"
                          : "bg-black/70 text-gray-300 border-white/15 hover:border-luxury-gold/50"
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Locations */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 block">{T.locLabel}</label>
              <div className="flex flex-wrap gap-2">
                {LOCATION_OPTIONS.map((loc) => {
                  const active = prefLocations.includes(loc);
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => toggleList(prefLocations, loc, setPrefLocations)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-luxury-gold text-black border-luxury-gold"
                          : "bg-black/70 text-gray-300 border-white/15 hover:border-luxury-gold/50"
                      }`}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 block">{T.langLabel}</label>
              <div className="flex gap-2">
                {[
                  { key: "es", lbl: "ES · Español" },
                  { key: "en", lbl: "EN · English" },
                  { key: "fr", lbl: "FR · Français" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPrefLang(opt.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      prefLang === opt.key
                        ? "bg-luxury-gold text-black border-luxury-gold"
                        : "bg-black/70 text-gray-300 border-white/15 hover:border-luxury-gold/50"
                    }`}
                  >
                    {opt.lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                data-vip-save-prefs-btn="true"
                onClick={() => handleUpdatePreferences("subscribed")}
                className="px-5 py-2.5 rounded-xl bg-luxury-gold hover:bg-yellow-500 text-black font-bold text-xs uppercase tracking-wider cursor-pointer transition"
              >
                {saving ? T.savingBtn : T.saveBtn}
              </button>

              {subscriber.status === "subscribed" ? (
                <button
                  type="button"
                  disabled={saving}
                  data-vip-unsubscribe-btn="true"
                  onClick={() => handleUpdatePreferences("unsubscribed")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-gray-400 hover:text-amber-200 hover:border-amber-400/40 text-xs cursor-pointer transition"
                >
                  <FaPauseCircle aria-hidden="true" /> {T.pauseBtn}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  data-vip-resubscribe-btn="true"
                  onClick={() => handleUpdatePreferences("subscribed")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer transition"
                >
                  <FaPlayCircle aria-hidden="true" /> {T.resumeBtn}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Navigation footer */}
        <div className="border-t border-white/10 pt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${lg}/properties`}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 hover:border-luxury-gold/50 text-white text-xs font-semibold transition"
          >
            {T.exploreBtn}
          </Link>
          <a
            href={officialWa.wa_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition"
          >
            <FaWhatsapp aria-hidden="true" /> {T.waBtn}
          </a>
        </div>
      </div>
    </div>
  );
}
