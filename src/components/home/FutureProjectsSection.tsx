import Link from "next/link";
import Image from "next/image";
import { FaLeaf, FaArrowRight, FaCrown } from "react-icons/fa";
import { ScrollReveal } from "../ui/ScrollReveal";

export default function FutureProjectsSection({
    lang,
    featuredOverride,
}: {
    lang: string;
    featuredOverride?: Record<string, any> | null;
}) {
    const l = (lang === "en" || lang === "fr" ? lang : "es") as "es" | "en" | "fr";
    const homeTag =
        featuredOverride?.home_tag?.[l] ||
        (lang === 'en' ? 'Exclusive Opportunity for Investors' : lang === 'fr' ? 'Opportunité Exclusive pour Investisseurs' : 'Oportunidad Exclusiva para Inversores');
    const homeTitle =
        featuredOverride?.home_title?.[l] ||
        (lang === 'en' ? 'The Future of Ecological Investment' : lang === 'fr' ? "L'Avenir de l'Investissement Écologique" : 'El Futuro de la Inversión Ecológica');
    const homeSub =
        featuredOverride?.home_subtitle?.[l] ||
        (lang === 'en'
            ? "Position yourself ahead of the market. Join our exclusive founders list and secure entry-level pricing in the Caribbean's most promising luxury and sustainability destination."
            : lang === 'fr'
            ? "Positionnez-vous avant le marché. Rejoignez notre liste exclusive de fondateurs et obtenez des prix de lancement dans la destination de luxe et de durabilité la plus prometteuse des Caraïbes."
            : "Posiciónese antes que el mercado. Únase a nuestra selecta lista de fundadores y asegure precios de entrada en el destino de lujo y sostenibilidad con mayor proyección del Caribe.");
    const cardTitle = featuredOverride?.card_title || "Miches Eco-Resort";
    const rawCardBadge = String(featuredOverride?.card_badge || "").trim();
    const isGenericComingSoon = !rawCardBadge || /^coming\s+soon$/i.test(rawCardBadge);
    const cardBadge = isGenericComingSoon
        ? (lang === 'en' ? "COMING SOON · 2027" : lang === 'fr' ? "BIENTÔT · 2027" : "PRÓXIMAMENTE · 2027")
        : rawCardBadge;
    const cardDesc =
        featuredOverride?.card_desc?.[l] ||
        (lang === 'en'
            ? 'A sanctuary of biophilic luxury in Miches launching in 2027: 1 to 3-bedroom A-Frame eco-villas and boutique hotel suites operated by a luxury hotel brand under a holistic Wellness & Eco-Resort concept. Estimated US$150,000–$300,000, 6%–12% est. annual Hotel Pool return, 1 month/year owner stay, and 10% / 40% / 50% payment plan.'
            : lang === 'fr'
            ? 'Un sanctuaire de luxe biophilique à Miches lancé en 2027 : éco-villas A-Frame (1 à 3 chambres) et suites boutique-hôtel opérées par une chaîne hôtelière de luxe selon un concept global Wellness & Éco-Resort. Prix estimés 150 000–300 000 $US, rendement Pool Hôtelier 6%–12%/an, 1 mois d\'usage/an et plan 10% / 40% / 50%.'
            : 'Un santuario de lujo biofílico en Miches con lanzamiento en 2027: eco-villas A-Frame (1 a 3 habitaciones) y suites hoteleras operadas por una cadena hotelera de lujo bajo un concepto integral Wellness & Eco-Resort. Precios previstos US$150,000–US$300,000, rentabilidad estimada 6%–12% anual, 1 mes de uso al año y plan 10% / 40% / 50%.');
    const rawCandidate = String(featuredOverride?.hero_image || "").trim();
    const rawImg =
        !rawCandidate || rawCandidate.includes("miches-eco-resort-main.jpg")
            ? "/images/miches-eco-resort-masterplan-portada.webp"
            : rawCandidate;
    const apiOrigin = (process.env.NEXT_PUBLIC_SANDBOX_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8110").replace(/\/+$/, "");
    const cardImg = typeof rawImg === "string" && rawImg.startsWith("/media/") ? `${apiOrigin}${rawImg}` : rawImg;
    const cardAlt =
        lang === "en"
            ? "Miches Eco-Resort 2027 Masterplan — 64 A-Frame Eco-Villas, Panoramic Clubhouse, Boutique Hotel, Wellness Spa, Organic Orchards & Mojica River"
            : lang === "fr"
            ? "Masterplan Miches Eco-Resort 2027 — 64 Éco-Villas A-Frame, Clubhouse Panoramique, Boutique-Hôtel, Spa Wellness, Vergers Biologiques et Rivière Mójica"
            : "Masterplan Oficial Miches Eco-Resort 2027 — 64 Eco-Villas A-Frame, Casa Club Panorámica, Boutique Hotel, Wellness & Spa, Huertos Orgánicos y Río Mójica";

    return (
        <section className="py-8 md:py-14 px-4 sm:px-6 lg:px-8 bg-primary-black relative overflow-hidden text-white">
            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-6 md:mb-10">
                    <ScrollReveal width="100%" priority={true}>
                        <span className="text-luxury-gold uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold">
                            {homeTag}
                        </span>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mt-2 mb-4 font-serif">
                            {homeTitle}
                        </h2>
                        <div className="h-1 w-24 bg-luxury-gold mx-auto mb-5"></div>
                        <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
                            {homeSub}
                        </p>
                    </ScrollReveal>
                </div>

                {/* Main Card (Same Home Position + Direct Luxury Gold Waitlist CTA Button) */}
                <div className="group max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-luxury-gold/50 transition-all duration-300 flex flex-col hover:shadow-2xl">
                    {/* Clickable Cover Image Area */}
                    <Link href={`/${lang}/futuros-proyectos`} className="block relative h-56 sm:h-72 md:h-[400px] overflow-hidden">
                        <Image
                            src={cardImg}
                            unoptimized={cardImg.startsWith("http://127.0.0.1:8110")}
                            alt={cardAlt}
                            fill
                            sizes="(max-width: 768px) 95vw, (max-width: 1200px) 80vw, 896px"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            quality={85}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 group-hover:from-black/35 transition-colors"></div>

                        {/* Bottom Right Badge */}
                        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-luxury-gold text-black text-[10px] sm:text-xs font-bold px-3 py-1 uppercase tracking-widest z-10 rounded-sm">
                            {cardBadge}
                        </div>

                        {/* Top Left Title Badge */}
                        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-black/65 text-luxury-gold backdrop-blur-md border border-luxury-gold/30 text-[10px] sm:text-xs font-bold px-3 py-1 uppercase tracking-widest flex items-center gap-2 rounded-sm">
                            <FaLeaf /> {lang === 'en' ? 'Wellness & Eco-Resort' : lang === 'fr' ? 'Wellness & Éco-Resort' : 'Wellness & Eco-Resort'}
                        </div>
                    </Link>

                    {/* Content Area */}
                    <div className="p-5 sm:p-8 md:p-10 flex flex-col flex-grow bg-[#0a0a0a]">
                        <Link href={`/${lang}/futuros-proyectos`} className="block">
                            <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white mb-3 tracking-tight group-hover:text-luxury-gold transition-colors">
                                {cardTitle}
                            </h3>
                        </Link>
                        <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed mb-5 flex-grow">
                            {cardDesc}
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-6">
                            <div className="bg-white/5 border border-luxury-gold/25 rounded-lg px-2.5 py-2 text-center">
                                <p className="text-luxury-gold font-bold text-sm md:text-base">2027</p>
                                <p className="text-[10px] sm:text-[11px] text-gray-400 uppercase tracking-wider">{lang === 'en' ? 'Sales Launch' : lang === 'fr' ? 'Lancement' : 'Lanzamiento'}</p>
                            </div>
                            <div className="bg-white/5 border border-luxury-gold/25 rounded-lg px-2.5 py-2 text-center">
                                <p className="text-luxury-gold font-bold text-sm md:text-base">6% – 12%</p>
                                <p className="text-[10px] sm:text-[11px] text-gray-400 uppercase tracking-wider">{lang === 'en' ? 'Est. Annual ROI' : lang === 'fr' ? 'ROI Est./An' : 'Rentab. Anual'}</p>
                            </div>
                            <div className="bg-white/5 border border-luxury-gold/25 rounded-lg px-2.5 py-2 text-center">
                                <p className="text-luxury-gold font-bold text-sm md:text-base">US$150k–300k</p>
                                <p className="text-[10px] sm:text-[11px] text-gray-400 uppercase tracking-wider">{lang === 'en' ? 'Est. Avg Price' : lang === 'fr' ? 'Prix Estimé' : 'Precio Previsto'}</p>
                            </div>
                            <div className="bg-white/5 border border-luxury-gold/25 rounded-lg px-2.5 py-2 text-center">
                                <p className="text-luxury-gold font-bold text-sm md:text-base">10 / 40 / 50</p>
                                <p className="text-[10px] sm:text-[11px] text-gray-400 uppercase tracking-wider">{lang === 'en' ? 'Payment Plan' : lang === 'fr' ? 'Plan Paiement' : 'Plan de Pagos'}</p>
                            </div>
                        </div>

                        <div className="mt-auto pt-5 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                            <Link
                                href={`/${lang}/futuros-proyectos#lista-de-espera-vip`}
                                data-home-miches-waitlist-btn="true"
                                className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#C9AE5D] via-[#E8D284] to-[#C9AE5D] text-black font-extrabold uppercase tracking-wider text-xs sm:text-sm px-6 py-3.5 rounded-full shadow-[0_10px_28px_rgba(201,174,93,0.38)] hover:brightness-110 hover:scale-[1.01] transition-all text-center"
                            >
                                <FaCrown className="text-sm shrink-0" />
                                <span>
                                    {lang === 'en'
                                        ? 'Join 2027 VIP Waitlist'
                                        : lang === 'fr'
                                        ? "Rejoindre la Liste VIP 2027"
                                        : 'Unirme a la Lista de Espera VIP 2027'}
                                </span>
                            </Link>
                            <Link
                                href={`/${lang}/futuros-proyectos`}
                                className="inline-flex items-center justify-center gap-2 text-luxury-gold hover:text-white text-xs sm:text-sm font-bold uppercase tracking-wider px-4 py-2.5 rounded-full border border-luxury-gold/35 hover:border-luxury-gold transition-colors"
                            >
                                <span>{lang === 'en' ? 'Explore Project' : lang === 'fr' ? 'Découvrir le Projet' : 'Explorar Proyecto'}</span>
                                <FaArrowRight aria-hidden="true" className="text-xs" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
