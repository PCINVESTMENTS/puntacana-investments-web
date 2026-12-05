import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "../ui/ScrollReveal";
import { getSubzonesForDestination } from "@/lib/locationTaxonomy";

interface LocationsSectionProps {
    dict: {
        title: string;
        subtitle: string;
        exploreMore: string;
        items?: readonly {
            title: string;
            slug: string;
            img: string;
        }[];
    };
    limit?: number;
    lang?: string;
    prioritizeImages?: boolean;
    apiLocations?: any[];
    isH1?: boolean;
}

export function LocationsSection({ dict, limit, lang = 'es', prioritizeImages = false, apiLocations = [], isH1 = false }: LocationsSectionProps) {
    let locations = apiLocations.length > 0 ? apiLocations : (dict.items || []);

    if (limit) {
        locations = locations.slice(0, limit);
    }

    return (
        <section id="locations" className="pt-12 pb-8 bg-primary-black text-center text-white relative">
            {/* Background Decoration - Optional to match other dark sections */}
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                {isH1 ? (
                    <div className="mb-12">
                        <span className="text-luxury-gold uppercase tracking-[0.2em] text-sm font-semibold">{dict.subtitle}</span>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold mt-2 text-white">{dict.title}</h1>
                    </div>
                ) : (
                <ScrollReveal width="100%">
                    <div className="mb-12">
                        <span className="text-luxury-gold uppercase tracking-[0.2em] text-sm font-semibold">{dict.subtitle}</span>
                        <h2 className="text-4xl font-serif font-bold mt-2 text-white">{dict.title}</h2>
                    </div>
                </ScrollReveal>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {locations.map((loc, idx) => {
                        const isPriority = prioritizeImages && idx === 0;
                        const l = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
                        const subzones = getSubzonesForDestination(loc.slug).slice(0, 4);
                        const subPreview = subzones.map((z) => z.label[l].replace(/\s*\(.*?\)\s*/g, "")).join(" · ");
                        return (
                            <Link
                                key={idx}
                                href={`/${lang}/locations/${loc.slug}`}
                                className="group relative h-64 overflow-hidden cursor-pointer rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 block border border-white/10 hover:border-luxury-gold/50"
                            >
                                <div className="absolute inset-0 z-0">
                                    <Image
                                        src={loc.img}
                                        alt={lang === "en" ? `Luxury real estate in ${loc.title}` : lang === "fr" ? `Immobilier de luxe à ${loc.title}` : `Bienes raíces de lujo en ${loc.title}`}
                                        fill
                                        quality={55}
                                        priority={isPriority}
                                        {...(isPriority ? { fetchPriority: "high" } : {})}
                                        sizes="(max-width: 768px) 360px, (max-width: 1200px) 46vw, 360px"
                                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35 group-hover:from-black/90 group-hover:via-black/55 transition-colors duration-300 z-20"></div>

                                <div className="absolute inset-0 flex flex-col items-center justify-center z-30 px-4">
                                    {isH1 ? (
                                        <h2 className="text-3xl font-bold text-luxury-gold text-center" style={{ textShadow: '0 4px 6px rgba(0,0,0,0.9)' }}>
                                            {loc.title}
                                        </h2>
                                    ) : (
                                        <h3 className="text-3xl font-bold text-luxury-gold text-center" style={{ textShadow: '0 4px 6px rgba(0,0,0,0.9)' }}>
                                            {loc.title}
                                        </h3>
                                    )}
                                    {subPreview && (
                                        <p className="mt-2 text-xs text-gray-200/95 tracking-wide text-center line-clamp-2 max-w-[92%]">
                                            {subPreview}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Explore More Button */}
                {limit && (
                    <div className="mt-12 text-center">
                        <Link
                            href={`/${lang}/locations`}
                            className="inline-block bg-luxury-gold text-black font-bold py-4 px-10 rounded-sm hover:bg-white transition-colors uppercase tracking-widest text-sm shadow-lg hover:shadow-xl"
                        >
                            {dict.exploreMore}
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
