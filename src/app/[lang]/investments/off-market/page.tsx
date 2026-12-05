import { getDictionary } from "@/dictionaries/get-dictionary";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import OffMarketForm from "@/components/investments/OffMarketForm";
import Image from "next/image";
import { offMarketDict } from "@/dictionaries/offMarket";
import { fetchLocalSandboxPhase7, getCleanPreviewFlags, isCloudStagingSimulatedMode, isLocalFileSandbox, resolvePhase7MediaUrl } from "@/lib/localSandbox";
import type { Metadata } from "next";
import { buildInternationalHreflang, getOpenGraphLocales } from "@/lib/seoInternational";

export const dynamic = "force-dynamic";

export async function generateMetadata({
    params
}: {
    params: Promise<{ lang: 'es' | 'en' | 'fr' }>;
}): Promise<Metadata> {
    const { lang } = await params;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const keywordsEs = "Hoteles en venta en República Dominicana, Venta de resorts operativos Punta Cana, Comprar hotel en Miches, Inversión hotelera en planos República Dominicana, Terrenos para desarrollo turístico Punta Cana, Macro lotes en venta Miches, Proyectos hoteleros Off Market Caribe, Adquisición de activos hoteleros RD, Inversiones inmobiliarias institucionales Punta Cana, Propiedades comerciales de lujo Off Market RD, Remates bancarios en Punta Cana, Propiedades adjudicadas por bancos República Dominicana, Villas de lujo en remate económico Punta Cana, Propiedades en liquidación urgente RD, Distressed assets real estate Punta Cana, Remates inmobiliarios de lujo República Dominicana, Venta de villas por urgencia económica Cap Cana, Penthouses en liquidación por reestructuración patrimonial RD, Oportunidades de inversión pre market Punta Cana, Cartera de activos adjudicados bancos RD, Propiedades Off Market Punta Cana, Inversiones inmobiliarias privadas República Dominicana, Portafolio inmobiliario confidencial RD, Mandato de gestión de búsqueda inmobiliaria Punta Cana, Acuerdo de confidencialidad inversión inmobiliaria RD, Auditoría privada de proyectos de inversión Punta Cana, Debida diligencia KYC inversiones inmobiliarias RD, Búsqueda de activos inmobiliarios bajo radar Caribe, Terrenos de macro desarrollo en Miches, Oportunidades Off Market en Cap Cana, Villas en liquidación Punta Espada Cap Cana, Remates inmobiliarios en Cocotal Golf Club, Proyectos comerciales en Playa Juanillo, Venta confidencial de propiedades en Uvero Alto, Inversiones en lotes hoteleros Vista Cana";
    const keywordsEn = "Hotels for sale in Dominican Republic, Boutique resorts for sale Punta Cana, Off market commercial real estate Dominican Republic, Macro land lots for hospitality development Miches, Hotel acquisition portfolio Punta Cana, Hotel mandate search services Dominican Republic, Bank foreclosures in Punta Cana, Bank owned luxury properties Dominican Republic, Distressed luxury real estate Punta Cana, Urgent property liquidation Cap Cana, Pre market luxury villas sale Punta Cana, Off market real estate investments Punta Cana, Private placement memorandum real estate DR, NDA protected property listings Punta Cana, Proof of funds requirement luxury real estate DR, Confidential real estate auditing Dominican Republic";
    const keywordsFr = "Hôtels à vendre en République Dominicaine, Vente de complexes hôteliers Punta Cana, Acheter un hôtel à Miches, Investissement hôtelier sur plan République Dominicaine, Terrains pour développement touristique Punta Cana, Macro lots à vendre Miches, Projets hôteliers Off Market Caraïbes, Acquisition d'actifs hôteliers RD, Investissements immobiliers institutionnels Punta Cana, Propriétés commerciales de luxe Off Market RD, Saisies bancaires à Punta Cana, Propriétés saisies par les banques République Dominicaine, Villas de luxe en saisie économique Punta Cana, Propriétés en liquidation urgente RD, Immobilier de luxe en difficulté Punta Cana, Saisies immobilières de luxe République Dominicaine, Vente de villas pour urgence économique Cap Cana, Penthouses en liquidation pour restructuration patrimoniale RD, Opportunités d'investissement pré-marché Punta Cana, Portefeuille d'actifs saisis banques RD, Propriétés Off Market Punta Cana, Investissements immobiliers privés République Dominicaine, Portefeuille immobilier confidentiel RD, Mandat de recherche immobilière Punta Cana, Accord de confidentialité investissement immobilier RD, Audit privé de projets d'investissement Punta Cana, Diligence raisonnable KYC investissements immobiliers RD, Recherche d'actifs immobiliers sous le radar Caraïbes, Terrains de macro-développement à Miches, Opportunités Off Market à Cap Cana, Villas en liquidation Punta Espada Cap Cana, Saisies immobilières à Cocotal Golf Club, Projets commerciaux à Playa Juanillo, Vente confidentielle de propriétés à Uvero Alto, Investissements dans des lots hôteliers Vista Cana";
    
    const keywords = lang === 'en' ? keywordsEn : lang === 'fr' ? keywordsFr : keywordsEs;

    const title = lang === 'en' 
        ? 'Off-Market: Private Investment Portfolio'
        : lang === 'fr' 
        ? 'Off-Market: Portefeuille d\'Investissement Privé'
        : 'Off-Market: Portafolio de Inversión Privado';

    const description = lang === 'en'
        ? 'Exclusive access to large-scale assets, hotel complexes, and distressed property opportunities under strict commercial reserve in the Dominican Republic.'
        : lang === 'fr'
        ? 'Accès exclusif à des actifs de grande envergure, des complexes hôteliers et des opportunités de propriétés en difficulté sous stricte réserve commerciale en République Dominicaine.'
        : 'Acceso exclusivo a activos de gran escala, complejos hoteleros y oportunidades de liquidación patrimonial bajo estricta reserva comercial en la República Dominicana.';

    const ogLocales = getOpenGraphLocales(lang);
    return {
        title: title,
        description: description,
        keywords: keywords,
        alternates: {
            canonical: `${baseUrl}/${lang}/investments/off-market`,
            languages: buildInternationalHreflang(baseUrl, "/investments/off-market"),
        },
        openGraph: {
            title: title,
            description: description,
            url: `${baseUrl}/${lang}/investments/off-market`,
            locale: ogLocales.locale,
            alternateLocale: ogLocales.alternateLocale,
            siteName: "Punta Cana Investments",
            type: "website",
            images: [`${baseUrl}/images/off-market-hero-v3.webp`]
        }
    };
}

export default async function OffMarketPage({
    params
}: {
    params: Promise<{ lang: 'es' | 'en' | 'fr' }>;
}) {
    const { lang } = await params;
    const dict = await getDictionary(lang);
    const t = offMarketDict[lang];
    const cleanPreview = await getCleanPreviewFlags();
    const phase7 = await fetchLocalSandboxPhase7(cleanPreview);
    const om = phase7?.off_market || null;
    const omHeroTag = om?.hero?.tag?.[lang] || t.hero.tag;
    const omHeroTitle1 = om?.hero?.title1?.[lang] || t.hero.title1;
    const omHeroTitle2 = om?.hero?.title2?.[lang] || t.hero.title2;
    const omHeroDesc = om?.hero?.desc?.[lang] || t.hero.desc;
    const omHeroImg = resolvePhase7MediaUrl(om?.hero?.image, "/images/off-market-hero-v3.webp");
    const showHotels = om?.show_hotels_section !== false;
    const showDistressed = om?.show_distressed_section !== false;
    const showCompliance = om?.show_compliance_section !== false;
    const showAppForm = om?.show_application_form !== false;
    const activeTeasers = om?.show_public_teasers === true && Array.isArray(om?.opportunities)
        ? om.opportunities.filter((o: any) => o && o.is_active !== false)
        : [];

    const title = lang === "en" 
        ? "Off-Market: Private Investment Portfolio | Punta Cana Investments"
        : lang === "fr" 
        ? "Off-Market: Portefeuille d'Investissement Privé | Punta Cana Investments"
        : "Off-Market: Portafolio de Inversión Privado | Punta Cana Investments";

    const description = lang === "en"
        ? "Exclusive access to large-scale assets, hotel complexes, and distressed property opportunities under strict commercial reserve in the Dominican Republic."
        : lang === "fr"
        ? "Accès exclusif à des actifs de grande envergure, des complexes hôteliers et des opportunités de propriétés en difficulté sous stricte réserve commerciale en République Dominicaine."
        : "Acceso exclusivo a activos de gran escala, complejos hoteleros y oportunidades de liquidación patrimonial bajo estricta reserva comercial en la República Dominicana.";

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.puntacanainvestmentsrd.com";
    const canonicalUrl = `${baseUrl}/${lang}/investments/off-market`;

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Service",
                "name": title,
                "description": description,
                "provider": {
                    "@type": "RealEstateAgent",
                    "name": "Punta Cana Investments",
                    "url": baseUrl,
                    "telephone": "+1-829-408-4322"
                },
                "areaServed": {
                    "@type": "AdministrativeArea",
                    "name": "Punta Cana, Dominican Republic"
                },
                "url": canonicalUrl,
                "image": `${baseUrl}/images/off-market-hero-v3.webp`
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": lang === "en" ? "Home" : lang === "fr" ? "Accueil" : "Inicio",
                        "item": `${baseUrl}/${lang}`
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": dict.nav.investments,
                        "item": `${baseUrl}/${lang}/investments`
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": title,
                        "item": canonicalUrl
                    }
                ]
            }
        ]
    };

    return (
        <main className="min-h-screen bg-[#050505]">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar
                dict={dict.nav}
                lang={lang}
                servicesList={dict.sections.services.items}
                propertyTypes={dict.properties.types}
                variant="solid"
            />

            {/* 1. HERO SECTION */}
            <section className="relative min-h-[90vh] flex items-center justify-center pt-24 pb-12 overflow-hidden border-b border-luxury-gold/20">
                {/* Background Image Setup */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-black/40 z-10"></div>
                    <Image 
                        src={omHeroImg}
                        unoptimized={omHeroImg.startsWith("http://127.0.0.1:8110")}
                        quality={55} 
                        alt="Portafolio Privado Punta Cana Investments" 
                        fill
                        sizes="(max-width: 768px) 360px, 100vw"
                        priority
                        fetchPriority="high"
                        className="object-cover object-center"
                    />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full flex justify-center text-center">
                    <ScrollReveal>
                        <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
                            <span className="text-luxury-gold uppercase tracking-[0.3em] text-[10px] md:text-xs font-bold mb-4 block text-center">
                                {omHeroTag}
                            </span>
                            <h1 className="text-2xl md:text-3xl lg:text-4xl font-serif text-white mb-4 uppercase tracking-tight leading-tight text-center">
                                {omHeroTitle1} <br className="hidden md:block"/>
                                <span className="text-luxury-gold">{omHeroTitle2}</span>
                            </h1>
                            <div className="h-0.5 w-16 bg-luxury-gold mb-6 mx-auto"></div>
                            <p className="text-gray-200 text-sm md:text-base leading-relaxed font-light text-center max-w-2xl mx-auto drop-shadow-md">
                                {omHeroDesc}
                            </p>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Optional Confidential Off-Market Teasers managed in Phase 7 */}
            {activeTeasers.length > 0 && (
                <section data-offmarket-teasers="true" className="py-14 bg-[#090909] border-b border-luxury-gold/20">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                            <span className="text-luxury-gold uppercase tracking-[0.25em] text-xs font-bold">
                                {lang === "en" ? "Active Confidential Mandates" : lang === "fr" ? "Mandats Confidentiels Actifs" : "Mandatos Confidenciales Activos"}
                            </span>
                            <h2 className="text-2xl md:text-3xl font-serif text-white mt-2">
                                {lang === "en" ? "Selected Off-Market Highlights" : lang === "fr" ? "Sélection Off-Market sous NDA" : "Selección Off-Market bajo NDA"}
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activeTeasers.map((op: any) => (
                                <div key={op.id} className="bg-black border border-luxury-gold/30 p-6 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-xs mb-3">
                                            <span className="font-mono text-luxury-gold font-bold">{op.code}</span>
                                            <span className="px-2 py-0.5 bg-luxury-gold/15 text-luxury-gold uppercase font-semibold text-[10px]">
                                                {op.status}
                                            </span>
                                        </div>
                                        <div className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                                            {op.category} · {op.location}
                                        </div>
                                        <h3 className="text-lg font-serif text-white font-bold mb-2">
                                            {op.title?.[lang] || op.title?.es}
                                        </h3>
                                        <p className="text-sm text-gray-400 leading-relaxed">
                                            {op.summary?.[lang] || op.summary?.es}
                                        </p>
                                    </div>
                                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                                        <span className="text-luxury-gold font-bold">{op.investment_range}</span>
                                        <a href="#application-form" className="text-white hover:text-luxury-gold uppercase tracking-wider font-semibold">
                                            {lang === "en" ? "Request NDA →" : lang === "fr" ? "Demander NDA →" : "Solicitar NDA →"}
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 2. SECTION: HOTELES, RESORTS Y MACRO-LOTES */}
            {showHotels && (
            <section className="py-16 md:py-24 bg-black relative">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollReveal>
                        <h2 className="text-3xl md:text-4xl font-serif text-white mb-8 uppercase tracking-wide border-l-4 border-luxury-gold pl-6">
                            {t.hotels.title}
                        </h2>
                        
                        <div className="space-y-6 text-gray-300 text-lg font-light leading-relaxed mb-12">
                            <p>
                                {t.hotels.p1}
                            </p>
                            <p>
                                <strong className="text-white font-medium">{lang === "en" ? "Punta Cana Investments" : "Punta Cana Investments"}</strong> {t.hotels.p2.split("Punta Cana Investments")[1].split("PCI CONSTRUCTION GROUP PUNTA CANA")[0]} <strong className="text-luxury-gold font-medium">PCI CONSTRUCTION GROUP PUNTA CANA</strong>.
                            </p>
                        </div>

                        <div className="bg-[#0a0a0a] border border-white/10 p-8 md:p-10 relative">
                            <h3 className="text-luxury-gold text-sm font-bold uppercase tracking-[0.2em] mb-4">{t.hotels.boxTitle}</h3>
                            <h4 className="text-xl text-white font-serif mb-4">{t.hotels.boxSubtitle}</h4>
                            <p className="text-gray-400 font-light leading-relaxed">
                                {t.hotels.boxText}
                            </p>
                        </div>
                    </ScrollReveal>
                </div>
            </section>
            )}

            {/* 3. SECTION: PROPIEDADES EN REMATE (DISTRESSED ASSETS) */}
            {showDistressed && (
            <section className="py-16 md:py-24 bg-[#0a0a0a] relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div className="relative h-[500px] w-full rounded-sm overflow-hidden shadow-2xl border border-white/5">
                            <Image 
                                src="/images/off-market-auction-v4.webp"
                                quality={50} 
                                alt="Market Value vs Auction Price Analysis" 
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20"></div>
                        </div>

                        <ScrollReveal direction="right">
                            <h2 className="text-3xl md:text-4xl font-serif text-white mb-8 uppercase tracking-wide">
                                {t.distressed.title1} <span className="text-luxury-gold block mt-2 text-2xl">{t.distressed.title2}</span>
                            </h2>
                            
                            <div className="space-y-6 text-gray-300 text-lg font-light leading-relaxed">
                                <p>
                                    {t.distressed.p1}
                                </p>
                                <p>
                                    {t.distressed.p2}
                                </p>
                                <p>
                                    {t.distressed.p3}
                                </p>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>
            )}

            {/* 4. SECTION: EL PROTOCOLO DE FILTRADO Y COMPLIANCE */}
            {showCompliance && (
            <section className="py-16 md:py-24 bg-black">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollReveal>
                        <div className="border border-luxury-gold p-8 md:p-14 relative bg-[#050505]">
                            {/* Accent Corners */}
                            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-luxury-gold"></div>
                            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-luxury-gold"></div>
                            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-luxury-gold"></div>
                            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-luxury-gold"></div>

                            <div className="text-center mb-12">
                                <h2 className="text-2xl md:text-3xl font-serif text-white uppercase tracking-widest mb-4">{t.kyc.title}</h2>
                                <div className="h-0.5 w-24 bg-luxury-gold mx-auto"></div>
                            </div>

                            <p className="text-gray-300 text-center text-lg font-light leading-relaxed mb-12 max-w-4xl mx-auto">
                                {t.kyc.p1} <strong className="text-white">{lang === "en" ? "Punta Cana Investments" : "Punta Cana Investments"}</strong> {t.kyc.p2}
                                <br/><br/>
                                {t.kyc.desc}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="bg-[#0a0a0a] p-6 border border-white/5 hover:border-luxury-gold/50 transition-colors">
                                    <h3 className="text-luxury-gold font-bold uppercase text-sm mb-3">{t.kyc.items[0].title}</h3>
                                    <p className="text-gray-400 font-light text-sm">{t.kyc.items[0].desc}</p>
                                </div>
                                <div className="bg-[#0a0a0a] p-6 border border-white/5 hover:border-luxury-gold/50 transition-colors">
                                    <h3 className="text-luxury-gold font-bold uppercase text-sm mb-3">{t.kyc.items[1].title}</h3>
                                    <p className="text-gray-400 font-light text-sm">{t.kyc.items[1].desc}</p>
                                </div>
                                <div className="bg-[#0a0a0a] p-6 border border-white/5 hover:border-luxury-gold/50 transition-colors">
                                    <h3 className="text-luxury-gold font-bold uppercase text-sm mb-3">{t.kyc.items[2].title}</h3>
                                    <p className="text-gray-400 font-light text-sm">{t.kyc.items[2].desc}</p>
                                </div>
                                <div className="bg-[#0a0a0a] p-6 border border-white/5 hover:border-luxury-gold/50 transition-colors">
                                    <h3 className="text-luxury-gold font-bold uppercase text-sm mb-3">{t.kyc.items[3].title}</h3>
                                    <p className="text-gray-400 font-light text-sm">{t.kyc.items[3].desc}</p>
                                </div>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>
            )}

            {/* 5. SECTION: FORMULARIO DE APLICACIÓN PRIVADA */}
            {showAppForm && (
            <section className="py-16 md:py-24 bg-black relative" id="application-form">
                {/* Subtle Grid Background */}
                <div className="absolute inset-0 bg-transparent opacity-[0.03] pointer-events-none mix-blend-screen"></div>
                
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <ScrollReveal>
                        <OffMarketForm lang={lang} isSandbox={isLocalFileSandbox() || isCloudStagingSimulatedMode()} />
                    </ScrollReveal>
                </div>
            </section>
            )}

            <Footer dict={dict} lang={lang} />
        </main>
    );
}
