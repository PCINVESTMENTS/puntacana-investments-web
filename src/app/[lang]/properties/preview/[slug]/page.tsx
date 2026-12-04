/**
 * Local Sandbox Draft & Pre-Publication Real Web Preview
 * Renders EITHER the exact real Catalog Card (?view=card) OR the exact real Full Property Page (?view=detail)
 * using the actual Punta Cana Investments website components & CSS before publishing.
 * Active ONLY when LOCAL_PROPERTIES_SANDBOX_FILE / URL is set.
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import { FaBed, FaBath, FaRulerCombined, FaCheck, FaWhatsapp } from "react-icons/fa";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import PropertyListings from "@/components/home/PropertyListings";
import PropertyGallery from "@/components/property/PropertyGallery";
import PropertyCommercialDetails from "@/components/property/PropertyCommercialDetails";
import FavoriteButton from "@/components/property/FavoriteButton";
import PropertyAdvisorCard from "@/components/property/PropertyAdvisorCard";
import VideoPlayer from "@/components/property/VideoPlayer";
import ContactForm from "@/components/contact/ContactForm";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { fetchLocalSandboxDraftPreview, isLocalSandboxEnabled } from "@/lib/localSandbox";
import { getRentalPricingSummary } from "@/lib/propertyPricing";
import { getPropertyTypologies } from "@/lib/propertyTypologies";
import PropertyTypologyDetailClient from "@/components/property/PropertyTypologyDetailClient";
import type { Property } from "@/data/properties";

export const dynamic = "force-dynamic";

export default async function LocalDraftPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: "es" | "en" | "fr"; slug: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  if (!isLocalSandboxEnabled()) {
    notFound();
  }

  const { lang, slug } = await params;
  const { view } = await searchParams;
  const dict = await getDictionary(lang);
  const property = await fetchLocalSandboxDraftPreview(slug);

  if (!property) {
    notFound();
  }

  const formatPrice = (price: number, currencyCode = "USD") => {
    if (!price || price === 0) {
      return lang === "en" ? "Price on Request" : lang === "fr" ? "Prix sur Demande" : "Precio a Consultar";
    }
    const safeCurrency = ["USD", "EUR", "DOP"].includes(currencyCode) ? currencyCode : "USD";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const bannerText = property.is_draft_preview
    ? `VISTA PREVIA PRIVADA DE BORRADOR · Código interno: ${property.internal_code || "Pendiente"} · Posición al publicar: #${property.catalog_position || 40} · Aún NO publicada en la web`
    : `VISTA PREVIA PRIVADA · Código interno: ${property.internal_code || "—"} · Posición catálogo: #${property.catalog_position || "—"}`;

  // MODE 1: REAL CATALOG CARD PREVIEW
  if (view === "card") {
    return (
      <main className="min-h-screen bg-primary-black text-white">
        <div className="bg-amber-500/20 border-b border-amber-400/50 text-amber-200 px-4 py-2 text-xs text-center font-semibold">
          {bannerText} (Vista: Tarjeta del Catálogo)
        </div>
        <div className="max-w-4xl mx-auto py-6 px-4">
          <PropertyListings
            dict={dict.properties}
            lang={lang}
            locations={dict.sections.locations.items}
            featured={true}
            preserveInitialOrder={true}
            featuredLimit={1}
            featuredCategory={property.status === "rent" ? "rent" : "sale"}
            sectionTitle={
              lang === "en"
                ? "Catalog Card Preview"
                : lang === "fr"
                ? "Aperçu de la Carte Catalogue"
                : "Vista Previa — Tarjeta en el Catálogo Real"
            }
            initialData={[property as unknown as Property]}
          />
        </div>
      </main>
    );
  }

  // MODE 2: REAL FULL PROPERTY PAGE PREVIEW
  const galleryImages =
    property.gallery && property.gallery.length > 0
      ? property.gallery
      : property.image
      ? [property.image]
      : [];
  const mainImage = property.image || galleryImages[0] || "/images/luxury-villa-frame-hero.webp";
  const desc =
    property.description?.[lang] ||
    property.description?.es ||
    property.description?.en ||
    "";
  const feats =
    (property.features?.[lang] && property.features[lang].length > 0
      ? property.features[lang]
      : property.features?.es) || [];

  const previewMarkdownComponents = {
    p: ({ node, ...props }: any) => <p className="mb-4 text-gray-300 leading-relaxed text-base md:text-lg" {...props} />,
    h2: ({ node, ...props }: any) => (
      <h2 className="text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-8 mb-4" {...props} />
    ),
    h3: ({ node, ...props }: any) => (
      <h3 className="text-xl md:text-2xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-6 mb-3" {...props} />
    ),
    h4: ({ node, ...props }: any) => (
      <h4 className="text-lg md:text-xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-4 mb-2" {...props} />
    ),
    strong: ({ node, ...props }: any) => <strong className="font-bold text-white" {...props} />,
    ul: ({ node, ...props }: any) => <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-300" {...props} />,
    li: ({ node, ...props }: any) => <li className="leading-relaxed" {...props} />,
    a: ({ node, ...props }: any) => (
      <a className="text-luxury-gold underline underline-offset-4 decoration-luxury-gold/80 hover:text-white font-medium transition-all" {...props} />
    ),
  };

  const previewTypologies = getPropertyTypologies(property);
  if (previewTypologies.length >= 2) {
    const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
    const legacyShow = disp.show_video_tour !== false;
    const showVideo = typeof disp.show_video === "boolean" ? disp.show_video : legacyShow;
    const showVirtualTour = typeof disp.show_virtual_tour === "boolean" ? disp.show_virtual_tour : legacyShow;
    const translatedPreviewTitle =
      (lang === "en" && (property as any).titleEn) ||
      (lang === "fr" && (property as any).titleFr) ||
      property.title;
    return (
      <main className="min-h-screen bg-primary-black text-white">
        <div className="sticky top-0 z-[100] bg-amber-500 text-black px-4 py-2 text-xs text-center font-bold shadow-lg">
          {bannerText}
        </div>
        <Navbar dict={dict.nav} lang={lang} />
        <PropertyTypologyDetailClient
          property={property}
          typologies={previewTypologies}
          lang={lang}
          translatedTitle={translatedPreviewTitle}
          customHeroAlt={translatedPreviewTitle}
          sharedGallery={galleryImages}
          dict={dict}
          officialWhatsAppHrefBase="https://wa.me/18294084322"
          isPreviewMode={true}
          showVideo={showVideo}
          resolvedVideoUrl={property.videoUrl || ""}
          showVirtualTour={showVirtualTour}
          baseTourUrl={property.virtualTourUrl || ""}
          showMortgage={disp.show_mortgage_calculator !== false && property.status === "sale"}
          showRoi={disp.show_roi_calculator !== false && property.status === "sale"}
          defaultConfotur={disp.show_confotur === false ? false : undefined}
          descriptionNode={
            <div>
              <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                {lang === "en" ? "Description" : lang === "fr" ? "Description" : "Descripción"}
              </h2>
              <div className="text-gray-300 leading-relaxed text-lg">
                {desc ? <ReactMarkdown components={previewMarkdownComponents}>{desc}</ReactMarkdown> : <p className="text-gray-400 italic">Sin descripción todavía.</p>}
              </div>
            </div>
          }
          commercialDetailsNode={<PropertyCommercialDetails property={property as any} lang={lang} />}
          amenitiesNode={
            disp.show_amenities !== false && feats.length > 0 ? (
              <div>
                <h2 className="text-2xl font-serif text-luxury-gold mb-4">Características y Amenidades</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {feats.map((feat: string, idx: number) => (
                    <div key={`${feat}-${idx}`} className="flex items-center gap-3 text-gray-200">
                      <FaCheck className="text-luxury-gold shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          }
          advisorNode={
            disp.show_advisor === true && (property as any)?.advisor ? (
              <PropertyAdvisorCard advisor={(property as any).advisor} lang={lang} propertyTitle={property.title} />
            ) : null
          }
        />
        <Footer dict={dict} lang={lang} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-primary-black text-white">
      <div className="sticky top-0 z-[100] bg-amber-500 text-black px-4 py-2 text-xs text-center font-bold shadow-lg">
        {bannerText}
      </div>

      <Navbar dict={dict.nav} lang={lang} />

      {/* Hero matching real [slug]/page.tsx */}
      <div className="relative h-[55vh] md:h-[65vh]">
        <Image
          src={mainImage}
          alt={property.title}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-black via-black/40 to-black/30" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              {(() => {
                const pricing = getRentalPricingSummary(property as any, lang);
                return (
                  <span className="inline-block px-3 py-1 bg-luxury-gold text-black text-xs font-bold uppercase tracking-widest">
                    {pricing.statusBadge}
                  </span>
                );
              })()}
              {(() => {
                const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                if (disp.show_commercial_badge === false) return null;
                const stage = (property as unknown as { commercialStage?: string }).commercialStage || "";
                const stageMap: Record<string, { label: string; cls: string }> = {
                  off_plan: { label: "EN PLANOS", cls: "bg-teal-700 text-white" },
                  pre_launch: { label: "PRE-LANZAMIENTO", cls: "bg-emerald-700 text-white" },
                  pre_construction: { label: "PRE-CONSTRUCCIÓN", cls: "bg-emerald-700 text-white" },
                  under_construction: { label: "EN CONSTRUCCIÓN", cls: "bg-amber-700 text-white" },
                  resale: { label: "REVENTA", cls: "bg-indigo-700 text-white" },
                  turnkey: { label: "LLAVE EN MANO", cls: "bg-sky-700 text-white" },
                };
                const derived =
                  stage && stageMap[stage]
                    ? stageMap[stage]
                    : property.isResale
                    ? stageMap.resale
                    : property.preConstruction
                    ? stageMap.pre_construction
                    : property.preLaunch
                    ? stageMap.pre_launch
                    : null;
                if (!derived) return null;
                const pct = (property as unknown as { completionPercent?: number | string }).completionPercent;
                return (
                  <span className={`inline-block px-3 py-1 text-xs font-bold uppercase tracking-widest ${derived.cls}`}>
                    {derived.label}
                    {pct !== undefined && pct !== null && pct !== "" && (stage === "pre_construction" || stage === "under_construction")
                      ? ` · ${pct}% obra`
                      : ""}
                  </span>
                );
              })()}
              {(() => {
                const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                if (disp.show_availability_badge === false) return null;
                const inv = String((property as any).inventoryStatus || "Disponible");
                if (!inv || inv === "Disponible") return null;
                const cls =
                  inv === "Vendido"
                    ? "bg-rose-700 text-white"
                    : inv === "Reservado"
                    ? "bg-amber-500 text-black"
                    : "bg-sky-700 text-white";
                return (
                  <span className={`inline-block px-3 py-1 text-xs font-extrabold uppercase tracking-widest ${cls}`}>
                    {inv}
                  </span>
                );
              })()}
            </div>
            <FavoriteButton property={property} lang={lang} variant="detail" />
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
                {property.title}
              </h1>
              <p className="text-gray-300 mt-2 text-base md:text-lg">
                {property.locationLabel || "Punta Cana"}
              </p>
            </div>
            <div className="text-left md:text-right" data-preview-pricing="true">
              {(() => {
                const pricing = getRentalPricingSummary(property as any, lang);
                if (pricing.isRent) {
                  return (
                    <div className="space-y-1">
                      <div className="text-2xl md:text-4xl font-bold text-luxury-gold">
                        {pricing.cardPricePrimary}
                      </div>
                      {pricing.cardPriceSecondary && (
                        <div className="text-base md:text-xl font-semibold text-white">
                          {pricing.cardPriceSecondary}
                        </div>
                      )}
                      {pricing.minStay && pricing.hasNightly && (
                        <div className="text-xs uppercase tracking-wider text-gray-300">
                          {lang === "en"
                            ? `Minimum stay: ${pricing.minStay} nights`
                            : lang === "fr"
                            ? `Séjour minimum : ${pricing.minStay} nuits`
                            : `Estadía mínima: ${pricing.minStay} noches`}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <div className="text-2xl md:text-4xl font-bold text-luxury-gold">
                    {pricing.salePriceLabel}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid matching real [slug]/page.tsx */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {/* Specs Strip */}
            <div className="grid grid-cols-3 gap-4 bg-dark-gray p-6 border border-white/10 rounded-lg text-center">
              {property.type !== "land" && property.type !== "commercial" && (
                <div>
                  <FaBed className="mx-auto text-luxury-gold text-xl mb-2" />
                  <div className="text-xl font-bold text-white">{property.beds || 0}</div>
                  <div className="text-xs uppercase text-gray-400">Habitaciones</div>
                </div>
              )}
              {property.type !== "land" && (
                <div>
                  <FaBath className="mx-auto text-luxury-gold text-xl mb-2" />
                  <div className="text-xl font-bold text-white">{property.baths || 0}</div>
                  <div className="text-xs uppercase text-gray-400">Baños</div>
                </div>
              )}
              <div className={property.type === "land" ? "col-span-3" : property.type === "commercial" ? "col-span-2" : ""}>
                <FaRulerCombined className="mx-auto text-luxury-gold text-xl mb-2" />
                <div className="text-xl font-bold text-white">
                  {property.area ? `${property.area} m²` : "—"}
                </div>
                <div className="text-xs uppercase text-gray-400">
                  {property.type === "land" ? "Superficie del Terreno" : "Área Construida"}
                </div>
              </div>
            </div>

            {/* Real Gallery Component */}
            {galleryImages.length > 0 && (
              <PropertyGallery
                images={galleryImages}
                alts={((property as any)?.seo?.gallery_meta || []).map((m: any) =>
                  lang === "en" ? m?.alt_en || m?.alt_es || "" : lang === "fr" ? m?.alt_fr || m?.alt_es || "" : m?.alt_es || ""
                )}
              />
            )}

            {/* Description */}
            <div>
              <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                {lang === "en" ? "Description" : lang === "fr" ? "Description" : "Descripción"}
              </h2>
              <div className="text-gray-300 leading-relaxed text-lg">
                {desc ? (
                  <ReactMarkdown components={previewMarkdownComponents}>{desc}</ReactMarkdown>
                ) : (
                  <p className="text-gray-400 italic">Sin descripción todavía.</p>
                )}
              </div>
            </div>

            {/* Payment Plan & Confirmed Technical Specs */}
            <PropertyCommercialDetails property={property as any} lang={lang} />

            {/* Video & Virtual Tour 360° (Independent toggles) */}
            {(() => {
              const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
              const legacyShow = disp.show_video_tour !== false;
              const showVideo = typeof disp.show_video === "boolean" ? disp.show_video : legacyShow;
              const showVirtualTour = typeof disp.show_virtual_tour === "boolean" ? disp.show_virtual_tour : legacyShow;
              const renderVideo = Boolean(showVideo && property.videoUrl);
              const renderTour = Boolean(showVirtualTour && property.virtualTourUrl);
              if (!renderVideo && !renderTour) return null;
              return (
                <div className={`grid grid-cols-1 ${renderVideo && renderTour ? "md:grid-cols-2" : ""} gap-6`}>
                  {renderVideo && (
                    <div data-property-video-block="true">
                      <h2 className="text-2xl font-serif text-luxury-gold mb-4">Video Tour</h2>
                      <VideoPlayer url={property.videoUrl!} title="Video Tour" />
                    </div>
                  )}
                  {renderTour && (
                    <div data-property-tour360-block="true">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <h2 className="text-2xl font-serif text-luxury-gold">
                          {lang === "en" ? "360° Virtual Tour" : lang === "fr" ? "Visite Virtuelle 360°" : "Tour Virtual 360°"}
                        </h2>
                        <a
                          href={property.virtualTourUrl!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-full border border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold hover:bg-luxury-gold hover:text-black transition-all"
                        >
                          {lang === "en" ? "Open Full Screen ↗" : lang === "fr" ? "Ouvrir en plein écran ↗" : "Abrir en pantalla completa ↗"}
                        </a>
                      </div>
                      <VideoPlayer url={property.virtualTourUrl!} title={lang === "en" ? "360° Virtual Tour" : lang === "fr" ? "Visite Virtuelle 360°" : "Tour Virtual 360°"} />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Features */}
            {(((property as any)?.display || (property as any)?.specs?.display || {}).show_amenities !== false) && feats.length > 0 && (
              <div>
                <h2 className="text-2xl font-serif text-luxury-gold mb-4">Características y Amenidades</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {feats.map((feat: string, idx: number) => (
                    <div key={`${feat}-${idx}`} className="flex items-center gap-3 text-gray-200">
                      <FaCheck className="text-luxury-gold shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-dark-gray p-8 border-t-4 border-luxury-gold shadow-2xl">
              {(() => {
                const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                const advisor = (property as any)?.advisor;
                if (disp.show_advisor !== true || !advisor) return null;
                return (
                  <PropertyAdvisorCard
                    advisor={advisor}
                    lang={lang}
                    propertyTitle={property.title}
                  />
                );
              })()}
              <h3 className="text-xl font-bold text-white mb-2">{dict.contact.title}</h3>
              <p className="text-gray-400 text-sm mb-6">{dict.contact.subtitle}</p>
              <ContactForm
                dict={dict.contact.form}
                subject={`Vista previa: ${property.title}`}
                lang={lang}
              />
              <div className="mt-6 text-center pt-6 border-t border-white/10">
                <span className="inline-flex items-center gap-2 text-green-500 font-bold text-base">
                  <FaWhatsapp className="text-xl" /> Chat Directo (Vista Previa)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer dict={dict} lang={lang} />
    </main>
  );
}
