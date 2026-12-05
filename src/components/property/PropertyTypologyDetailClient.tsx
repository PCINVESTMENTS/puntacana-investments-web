"use client";

import { useState, useEffect, Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  FaBed,
  FaBath,
  FaRulerCombined,
  FaArrowLeft,
  FaCheck,
  FaWhatsapp,
  FaLayerGroup,
} from "react-icons/fa";
import FavoriteButton from "@/components/property/FavoriteButton";
import BrochureVipDownloadButton from "@/components/property/BrochureVipDownloadButton";
import {
  formatTypologyPrice,
  getTypologyLocalizedBadge,
  getTypologyLocalizedDescription,
  getTypologyLocalizedHighlights,
  getTypologyLocalizedName,
  type PropertyTypology,
} from "@/lib/propertyTypologies";

const PropertyGallery = dynamic(() => import("@/components/property/PropertyGallery"), {
  loading: () => <div className="h-[400px] md:h-[600px] bg-white/5 rounded" />,
});
const VideoPlayer = dynamic(() => import("@/components/property/VideoPlayer"), {
  loading: () => <div className="aspect-video w-full bg-white/5 rounded-lg" />,
});
const MortgageCalculator = dynamic(() => import("@/components/property/MortgageCalculator"), {
  loading: () => <div className="h-[360px] bg-dark-gray rounded-lg border border-white/5" />,
});
const ROICalculator = dynamic(() => import("@/components/property/ROICalculator"), {
  loading: () => <div className="h-[380px] bg-dark-gray rounded-lg border border-white/5" />,
});
const ContactForm = dynamic(() => import("@/components/contact/ContactForm"), {
  loading: () => <div className="h-[420px] bg-white/5 rounded-lg" />,
});

interface PropertyTypologyDetailClientProps {
  property: any;
  typologies: PropertyTypology[];
  lang: string;
  translatedTitle: string;
  customHeroAlt: string;
  sharedGallery: string[];
  customGalleryAlts?: string[];
  dict: any;
  officialWhatsAppHrefBase: string;
  isPreviewMode?: boolean;
  showVideo?: boolean;
  resolvedVideoUrl?: string;
  resolvedVideoPoster?: string;
  isStudioFeatured?: boolean;
  videoTitle?: string;
  showVirtualTour?: boolean;
  baseTourUrl?: string;
  showMortgage?: boolean;
  showRoi?: boolean;
  defaultConfotur?: boolean;
  descriptionNode: ReactNode;
  commercialDetailsNode?: ReactNode;
  detailedSectionsNode?: ReactNode;
  constructionProgressNode?: ReactNode;
  amenitiesNode?: ReactNode;
  faqNode?: ReactNode;
  advisorNode?: ReactNode;
  priceDropNode?: ReactNode;
  shareNode?: ReactNode;
}

function PropertyTypologyDetailInner(props: PropertyTypologyDetailClientProps) {
  const {
    property,
    typologies,
    lang,
    translatedTitle,
    customHeroAlt,
    sharedGallery,
    customGalleryAlts,
    dict,
    officialWhatsAppHrefBase,
    isPreviewMode = false,
    showVideo = false,
    resolvedVideoUrl = "",
    resolvedVideoPoster,
    isStudioFeatured = false,
    videoTitle = "Video Tour",
    showVirtualTour = false,
    baseTourUrl = "",
    showMortgage = true,
    showRoi = true,
    defaultConfotur,
    descriptionNode,
    commercialDetailsNode,
    detailedSectionsNode,
    constructionProgressNode,
    amenitiesNode,
    faqNode,
    advisorNode,
    priceDropNode,
    shareNode,
  } = props;

  const searchParams = useSearchParams();
  const initialParam = searchParams.get("modelo") || searchParams.get("model") || "";
  const initialModel =
    typologies.find((t) => t.id === initialParam) || typologies[0];
  const [activeId, setActiveId] = useState<string>(initialModel.id);
  const [tourActivated, setTourActivated] = useState<boolean>(false);

  useEffect(() => {
    if (initialParam && typologies.some((t) => t.id === initialParam)) {
      setActiveId(initialParam);
    }
  }, [initialParam, typologies]);

  const active = typologies.find((t) => t.id === activeId) || typologies[0];
  const activeName = getTypologyLocalizedName(active, lang);
  const activeBadge = getTypologyLocalizedBadge(active, lang);
  const activeDesc = getTypologyLocalizedDescription(active, lang);
  const activeHighlights = getTypologyLocalizedHighlights(active, lang);
  const currency = property?.currency || "USD";
  const activePrice = active.price > 0 ? active.price : Number(property.price || 0);
  const activePriceLabel = formatTypologyPrice(activePrice, currency, lang);
  const activeMaxPriceLabel =
    active.price_max && active.price_max > activePrice
      ? formatTypologyPrice(active.price_max, currency, lang)
      : "";
  const activeBeds = active.beds > 0 ? active.beds : Number(property.beds || 0);
  const activeBaths = active.baths > 0 ? active.baths : Number(property.baths || 0);
  const activeArea = active.area > 0 ? active.area : Number(property.area || 0);
  const activeLot =
    active.lot_size && active.lot_size > 0
      ? active.lot_size
      : Number(property.lotSize || 0);
  const activeHeroImage = active.image || active.gallery?.[0] || property.image;
  const activeGallery = Array.from(
    new Set(
      [
        ...(active.image ? [active.image] : []),
        ...(active.gallery || []),
        ...sharedGallery,
      ].filter(Boolean)
    )
  );
  const activeTourUrl = active.virtual_tour_url || baseTourUrl;
  const renderVideo = Boolean(showVideo && resolvedVideoUrl);
  const renderTour = Boolean(showVirtualTour && activeTourUrl);

  const selectModel = (modelId: string, scrollToForm = false) => {
    setActiveId(modelId);
    if (typeof window !== "undefined" && !isPreviewMode) {
      try {
        const u = new URL(window.location.href);
        u.searchParams.set("modelo", modelId);
        window.history.replaceState({}, "", u.toString());
      } catch {
        // ignore
      }
    }
    if (scrollToForm && typeof document !== "undefined") {
      const el = document.getElementById("vip-inquiry-sidebar");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isCommercial = property.type === "commercial";
  const isVillaOrLand = property.type === "villa" || property.type === "land";
  const hasAnyLot = typologies.some((t) => (t.lot_size || 0) > 0);
  const hasAnyBeds = !isCommercial && typologies.some((t) => t.beds > 0);
  const hasAnyBaths = !isCommercial && typologies.some((t) => t.baths > 0);
  const hasAnyDelivery = typologies.some((t) => Boolean(t.delivery_date));

  const fullTitleWithModel = `${translatedTitle} — ${activeName} (${
    lang === "en" ? "From" : lang === "fr" ? "À partir de" : "Desde"
  } ${activePriceLabel})`;

  const salesBadge =
    lang === "en"
      ? "PRIVATE ADVISORY · RESPONSE IN MINUTES"
      : lang === "fr"
      ? "CONSEIL PRIVÉ · RÉPONSE RAPIDE"
      : "ASESORÍA PRIVADA · RESPUESTA EN MINUTOS";
  const salesHeading =
    lang === "en"
      ? `Quote ${activeName} — Live Availability & Price List`
      : lang === "fr"
      ? `Devis ${activeName} — Disponibilités et Tarifs Officiels`
      : `Cotiza ${activeName} — Disponibilidad y Precios`;
  const salesSub =
    lang === "en"
      ? "Direct developer conditions, official floor plans, and personalized payment plan with Punta Cana Investments."
      : lang === "fr"
      ? "Conditions directes promoteur, plans officiels et plan de paiement personnalisé avec Punta Cana Investments."
      : "Condiciones directas del desarrollador, planos oficiales y plan de pago personalizado con Punta Cana Investments.";
  const trustPoints =
    lang === "en"
      ? [
          `Updated ${isVillaOrLand ? "lots &" : "units &"} availability for ${activeName} (${activePriceLabel})`,
          "Direct financing & flexible payment plan breakdown",
          "Private visit, floor plans & legal guidance included",
        ]
      : lang === "fr"
      ? [
          `${isVillaOrLand ? "Terrains" : "Unités"} et disponibilités à jour pour ${activeName} (${activePriceLabel})`,
          "Plan de paiement flexible et projection ROI détaillée",
          "Visite privée, plans et conseil juridique offerts",
        ]
      : [
          `${isVillaOrLand ? "Solares" : "Unidades"} disponibles y precios actualizados para ${activeName} (${activePriceLabel})`,
          "Plan de pago flexible y proyección real de retorno (ROI)",
          "Planos detallados, visita privada y asesoría legal sin costo",
        ];
  const intentChips =
    lang === "en"
      ? [
          {
            label: `Price list (${activeName})`,
            message: `Hello, I am interested in "${fullTitleWithModel}". Please send me the updated availability and floor plans.`,
          },
          {
            label: "Compare models",
            message: `Hello, I would like to compare the available ${isCommercial ? "commercial spaces" : isVillaOrLand ? "villa models" : "apartment typologies"} at "${translatedTitle}" and see which fits my goals best.`,
          },
          {
            label: "Payment plan & reservation",
            message: `Hello, please share the payment plan and reservation conditions for "${fullTitleWithModel}".`,
          },
        ]
      : lang === "fr"
      ? [
          {
            label: `Tarifs (${activeName})`,
            message: `Bonjour, je suis intéressé(e) par « ${fullTitleWithModel} ». Merci de m'envoyer les disponibilités et plans.`,
          },
          {
            label: "Comparer les modèles",
            message: `Bonjour, je souhaite comparer les ${isCommercial ? "locaux commerciaux" : isVillaOrLand ? "modèles de villas" : "typologies d'appartements"} disponibles à « ${translatedTitle} ».`,
          },
          {
            label: "Plan de paiement & réservation",
            message: `Bonjour, pouvez-vous m'envoyer le plan de paiement et les conditions de réservation pour « ${fullTitleWithModel} » ?`,
          },
        ]
      : [
          {
            label: `Precios y planos (${activeName})`,
            message: `Hola, me interesa "${fullTitleWithModel}". Por favor envíenme unidades disponibles, precios actualizados y planos.`,
          },
          {
            label: "Comparar tipologías",
            message: `Hola, quisiera comparar las tipologías disponibles en "${translatedTitle}" para elegir la mejor opción.`,
          },
          {
            label: "Plan de pago y reserva",
            message: `Hola, por favor compártanme el plan de pago y condiciones de separación para "${fullTitleWithModel}".`,
          },
        ];

  const ctaLabel =
    lang === "en"
      ? `Request ${activeName} Pricing`
      : lang === "fr"
      ? `Recevoir les Tarifs (${activeName})`
      : `Cotizar ${activeName} Ahora`;
  const msgPlaceholder =
    lang === "en"
      ? `Ask about lots, floor plans, or financing for ${activeName}...`
      : lang === "fr"
      ? `Demandez les terrains, plans ou financement pour ${activeName}...`
      : `Pregúntanos por solares disponibles, planos o financiamiento para ${activeName}...`;

  const waMessage =
    lang === "en"
      ? `Hello, I am interested in ${fullTitleWithModel}. Please send availability and floor plans.`
      : lang === "fr"
      ? `Bonjour, je suis intéressé(e) par ${fullTitleWithModel}. Merci de m'envoyer les disponibilités et plans.`
      : `Hola, me interesa ${fullTitleWithModel}. Por favor envíenme disponibilidad, solares y planos.`;
  const waHref = `${officialWhatsAppHrefBase}${
    officialWhatsAppHrefBase.includes("?") ? "&" : "?"
  }text=${encodeURIComponent(waMessage)}`;

  const stage = (property as any).commercialStage || "";
  const stageMap: Record<string, { es: string; en: string; fr: string; cls: string }> = {
    off_plan: { es: "En Planos", en: "Off-Plan", fr: "Sur Plan", cls: "bg-teal-700 text-white" },
    pre_launch: { es: "Pre-Lanzamiento", en: "Pre-Sales", fr: "Pré-Ventes", cls: "bg-emerald-700 text-white" },
    pre_construction: { es: "Pre-Construcción", en: "Pre-Construction", fr: "Pré-Construction", cls: "bg-emerald-700 text-white" },
    under_construction: { es: "En Construcción", en: "Under Construction", fr: "En Construction", cls: "bg-amber-700 text-white" },
    resale: { es: "Reventa", en: "Resale", fr: "Revente", cls: "bg-indigo-700 text-white" },
    turnkey: { es: "Llave en Mano", en: "Turnkey", fr: "Clé en Main", cls: "bg-sky-700 text-white" },
  };
  const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
  const stageInfo = disp.show_commercial_badge !== false && stage && stageMap[stage] ? stageMap[stage] : null;

  return (
    <div data-multi-typology-detail="true" data-active-typology={active.id}>
      {/* Dynamic Hero */}
      <div className="relative min-h-[64vh] md:min-h-[70vh] flex flex-col justify-end pt-28 sm:pt-32 md:pt-36">
        <div className="absolute inset-0">
          <Image
            key={activeHeroImage}
            src={activeHeroImage}
            alt={`${customHeroAlt} — ${activeName}`}
            fill
            priority
            // @ts-ignore
            fetchPriority="high"
            sizes="100vw"
            quality={75}
            className="object-cover transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/60" />
        </div>

        <div className="relative z-10 w-full px-5 pb-8 pt-4 sm:px-8 md:p-16">
          <div className="max-w-7xl mx-auto">
            {!isPreviewMode && (
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6" data-property-hero-actions="true">
                <Link
                  href={`/${lang}#properties`}
                  prefetch={false}
                  data-property-back-btn="true"
                  className="inline-flex items-center text-luxury-gold hover:text-white uppercase tracking-widest text-xs font-bold transition-colors min-h-[44px] bg-black/50 backdrop-blur-sm px-3 py-2 rounded border border-luxury-gold/30"
                >
                  <FaArrowLeft aria-hidden="true" className="mr-2" /> {dict.properties.filters.allLocations}
                </Link>
                <FavoriteButton property={property} lang={lang} variant="detail" />
              </div>
            )}

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="bg-luxury-gold text-black px-4 py-1 text-xs font-bold uppercase tracking-wider inline-block">
                    {property.type ? `${property.type} • ` : ""}
                    {lang === "en" ? "FOR SALE" : lang === "fr" ? "À VENDRE" : "EN VENTA"}
                  </span>
                  {stageInfo && (
                    <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider inline-block ${stageInfo.cls}`}>
                      {lang === "en" ? stageInfo.en : lang === "fr" ? stageInfo.fr : stageInfo.es}
                    </span>
                  )}
                  <span
                    data-hero-active-model="true"
                    className="px-3 py-1 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 bg-black/75 text-luxury-gold border border-luxury-gold/50 rounded-sm"
                  >
                    <FaLayerGroup aria-hidden="true" className="text-[11px]" /> {activeName}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-6xl font-serif font-bold text-white mb-2 shadow-black drop-shadow-lg">
                  {translatedTitle}
                </h1>
                <p className="text-xl md:text-2xl text-gray-200 font-light">
                  {property.locationLabel}
                </p>
              </div>

              <div className="text-left md:text-right flex flex-col items-start md:items-end gap-3" data-detail-pricing="true">
                <div>
                  <p data-detail-active-price="true" className="text-luxury-gold text-3xl md:text-5xl font-bold font-serif">
                    <span className="text-lg md:text-2xl align-top mr-1">
                      {lang === "en" ? "From" : lang === "fr" ? "À partir de" : "Desde"}
                    </span>{" "}
                    {activePriceLabel}
                  </p>
                  {activeMaxPriceLabel && (
                    <p className="text-xs sm:text-sm text-gray-300 mt-1">
                      {isVillaOrLand
                        ? lang === "en"
                          ? `Up to ${activeMaxPriceLabel} depending on lot size`
                          : lang === "fr"
                          ? `Jusqu'à ${activeMaxPriceLabel} selon le terrain`
                          : `Hasta ${activeMaxPriceLabel} según tamaño del solar`
                        : lang === "en"
                        ? `Up to ${activeMaxPriceLabel} depending on unit / floor`
                        : lang === "fr"
                        ? `Jusqu'à ${activeMaxPriceLabel} selon l'unité / étage`
                        : `Hasta ${activeMaxPriceLabel} según unidad / nivel`}
                    </p>
                  )}
                </div>
                <div className="w-full sm:w-auto">
                  <BrochureVipDownloadButton
                    propertySlug={property.slug}
                    propertyTitle={fullTitleWithModel}
                    propertyCode={(property as any).internal_code || undefined}
                    lang={lang}
                    variant="hero"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left 2 Columns */}
          <div className="lg:col-span-2 space-y-12">
            {/* INTERACTIVE TYPOLOGY / MODEL SWITCHER */}
            <section
              data-detail-typology-switcher="true"
              className="rounded-xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-luxury-gold/40 p-6 shadow-2xl space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold block">
                    {lang === "en"
                      ? `AVAILABLE MODELS (${typologies.length})`
                      : lang === "fr"
                      ? `MODÈLES DISPONIBLES (${typologies.length})`
                      : `TIPOLOGÍAS DISPONIBLES (${typologies.length} MODELOS)`}
                  </span>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-white mt-0.5">
                    {isCommercial
                      ? lang === "en"
                        ? "Select Commercial Unit to Explore Area, Price & Terms"
                        : lang === "fr"
                        ? "Sélectionnez le Local Commercial"
                        : "Elige el Local Comercial para Ver Espacio, Precio y Condiciones"
                      : isVillaOrLand
                      ? lang === "en"
                        ? "Select Your Villa Model to Explore Specs, Photos & Financing"
                        : lang === "fr"
                        ? "Sélectionnez Votre Modèle de Villa"
                        : "Elige tu Modelo de Villa para Ver Fotos, Planos y Financiamiento"
                      : lang === "en"
                      ? "Select Your Typology to Explore Photos, 360° Tour & Financing"
                      : lang === "fr"
                      ? "Sélectionnez Votre Typologie d'Appartement"
                      : "Elige tu Tipología para Ver Fotos, Tour 360° y Financiamiento"}
                  </h2>
                </div>
              </div>

              {/* Model Selector Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {typologies.map((t) => {
                  const isActive = t.id === active.id;
                  const tName = getTypologyLocalizedName(t, lang);
                  const tPrice = formatTypologyPrice(t.price, currency, lang);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-detail-typology-btn={t.id}
                      aria-pressed={isActive}
                      onClick={() => selectModel(t.id)}
                      className={`text-left p-4 rounded-lg border transition-all cursor-pointer ${
                        isActive
                          ? "bg-luxury-gold text-black border-luxury-gold shadow-lg shadow-luxury-gold/20 scale-[1.01]"
                          : "bg-black/60 text-white border-white/15 hover:border-luxury-gold/60 hover:bg-black/80"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif font-bold text-base">{tName}</span>
                        {isActive && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-black text-luxury-gold">
                            {lang === "en" ? "Active" : lang === "fr" ? "Actif" : "Activo"}
                          </span>
                        )}
                      </div>
                      <div className={`text-lg font-extrabold mt-1 ${isActive ? "text-black" : "text-luxury-gold"}`}>
                        {lang === "en" ? "From " : lang === "fr" ? "Dès " : "Desde "}
                        {tPrice}
                      </div>
                      <div className={`text-xs mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 ${isActive ? "text-black/80 font-semibold" : "text-gray-400"}`}>
                        {t.beds > 0 && <span>{t.beds} {lang === "en" ? "Bed" : lang === "fr" ? "Ch" : "Hab"}</span>}
                        {t.baths > 0 && <span>· {t.baths} {lang === "en" ? "Bath" : lang === "fr" ? "Sdb" : "Baños"}</span>}
                        {t.area > 0 && <span>· {Math.round(t.area)} m²</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Model Summary & Highlights */}
              {(activeDesc || activeHighlights.length > 0 || activeBadge) && (
                <div className="rounded-lg bg-black/55 border border-white/10 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-luxury-gold">
                      {activeName} {activeBadge ? `· ${activeBadge}` : ""}
                    </span>
                    {active.delivery_date && (
                      <span className="text-xs text-gray-300 bg-white/5 px-2.5 py-1 rounded border border-white/10">
                        {lang === "en" ? "Delivery" : lang === "fr" ? "Livraison" : "Entrega"}: {active.delivery_date}
                      </span>
                    )}
                  </div>
                  {activeDesc && <p className="text-sm text-gray-200 leading-relaxed">{activeDesc}</p>}
                  {activeHighlights.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {activeHighlights.map((hl, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-200 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full"
                        >
                          <FaCheck aria-hidden="true" className="text-luxury-gold text-[10px]" /> {hl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Dynamic Key Stats Bar */}
            <div
              data-detail-active-stats="true"
              className={`bg-dark-gray p-8 border border-white/5 grid gap-6 text-center rounded-lg ${
                isCommercial
                  ? "grid-cols-1 sm:grid-cols-2"
                  : hasAnyLot || hasAnyDelivery
                  ? "grid-cols-2 md:grid-cols-4"
                  : "grid-cols-2 md:grid-cols-3"
              }`}
            >
              {hasAnyBeds && (
                <div className="flex flex-col items-center">
                  <FaBed aria-hidden="true" className="text-3xl text-luxury-gold mb-2.5" />
                  <span className="text-2xl font-bold">{activeBeds}</span>
                  <span className="text-gray-400 text-xs uppercase tracking-wider">{dict.properties.beds || "Habitaciones"}</span>
                </div>
              )}
              {hasAnyBaths && (
                <div className="flex flex-col items-center">
                  <FaBath aria-hidden="true" className="text-3xl text-luxury-gold mb-2.5" />
                  <span className="text-2xl font-bold">{activeBaths}</span>
                  <span className="text-gray-400 text-xs uppercase tracking-wider">{dict.properties.baths || "Baños"}</span>
                </div>
              )}
              <div className="flex flex-col items-center">
                <FaRulerCombined aria-hidden="true" className="text-3xl text-luxury-gold mb-2.5" />
                <span className="text-xl font-bold">
                  {Math.round(activeArea)} m²
                </span>
                <span className="text-gray-400 text-xs uppercase tracking-wider">
                  {Math.round(activeArea * 10.764).toLocaleString()} ft² · {lang === "en" ? "Area" : lang === "fr" ? "Surface" : "Área"}
                </span>
              </div>
              {hasAnyLot ? (
                <div className="flex flex-col items-center">
                  <FaLayerGroup aria-hidden="true" className="text-3xl text-luxury-gold mb-2.5" />
                  <span className="text-xl font-bold">
                    {activeLot > 0 ? `${Math.round(activeLot)} m²` : "—"}
                  </span>
                  <span className="text-gray-400 text-xs uppercase tracking-wider">
                    {active.lot_size_max && active.lot_size_max > activeLot
                      ? `${lang === "en" ? "Up to" : lang === "fr" ? "Jusqu'à" : "Hasta"} ${Math.round(active.lot_size_max)} m²`
                      : lang === "en"
                      ? "Lot Size"
                      : lang === "fr"
                      ? "Terrain"
                      : "Solar desde"}
                  </span>
                </div>
              ) : hasAnyDelivery ? (
                <div className="flex flex-col items-center">
                  <FaLayerGroup aria-hidden="true" className="text-3xl text-luxury-gold mb-2.5" />
                  <span className="text-lg font-bold leading-snug">
                    {active.delivery_date || "—"}
                  </span>
                  <span className="text-gray-400 text-xs uppercase tracking-wider">
                    {lang === "en" ? "Delivery" : lang === "fr" ? "Livraison" : "Entrega"}
                  </span>
                </div>
              ) : null}
            </div>

            {/* Quick Model Comparison Table */}
            <section data-typology-comparison-table="true" className="space-y-4">
              <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                {lang === "en"
                  ? "Quick Model Comparison"
                  : lang === "fr"
                  ? "Comparatif Rapide des Modèles"
                  : "Comparativa Rápida de Tipologías"}
              </h2>
              <div className="overflow-x-auto rounded-lg border border-white/10 bg-dark-gray">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-black/50 text-[11px] uppercase tracking-wider text-luxury-gold">
                      <th className="py-3.5 px-4">{lang === "en" ? "Model" : lang === "fr" ? "Modèle" : "Tipología"}</th>
                      {hasAnyBeds && <th className="py-3.5 px-3 text-center">{lang === "en" ? "Beds" : lang === "fr" ? "Ch." : "Hab."}</th>}
                      {hasAnyBaths && <th className="py-3.5 px-3 text-center">{lang === "en" ? "Baths" : lang === "fr" ? "Sdb." : "Baños"}</th>}
                      <th className="py-3.5 px-3 text-right">{lang === "en" ? "Area" : lang === "fr" ? "Surface" : "Área"}</th>
                      {hasAnyLot ? (
                        <th className="py-3.5 px-3 text-right">{lang === "en" ? "Lot" : lang === "fr" ? "Terrain" : "Solar"}</th>
                      ) : hasAnyDelivery ? (
                        <th className="py-3.5 px-3 text-right">{lang === "en" ? "Delivery" : lang === "fr" ? "Livraison" : "Entrega"}</th>
                      ) : null}
                      <th className="py-3.5 px-4 text-right">{lang === "en" ? "From Price" : lang === "fr" ? "À partir de" : "Precio Desde"}</th>
                      <th className="py-3.5 px-4 text-right">
                        <span className="sr-only">
                          {lang === "en" ? "Action" : lang === "fr" ? "Action" : "Acción"}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {typologies.map((t) => {
                      const isActive = t.id === active.id;
                      return (
                        <tr
                          key={t.id}
                          className={`transition-colors ${
                            isActive ? "bg-luxury-gold/10" : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                            {getTypologyLocalizedName(t, lang)}
                            {isActive && (
                              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-luxury-gold text-black font-extrabold uppercase">
                                {lang === "en" ? "Viewing" : lang === "fr" ? "Actif" : "Viendo"}
                              </span>
                            )}
                          </td>
                          {hasAnyBeds && <td className="py-3.5 px-3 text-center text-gray-200">{t.beds || "—"}</td>}
                          {hasAnyBaths && <td className="py-3.5 px-3 text-center text-gray-200">{t.baths || "—"}</td>}
                          <td className="py-3.5 px-3 text-right text-gray-200 whitespace-nowrap">
                            {t.area > 0 ? `${Math.round(t.area)} m²` : "—"}
                          </td>
                          {hasAnyLot ? (
                            <td className="py-3.5 px-3 text-right text-gray-300 whitespace-nowrap">
                              {t.lot_size && t.lot_size > 0
                                ? t.lot_size_max && t.lot_size_max > t.lot_size
                                  ? `${Math.round(t.lot_size)}–${Math.round(t.lot_size_max)} m²`
                                  : `${Math.round(t.lot_size)} m²`
                                : "—"}
                            </td>
                          ) : hasAnyDelivery ? (
                            <td className="py-3.5 px-3 text-right text-gray-300 whitespace-nowrap">
                              {t.delivery_date || "—"}
                            </td>
                          ) : null}
                          <td className="py-3.5 px-4 text-right font-bold text-luxury-gold whitespace-nowrap">
                            {formatTypologyPrice(t.price, currency, lang)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => selectModel(t.id, true)}
                              className="px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-luxury-gold text-black hover:bg-white transition-colors cursor-pointer"
                            >
                              {lang === "en" ? "Quote" : lang === "fr" ? "Devis" : "Cotizar"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Dynamic Gallery (Switches to Selected Model Renders!) */}
            {activeGallery.length > 0 && (
              <div data-detail-active-gallery="true">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                      {lang === "en" ? "Gallery" : lang === "fr" ? "Galerie" : "Galería"} — {activeName}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      {lang === "en"
                        ? `Showing renders of ${activeName} + project master plan & amenities (${activeGallery.length} photos)`
                        : lang === "fr"
                        ? `Rendus de ${activeName} + plan d'ensemble et commodités (${activeGallery.length} photos)`
                        : `Mostrando renders de ${activeName} + master plan y amenidades del complejo (${activeGallery.length} fotos)`}
                    </p>
                  </div>
                  <BrochureVipDownloadButton
                    propertySlug={property.slug}
                    propertyTitle={fullTitleWithModel}
                    propertyCode={(property as any).internal_code || undefined}
                    lang={lang}
                    variant="gallery"
                  />
                </div>
                <PropertyGallery key={active.id} images={activeGallery} alts={customGalleryAlts} />
              </div>
            )}

            {/* Description & Project Info (SSR rendered) */}
            {descriptionNode}

            {/* Commercial Details / Payment Plan */}
            {commercialDetailsNode}

            {/* Detailed Sections */}
            {detailedSectionsNode}

            {/* Video & Virtual Tour 360° */}
            {(renderVideo || renderTour) && (
              <div className={`grid grid-cols-1 ${renderVideo && renderTour ? "md:grid-cols-2" : ""} gap-8`}>
                {renderVideo && (
                  <div data-property-video-block="true" data-studio-featured-video={isStudioFeatured ? "true" : "false"}>
                    <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider mb-6">
                      Video Tour
                    </h2>
                    <VideoPlayer url={resolvedVideoUrl} title={videoTitle} poster={resolvedVideoPoster} />
                  </div>
                )}
                {renderTour && (
                  <div data-property-tour360-block="true">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                        {lang === "en" ? "360° Virtual Tour" : lang === "fr" ? "Visite Virtuelle 360°" : "Tour Virtual 360°"}
                      </h2>
                      <a
                        href={activeTourUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-full border border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold hover:bg-luxury-gold hover:text-black transition-all"
                      >
                        {lang === "en" ? "Open Full Screen ↗" : lang === "fr" ? "Ouvrir en plein écran ↗" : "Abrir en pantalla completa ↗"}
                      </a>
                    </div>
                    <VideoPlayer
                      key={activeTourUrl}
                      url={activeTourUrl}
                      poster={activeHeroImage}
                      lang={lang}
                      isVirtualTour
                      autoLoad={tourActivated}
                      onActivate={() => setTourActivated(true)}
                      title={lang === "en" ? "360° Virtual Tour" : lang === "fr" ? "Visite Virtuelle 360°" : "Tour Virtual 360°"}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Mortgage + ROI Calculators (Auto-update when switching model!) */}
            {(showMortgage || showRoi || constructionProgressNode) && (
              <div className="space-y-8">
                {showMortgage && activePrice > 0 && (
                  <MortgageCalculator key={`mort-${active.id}-${activePrice}`} price={activePrice} lang={lang} />
                )}
                {showRoi && activePrice > 0 && (
                  <ROICalculator
                    key={`roi-${active.id}-${activePrice}-${active.roi_nightly_rate || 0}`}
                    price={activePrice}
                    dict={dict.calculator}
                    propertyType={property.type}
                    initialNightlyRate={
                      active.roi_nightly_rate && active.roi_nightly_rate >= 50
                        ? active.roi_nightly_rate
                        : Number((property as any)?.specs?.roi_nightly_rate || 0) || undefined
                    }
                    defaultConfotur={defaultConfotur}
                  />
                )}
                {constructionProgressNode}
              </div>
            )}

            {/* Amenities & FAQs */}
            {amenitiesNode}
            {faqNode}
          </div>

          {/* Right Sidebar: Dynamic VIP Inquiry Form for Selected Model */}
          <div id="vip-inquiry-sidebar" className="lg:col-span-1">
            <div className="bg-dark-gray p-8 border-t-4 border-luxury-gold sticky top-24 shadow-2xl">
              {advisorNode}
              <div data-property-vip-inquiry="true">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-luxury-gold bg-luxury-gold/10 border border-luxury-gold/30 px-2.5 py-1 rounded-full mb-3">
                  ★ {salesBadge}
                </span>

                {/* Compact Model Switcher inside Sidebar too */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {typologies.map((t) => {
                    const isActive = t.id === active.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectModel(t.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer border transition-all ${
                          isActive
                            ? "bg-luxury-gold text-black border-luxury-gold"
                            : "bg-black/50 text-gray-300 border-white/15 hover:border-luxury-gold/60"
                        }`}
                      >
                        {getTypologyLocalizedName(t, lang)}
                      </button>
                    );
                  })}
                </div>

                <h2 className="text-xl md:text-2xl font-serif font-bold text-white leading-snug mb-2">
                  {salesHeading}
                </h2>
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mb-4">
                  {salesSub}
                </p>
                <ul className="space-y-1.5 mb-5 bg-black/40 border border-white/10 rounded-lg p-3">
                  {trustPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs text-gray-200">
                      <FaCheck aria-hidden="true" className="text-luxury-gold mt-0.5 shrink-0 text-[11px]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <ContactForm
                  key={`form-${active.id}`}
                  dict={dict.contact.form}
                  subject={`${
                    lang === "en" ? "Inquiry about" : lang === "fr" ? "Demande concernant" : "Consulta sobre"
                  }: ${fullTitleWithModel}`}
                  className="mt-2"
                  lang={lang}
                  ctaLabel={ctaLabel}
                  messagePlaceholder={msgPlaceholder}
                  intentChips={intentChips}
                  propertyData={JSON.stringify({
                    id: property.id,
                    title: fullTitleWithModel,
                    selectedModel: activeName,
                    selectedModelId: active.id,
                    internal_code: (property as any).internal_code || null,
                    slug: property.slug,
                    location: property.locationLabel,
                    price: activePrice,
                    beds: activeBeds,
                    baths: activeBaths,
                    area: activeArea,
                    lotSize: activeLot,
                  })}
                />

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg"
                >
                  <FaWhatsapp aria-hidden="true" className="text-base" />
                  {lang === "en"
                    ? `WhatsApp VIP · ${activeName}`
                    : lang === "fr"
                    ? `WhatsApp VIP · ${activeName}`
                    : `WhatsApp VIP · ${activeName}`}
                </a>
              </div>

              {priceDropNode}
              {shareNode}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PropertyTypologyDetailClient(props: PropertyTypologyDetailClientProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-primary-black" />}>
      <PropertyTypologyDetailInner {...props} />
    </Suspense>
  );
}
